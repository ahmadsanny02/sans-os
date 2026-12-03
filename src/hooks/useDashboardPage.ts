"use client"
import { logger } from "@/lib/logger"
import { useState, useEffect, useMemo } from "react"
import { useWorkspaceStore } from "@/store/workspaceStore"
import {
  usePrioritiesQuery,
  useTogglePriorityMutation,
  useCreatePriorityMutation,
  useTimetableQuery,
  usePendingPriorityIds,
} from "@/hooks/useDaily"
import {
  DailyTodo,
  useDailyTodosQuery,
  useToggleDailyTodoMutation,
  useDeleteDailyTodoMutation,
  useDailyLogQuery,
  usePendingDailyTodoIds,
} from "@/hooks/useDailyLogs"
import { showError, showSuccessToast } from "@/lib/sweetalert"
import { useHabitsQuery, useToggleLogMutation, usePendingHabitIds } from "@/hooks/useHabits"
import { parseISO } from "date-fns"

function getGreeting(hour: number): string {
  if (hour >= 12 && hour < 17) {
    return "Good Afternoon"
  } else if (hour >= 17 && hour < 21) {
    return "Good Evening"
  } else if (hour >= 21 || hour < 4) {
    return "Good Night"
  } else {
    return "Good Morning"
  }
}

export function useDashboardPage() {
  const activeDate = useWorkspaceStore((state) => state.activeDate)

  // 1. Fetch data query hooks
  const {
    data: priorities = [],
    isLoading: prioritiesLoading,
    isError: prioritiesError,
  } = usePrioritiesQuery(activeDate)

  const {
    data: todos = [],
    isLoading: todosLoading,
    isError: todosError,
  } = useDailyTodosQuery(activeDate)

  const {
    data: timetableList = [],
    isLoading: timetableLoading,
    isError: timetableError,
  } = useTimetableQuery()

  const {
    data: log,
    isLoading: logLoading,
    isError: logError,
  } = useDailyLogQuery(activeDate)

  // 2. Habits data
  const {
    data: habitsData,
    isLoading: habitsLoading,
    isError: habitsError,
  } = useHabitsQuery(activeDate, activeDate)

  const todayHabits = useMemo(() => {
    const habits = habitsData?.habits || []
    const logs = habitsData?.logs || []
    return habits.map((habit) => {
      const isCompleted = logs.some(
        (item) =>
          item.habitId === habit.id &&
          item.date === activeDate &&
          item.status?.toLowerCase() === "completed"
      )
      return {
        id: habit.id,
        name: habit.name,
        completed: isCompleted,
        isHabit: true as const,
      }
    })
  }, [habitsData, activeDate])

  // 3. Mutations
  const togglePriorityMutation = useTogglePriorityMutation(activeDate)
  const createPriorityMutation = useCreatePriorityMutation()
  const deleteTodoMutation = useDeleteDailyTodoMutation(activeDate)
  const toggleTodoMutation = useToggleDailyTodoMutation(activeDate)
  const toggleHabitMutation = useToggleLogMutation()
  const [promotingTodoIds, setPromotingTodoIds] = useState<string[]>([])

  // 4. Shared minute clock for greeting and timetable filtering
  const [now, setNow] = useState<Date>(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const greeting = getGreeting(now.getHours())
  const currentTimeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`

  // 5. Formatted date string
  const activeDateStr = useMemo(() => {
    if (!activeDate) return ""
    return parseISO(activeDate).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }, [activeDate])

  // 6. Timetable derived state (real-time updates)
  const realTodayStr = useWorkspaceStore((state) => state.realTodayDate)
  const isTodayDate = activeDate === realTodayStr

  const activeDayBlocks = useMemo(() => {
    if (!activeDate) return []
    const activeDayOfWeek = parseISO(activeDate).getDay()
    return timetableList
      .filter((block) => {
        const isForDay =
          block.dayOfWeek === -1 ||
          block.date === activeDate ||
          (block.dayOfWeek === activeDayOfWeek && !block.date)
        if (!isForDay) return false

        if (isTodayDate) {
          return block.endTime >= currentTimeStr
        }
        return true
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [timetableList, activeDate, isTodayDate, currentTimeStr])

  const pendingPriorityIds = usePendingPriorityIds()
  const pendingTodoIds = usePendingDailyTodoIds()
  const pendingHabitIds = usePendingHabitIds()

  // 6. Action handlers
  const handleTogglePriority = (id: string, completed: boolean): void => {
    if (pendingPriorityIds.includes(id)) return
    togglePriorityMutation.mutate({ id, completed: !completed })
  }

  const handleToggleTodo = (id: string, completed: boolean): void => {
    if (pendingTodoIds.includes(id)) return
    toggleTodoMutation.mutate({ id, completed: !completed })
  }

  const handleToggleHabit = (habitId: string): void => {
    if (pendingHabitIds.includes(habitId)) return
    toggleHabitMutation.mutate({ habitId, date: activeDate })
  }

  const handlePromoteTodoToPriority = async (todo: DailyTodo): Promise<void> => {
    if (promotingTodoIds.includes(todo.id)) return

    if (priorities.length >= 5) {
      await showError("Priority Limit Reached", "Only 5 top priorities are allowed per day. Please complete or delete an existing priority first.")
      return
    }

    setPromotingTodoIds((prev) => [...prev, todo.id])
    try {
      await createPriorityMutation.mutateAsync({
        date: activeDate,
        text: todo.text,
        link: todo.link || undefined,
        category: todo.category || "General",
        subCategory: todo.subCategory || null,
      })
      await deleteTodoMutation.mutateAsync(todo.id)
      showSuccessToast("Moved task to Top 5 Priorities")
    } catch (err) {
      logger.error(err)
      const errorMsg = err instanceof Error ? err.message : "Failed to move task to priorities."
      await showError("Error", errorMsg)
    } finally {
      setPromotingTodoIds((prev) => prev.filter((id) => id !== todo.id))
    }
  }

  return {
    activeDate,
    activeDateStr,
    greeting,
    // Priorities
    priorities,
    prioritiesLoading,
    prioritiesError,
    handleTogglePriority,
    pendingPriorityIds,
    // Checklist/Todos
    todos,
    todosLoading,
    todosError,
    handleToggleTodo,
    handlePromoteTodoToPriority,
    pendingTodoIds,
    promotingTodoIds,
    // Habits
    habits: todayHabits,
    habitsLoading,
    habitsError,
    handleToggleHabit,
    pendingHabitIds,
    // Timetable
    timetableList,
    activeDayBlocks,
    timetableLoading,
    timetableError,
    // Pic of the day
    picUrl: log?.picUrl,
    logLoading,
    logError,
  }
}

export type UseDashboardPageReturn = ReturnType<typeof useDashboardPage>
