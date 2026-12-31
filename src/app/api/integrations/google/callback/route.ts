import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { googleCalendarConnections } from "@/types/schema"
import { eq } from "drizzle-orm"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { encryptToken } from "@/lib/google-calendar/crypto"
import { exchangeCodeForTokens, fetchGoogleUserEmail } from "@/lib/google-calendar/client"
import { syncGoogleCalendar } from "@/lib/google-calendar/sync"
import { logger } from "@/lib/logger"

const STATE_COOKIE = "google_oauth_state"

export async function GET(request: NextRequest): Promise<NextResponse> {
  const settingsUrl = new URL("/settings?tab=integrations", request.url)

  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url))
    }

    const { searchParams } = new URL(request.url)
    const errorParam = searchParams.get("error")
    const code = searchParams.get("code")
    const state = searchParams.get("state")
    const storedState = request.cookies.get(STATE_COOKIE)?.value

    if (errorParam || !code || !state || !storedState || state !== storedState) {
      settingsUrl.searchParams.set("google", "error")
      const failRes = NextResponse.redirect(settingsUrl)
      failRes.cookies.delete(STATE_COOKIE)
      return failRes
    }

    const tokens = await exchangeCodeForTokens(code)
    const googleEmail = await fetchGoogleUserEmail(tokens.access_token)
    const tokenExpiresAt = new Date(Date.now() + (tokens.expires_in || 3600) * 1000)

    const [existing] = await db
      .select()
      .from(googleCalendarConnections)
      .where(eq(googleCalendarConnections.userId, user.id))
      .limit(1)

    const refreshTokenEnc = tokens.refresh_token
      ? encryptToken(tokens.refresh_token)
      : existing?.refreshTokenEnc

    if (!refreshTokenEnc) {
      settingsUrl.searchParams.set("google", "no_refresh_token")
      const failRes = NextResponse.redirect(settingsUrl)
      failRes.cookies.delete(STATE_COOKIE)
      return failRes
    }

    await db
      .insert(googleCalendarConnections)
      .values({
        userId: user.id,
        googleEmail,
        calendarId: "primary",
        timeZone: existing?.timeZone || "Asia/Jakarta",
        accessTokenEnc: encryptToken(tokens.access_token),
        refreshTokenEnc,
        tokenExpiresAt,
        syncToken: null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: googleCalendarConnections.userId,
        set: {
          googleEmail,
          accessTokenEnc: encryptToken(tokens.access_token),
          refreshTokenEnc,
          tokenExpiresAt,
          syncToken: null,
          updatedAt: new Date(),
        },
      })

    // Trigger initial two-way sync best-effort
    try {
      await syncGoogleCalendar(user.id)
    } catch (syncErr) {
      logger.error("Initial Google Calendar sync failed:", syncErr)
    }

    settingsUrl.searchParams.set("google", "connected")
    const response = NextResponse.redirect(settingsUrl)
    response.cookies.delete(STATE_COOKIE)
    return response
  } catch (error) {
    logger.error("Google OAuth callback error:", error)
    settingsUrl.searchParams.set("google", "error")
    const response = NextResponse.redirect(settingsUrl)
    response.cookies.delete(STATE_COOKIE)
    return response
  }
}
