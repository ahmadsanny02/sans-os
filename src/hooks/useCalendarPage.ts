"use client"

import { useState, useEffect, useMemo } from "react"
import { useWorkspaceStore } from "@/store/workspaceStore"
import { useTimetableQuery } from "@/hooks/useDaily"
import { useProjectsQuery } from "@/hooks/useProjects"
import {
  format,
  parseISO,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
} from "date-fns"

export function useCalendarPage() {
  const activeDate = useWorkspaceStore((state) => state.activeDate)

  const [prevActiveDate, setPrevActiveDate] = useState(activeDate)
  const [currentMonth, setCurrentMonth] = useState<Date>(() =>
    parseISO(activeDate)
  )
  const [selectedDate, setSelectedDate] = useState<string>(activeDate)

  if (activeDate !== prevActiveDate) {
    setPrevActiveDate(activeDate)
    setSelectedDate(activeDate)
    setCurrentMonth(parseISO(activeDate))
  }

  const handlePrevMonth = (): void => {
    setCurrentMonth((prev) => subMonths(prev, 1))
  }

  const handleNextMonth = (): void => {
    setCurrentMonth((prev) => addMonths(prev, 1))
  }

  const handleGoToToday = (): void => {
    const today = new Date()
    setCurrentMonth(today)
    setSelectedDate(format(today, "yyyy-MM-dd"))
  }

  const {
    data: timetableList = [],
    isLoading: isLoadingTimetable,
    isError: isErrorTimetable,
  } = useTimetableQuery()
  const {
    data: projectsList = [],
    isLoading: isLoadingProjects,
    isError: isErrorProjects,
  } = useProjectsQuery()

  // Master Schedule / All Agendas (Month & Year filtering)
  const [agendaMonth, setAgendaMonth] = useState<number>(() =>
    currentMonth.getMonth()
  )
  const [agendaYear, setAgendaYear] = useState<number>(() =>
    currentMonth.getFullYear()
  )
  const [prevNavMonth, setPrevNavMonth] = useState<Date>(currentMonth)
  const [agendaTypeFilter, setAgendaTypeFilter] = useState<string>("all")
  const [agendaSearch, setAgendaSearch] = useState<string>("")

  if (currentMonth !== prevNavMonth) {
    setPrevNavMonth(currentMonth)
    setAgendaMonth(currentMonth.getMonth())
    setAgendaYear(currentMonth.getFullYear())
  }

  const agendaMonthDate = useMemo(
    () => new Date(agendaYear, agendaMonth, 1),
    [agendaYear, agendaMonth]
  )
  const agendaMonthStart = useMemo(
    () => startOfMonth(agendaMonthDate),
    [agendaMonthDate]
  )
  const agendaMonthEnd = useMemo(
    () => endOfMonth(agendaMonthStart),
    [agendaMonthStart]
  )

  const realTodayStr = useWorkspaceStore((state) => state.realTodayDate)

  const [currentTimeStr, setCurrentTimeStr] = useState(() => {
    const d = new Date()
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
  })

  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date()
      setCurrentTimeStr(
        `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
      )
    }, 60000)
    return () => clearInterval(timer)
  }, [])

  const isSelectedDateToday = selectedDate === realTodayStr

  const activeTimetableBlocks = useMemo(() => {
    const selectedDayOfWeek = parseISO(selectedDate).getDay()
    return timetableList
      .filter((block) => {
        const isForDay =
          block.dayOfWeek === -1 ||
          block.date === selectedDate ||
          (block.dayOfWeek === selectedDayOfWeek && !block.date)
        if (!isForDay) return false

        if (isSelectedDateToday) {
          return block.endTime >= currentTimeStr
        }
        return true
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [timetableList, selectedDate, isSelectedDateToday, currentTimeStr])

  const selectedDateFormatted = useMemo(
    () => format(parseISO(selectedDate), "EEEE, MMMM d, yyyy"),
    [selectedDate]
  )

  const gridLoading = isLoadingTimetable
  const gridError = isErrorTimetable
  const agendaError = isErrorTimetable || isErrorProjects

  return {
    currentMonth,
    selectedDate,
    setSelectedDate,
    handlePrevMonth,
    handleNextMonth,
    handleGoToToday,
    timetableList,
    isLoadingTimetable,
    isErrorTimetable,
    activeTimetableBlocks,
    selectedDateFormatted,
    gridLoading,
    gridError,
    agendaMonth,
    setAgendaMonth,
    agendaYear,
    setAgendaYear,
    agendaTypeFilter,
    setAgendaTypeFilter,
    agendaSearch,
    setAgendaSearch,
    agendaMonthStart,
    agendaMonthEnd,
    agendaError,
    projectsList,
    isLoadingProjects,
  }
}

export type UseCalendarPageReturn = ReturnType<typeof useCalendarPage>
