"use client"

import React from "react"
import { Calendar, Clock } from "lucide-react"
import { TimetableBlock } from "@/hooks/useDaily"
import { CategoryItem } from "@/hooks/useCategories"
import { getColorStyle } from "@/lib/categoryUtils"

interface DayAgendaSidebarProps {
  selectedDateFormatted: string
  activeTimetableBlocks: TimetableBlock[]
  isLoadingTimetable: boolean
  isErrorTimetable: boolean
  categories: CategoryItem[]
}

export function DayAgendaSidebar({
  selectedDateFormatted,
  activeTimetableBlocks,
  isLoadingTimetable,
  isErrorTimetable,
  categories,
}: DayAgendaSidebarProps): React.JSX.Element {
  return (
    <div className="lg:col-span-4 xl:col-span-3 bento-card p-4 sm:p-6 flex flex-col h-[fit-content] space-y-5 sm:space-y-6">
      <div className="border-b border-border/40 pb-4">
        <h3 className="text-base font-bold text-foreground flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary shrink-0" />
          Day Agenda
        </h3>
        <p className="text-xs text-muted-foreground mt-1 leading-snug">
          {selectedDateFormatted}
        </p>
      </div>

      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          Timeline Schedule
        </h4>

        {isLoadingTimetable ? (
          <div className="space-y-2.5 pt-1 animate-pulse">
            <div className="h-12 w-full bg-muted/25 dark:bg-card/15 rounded-xl border border-border/40" />
            <div className="h-12 w-full bg-muted/25 dark:bg-card/15 rounded-xl border border-border/40" />
          </div>
        ) : isErrorTimetable ? (
          <p className="text-xs text-destructive font-semibold pl-1">
            Error loading schedule
          </p>
        ) : activeTimetableBlocks.length === 0 ? (
          <p className="text-xs text-muted-foreground italic pl-1">
            No schedule blocks configured
          </p>
        ) : (
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {activeTimetableBlocks.map((block) => {
              const blockColor =
                categories.find(
                  (c) => c.name.toLowerCase() === block.category?.toLowerCase()
                )?.color ||
                block.color ||
                "blue"
              const theme = getColorStyle(blockColor)
              return (
                <div
                  key={block.id}
                  className={`flex items-start gap-2.5 border-l-2 pl-2.5 py-1 ${theme.text}`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-xs font-bold opacity-80 flex items-center gap-1">
                      <span>
                        {block.startTime} - {block.endTime}
                      </span>
                    </p>
                    <h5 className="text-xs font-bold text-foreground leading-normal truncate">
                      {block.title}
                    </h5>
                    {block.category && (
                      <span className="text-micro font-bold opacity-75 uppercase tracking-wide">
                        {block.category}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
