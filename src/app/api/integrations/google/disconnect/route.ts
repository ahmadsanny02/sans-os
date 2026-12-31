import { NextResponse } from "next/server"
import { apiError } from "@/lib/apiError"
import { db } from "@/lib/db"
import { googleCalendarConnections } from "@/types/schema"
import { eq } from "drizzle-orm"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { decryptToken } from "@/lib/google-calendar/crypto"
import { revokeGoogleToken } from "@/lib/google-calendar/client"

export async function POST(): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const [deleted] = await db
      .delete(googleCalendarConnections)
      .where(eq(googleCalendarConnections.userId, user.id))
      .returning()

    if (deleted?.refreshTokenEnc) {
      try {
        await revokeGoogleToken(decryptToken(deleted.refreshTokenEnc))
      } catch {
        // Best-effort revoke
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError(error)
  }
}
