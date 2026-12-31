"use client"

import React, { useMemo, useState } from "react"
import { Priority, TimetableBlock } from "@/hooks/useDaily"
import { Project } from "@/hooks/useProjects"
import { CalendarMonthGrid } from "./CalendarMonthGrid"
import { useCategories } from "@/hooks/useCategories"
import {
  Calendar,
  Clock,
  Check,
  ListTodo,
  Briefcase,
  Search,
  Layers,
  Sparkles,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react"
import {
  format,
  eachDayOfInterval,
  isToday,
  parseISO,
  isValid,
} from "date-fns"
import { CustomSelect } from "@/components/ui/CustomSelect"
import { getColorStyle } from "@/lib/categoryUtils"
import { useWorkspaceStore } from "@/store/workspaceStore"

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

const CURRENT_YEAR = new Date().getFullYear()
const YEARS_LIST = Array.from({ length: 7 }, (_, i) => CURRENT_YEAR - 2 + i)

interface CalendarViewProps {
  currentMonth: Date
  selectedDate: string
  setSelectedDate: (d: string) => void
  rangePriorities: Priority[]
  dayPriorities: Priority[]
  isLoadingPriorities: boolean
  isErrorPriorities?: boolean
  timetableList: TimetableBlock[]
  activeTimetableBlocks: TimetableBlock[]
  isLoadingTimetable: boolean
  isErrorTimetable?: boolean
  selectedDateFormatted: string
  handleTogglePriority: (id: string, completed: boolean) => void
  pendingPriorityIds?: string[]
  gridLoading: boolean
  gridError: boolean
  // Master Schedule / All Agendas
  agendaMonth: number
  setAgendaMonth: (m: number) => void
  agendaYear: number
  setAgendaYear: (y: number) => void
  agendaTypeFilter: string
  setAgendaTypeFilter: (t: string) => void
  agendaSearch: string
  setAgendaSearch: (s: string) => void
  agendaMonthStart: Date
  agendaMonthEnd: Date
  agendaPriorities: Priority[]
  isLoadingAgendaPriorities: boolean
  agendaError?: boolean
  projectsList: Project[]
  isLoadingProjects: boolean
}

export function CalendarView({
  currentMonth,
  selectedDate,
  setSelectedDate,
  rangePriorities,
  dayPriorities,
  isLoadingPriorities,
  isErrorPriorities = false,
  timetableList,
  activeTimetableBlocks,
  isLoadingTimetable,
  isErrorTimetable = false,
  selectedDateFormatted,
  handleTogglePriority,
  pendingPriorityIds = [],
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
  agendaPriorities,
  isLoadingAgendaPriorities,
  agendaError = false,
  projectsList,
  isLoadingProjects,
}: CalendarViewProps): React.JSX.Element {
  const [agendaStatusFilter, setAgendaStatusFilter] = useState<"pending" | "all" | "completed">("pending")
  const { categories } = useCategories({ includeSubCategories: false })
  const todayStr = useWorkspaceStore((state) => state.realTodayDate)

  const monthDays = useMemo(() => {
    try {
      return eachDayOfInterval({ start: agendaMonthStart, end: agendaMonthEnd })
    } catch {
      return []
    }
  }, [agendaMonthStart, agendaMonthEnd])

  // Process and group all agenda items by date YYYY-MM-DD
  const groupedAgendas = useMemo(() => {
    const searchLower = agendaSearch.toLowerCase().trim()

    return monthDays.map((dayDate) => {
      const dayStr = format(dayDate, "yyyy-MM-dd")
      const dayOfWeek = dayDate.getDay()

      // 1. Priorities
      let dayPrios = agendaPriorities.filter((p) => p.date === dayStr)
      if (agendaTypeFilter === "timetable" || agendaTypeFilter === "project") {
        dayPrios = []
      }
      if (searchLower && dayPrios.length > 0) {
        dayPrios = dayPrios.filter((p) => p.text.toLowerCase().includes(searchLower))
      }
      if (agendaStatusFilter === "pending") {
        dayPrios = dayPrios.filter((p) => !p.completed)
      } else if (agendaStatusFilter === "completed") {
        dayPrios = dayPrios.filter((p) => p.completed)
      }
      dayPrios.sort((a, b) => Number(a.completed) - Number(b.completed))

      // 2. Timetable Blocks (Exclude "every day" blocks where dayOfWeek === -1)
      let dayBlocks = timetableList.filter((b) => {
        if (b.dayOfWeek === -1) return false
        return (
          b.date === dayStr ||
          (b.dayOfWeek === dayOfWeek && !b.date)
        )
      })
      if (agendaTypeFilter === "priority" || agendaTypeFilter === "project") {
        dayBlocks = []
      }
      if (searchLower && dayBlocks.length > 0) {
        dayBlocks = dayBlocks.filter(
          (b) =>
            b.title.toLowerCase().includes(searchLower) ||
            (b.category && b.category.toLowerCase().includes(searchLower))
        )
      }

      // 3. Project Deadlines (Projects & Tasks)
      let projectItems: { id: string; name: string; type: "project" | "task"; projectName?: string; deadline: string; priority: string; status?: string; completed?: boolean }[] = []
      if (agendaTypeFilter !== "priority" && agendaTypeFilter !== "timetable") {
        projectsList.forEach((proj) => {
          if (proj.deadline) {
            const parsedProjDate = parseISO(proj.deadline)
            if (isValid(parsedProjDate) && format(parsedProjDate, "yyyy-MM-dd") === dayStr) {
              projectItems.push({
                id: proj.id,
                name: proj.name,
                type: "project",
                deadline: proj.deadline,
                priority: proj.priority,
                status: proj.status,
                completed: proj.status?.toLowerCase() === "completed",
              })
            }
          }

          ;(proj.tasks || []).forEach((task) => {
            if (task.deadline) {
              const parsedTaskDate = parseISO(task.deadline)
              if (isValid(parsedTaskDate) && format(parsedTaskDate, "yyyy-MM-dd") === dayStr) {
                projectItems.push({
                  id: task.id,
                  name: task.name,
                  type: "task",
                  projectName: proj.name,
                  deadline: task.deadline,
                  priority: task.priority,
                  status: task.status,
                  completed: task.completed,
                })
              }
            }
          })
        })
      }

      if (searchLower && projectItems.length > 0) {
        projectItems = projectItems.filter(
          (item) =>
            item.name.toLowerCase().includes(searchLower) ||
            (item.projectName && item.projectName.toLowerCase().includes(searchLower))
        )
      }

      if (agendaStatusFilter === "pending") {
        projectItems = projectItems.filter((item) => item.completed !== true)
      } else if (agendaStatusFilter === "completed") {
        projectItems = projectItems.filter((item) => item.completed === true)
      }
      projectItems.sort((a, b) => Number(a.completed || false) - Number(b.completed || false))

      const totalCount = dayPrios.length + dayBlocks.length + projectItems.length

      return {
        dayDate,
        dayStr,
        dayPriorities: dayPrios,
        timetableBlocks: dayBlocks,
        projectItems,
        totalCount,
      }
    }).filter((group) => group.totalCount > 0)
  }, [
    monthDays,
    agendaPriorities,
    timetableList,
    projectsList,
    agendaTypeFilter,
    agendaStatusFilter,
    agendaSearch,
  ])

  // Sort days so Today and Future dates (dayStr >= todayStr) appear FIRST
  const sortedGroupedAgendas = useMemo(() => {
    return [...groupedAgendas].sort((a, b) => {
      const isAFutureOrToday = a.dayStr >= todayStr
      const isBFutureOrToday = b.dayStr >= todayStr

      if (isAFutureOrToday && !isBFutureOrToday) return -1
      if (!isAFutureOrToday && isBFutureOrToday) return 1
      return a.dayStr.localeCompare(b.dayStr)
    })
  }, [groupedAgendas, todayStr])

  // Overall Agenda Statistics for selected month & year
  const totalAgendasCount = groupedAgendas.reduce((acc, curr) => acc + curr.totalCount, 0)
  const totalPrioritiesCount = groupedAgendas.reduce((acc, curr) => acc + curr.dayPriorities.length, 0)
  const totalTimetableCount = groupedAgendas.reduce((acc, curr) => acc + curr.timetableBlocks.length, 0)
  const totalProjectsCount = groupedAgendas.reduce((acc, curr) => acc + curr.projectItems.length, 0)

  const handleResetToCurrentMonth = () => {
    const now = new Date()
    setAgendaMonth(now.getMonth())
    setAgendaYear(now.getFullYear())
  }

  return (
    <div className="space-y-6">
      {/* Top Split View: Monthly Grid + Selected Day Agenda Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Calendar Column */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          <CalendarMonthGrid
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            rangePriorities={rangePriorities}
            timetableList={timetableList}
            isLoading={gridLoading}
            isError={gridError}
          />
        </div>

        {/* Selected Day Agenda Detail Panel */}
        <div className="lg:col-span-4 xl:col-span-3 bento-card p-6 flex flex-col h-[fit-content] space-y-6">
          <div className="border-b border-border/40 pb-4">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary shrink-0" />
              Day Agenda
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-snug">
              {selectedDateFormatted}
            </p>
          </div>

          {/* Agenda Details Section */}
          <div className="space-y-6">
            {/* 1. Daily Priorities list */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <ListTodo className="h-3.5 w-3.5" />
                Priorities
              </h4>

              {isLoadingPriorities ? (
                <div className="space-y-2 pt-1 animate-pulse">
                  <div className="h-10 w-full bg-muted/25 dark:bg-card/15 rounded-xl border border-border/40" />
                  <div className="h-10 w-full bg-muted/25 dark:bg-card/15 rounded-xl border border-border/40" />
                </div>
              ) : isErrorPriorities ? (
                <p className="text-xs text-destructive font-semibold pl-1">Error loading priorities</p>
              ) : dayPriorities.length === 0 ? (
                <p className="text-xs text-muted-foreground italic pl-1">No priorities scheduled</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {dayPriorities.map((priority) => {
                    const isItemPending = pendingPriorityIds.includes(priority.id)
                    return (
                      <div
                        key={priority.id}
                        onClick={() => !isItemPending && handleTogglePriority(priority.id, priority.completed)}
                        className={`flex items-start gap-2.5 rounded-xl border p-2.5 transition-all text-xs bg-background/50 ${
                          isItemPending ? "cursor-wait" : "cursor-pointer"
                        } ${
                          priority.completed ? "border-border/40 opacity-60" : "border-border/60 hover:border-primary/40"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            if (!isItemPending) handleTogglePriority(priority.id, priority.completed)
                          }}
                          disabled={isItemPending}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-xl border transition-all mt-0.5 cursor-pointer disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                            priority.completed
                              ? "bg-primary border-primary text-primary-foreground shadow-glow"
                              : "border-border/65 hover:border-primary hover:bg-primary/10 bg-card"
                          }`}
                          aria-label={`Toggle ${priority.text}`}
                        >
                          {isItemPending ? (
                            <Loader2 className={`h-3 w-3 animate-spin ${priority.completed ? "text-primary-foreground" : "text-primary"}`} />
                          ) : priority.completed ? (
                            <Check className="h-3 w-3 stroke-[3]" />
                          ) : null}
                        </button>
                        <span className={`leading-normal truncate ${priority.completed ? "line-through text-muted-foreground" : "text-foreground font-semibold"}`}>
                          {priority.text}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* 2. Timetable events list */}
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
                <p className="text-xs text-destructive font-semibold pl-1">Error loading schedule</p>
              ) : activeTimetableBlocks.length === 0 ? (
                <p className="text-xs text-muted-foreground italic pl-1">No schedule blocks configured</p>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {activeTimetableBlocks.map((block) => {
                    const blockColor = categories.find((c) => c.name.toLowerCase() === block.category?.toLowerCase())?.color || block.color || "blue"
                    const theme = getColorStyle(blockColor)
                    return (
                      <div
                        key={block.id}
                        className={`flex items-start gap-2.5 border-l-2 pl-2.5 py-1 ${theme.text}`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-xs font-bold opacity-80 flex items-center gap-1">
                            <span>{block.startTime} - {block.endTime}</span>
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
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* --- MASTER SCHEDULE & ALL AGENDAS SECTION (Month & Year filtering) --- */}
      <div className="bento-card p-6 space-y-6 animate-in fade-in duration-300">
        {/* Header Title & Month/Year Selectors */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-border/40 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary shrink-0" />
              <h3 className="text-lg font-black text-foreground tracking-tight">
                Master Schedule: All Agendas & Events
              </h3>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Browse, filter, and inspect scheduled agendas for any month and year
            </p>
          </div>

          {/* Month & Year Custom Selectors */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto select-none">
            <CustomSelect
              label="Month:"
              value={agendaMonth}
              onChange={(val) => setAgendaMonth(Number(val))}
              options={MONTH_NAMES.map((mName, idx) => ({ value: idx, label: mName }))}
              className="flex-1 sm:flex-initial"
            />

            <CustomSelect
              label="Year:"
              value={agendaYear}
              onChange={(val) => setAgendaYear(Number(val))}
              options={YEARS_LIST.map((yVal) => ({ value: yVal, label: String(yVal) }))}
              className="flex-1 sm:flex-initial"
            />

            <button
              type="button"
              onClick={handleResetToCurrentMonth}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-secondary/30 px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all shadow-sm cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              title="Reset to current month"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Today
            </button>
          </div>
        </div>

        {/* Filter Controls (Search, Type Pills & Status Filter) */}
        <div className="flex flex-col gap-3">
          {/* Search Input */}
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={agendaSearch}
              onChange={(e) => setAgendaSearch(e.target.value)}
              placeholder="Search agenda by title, project, or category..."
              className="w-full rounded-xl border border-border/80 bg-background/60 pl-10 pr-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
            />
          </div>

          {/* Filter Pills Scrollable Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {/* Type Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {[
                { id: "all", label: "All Agendas", icon: Layers },
                { id: "priority", label: "Top Priorities", icon: ListTodo },
                { id: "timetable", label: "Timetable", icon: Clock },
                { id: "project", label: "Projects", icon: Briefcase },
              ].map((tab) => {
                const Icon = tab.icon
                const isActive = agendaTypeFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAgendaTypeFilter(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      isActive
                        ? "bg-primary text-primary-foreground border-primary shadow-glass shadow-glow"
                        : "bg-secondary/20 hover:bg-secondary/50 border-border/60 text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {/* Status Filter Toggle */}
            <div className="flex items-center gap-1 bg-secondary/30 p-1 rounded-full border border-border/50 shrink-0 self-start sm:self-auto">
              {[
                { id: "pending", label: "Upcoming & Pending" },
                { id: "all", label: "All Status" },
                { id: "completed", label: "Completed" },
              ].map((statusTab) => (
                <button
                  key={statusTab.id}
                  type="button"
                  onClick={() => setAgendaStatusFilter(statusTab.id as "pending" | "all" | "completed")}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                    agendaStatusFilter === statusTab.id
                      ? "bg-card text-foreground shadow-sm border border-border/60"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {statusTab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Metric Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-border/50 bg-card/30 p-3 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">Total Events</span>
            <p className="text-xl font-black text-foreground">{totalAgendasCount}</p>
          </div>
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1">
              <ListTodo className="h-3 w-3" /> Priorities
            </span>
            <p className="text-xl font-black text-foreground">{totalPrioritiesCount}</p>
          </div>
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1">
              <Clock className="h-3 w-3" /> Timetable
            </span>
            <p className="text-xl font-black text-foreground">{totalTimetableCount}</p>
          </div>
          <div className="rounded-xl border border-accent-foreground/20 bg-accent/40 p-3 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-foreground flex items-center gap-1">
              <Briefcase className="h-3 w-3" /> Projects
            </span>
            <p className="text-xl font-black text-foreground">{totalProjectsCount}</p>
          </div>
        </div>

        {/* Grouped Days List View */}
        {isLoadingAgendaPriorities || isLoadingTimetable || isLoadingProjects ? (
          <div className="space-y-3 pt-2 animate-in fade-in duration-200">
            <div className="h-24 w-full bg-card/45 dark:bg-card/15 animate-pulse rounded-2xl border border-border/40 p-4 space-y-2.5">
              <div className="h-4 w-48 bg-muted/40 rounded-lg animate-pulse" />
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="h-10 bg-muted/30 rounded-xl" />
                <div className="h-10 bg-muted/30 rounded-xl" />
                <div className="h-10 bg-muted/30 rounded-xl" />
              </div>
            </div>
            <div className="h-24 w-full bg-card/45 dark:bg-card/15 animate-pulse rounded-2xl border border-border/40 p-4 space-y-2.5">
              <div className="h-4 w-40 bg-muted/40 rounded-lg animate-pulse" />
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="h-10 bg-muted/30 rounded-xl" />
                <div className="h-10 bg-muted/30 rounded-xl" />
              </div>
            </div>
          </div>
        ) : agendaError ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 py-10 text-xs font-semibold text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Error loading agendas for this month. Please try refreshing.</span>
          </div>
        ) : sortedGroupedAgendas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/60 py-12 text-center space-y-2">
            <Layers className="h-8 w-8 text-muted-foreground/40 mx-auto" />
            <p className="text-sm font-bold text-foreground">
              No agendas found for {MONTH_NAMES[agendaMonth]} {agendaYear}
            </p>
            <p className="text-xs text-muted-foreground">
              Try selecting another month/year or changing your status filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[580px] overflow-y-auto pr-1">
            {sortedGroupedAgendas.map((group) => {
              const isSelected = group.dayStr === selectedDate
              const isTodayDate = isToday(group.dayDate)

              return (
                <div
                  key={group.dayStr}
                  className={`rounded-2xl border transition-all p-4 space-y-3.5 ${
                    isSelected
                      ? "border-primary/40 bg-primary/5 shadow-glass"
                      : "border-border/60 bg-card/25 hover:bg-card/50"
                  }`}
                >
                  {/* Date Header Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/30 pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedDate(group.dayStr)}
                        className="text-sm font-extrabold text-foreground hover:text-primary transition-colors flex items-center gap-1.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-lg"
                      >
                        <Calendar className="h-4 w-4 text-primary shrink-0" />
                        <span>{format(group.dayDate, "EEEE, MMMM d, yyyy")}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                      </button>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isTodayDate && (
                          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/30 uppercase tracking-wider">
                            Today
                          </span>
                        )}
                        {isSelected && (
                          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/30 uppercase tracking-wider truncate max-w-full">
                            Selected
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="text-xs font-bold text-muted-foreground bg-secondary/50 px-2.5 py-1 rounded-full border border-border/40 shrink-0 self-start sm:self-auto">
                      {group.totalCount} {group.totalCount === 1 ? "item" : "items"}
                    </span>
                  </div>

                  {/* Day Items List */}
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {/* 1. Priorities */}
                    {group.dayPriorities.map((p) => {
                      const isItemPending = pendingPriorityIds.includes(p.id)
                      return (
                        <div
                          key={p.id}
                          onClick={() => !isItemPending && handleTogglePriority(p.id, p.completed)}
                          className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs transition-all ${
                            isItemPending ? "cursor-wait" : "cursor-pointer"
                          } ${
                            p.completed
                              ? "border-border/40 bg-secondary/20 opacity-70"
                              : "border-border/60 bg-card/45 hover:border-primary/40 shadow-sm"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              if (!isItemPending) handleTogglePriority(p.id, p.completed)
                            }}
                            disabled={isItemPending}
                            aria-label={`Toggle ${p.text}`}
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-xl border transition-all mt-0.5 cursor-pointer disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                              p.completed
                                ? "bg-primary border-primary text-primary-foreground shadow-glow"
                                : "border-border/65 hover:border-primary bg-card"
                            }`}
                          >
                            {isItemPending ? (
                              <Loader2 className={`h-3 w-3 animate-spin ${p.completed ? "text-primary-foreground" : "text-primary"}`} />
                            ) : p.completed ? (
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            ) : null}
                          </button>
                          <div className="space-y-1 min-w-0 flex-1">
                            <span className="text-micro font-black uppercase tracking-wider text-primary block">
                              Priority
                            </span>
                            <p className={`font-semibold leading-relaxed break-words ${p.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                              {p.text}
                            </p>
                          </div>
                        </div>
                      )
                    })}

                    {/* 2. Timetable Blocks */}
                    {group.timetableBlocks.map((b) => {
                      const blockColor = categories.find((c) => c.name.toLowerCase() === b.category?.toLowerCase())?.color || b.color || "blue"
                      const color = getColorStyle(blockColor)
                      return (
                        <div
                          key={b.id}
                          className={`rounded-xl border p-3.5 text-xs space-y-1.5 bg-card/60 shadow-sm border-border/60`}
                        >
                          <div className="flex items-center justify-between gap-1.5 flex-wrap">
                            <span className={`text-micro font-black uppercase tracking-wider px-2 py-1 rounded-full ${color.badgeBg}`}>
                              {b.category || "Timetable"}
                            </span>
                            <span className="text-xs font-bold text-muted-foreground">
                              {b.startTime} - {b.endTime}
                            </span>
                          </div>
                          <p className="font-bold text-foreground leading-relaxed break-words">
                            {b.title}
                          </p>
                        </div>
                      )
                    })}

                    {/* 3. Project Deadlines */}
                    {group.projectItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-accent-foreground/25 bg-accent/35 p-3.5 text-xs space-y-1.5 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="text-micro font-black uppercase tracking-wider text-accent-foreground flex items-center gap-1">
                            <Briefcase className="h-3 w-3" /> {item.type === "project" ? "Project Deadline" : "Task Deadline"}
                          </span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {item.status && (
                              <span className="text-micro font-extrabold uppercase px-2 py-1 rounded-xl bg-primary/10 text-primary border border-primary/20">
                                {item.status}
                              </span>
                            )}
                            <span className="text-micro font-extrabold uppercase px-2 py-1 rounded-xl bg-secondary/70 text-foreground border border-border/60">
                              {item.priority}
                            </span>
                          </div>
                        </div>
                        <p className="font-bold text-foreground leading-relaxed break-words">
                          {item.name}
                        </p>
                        {item.projectName && (
                          <p className="text-xs text-muted-foreground italic">
                            Project: {item.projectName}
                          </p>
                        )}
                      </div>
                    ))}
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
