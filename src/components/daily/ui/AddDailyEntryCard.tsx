"use client"

import React from "react"
import { Plus, Loader2, AlertCircle, Trash2 } from "lucide-react"
import { useCategories } from "@/hooks/useCategories"
import { isCategoryInModule } from "@/lib/categoryUtils"
import type { ExtraDailyFlowRow } from "@/hooks/useDailyPage"
import {
  FlowEntryFields,
  timeToMinutes,
  minutesToTime,
} from "./FlowEntryFields"

export interface AddDailyEntryCardProps {
  entryTitle: string
  setEntryTitle: (t: string) => void
  entryType: "online" | "offline"
  setEntryType: (t: "online" | "offline") => void
  entryLink: string
  setEntryLink: (t: string) => void
  entryLocation: string
  setEntryLocation: (t: string) => void
  entryCategory: string
  setEntryCategory: (c: string) => void
  entrySubCategory: string
  setEntrySubCategory: (c: string) => void
  combinedErrorMsg: string | null
  isPendingCombined: boolean
  handleAddDailyEntry: (
    e: React.FormEvent,
    overrideData?: {
      title?: string
      link?: string
      location?: string
      extraRows?: ExtraDailyFlowRow[]
    }
  ) => Promise<boolean>
  timetableStartTime: string
  setTimetableStartTime: (t: string) => void
  timetableEndTime: string
  setTimetableEndTime: (t: string) => void
  timetableDuration: string
  setTimetableDuration: (t: string) => void
  timetableIsTodo: boolean
  setTimetableIsTodo: (t: boolean) => void
  timetableScheduleType: "custom" | "weekly" | "fixed"
  setTimetableScheduleType: (t: "custom" | "weekly" | "fixed") => void
  chooseDate: string
  setChooseDate: (d: string) => void
  timetableDayOfWeek?: number
  setTimetableDayOfWeek?: (w: number) => void
  timetableDaysOfWeek?: number[]
  setTimetableDaysOfWeek?: (days: number[]) => void
  onClose?: () => void
}

export function AddDailyEntryCard({
  entryTitle,
  setEntryTitle,
  entryType,
  setEntryType,
  entryLink,
  setEntryLink,
  entryLocation,
  setEntryLocation,
  entryCategory,
  setEntryCategory,
  entrySubCategory,
  setEntrySubCategory,
  combinedErrorMsg,
  isPendingCombined,
  handleAddDailyEntry,
  timetableStartTime,
  setTimetableStartTime,
  timetableEndTime,
  setTimetableEndTime,
  timetableDuration,
  setTimetableDuration,
  timetableIsTodo,
  setTimetableIsTodo,
  timetableScheduleType,
  setTimetableScheduleType,
  chooseDate,
  setChooseDate,
  timetableDayOfWeek,
  setTimetableDayOfWeek,
  timetableDaysOfWeek,
  setTimetableDaysOfWeek,
  onClose,
}: AddDailyEntryCardProps): React.JSX.Element {
  const { categories, subCategories } = useCategories()
  const flowCategories = categories.filter((c) =>
    isCategoryInModule(c.module, "timetable")
  )
  const [extraDailyRows, setExtraDailyRows] = React.useState<
    ExtraDailyFlowRow[]
  >([])

  const primaryDaysOfWeek =
    timetableDaysOfWeek ??
    (timetableDayOfWeek !== undefined ? [timetableDayOfWeek] : [1])

  const updateExtraRow = (
    id: string,
    patch: Partial<ExtraDailyFlowRow>
  ): void => {
    setExtraDailyRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    )
  }

  const handleAddAnotherRow = (): void => {
    const lastRow = extraDailyRows[extraDailyRows.length - 1]
    const nextStart = lastRow ? lastRow.endTime : timetableEndTime
    const nextDur = 60
    const nextEnd = minutesToTime(timeToMinutes(nextStart) + nextDur)

    setExtraDailyRows((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        date: lastRow ? lastRow.date : chooseDate,
        startTime: nextStart,
        endTime: nextEnd,
        duration: String(nextDur),
        title: "",
        entryType,
        link: "",
        location: "",
        category: entryCategory,
        subCategory: entrySubCategory,
        scheduleType: timetableScheduleType,
        isTodo: timetableIsTodo,
        daysOfWeek: [...primaryDaysOfWeek],
      },
    ])
  }

  const handleDailyBatchSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!entryTitle.trim()) return

    const saved = await handleAddDailyEntry(e, {
      title: entryTitle,
      link: entryLink,
      location: entryLocation,
      extraRows: extraDailyRows,
    })
    if (saved) setExtraDailyRows([])
  }

  const hasInvalidExtraRow = extraDailyRows.some(
    (row) =>
      !row.title.trim() ||
      (row.scheduleType === "weekly" && row.daysOfWeek.length === 0)
  )

  return (
    <div className="border border-border bg-card/45 dark:bg-card/20 rounded-2xl p-4 sm:p-6 shadow-sm backdrop-blur-md max-h-[85vh] overflow-y-auto">
      <div className="flex items-center gap-2 mb-5">
        <div className="p-2 rounded-xl bg-primary/10 text-primary">
          <Plus className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-bold tracking-tight text-foreground">
            Add Timetable Schedule
          </h3>
          <p className="text-xs text-muted-foreground">
            Plan time blocks, recurring schedules, or online/offline sessions
          </p>
        </div>
      </div>

      <form onSubmit={handleDailyBatchSubmit} className="space-y-5">
        <FlowEntryFields
          idPrefix="primary"
          date={chooseDate}
          setDate={setChooseDate}
          startTime={timetableStartTime}
          setStartTime={setTimetableStartTime}
          endTime={timetableEndTime}
          setEndTime={setTimetableEndTime}
          duration={timetableDuration}
          setDuration={setTimetableDuration}
          title={entryTitle}
          setTitle={setEntryTitle}
          entryType={entryType}
          setEntryType={setEntryType}
          link={entryLink}
          setLink={setEntryLink}
          location={entryLocation}
          setLocation={setEntryLocation}
          category={entryCategory}
          setCategory={setEntryCategory}
          subCategory={entrySubCategory}
          setSubCategory={setEntrySubCategory}
          scheduleType={timetableScheduleType}
          setScheduleType={setTimetableScheduleType}
          isTodo={timetableIsTodo}
          setIsTodo={setTimetableIsTodo}
          daysOfWeek={primaryDaysOfWeek}
          setDaysOfWeek={(days) => {
            setTimetableDaysOfWeek?.(days)
            if (days.length > 0) setTimetableDayOfWeek?.(days[0])
          }}
          categories={categories}
          flowCategories={flowCategories}
          subCategories={subCategories}
        />

        {extraDailyRows.map((row, idx) => (
          <div
            key={row.id}
            className="p-4 space-y-4 duration-200 border rounded-2xl border-border/70 bg-secondary/15 sm:p-5 animate-in fade-in"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border/40">
              <span className="text-xs font-extrabold tracking-wider uppercase text-primary">
                Schedule Item #{idx + 2}
              </span>
              <button
                type="button"
                onClick={() =>
                  setExtraDailyRows((prev) =>
                    prev.filter((r) => r.id !== row.id)
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive hover:bg-destructive/20 transition-all cursor-pointer"
                aria-label={`Remove Schedule Item #${idx + 2}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            </div>

            <FlowEntryFields
              idPrefix={`extra-${row.id}`}
              date={row.date}
              setDate={(v) => updateExtraRow(row.id, { date: v })}
              startTime={row.startTime}
              setStartTime={(newVal) => {
                const dur = parseInt(row.duration, 10)
                const nextEnd =
                  !Number.isNaN(dur) && dur > 0
                    ? minutesToTime(timeToMinutes(newVal) + dur)
                    : row.endTime
                updateExtraRow(row.id, { startTime: newVal, endTime: nextEnd })
              }}
              endTime={row.endTime}
              setEndTime={(newVal) => {
                let diff = timeToMinutes(newVal) - timeToMinutes(row.startTime)
                if (diff < 0) diff += 24 * 60
                updateExtraRow(row.id, {
                  endTime: newVal,
                  duration: String(diff),
                })
              }}
              duration={row.duration}
              setDuration={(newVal) => {
                const dur = parseInt(newVal, 10)
                const nextEnd =
                  !Number.isNaN(dur) && dur > 0 && row.startTime
                    ? minutesToTime(timeToMinutes(row.startTime) + dur)
                    : row.endTime
                updateExtraRow(row.id, { duration: newVal, endTime: nextEnd })
              }}
              title={row.title}
              setTitle={(v) => updateExtraRow(row.id, { title: v })}
              entryType={row.entryType}
              setEntryType={(v) => updateExtraRow(row.id, { entryType: v })}
              link={row.link}
              setLink={(v) => updateExtraRow(row.id, { link: v })}
              location={row.location}
              setLocation={(v) => updateExtraRow(row.id, { location: v })}
              category={row.category}
              setCategory={(v) => updateExtraRow(row.id, { category: v })}
              subCategory={row.subCategory}
              setSubCategory={(v) => updateExtraRow(row.id, { subCategory: v })}
              scheduleType={row.scheduleType}
              setScheduleType={(v) =>
                updateExtraRow(row.id, { scheduleType: v })
              }
              isTodo={row.isTodo}
              setIsTodo={(v) => updateExtraRow(row.id, { isTodo: v })}
              daysOfWeek={row.daysOfWeek}
              setDaysOfWeek={(days) =>
                updateExtraRow(row.id, { daysOfWeek: days })
              }
              categories={categories}
              flowCategories={flowCategories}
              subCategories={subCategories}
            />
          </div>
        ))}

        <div className="pt-1 border-t border-dashed border-border/50">
          <button
            type="button"
            onClick={handleAddAnotherRow}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Another Schedule</span>
          </button>
        </div>

        {combinedErrorMsg && (
          <p className="flex items-center gap-1 text-xs font-semibold text-destructive">
            <AlertCircle className="h-3.5 w-3.5" />
            {combinedErrorMsg}
          </p>
        )}

        <div className="sticky bottom-0 z-20 flex items-center justify-end gap-3 px-4 py-3 mt-2 -mx-4 -mb-4 border-t sm:-mx-6 sm:-mb-6 border-border/40 backdrop-blur-md sm:relative sm:bottom-auto sm:z-auto sm:mx-0 sm:mb-0 sm:mt-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:pt-2 sm:backdrop-blur-none">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary/35 px-5 py-2.5 text-xs font-semibold text-muted-foreground shadow-sm transition-all hover:bg-secondary/60 hover:text-foreground hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={
              isPendingCombined ||
              !entryTitle.trim() ||
              (timetableScheduleType === "weekly" &&
                primaryDaysOfWeek.length === 0) ||
              hasInvalidExtraRow
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            {isPendingCombined ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin animate-duration-1000" />
                <span>Saving schedule...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Add to Schedule</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
