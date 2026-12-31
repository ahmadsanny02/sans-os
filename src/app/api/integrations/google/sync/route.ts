import { NextResponse } from "next/server"
import { apiError } from "@/lib/apiError"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { syncGoogleCalendar } from "@/lib/google-calendar/sync"

export async function POST(): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const summary = await syncGoogleCalendar(user.id)
    return NextResponse.json({ success: true, ...summary })
  } catch (error) {
    return apiError(error)
  }
}
