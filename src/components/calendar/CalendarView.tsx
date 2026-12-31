"use client"

import React, { useEffect } from "react"
import { useCalendarPage } from "@/hooks/useCalendarPage"
import { useAutoGoogleCalendarSync } from "@/hooks/useGoogleCalendar"
import { CalendarView } from "./ui/CalendarView"
import { format } from "date-fns"
import { Calendar } from "lucide-react"
import { HeaderPage } from "@/components/ui/HeaderPage"

export function CalendarPageView(): React.JSX.Element {
  const calendarData = useCalendarPage()
  useAutoGoogleCalendarSync()
  const { currentMonth, handlePrevMonth, handleNextMonth, handleGoToToday } = calendarData

  // Update page title
  useEffect(() => {
    document.title = "Calendar View - SansOS Workspace"
  }, [])

  return (
    <div className="mx-auto max-w-7xl gap-6 flex flex-col py-4 animate-in fade-in duration-200">
      <HeaderPage
        title="Calendar View"
        icon={<Calendar className="h-7 w-7 text-primary shrink-0" />}
        description="Monthly schedule and tasks visualizer"
        showNavigation
        onPrevious={handlePrevMonth}
        onNext={handleNextMonth}
        onToday={handleGoToToday}
        prevLabel="Previous"
        nextLabel="Next"
        middleContent={
          <span className="text-xs font-bold text-foreground px-3 min-w-[100px] text-center select-none">
            {format(currentMonth, "MMMM yyyy")}
          </span>
        }
        extraActions={<div />}
      />

      {/* Main Grid View */}
      <CalendarView {...calendarData} />
    </div>
  )
}
