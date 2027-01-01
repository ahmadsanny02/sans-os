"use client"

import React, { useState } from "react"
import { parseISO } from "date-fns"
import {
  TimetableBlock,
  useCreateTimetableBlockMutation,
  useDeleteTimetableBlockMutation,
} from "@/hooks/useDaily"
import type { CategoryItem, SubCategoryItem } from "@/hooks/useCategories"
import {
  FlowEntryFields,
  minutesToTime,
  timeToMinutes,
} from "./FlowEntryFields"

export interface TimetableBlockEditFormProps {
  block: TimetableBlock
  siblings: TimetableBlock[]
  categories: CategoryItem[]
  timetableCategories: CategoryItem[]
  subCategories: SubCategoryItem[]
  onSaveBlock: (body: {
    id: string
    dayOfWeek?: number
    startTime?: string
    endTime?: string
    title?: string
    category?: string
    color?: string
    date?: string | null
    isTodo?: boolean
    link?: string
    location?: string | null
    subCategory?: string | null
  }) => Promise<void>
  onCancel: () => void
}

export function TimetableBlockEditForm({
  block,
  siblings,
  categories,
  timetableCategories,
  subCategories,
  onSaveBlock,
  onCancel,
}: TimetableBlockEditFormProps): React.JSX.Element {
  const createBlockMutation = useCreateTimetableBlockMutation()
  const deleteBlockMutation = useDeleteTimetableBlockMutation()

  const initialDuration = (() => {
    try {
      let diff = timeToMinutes(block.endTime) - timeToMinutes(block.startTime)
      if (diff < 0) diff += 24 * 60
      return String(diff)
    } catch {
      return "60"
    }
  })()

  const initialScheduleType: "custom" | "weekly" | "fixed" =
    block.dayOfWeek === -1 ? "fixed" : block.date ? "custom" : "weekly"

  const initialDays =
    initialScheduleType === "weekly"
      ? Array.from(
          new Set(
            (siblings.length > 0 ? siblings : [block]).map((s) => s.dayOfWeek)
          )
        )
      : block.dayOfWeek >= 0
        ? [block.dayOfWeek]
        : [0]

  const initialEntryType: "online" | "offline" =
    block.location && !block.link ? "offline" : "online"

  const [editTitle, setEditTitle] = useState(block.title)
  const [editEntryType, setEditEntryType] = useState<"online" | "offline">(
    initialEntryType
  )
  const [editLink, setEditLink] = useState(block.link || "")
  const [editLocation, setEditLocation] = useState(block.location || "")
  const [editStartTime, setEditStartTime] = useState(block.startTime)
  const [editEndTime, setEditEndTime] = useState(block.endTime)
  const [editDuration, setEditDuration] = useState(initialDuration)
  const [editCategory, setEditCategory] = useState(block.category || "General")
  const [editSubCategory, setEditSubCategory] = useState(
    block.subCategory || ""
  )
  const [editColor, setEditColor] = useState(block.color || "blue")
  const [editIsTodo, setEditIsTodo] = useState(block.isTodo)
  const [editScheduleType, setEditScheduleType] = useState<
    "custom" | "weekly" | "fixed"
  >(initialScheduleType)
  const [editDate, setEditDate] = useState(block.date || "")
  const [editDaysOfWeek, setEditDaysOfWeek] = useState<number[]>(initialDays)

  const handleStartTimeChange = (newVal: string): void => {
    setEditStartTime(newVal)
    const dur = parseInt(editDuration, 10)
    if (!Number.isNaN(dur) && dur > 0) {
      setEditEndTime(minutesToTime(timeToMinutes(newVal) + dur))
    }
  }

  const handleEndTimeChange = (newVal: string): void => {
    setEditEndTime(newVal)
    if (editStartTime) {
      let diff = timeToMinutes(newVal) - timeToMinutes(editStartTime)
      if (diff < 0) diff += 24 * 60
      setEditDuration(String(diff))
    }
  }

  const handleDurationChange = (newVal: string): void => {
    setEditDuration(newVal)
    const dur = parseInt(newVal, 10)
    if (!Number.isNaN(dur) && dur > 0 && editStartTime) {
      setEditEndTime(minutesToTime(timeToMinutes(editStartTime) + dur))
    }
  }

  const handleCategoryChange = (cat: string): void => {
    setEditCategory(cat)
    setEditColor(
      categories.find((c) => c.name.toLowerCase() === cat.toLowerCase())
        ?.color || "blue"
    )
  }

  const isInvalid =
    !editTitle.trim() ||
    editStartTime >= editEndTime ||
    (editScheduleType === "weekly" && editDaysOfWeek.length === 0) ||
    (editScheduleType === "custom" && !editDate)

  const handleSave = async (): Promise<void> => {
    if (isInvalid) return

    let finalDayOfWeek = -1
    let finalDate: string | null = null

    if (editScheduleType === "fixed") {
      finalDayOfWeek = -1
      finalDate = null
    } else if (editScheduleType === "weekly") {
      finalDayOfWeek = editDaysOfWeek[0]
      finalDate = null
    } else {
      finalDayOfWeek = parseISO(editDate).getDay()
      finalDate = editDate
    }

    const finalLink = editEntryType === "online" ? editLink.trim() : ""
    const finalLocation =
      editEntryType === "offline" ? editLocation.trim() || null : null

    await onSaveBlock({
      id: block.id,
      title: editTitle.trim(),
      link: finalLink,
      location: finalLocation,
      category: editCategory,
      color: editColor,
      startTime: editStartTime,
      endTime: editEndTime,
      isTodo: editIsTodo,
      dayOfWeek: finalDayOfWeek,
      date: finalDate,
      subCategory: editSubCategory || null,
    })

    if (editScheduleType === "weekly") {
      const otherSiblings = siblings.filter((s) => s.id !== block.id)
      const remainingDays = editDaysOfWeek.slice(1)

      for (const sib of otherSiblings) {
        if (remainingDays.includes(sib.dayOfWeek)) {
          await onSaveBlock({
            id: sib.id,
            title: editTitle.trim(),
            link: finalLink,
            location: finalLocation,
            category: editCategory,
            color: editColor,
            startTime: editStartTime,
            endTime: editEndTime,
            isTodo: editIsTodo,
            dayOfWeek: sib.dayOfWeek,
            date: null,
            subCategory: editSubCategory || null,
          })
        } else {
          await deleteBlockMutation.mutateAsync(sib.id)
        }
      }

      const existingOtherDays = new Set(otherSiblings.map((s) => s.dayOfWeek))
      const daysToCreate = remainingDays.filter((d) => !existingOtherDays.has(d))
      for (const extraDay of daysToCreate) {
        await createBlockMutation.mutateAsync({
          dayOfWeek: extraDay,
          startTime: editStartTime,
          endTime: editEndTime,
          title: editTitle.trim(),
          category: editCategory,
          subCategory: editSubCategory || null,
          color: editColor,
          date: undefined,
          isTodo: editIsTodo,
          link: finalLink || undefined,
          location: finalLocation,
          subSchedules: block.subSchedules?.map((s) => ({
            title: s.title,
            startTime: s.startTime || undefined,
            endTime: s.endTime || undefined,
          })),
        })
      }
    }

    onCancel()
  }

  return (
    <div className="border border-border/60 bg-card/45 dark:bg-card/20 rounded-2xl p-5 shadow-sm backdrop-blur-md space-y-5">
      <div className="text-xs font-bold text-muted-foreground">
        Edit Schedule Block
      </div>

      <FlowEntryFields
        idPrefix={`edit-block-${block.id}`}
        date={editDate}
        setDate={setEditDate}
        startTime={editStartTime}
        setStartTime={handleStartTimeChange}
        endTime={editEndTime}
        setEndTime={handleEndTimeChange}
        duration={editDuration}
        setDuration={handleDurationChange}
        title={editTitle}
        setTitle={setEditTitle}
        entryType={editEntryType}
        setEntryType={setEditEntryType}
        link={editLink}
        setLink={setEditLink}
        location={editLocation}
        setLocation={setEditLocation}
        category={editCategory}
        setCategory={handleCategoryChange}
        subCategory={editSubCategory}
        setSubCategory={setEditSubCategory}
        scheduleType={editScheduleType}
        setScheduleType={setEditScheduleType}
        isTodo={editIsTodo}
        setIsTodo={setEditIsTodo}
        daysOfWeek={editDaysOfWeek}
        setDaysOfWeek={setEditDaysOfWeek}
        categories={categories}
        flowCategories={timetableCategories}
        subCategories={subCategories}
      />

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary/35 px-4 py-2 text-xs font-semibold text-muted-foreground shadow-sm transition-all hover:bg-secondary/60 hover:text-foreground hover:scale-[1.02] active:scale-95 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isInvalid}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          Save Changes
        </button>
      </div>
    </div>
  )
}
