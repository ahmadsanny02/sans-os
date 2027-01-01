"use client"

import React from "react"
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
} from "date-fns"
import { TimetableBlock } from "@/hooks/useDaily"
import { AlertCircle } from "lucide-react"
import { useCategories } from "@/hooks/useCategories"
import { getColorStyle } from "@/lib/categoryUtils"
import { useWorkspaceStore } from "@/store/workspaceStore"

interface CalendarMonthGridProps {
  currentMonth: Date
  selectedDate: string
  onSelectDate: (date: string) => void
  timetableList: TimetableBlock[]
  isLoading: boolean
  isError: boolean
}

export function CalendarMonthGrid({
  currentMonth,
  selectedDate,
  onSelectDate,
  timetableList,
  isLoading,
  isError,
}: CalendarMonthGridProps): React.JSX.Element {
  const { categories } = useCategories({ includeSubCategories: false })
  const startOfWeekConfig = useWorkspaceStore(
    (state) => state.userConfig.startOfWeek
  )
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const gridStart = startOfWeek(monthStart, {
    weekStartsOn: startOfWeekConfig as 0 | 1 | 6,
  })
  const gridEnd = endOfWeek(monthEnd, {
    weekStartsOn: startOfWeekConfig as 0 | 1 | 6,
  })

  const weekdays =
    startOfWeekConfig === 1
      ? [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ]
      : [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ]

  const gridStartMs = gridStart.getTime()
  const gridEndMs = gridEnd.getTime()
  const daysGrid = React.useMemo(
    () =>
      eachDayOfInterval({
        start: new Date(gridStartMs),
        end: new Date(gridEndMs),
      }),
    [gridStartMs, gridEndMs]
  )
  const parsedSelectedDate = React.useMemo(
    () => parseISO(selectedDate),
    [selectedDate]
  )

  return (
    <div className="space-y-4">
      {isError && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs font-semibold text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0 transition-transform duration-200 hover:scale-110" />
          <span>Error loading calendar contents. Please try refreshing.</span>
        </div>
      )}

      <div className="bento-card">
        <div className="grid grid-cols-7 border-b border-border/40 bg-secondary/40 text-center py-3 text-xs font-bold text-muted-foreground tracking-wider uppercase select-none">
          {weekdays.map((day) => (
            <div key={day} className="truncate px-1">
              <span className="hidden sm:inline">{day}</span>
              <span className="sm:hidden">{day.slice(0, 2)}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 bg-border/30 gap-[1px]">
          {daysGrid.map((day, idx) => {
            const dateStr = format(day, "yyyy-MM-dd")
            const isSel = isSameDay(day, parsedSelectedDate)
            const isCurrMonth = isSameMonth(day, currentMonth)
            const isTday = isToday(day)

            const activeTimetables = timetableList
              .filter((block) => block.date === dateStr)
              .sort((a, b) => a.startTime.localeCompare(b.startTime))

            const visibleItems = activeTimetables.slice(0, 3)
            const remainingCount = activeTimetables.length - 3

            return (
              <div
                key={idx}
                onClick={() => onSelectDate(dateStr)}
                role="button"
                tabIndex={0}
                aria-label={format(day, "EEEE, MMMM d, yyyy")}
                aria-pressed={isSel}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    onSelectDate(dateStr)
                  }
                }}
                className={`outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset min-h-[75px] sm:min-h-[110px] md:min-h-[130px] bg-card p-1.5 sm:p-2.5 flex flex-col justify-between hover:bg-muted/40 transition-colors cursor-pointer select-none relative group ${
                  !isCurrMonth
                    ? "opacity-35 hover:opacity-60 bg-secondary/10"
                    : ""
                } ${isSel ? "ring-2 ring-primary ring-inset z-10" : ""}`}
              >
                <div className="flex justify-between items-start">
                  <span
                    className={`text-xs md:text-sm font-bold w-6 h-6 flex items-center justify-center rounded-full transition-all ${
                      isSel
                        ? "bg-primary text-primary-foreground shadow-sm font-extrabold shadow-glow"
                        : isTday
                          ? "border border-primary/50 text-primary font-bold"
                          : "text-muted-foreground group-hover:text-foreground"
                    }`}
                  >
                    {format(day, "d")}
                  </span>
                  {isTday && !isSel && (
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mr-1 mt-1.5 animate-pulse" />
                  )}
                </div>

                <div className="flex-1 mt-2 space-y-1 overflow-hidden flex flex-col justify-end">
                  {isLoading ? (
                    <div className="space-y-1.5 pt-1">
                      <div className="h-2 w-11/12 bg-muted/60 rounded animate-pulse" />
                      <div className="h-2 w-8/12 bg-muted/60 rounded animate-pulse" />
                    </div>
                  ) : (
                    <>
                      <div className="hidden sm:block space-y-1">
                        {visibleItems.map((block) => {
                          const blockColor =
                            categories.find(
                              (c) =>
                                c.name.toLowerCase() ===
                                block.category?.toLowerCase()
                            )?.color ||
                            block.color ||
                            "blue"
                          const theme = getColorStyle(blockColor)
                          return (
                            <div
                              key={block.id}
                              className={`text-label md:text-micro font-bold px-2 py-1 rounded border truncate flex items-center gap-1 ${theme.badgeBg}`}
                            >
                              <span className="shrink-0 text-label opacity-75">
                                {block.startTime}
                              </span>
                              <span className="truncate">{block.title}</span>
                            </div>
                          )
                        })}

                        {remainingCount > 0 && (
                          <div className="text-label font-bold text-muted-foreground pl-1.5">
                            + {remainingCount} more
                          </div>
                        )}
                      </div>

                      <div className="flex sm:hidden flex-wrap gap-1.5 justify-center items-center mt-auto">
                        {activeTimetables.map((block) => {
                          const blockColor =
                            categories.find(
                              (c) =>
                                c.name.toLowerCase() ===
                                block.category?.toLowerCase()
                            )?.color ||
                            block.color ||
                            "blue"
                          const dotColorClass =
                            getColorStyle(blockColor).dotClass
                          return (
                            <span
                              key={block.id}
                              className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColorClass}`}
                              title={`${block.startTime} - ${block.title}`}
                            />
                          )
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
