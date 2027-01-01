"use client"

import React, { useMemo, useState } from "react"
import { TimetableBlock } from "@/hooks/useDaily"
import { Project } from "@/hooks/useProjects"
import { CalendarMonthGrid } from "./CalendarMonthGrid"
import { DayAgendaSidebar } from "./DayAgendaSidebar"
import {
  AgendaProjectItem,
  GroupedAgendaDay,
  MasterAgendaDayCard,
} from "./MasterAgendaDayCard"
import { useCategories } from "@/hooks/useCategories"
import {
  Clock,
  Briefcase,
  Search,
  Layers,
  Sparkles,
  AlertCircle,
} from "lucide-react"
import { format, eachDayOfInterval, parseISO, isValid } from "date-fns"
import { CustomSelect } from "@/components/ui/CustomSelect"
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
  timetableList: TimetableBlock[]
  activeTimetableBlocks: TimetableBlock[]
  isLoadingTimetable: boolean
  isErrorTimetable?: boolean
  selectedDateFormatted: string
  gridLoading: boolean
  gridError: boolean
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
  agendaError?: boolean
  projectsList: Project[]
  isLoadingProjects: boolean
}

export function CalendarView({
  currentMonth,
  selectedDate,
  setSelectedDate,
  timetableList,
  activeTimetableBlocks,
  isLoadingTimetable,
  isErrorTimetable = false,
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
  agendaError = false,
  projectsList,
  isLoadingProjects,
}: CalendarViewProps): React.JSX.Element {
  const [agendaStatusFilter, setAgendaStatusFilter] = useState<
    "pending" | "all" | "completed"
  >("pending")
  const { categories } = useCategories({ includeSubCategories: false })
  const todayStr = useWorkspaceStore((state) => state.realTodayDate)

  const monthDays = useMemo(() => {
    try {
      return eachDayOfInterval({ start: agendaMonthStart, end: agendaMonthEnd })
    } catch {
      return []
    }
  }, [agendaMonthStart, agendaMonthEnd])

  const groupedAgendas = useMemo<GroupedAgendaDay[]>(() => {
    const searchLower = agendaSearch.toLowerCase().trim()

    return monthDays
      .map((dayDate) => {
        const dayStr = format(dayDate, "yyyy-MM-dd")
        const dayOfWeek = dayDate.getDay()

        let dayBlocks = timetableList.filter((b) => {
          if (b.dayOfWeek === -1) return false
          return b.date === dayStr || (b.dayOfWeek === dayOfWeek && !b.date)
        })
        if (agendaTypeFilter === "project") {
          dayBlocks = []
        }
        if (searchLower && dayBlocks.length > 0) {
          dayBlocks = dayBlocks.filter(
            (b) =>
              b.title.toLowerCase().includes(searchLower) ||
              (b.category && b.category.toLowerCase().includes(searchLower))
          )
        }

        let projectItems: AgendaProjectItem[] = []
        if (agendaTypeFilter !== "timetable") {
          projectsList.forEach((proj) => {
            if (proj.deadline) {
              const parsedProjDate = parseISO(proj.deadline)
              if (
                isValid(parsedProjDate) &&
                format(parsedProjDate, "yyyy-MM-dd") === dayStr
              ) {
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
                if (
                  isValid(parsedTaskDate) &&
                  format(parsedTaskDate, "yyyy-MM-dd") === dayStr
                ) {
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
              (item.projectName &&
                item.projectName.toLowerCase().includes(searchLower))
          )
        }

        if (agendaStatusFilter === "pending") {
          projectItems = projectItems.filter((item) => item.completed !== true)
        } else if (agendaStatusFilter === "completed") {
          projectItems = projectItems.filter((item) => item.completed === true)
        }
        projectItems.sort(
          (a, b) => Number(a.completed || false) - Number(b.completed || false)
        )

        const totalCount = dayBlocks.length + projectItems.length

        return {
          dayDate,
          dayStr,
          timetableBlocks: dayBlocks,
          projectItems,
          totalCount,
        }
      })
      .filter((group) => group.totalCount > 0)
  }, [
    monthDays,
    timetableList,
    projectsList,
    agendaTypeFilter,
    agendaStatusFilter,
    agendaSearch,
  ])

  const sortedGroupedAgendas = useMemo(() => {
    return [...groupedAgendas].sort((a, b) => {
      const isAFutureOrToday = a.dayStr >= todayStr
      const isBFutureOrToday = b.dayStr >= todayStr

      if (isAFutureOrToday && !isBFutureOrToday) return -1
      if (!isAFutureOrToday && isBFutureOrToday) return 1
      return a.dayStr.localeCompare(b.dayStr)
    })
  }, [groupedAgendas, todayStr])

  const totalAgendasCount = groupedAgendas.reduce(
    (acc, curr) => acc + curr.totalCount,
    0
  )
  const totalTimetableCount = groupedAgendas.reduce(
    (acc, curr) => acc + curr.timetableBlocks.length,
    0
  )
  const totalProjectsCount = groupedAgendas.reduce(
    (acc, curr) => acc + curr.projectItems.length,
    0
  )

  const handleResetToCurrentMonth = (): void => {
    const now = new Date()
    setAgendaMonth(now.getMonth())
    setAgendaYear(now.getFullYear())
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          <CalendarMonthGrid
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            timetableList={timetableList}
            isLoading={gridLoading}
            isError={gridError}
          />
        </div>

        <DayAgendaSidebar
          selectedDateFormatted={selectedDateFormatted}
          activeTimetableBlocks={activeTimetableBlocks}
          isLoadingTimetable={isLoadingTimetable}
          isErrorTimetable={isErrorTimetable}
          categories={categories}
        />
      </div>

      <div className="bento-card p-4 sm:p-6 space-y-5 sm:space-y-6 animate-in fade-in duration-300">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-border/40 pb-4 sm:pb-5">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-primary shrink-0" />
              <h3 className="text-base sm:text-lg font-black text-foreground tracking-tight leading-snug">
                Master Schedule: All Agendas &amp; Events
              </h3>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
              Browse, filter, and inspect scheduled agendas for any month and
              year
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 sm:gap-3 w-full sm:w-auto select-none">
            <CustomSelect
              label="Month:"
              value={agendaMonth}
              onChange={(val) => setAgendaMonth(Number(val))}
              options={MONTH_NAMES.map((mName, idx) => ({
                value: idx,
                label: mName,
              }))}
              fullWidth
              className="sm:w-auto"
            />

            <CustomSelect
              label="Year:"
              value={agendaYear}
              onChange={(val) => setAgendaYear(Number(val))}
              options={YEARS_LIST.map((yVal) => ({
                value: yVal,
                label: String(yVal),
              }))}
              fullWidth
              className="sm:w-auto"
            />

            <button
              type="button"
              onClick={handleResetToCurrentMonth}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-secondary/30 px-3 py-2 sm:py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all shadow-sm cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              title="Reset to current month"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Today
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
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

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5 w-full sm:w-auto">
              {[
                { id: "all", label: "All", fullLabel: "All Agendas", icon: Layers },
                { id: "timetable", label: "Timetable", fullLabel: "Timetable", icon: Clock },
                { id: "project", label: "Projects", fullLabel: "Projects", icon: Briefcase },
              ].map((tab) => {
                const Icon = tab.icon
                const isActive = agendaTypeFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAgendaTypeFilter(tab.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold transition-all border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 whitespace-nowrap ${
                      isActive
                        ? "bg-primary text-primary-foreground border-primary shadow-glass shadow-glow"
                        : "bg-secondary/20 hover:bg-secondary/50 border-border/60 text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="sm:hidden">{tab.label}</span>
                    <span className="hidden sm:inline">{tab.fullLabel}</span>
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-3 sm:flex sm:items-center gap-1 bg-secondary/30 p-1 rounded-full border border-border/50 w-full sm:w-auto">
              {[
                { id: "pending", label: "Pending", fullLabel: "Upcoming & Pending" },
                { id: "all", label: "All", fullLabel: "All Status" },
                { id: "completed", label: "Completed", fullLabel: "Completed" },
              ].map((statusTab) => (
                <button
                  key={statusTab.id}
                  type="button"
                  onClick={() =>
                    setAgendaStatusFilter(
                      statusTab.id as "pending" | "all" | "completed"
                    )
                  }
                  className={`px-2 sm:px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 text-center whitespace-nowrap ${
                    agendaStatusFilter === statusTab.id
                      ? "bg-card text-foreground shadow-sm border border-border/60"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="sm:hidden">{statusTab.label}</span>
                  <span className="hidden sm:inline">{statusTab.fullLabel}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl border border-border/50 bg-card/30 p-2.5 sm:p-3 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground block truncate">
              Total Events
            </span>
            <p className="text-lg sm:text-xl font-black text-foreground">
              {totalAgendasCount}
            </p>
          </div>
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-2.5 sm:p-3 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1 truncate">
              <Clock className="h-3 w-3 shrink-0" /> Timetable
            </span>
            <p className="text-lg sm:text-xl font-black text-foreground">
              {totalTimetableCount}
            </p>
          </div>
          <div className="rounded-xl border border-accent-foreground/20 bg-accent/40 p-2.5 sm:p-3 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-accent-foreground flex items-center gap-1 truncate">
              <Briefcase className="h-3 w-3 shrink-0" /> Projects
            </span>
            <p className="text-lg sm:text-xl font-black text-foreground">
              {totalProjectsCount}
            </p>
          </div>
        </div>

        {isLoadingTimetable || isLoadingProjects ? (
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
            <span>
              Error loading agendas for this month. Please try refreshing.
            </span>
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
            {sortedGroupedAgendas.map((group) => (
              <MasterAgendaDayCard
                key={group.dayStr}
                group={group}
                isSelected={group.dayStr === selectedDate}
                categories={categories}
                onSelectDate={setSelectedDate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
