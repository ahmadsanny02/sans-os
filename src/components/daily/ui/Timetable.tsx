"use client"

import React, { useState } from "react"
import type { TimetableBlock } from "@/hooks/useDaily"
import { CalendarRange, Plus, RefreshCw } from "lucide-react"
import { useCategories } from "@/hooks/useCategories"
import { isCategoryInModule, getColorStyle } from "@/lib/categoryUtils"
import { TimetableBlockEditForm } from "./TimetableBlockEditForm"
import { TimetableBlockCard } from "./TimetableBlockCard"

function calculateDuration(start: string, end: string): string {
  try {
    const [startH, startM] = start.split(":").map(Number)
    const [endH, endM] = end.split(":").map(Number)
    let diffMins = endH * 60 + endM - (startH * 60 + startM)
    if (diffMins < 0) diffMins += 24 * 60
    const hours = Math.floor(diffMins / 60)
    const mins = diffMins % 60
    return `${hours > 0 ? `${hours}h ` : ""}${mins > 0 ? `${mins}m` : ""}`.trim() || "0m"
  } catch {
    return ""
  }
}

export interface TimetableProps {
  isLoading: boolean
  isError: boolean
  handleDeleteBlock: (id: string) => Promise<void>
  handleUpdateBlock: (body: {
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
  activeDayBlocks: TimetableBlock[]
  timetableList?: TimetableBlock[]
  isViewingToday?: boolean
  currentTimeStr?: string
  googleConnected?: boolean
  isSyncingGoogle?: boolean
  onSyncGoogle?: () => void
  showAddForm?: boolean
  onToggleAddForm?: () => void
  addFormContent?: React.ReactNode
}

export function Timetable({
  isLoading,
  isError,
  handleDeleteBlock,
  handleUpdateBlock,
  activeDayBlocks,
  timetableList = [],
  isViewingToday = false,
  currentTimeStr = "",
  googleConnected = false,
  isSyncingGoogle = false,
  onSyncGoogle,
  showAddForm = false,
  onToggleAddForm,
  addFormContent,
}: TimetableProps): React.JSX.Element {
  const [editingId, setEditingId] = useState<string | null>(null)
  const { categories, subCategories } = useCategories()
  const timetableCategories = categories.filter((c) => isCategoryInModule(c.module, "timetable"))

  const findWeeklySiblings = (block: TimetableBlock): TimetableBlock[] => {
    if (block.date || block.dayOfWeek < 0) return [block]
    const sourceList = timetableList.length > 0 ? timetableList : activeDayBlocks
    const matched = sourceList.filter(
      (b) =>
        !b.date &&
        b.dayOfWeek >= 0 &&
        b.title === block.title &&
        b.startTime === block.startTime &&
        b.endTime === block.endTime &&
        (b.category || "General") === (block.category || "General")
    )
    return matched.length > 0 ? matched : [block]
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Timetable Schedule
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Flexible schedule blocks for today
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {googleConnected && onSyncGoogle && (
            <button
              type="button"
              onClick={onSyncGoogle}
              disabled={isSyncingGoogle}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border/60 bg-secondary/40 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary/70 transition-all disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              title="Sync with Google Calendar"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-primary ${isSyncingGoogle ? "animate-spin" : ""}`}
              />
              <span>{isSyncingGoogle ? "Syncing..." : "Sync Google"}</span>
            </button>
          )}
          {onToggleAddForm && (
            <button
              type="button"
              onClick={onToggleAddForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-primary-foreground" />
              <span>{showAddForm ? "Cancel" : "Add Schedule"}</span>
            </button>
          )}
        </div>
      </div>

      {showAddForm && addFormContent && (
        <div className="animate-in slide-in-from-top-3 duration-200">
          {addFormContent}
        </div>
      )}

      <div className="relative mt-2">
        {isLoading ? (
          <div className="relative border-l border-border/40 pl-6 space-y-6">
            <div className="relative">
              <span className="absolute -left-[30px] top-1.5 flex h-3 w-3 rounded-full border-2 border-background bg-muted animate-pulse" />
              <div className="h-16 w-full bg-muted/20 animate-pulse rounded-xl border border-border/40" />
            </div>
            <div className="relative">
              <span className="absolute -left-[30px] top-1.5 flex h-3 w-3 rounded-full border-2 border-background bg-muted animate-pulse" />
              <div className="h-16 w-full bg-muted/20 animate-pulse rounded-xl border border-border/40" />
            </div>
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-sm text-destructive font-semibold">
            Error loading timetable. Please check database configuration.
          </div>
        ) : activeDayBlocks.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground flex flex-col items-center justify-center gap-2">
            <CalendarRange className="h-10 w-10 text-muted-foreground/50" />
            <span>No events scheduled for this day of week.</span>
          </div>
        ) : (
          <div className="relative border-l border-border/40 pl-5 sm:pl-6 space-y-4 sm:space-y-6">
            {activeDayBlocks.map((block) => {
              const blockColor =
                categories.find((c) => c.name.toLowerCase() === block.category?.toLowerCase())
                  ?.color || block.color
              const theme = getColorStyle(blockColor)
              const duration = calculateDuration(block.startTime, block.endTime)
              const isPassed =
                isViewingToday && Boolean(currentTimeStr) && block.endTime <= currentTimeStr

              return (
                <div key={block.id} className="relative group">
                  <div
                    className={`absolute -left-[27px] sm:-left-[31px] top-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4 rounded-full border-2 border-background transition-opacity ${theme.dotClass} ${
                      isPassed ? "opacity-40 grayscale" : ""
                    }`}
                  />

                  {editingId === block.id ? (
                    <TimetableBlockEditForm
                      block={block}
                      siblings={findWeeklySiblings(block)}
                      categories={categories}
                      timetableCategories={timetableCategories}
                      subCategories={subCategories}
                      onSaveBlock={handleUpdateBlock}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <TimetableBlockCard
                      block={block}
                      duration={duration}
                      theme={theme}
                      isPassed={isPassed}
                      onEdit={() => setEditingId(block.id)}
                      onDelete={() => handleDeleteBlock(block.id)}
                    />
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
