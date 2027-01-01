import { db } from "@/lib/db"
import { googleCalendarConnections } from "@/types/schema"
import { eq } from "drizzle-orm"
import { decryptToken, encryptToken } from "./crypto"

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
const GOOGLE_REVOKE_URL = "https://oauth2.googleapis.com/revoke"
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"
const GOOGLE_CALENDAR_API = "https://www.googleapis.com/calendar/v3"

const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/userinfo.email",
].join(" ")

export interface GoogleOAuthConfig {
  clientId: string
  clientSecret: string
  redirectUri: string
}

export interface GoogleTokenResponse {
  access_token: string
  expires_in: number
  refresh_token?: string
  token_type: string
  scope?: string
}

export interface GoogleCalendarEvent {
  id: string
  etag?: string
  status?: string
  summary?: string
  description?: string
  location?: string
  htmlLink?: string
  updated?: string
  start?: {
    dateTime?: string
    date?: string
    timeZone?: string
  }
  end?: {
    dateTime?: string
    date?: string
    timeZone?: string
  }
  extendedProperties?: {
    private?: Record<string, string>
  }
}

export interface GoogleEventsListResponse {
  items?: GoogleCalendarEvent[]
  nextPageToken?: string
  nextSyncToken?: string
}

export interface ActiveGoogleConnection {
  id: string
  userId: string
  googleEmail: string | null
  calendarId: string
  timeZone: string
  syncToken: string | null
  lastSyncedAt: Date | null
  accessToken: string
}

export class GoogleApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = "GoogleApiError"
    this.status = status
  }
}

export function getGoogleOAuthConfig(): GoogleOAuthConfig {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const redirectUri = process.env.GOOGLE_REDIRECT_URI

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error("Google OAuth environment variables (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI) are not configured")
  }
  return { clientId, clientSecret, redirectUri }
}

export function buildGoogleAuthUrl(state: string): string {
  const { clientId, redirectUri } = getGoogleOAuthConfig()
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GOOGLE_SCOPES,
    access_type: "offline",
    prompt: "consent",
    state,
  })
  return `${GOOGLE_AUTH_URL}?${params.toString()}`
}

export async function exchangeCodeForTokens(code: string): Promise<GoogleTokenResponse> {
  const { clientId, clientSecret, redirectUri } = getGoogleOAuthConfig()
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  })
  const data = (await res.json().catch(() => ({}))) as GoogleTokenResponse & { error_description?: string; error?: string }
  if (!res.ok || !data.access_token) {
    throw new GoogleApiError(data.error_description || data.error || "Failed to exchange Google OAuth code", res.status)
  }
  return data
}

export async function refreshGoogleAccessToken(refreshToken: string): Promise<GoogleTokenResponse> {
  const { clientId, clientSecret } = getGoogleOAuthConfig()
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token",
    }),
  })
  const data = (await res.json().catch(() => ({}))) as GoogleTokenResponse & { error_description?: string; error?: string }
  if (!res.ok || !data.access_token) {
    throw new GoogleApiError(data.error_description || data.error || "Failed to refresh Google access token", res.status)
  }
  return data
}

export async function fetchGoogleUserEmail(accessToken: string): Promise<string | null> {
  const res = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!res.ok) return null
  const data = (await res.json().catch(() => ({}))) as { email?: string }
  return data.email || null
}

export async function revokeGoogleToken(token: string): Promise<void> {
  await fetch(`${GOOGLE_REVOKE_URL}?token=${encodeURIComponent(token)}`, {
    method: "POST",
  }).catch(() => undefined)
}

export async function getActiveGoogleConnection(userId: string): Promise<ActiveGoogleConnection | null> {
  const [conn] = await db
    .select()
    .from(googleCalendarConnections)
    .where(eq(googleCalendarConnections.userId, userId))
    .limit(1)

  if (!conn) return null

  const nowPlusBuffer = Date.now() + 2 * 60 * 1000
  let accessToken = decryptToken(conn.accessTokenEnc)

  if (conn.tokenExpiresAt.getTime() <= nowPlusBuffer) {
    const refreshToken = decryptToken(conn.refreshTokenEnc)
    const refreshed = await refreshGoogleAccessToken(refreshToken)
    accessToken = refreshed.access_token
    const newExpiresAt = new Date(Date.now() + (refreshed.expires_in || 3600) * 1000)

    await db
      .update(googleCalendarConnections)
      .set({
        accessTokenEnc: encryptToken(accessToken),
        tokenExpiresAt: newExpiresAt,
        updatedAt: new Date(),
      })
      .where(eq(googleCalendarConnections.id, conn.id))
  }

  return {
    id: conn.id,
    userId: conn.userId,
    googleEmail: conn.googleEmail,
    calendarId: conn.calendarId,
    timeZone: conn.timeZone,
    syncToken: conn.syncToken,
    lastSyncedAt: conn.lastSyncedAt,
    accessToken,
  }
}

function normalizeTimeToHms(time: string): string {
  const parts = time.split(":")
  const hh = (parts[0] || "00").padStart(2, "0")
  const mm = (parts[1] || "00").padStart(2, "0")
  const ss = (parts[2] || "00").padStart(2, "0")
  return `${hh}:${mm}:${ss}`
}

export function buildGoogleEventPayload(
  block: {
    id: string
    title: string
    date: string
    startTime: string
    endTime: string
    category?: string | null
    subCategory?: string | null
    link?: string | null
    location?: string | null
  },
  timeZone: string
): Record<string, unknown> {
  const descriptionParts: string[] = []
  if (block.category) {
    descriptionParts.push(
      `Category: ${block.category}${block.subCategory ? ` • ${block.subCategory}` : ""}`
    )
  }
  if (block.link) {
    descriptionParts.push(`Link: ${block.link}`)
  }

  return {
    summary: block.title,
    location: block.location || undefined,
    description: descriptionParts.length > 0 ? descriptionParts.join("\n") : undefined,
    start: {
      dateTime: `${block.date}T${normalizeTimeToHms(block.startTime)}`,
      timeZone,
    },
    end: {
      dateTime: `${block.date}T${normalizeTimeToHms(block.endTime)}`,
      timeZone,
    },
    extendedProperties: {
      private: {
        sansosBlockId: block.id,
      },
    },
  }
}

export async function createGoogleCalendarEvent(
  conn: ActiveGoogleConnection,
  payload: Record<string, unknown>
): Promise<GoogleCalendarEvent> {
  const url = `${GOOGLE_CALENDAR_API}/calendars/${encodeURIComponent(conn.calendarId)}/events`
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${conn.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
  const data = (await res.json().catch(() => ({}))) as GoogleCalendarEvent & { error?: { message?: string } }
  if (!res.ok) {
    throw new GoogleApiError(data.error?.message || "Failed to create Google Calendar event", res.status)
  }
  return data
}

export async function updateGoogleCalendarEvent(
  conn: ActiveGoogleConnection,
  eventId: string,
  payload: Record<string, unknown>
): Promise<GoogleCalendarEvent> {
  const url = `${GOOGLE_CALENDAR_API}/calendars/${encodeURIComponent(conn.calendarId)}/events/${encodeURIComponent(eventId)}`
  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${conn.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
  const data = (await res.json().catch(() => ({}))) as GoogleCalendarEvent & { error?: { message?: string } }
  if (!res.ok) {
    throw new GoogleApiError(data.error?.message || "Failed to update Google Calendar event", res.status)
  }
  return data
}

export async function deleteGoogleCalendarEvent(
  conn: ActiveGoogleConnection,
  eventId: string,
  calendarIdOverride?: string | null
): Promise<void> {
  const calId = calendarIdOverride || conn.calendarId
  const url = `${GOOGLE_CALENDAR_API}/calendars/${encodeURIComponent(calId)}/events/${encodeURIComponent(eventId)}`
  const res = await fetch(url, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${conn.accessToken}` },
  })
  // 404 or 410 means already deleted on Google side
  if (!res.ok && res.status !== 404 && res.status !== 410) {
    const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } }
    throw new GoogleApiError(data.error?.message || "Failed to delete Google Calendar event", res.status)
  }
}

export async function listGoogleCalendarEvents(
  conn: ActiveGoogleConnection,
  options: { syncToken?: string | null; pageToken?: string; timeMin?: string; timeMax?: string }
): Promise<GoogleEventsListResponse> {
  const params = new URLSearchParams({
    singleEvents: "true",
    maxResults: "250",
  })

  if (options.syncToken) {
    params.set("syncToken", options.syncToken)
  } else {
    if (options.timeMin) params.set("timeMin", options.timeMin)
    if (options.timeMax) params.set("timeMax", options.timeMax)
  }

  if (options.pageToken) {
    params.set("pageToken", options.pageToken)
  }

  const url = `${GOOGLE_CALENDAR_API}/calendars/${encodeURIComponent(conn.calendarId)}/events?${params.toString()}`
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${conn.accessToken}` },
  })
  const data = (await res.json().catch(() => ({}))) as GoogleEventsListResponse & { error?: { message?: string } }
  if (!res.ok) {
    throw new GoogleApiError(data.error?.message || "Failed to list Google Calendar events", res.status)
  }
  return data
}
