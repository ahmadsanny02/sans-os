import { NextResponse } from "next/server"
import { apiError } from "@/lib/apiError"
import { db } from "@/lib/db"
import { timetableSubSchedules, timetableBlocks } from "@/types/schema"
import { eq, and } from "drizzle-orm"
import { createServerSupabaseClient } from "@/lib/supabase/server"

const TIME_REGEX = /^\d{2}:\d{2}(:\d{2})?$/
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { timetableBlockId, title, startTime, endTime } = body

    if (!timetableBlockId || typeof title !== "string" || !title.trim()) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (
      (startTime && !TIME_REGEX.test(String(startTime))) ||
      (endTime && !TIME_REGEX.test(String(endTime)))
    ) {
      return NextResponse.json({ error: "Invalid time format" }, { status: 400 })
    }

    // Verify timetable block ownership
    const [block] = await db
      .select({ id: timetableBlocks.id })
      .from(timetableBlocks)
      .where(and(eq(timetableBlocks.id, timetableBlockId), eq(timetableBlocks.userId, user.id)))
      .limit(1)

    if (!block) {
      return NextResponse.json({ error: "Timetable block not found or unauthorized" }, { status: 404 })
    }

    const [newSubSchedule] = await db
      .insert(timetableSubSchedules)
      .values({
        userId: user.id,
        timetableBlockId,
        title: title.trim(),
        startTime: startTime || null,
        endTime: endTime || null,
        completed: false,
      })
      .returning()

    return NextResponse.json(newSubSchedule)
  } catch (error) {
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

    const body = await request.json()
    const { id, title, startTime, endTime, completed, date } = body

    if (!id) {
      return NextResponse.json({ error: "Missing sub-schedule ID" }, { status: 400 })
    }

    const updateData: Partial<typeof timetableSubSchedules.$inferInsert> = {}
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 })
      }
      updateData.title = title.trim()
    }
    if (startTime !== undefined) {
      if (startTime && !TIME_REGEX.test(String(startTime))) {
        return NextResponse.json({ error: "Invalid startTime format" }, { status: 400 })
      }
      updateData.startTime = startTime || null
    }
    if (endTime !== undefined) {
      if (endTime && !TIME_REGEX.test(String(endTime))) {
        return NextResponse.json({ error: "Invalid endTime format" }, { status: 400 })
      }
      updateData.endTime = endTime || null
    }
    if (completed !== undefined) {
      if (date && !DATE_REGEX.test(String(date))) {
        return NextResponse.json({ error: "Invalid date format (YYYY-MM-DD)" }, { status: 400 })
      }
      updateData.completed = completed
      const now = new Date()
      const defaultDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
      updateData.completedDate = completed ? (date || defaultDate) : null
    }

    const [updated] = await db
      .update(timetableSubSchedules)
      .set(updateData)
      .where(and(eq(timetableSubSchedules.id, id), eq(timetableSubSchedules.userId, user.id)))
      .returning()

    if (!updated) {
      return NextResponse.json({ error: "Sub-schedule not found" }, { status: 404 })
    }

    return NextResponse.json(updated)
  } catch (error) {
    return apiError(error)
  }
}

export async function DELETE(request: Request): Promise<NextResponse> {
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Missing sub-schedule ID" }, { status: 400 })
    }

    const [deleted] = await db
      .delete(timetableSubSchedules)
      .where(and(eq(timetableSubSchedules.id, id), eq(timetableSubSchedules.userId, user.id)))
      .returning()

    if (!deleted) {
      return NextResponse.json({ error: "Sub-schedule not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError(error)
  }
}
