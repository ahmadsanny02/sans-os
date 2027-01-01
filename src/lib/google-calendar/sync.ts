import { db } from "@/lib/db"
import { googleCalendarConnections, timetableBlocks } from "@/types/schema"
import { and, eq, isNotNull, isNull } from "drizzle-orm"
import { parseISO, addDays, subDays } from "date-fns"
import { logger } from "@/lib/logger"
import {
  buildGoogleEventPayload,
  createGoogleCalendarEvent,
  deleteGoogleCalendarEvent,
  getActiveGoogleConnection,
  GoogleApiError,
  GoogleCalendarEvent,
  listGoogleCalendarEvents,
  updateGoogleCalendarEvent,
} from "./client"

export interface GoogleSyncSummary {
  created: number
  updated: number
  deleted: number
  pushed: number
  lastSyncedAt: string
}

interface ParsedLocalDateTime {
  date: string // YYYY-MM-DD
  startTime: string // HH:MM
  endTime: string // HH:MM
  dayOfWeek: number // 0-6
}

function getDateTimePartsInZone(isoString: string, timeZone: string): { date: string; time: string } | null {
  const dateObj = new Date(isoString)
  if (Number.isNaN(dateObj.getTime())) return null

  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
  const parts = formatter.formatToParts(dateObj)
  const get = (type: string): string => parts.find((p) => p.type === type)?.value || "00"
  const year = get("year")
  const month = get("month")
  const day = get("day")
  let hour = get("hour")
  if (hour === "24") hour = "00"
  const minute = get("minute")

  return {
    date: `${year}-${month}-${day}`,
    time: `${hour}:${minute}`,
  }
}

function parseGoogleEventDateTime(
  event: GoogleCalendarEvent,
  timeZone: string
): ParsedLocalDateTime | null {
  // Skip all-day events (no dateTime)
  if (!event.start?.dateTime || !event.end?.dateTime) {
    return null
  }

  const startParts = getDateTimePartsInZone(event.start.dateTime, timeZone)
  const endParts = getDateTimePartsInZone(event.end.dateTime, timeZone)
  if (!startParts || !endParts) return null

  // If event crosses midnight into another date, clamp endTime to 23:59 on start date
  const endTime = endParts.date !== startParts.date ? "23:59" : endParts.time
  if (endTime <= startParts.time) return null

  const dayOfWeek = parseISO(startParts.date).getDay()
  return {
    date: startParts.date,
    startTime: startParts.time,
    endTime,
    dayOfWeek,
  }
}

export async function pushTimetableBlockToGoogle(
  userId: string,
  block: {
    id: string
    title: string
    date: string | null
    startTime: string
    endTime: string
    category?: string | null
    subCategory?: string | null
    link?: string | null
    location?: string | null
    googleEventId?: string | null
    googleCalendarId?: string | null
  }
): Promise<{ synced: boolean; googleEventId?: string | null; warning?: string }> {
  if (!block.date) {
    return { synced: false }
  }

  try {
    const conn = await getActiveGoogleConnection(userId)
    if (!conn) return { synced: false }

    const payload = buildGoogleEventPayload(
      {
        id: block.id,
        title: block.title,
        date: block.date,
        startTime: block.startTime,
        endTime: block.endTime,
        category: block.category,
        subCategory: block.subCategory,
        link: block.link,
        location: block.location,
      },
      conn.timeZone
    )

    let event: GoogleCalendarEvent
    if (block.googleEventId) {
      try {
        event = await updateGoogleCalendarEvent(conn, block.googleEventId, payload)
      } catch (err) {
        if (err instanceof GoogleApiError && (err.status === 404 || err.status === 410)) {
          event = await createGoogleCalendarEvent(conn, payload)
        } else {
          throw err
        }
      }
    } else {
      event = await createGoogleCalendarEvent(conn, payload)
    }

    await db
      .update(timetableBlocks)
      .set({
        googleEventId: event.id,
        googleCalendarId: conn.calendarId,
        googleEtag: event.etag || null,
      })
      .where(and(eq(timetableBlocks.id, block.id), eq(timetableBlocks.userId, userId)))

    return { synced: true, googleEventId: event.id }
  } catch (err) {
    logger.error("Google Calendar push failed:", err)
    return {
      synced: false,
      warning: err instanceof Error ? err.message : "Failed to sync with Google Calendar",
    }
  }
}

export async function removeTimetableBlockFromGoogle(
  userId: string,
  googleEventId: string | null | undefined,
  googleCalendarId?: string | null
): Promise<void> {
  if (!googleEventId) return
  try {
    const conn = await getActiveGoogleConnection(userId)
    if (!conn) return
    await deleteGoogleCalendarEvent(conn, googleEventId, googleCalendarId)
  } catch (err) {
    logger.error("Google Calendar delete failed:", err)
  }
}

export async function syncGoogleCalendar(userId: string): Promise<GoogleSyncSummary> {
  const conn = await getActiveGoogleConnection(userId)
  if (!conn) {
    throw new Error("Google Calendar is not connected")
  }

  let created = 0
  let updated = 0
  let deleted = 0
  let pushed = 0

  const fetchAllPages = async (syncToken: string | null): Promise<{ events: GoogleCalendarEvent[]; nextSyncToken: string | null }> => {
    const events: GoogleCalendarEvent[] = []
    let pageToken: string | undefined
    let nextSyncToken: string | null = null

    const now = new Date()
    const timeMin = syncToken ? undefined : subDays(now, 30).toISOString()
    const timeMax = syncToken ? undefined : addDays(now, 90).toISOString()

    do {
      const res = await listGoogleCalendarEvents(conn, {
        syncToken,
        pageToken,
        timeMin,
        timeMax,
      })
      if (res.items) {
        events.push(...res.items)
      }
      pageToken = res.nextPageToken
      if (res.nextSyncToken) {
        nextSyncToken = res.nextSyncToken
      }
    } while (pageToken)

    return { events, nextSyncToken }
  }

  let result: { events: GoogleCalendarEvent[]; nextSyncToken: string | null }
  try {
    result = await fetchAllPages(conn.syncToken)
  } catch (err) {
    // 410 Gone means syncToken expired — clear it and run a clean full sync
    if (err instanceof GoogleApiError && err.status === 410) {
      await db
        .update(googleCalendarConnections)
        .set({ syncToken: null, updatedAt: new Date() })
        .where(eq(googleCalendarConnections.id, conn.id))
      result = await fetchAllPages(null)
    } else {
      throw err
    }
  }

  // 1. Pull changes from Google -> SansOS (never auto-creates Top 5 Priorities)
  for (const event of result.events) {
    if (!event.id) continue

    const [existing] = await db
      .select()
      .from(timetableBlocks)
      .where(and(eq(timetableBlocks.userId, userId), eq(timetableBlocks.googleEventId, event.id)))
      .limit(1)

    if (event.status === "cancelled") {
      if (existing) {
        await db
          .delete(timetableBlocks)
          .where(and(eq(timetableBlocks.id, existing.id), eq(timetableBlocks.userId, userId)))
        deleted++
      }
      continue
    }

    const parsed = parseGoogleEventDateTime(event, conn.timeZone)
    if (!parsed) {
      // All-day or invalid timed event — skip
      continue
    }

    const title = event.summary?.trim() || "(No title)"

    if (existing) {
      if (existing.googleEtag && event.etag && existing.googleEtag === event.etag) {
        continue
      }
      await db
        .update(timetableBlocks)
        .set({
          title,
          date: parsed.date,
          dayOfWeek: parsed.dayOfWeek,
          startTime: parsed.startTime,
          endTime: parsed.endTime,
          location: event.location || existing.location || null,
          googleEtag: event.etag || null,
          googleCalendarId: conn.calendarId,
        })
        .where(and(eq(timetableBlocks.id, existing.id), eq(timetableBlocks.userId, userId)))
      updated++
    } else {
      await db.insert(timetableBlocks).values({
        userId,
        dayOfWeek: parsed.dayOfWeek,
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        title,
        category: "General",
        color: "blue",
        date: parsed.date,
        isTodo: false,
        link: event.htmlLink || null,
        location: event.location || null,
        googleEventId: event.id,
        googleCalendarId: conn.calendarId,
        googleEtag: event.etag || null,
        syncSource: "google",
      })
      created++
    }
  }

  // 2. Push any unsynced local Specific Date blocks -> Google Calendar
  const unsyncedLocalBlocks = await db
    .select()
    .from(timetableBlocks)
    .where(
      and(
        eq(timetableBlocks.userId, userId),
        isNotNull(timetableBlocks.date),
        isNull(timetableBlocks.googleEventId)
      )
    )

  for (const localBlock of unsyncedLocalBlocks) {
    const pushRes = await pushTimetableBlockToGoogle(userId, localBlock)
    if (pushRes.synced) {
      pushed++
    }
  }

  const now = new Date()
  await db
    .update(googleCalendarConnections)
    .set({
      syncToken: result.nextSyncToken ?? conn.syncToken,
      lastSyncedAt: now,
      updatedAt: now,
    })
    .where(eq(googleCalendarConnections.id, conn.id))

  return {
    created,
    updated,
    deleted,
    pushed,
    lastSyncedAt: now.toISOString(),
  }
}
