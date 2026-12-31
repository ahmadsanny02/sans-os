import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { buildGoogleAuthUrl } from "@/lib/google-calendar/client"

const STATE_COOKIE = "google_oauth_state"

export async function GET(request: Request): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const state = crypto.randomBytes(24).toString("hex")
    const authUrl = buildGoogleAuthUrl(state)

    const response = NextResponse.redirect(authUrl)
    response.cookies.set(STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 10, // 10 minutes
      path: "/",
    })
    return response
  } catch (error) {
    const redirectUrl = new URL("/settings?tab=integrations&google=config_error", request.url)
    return NextResponse.redirect(redirectUrl)
  }
}
