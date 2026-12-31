import { NextResponse } from "next/server"
import { apiError } from "@/lib/apiError"
import { db } from "@/lib/db"
import { googleCalendarConnections } from "@/types/schema"
import { eq } from "drizzle-orm"
import { createServerSupabaseClient } from "@/lib/supabase/server"

export async function GET(): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const isConfigured = Boolean(
      process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET &&
        process.env.GOOGLE_REDIRECT_URI &&
        process.env.GOOGLE_TOKEN_ENCRYPTION_KEY
    )

    const [conn] = await db
      .select({
        googleEmail: googleCalendarConnections.googleEmail,
        calendarId: googleCalendarConnections.calendarId,
        timeZone: googleCalendarConnections.timeZone,
        lastSyncedAt: googleCalendarConnections.lastSyncedAt,
      })
      .from(googleCalendarConnections)
      .where(eq(googleCalendarConnections.userId, user.id))
      .limit(1)

    if (!conn) {
      return NextResponse.json({
        connected: false,
        isConfigured,
        googleEmail: null,
        calendarId: "primary",
        timeZone: "Asia/Jakarta",
        lastSyncedAt: null,
      })
    }

    return NextResponse.json({
      connected: true,
      isConfigured,
      googleEmail: conn.googleEmail,
      calendarId: conn.calendarId,
      timeZone: conn.timeZone,
      lastSyncedAt: conn.lastSyncedAt ? conn.lastSyncedAt.toISOString() : null,
    })
  } catch (error) {
    const pgCode = (error as { cause?: { code?: string }; code?: string } | null)?.cause?.code ??
      (error as { code?: string } | null)?.code
    if (pgCode === "42P01") {
      return NextResponse.json(
        { error: "Tabel google_calendar_connections belum ada di database. Jalankan `npm run db:push` terlebih dahulu." },
        { status: 503 }
      )
    }
    return apiError(error)
  }
}

export async function PATCH(request: Request): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = (await request.json()) as { timeZone?: string }
    const timeZone = body.timeZone?.trim()
    if (!timeZone) {
      return NextResponse.json({ error: "timeZone is required" }, { status: 400 })
    }

    // Validate IANA timezone
    try {
      Intl.DateTimeFormat(undefined, { timeZone })
    } catch {
      return NextResponse.json({ error: "Invalid IANA timeZone" }, { status: 400 })
    }

    const [updated] = await db
      .update(googleCalendarConnections)
      .set({ timeZone, updatedAt: new Date() })
      .where(eq(googleCalendarConnections.userId, user.id))
      .returning({
        timeZone: googleCalendarConnections.timeZone,
      })

    if (!updated) {
      return NextResponse.json({ error: "Google Calendar is not connected" }, { status: 404 })
    }

    return NextResponse.json({ success: true, timeZone: updated.timeZone })
  } catch (error) {
    const pgCode = (error as { cause?: { code?: string }; code?: string } | null)?.cause?.code ??
      (error as { code?: string } | null)?.code
    if (pgCode === "42P01") {
      return NextResponse.json(
        { error: "Tabel google_calendar_connections belum ada di database. Jalankan `npm run db:push` terlebih dahulu." },
        { status: 503 }
      )
    }
    return apiError(error)
  }
}
