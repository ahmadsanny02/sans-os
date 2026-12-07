"use client"
import { logger } from "@/lib/logger";

import React, { useState, useMemo } from "react"
import { useWorkspaceStore } from "@/store/workspaceStore"
import {
  useHabitsQuery,
  useCreateHabitMutation,
  useToggleLogMutation,
  useDeleteHabitMutation,
  useHabitStatsQuery,
  useReorderHabitsMutation,
  useUpdateHabitMutation,
  usePendingHabitLogKeys,
} from "@/hooks/useHabits"
import { format, parseISO, startOfWeek, addDays, getDaysInMonth, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths } from "date-fns"
import { confirmDestructive, showError, showSuccessToast } from "@/lib/sweetalert"

export function useHabitsPage() {
  const activeDate = useWorkspaceStore((state) => state.activeDate)
  const setActiveDate = useWorkspaceStore((state) => state.setActiveDate)
  const userConfig = useWorkspaceStore((state) => state.userConfig)

  // Compute active month dates
  const baseDate = useMemo(() => parseISO(activeDate), [activeDate])
  const monthStart = useMemo(() => startOfMonth(baseDate), [baseDate])
  const monthEnd = useMemo(() => endOfMonth(baseDate), [baseDate])

  const startDateStr = format(monthStart, "yyyy-MM-dd")
  const endDateStr = format(monthEnd, "yyyy-MM-dd")

  const monthDays = useMemo(
    () => eachDayOfInterval({ start: monthStart, end: monthEnd }),
    [monthStart, monthEnd]
  )

  // Navigation handlers
  const handlePrevMonth = (): void => {
    const newDate = subMonths(baseDate, 1)
    setActiveDate(format(newDate, "yyyy-MM-dd"))
  }

  const handleNextMonth = (): void => {
    const newDate = addMonths(baseDate, 1)
    setActiveDate(format(newDate, "yyyy-MM-dd"))
  }

  const handleGoToToday = (): void => {
    setActiveDate(format(new Date(), "yyyy-MM-dd"))
  }

  const activeMonthFormatted = format(baseDate, "MMMM yyyy")

  // React Query Hooks
  const habitsQuery = useHabitsQuery(startDateStr, endDateStr)
  const createHabitMutation = useCreateHabitMutation()
  const toggleLogMutation = useToggleLogMutation()
  const deleteHabitMutation = useDeleteHabitMutation()
  const reorderHabitsMutation = useReorderHabitsMutation()
  const updateHabitMutation = useUpdateHabitMutation()

  // Form states
  const [newHabitName, setNewHabitName] = useState("")
  const [newHabitCategory, setNewHabitCategory] = useState("General")
  const [newHabitSubCategory, setNewHabitSubCategory] = useState("")
  const [showAddForm, setShowAddForm] = useState(false)

  const handleAddHabit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!newHabitName.trim()) return

    try {
      await createHabitMutation.mutateAsync({
        name: newHabitName,
        category: newHabitCategory,
        subCategory: newHabitSubCategory || null,
      })
      setNewHabitName("")
      setNewHabitSubCategory("")
      setShowAddForm(false)
      showSuccessToast("Habit added successfully")
    } catch (err) {
      logger.error(err)
      showError("Error", "Failed to add habit.")
    }
  }

  const handleDeleteHabit = async (id: string): Promise<void> => {
    const isConfirmed = await confirmDestructive(
      "Delete Habit",
      "Are you sure you want to delete this habit? All check-ins will be deleted."
    )
    if (!isConfirmed) return
    try {
      await deleteHabitMutation.mutateAsync(id)
      showSuccessToast("Habit deleted successfully")
    } catch (err) {
      logger.error(err)
      showError("Error", "Failed to delete habit.")
    }
  }

  const handleToggleLog = (habitId: string, date: string): void => {
    toggleLogMutation.mutate({ habitId, date })
  }

  const handleReorderHabits = async (orderedIds: string[]): Promise<void> => {
    try {
      await reorderHabitsMutation.mutateAsync(orderedIds)
      showSuccessToast("Habits reordered")
    } catch (err) {
      logger.error(err)
      showError("Error", "Failed to reorder habits.")
    }
  }

  const handleUpdateHabit = async (id: string, name: string, category: string, subCategory: string | null): Promise<void> => {
    try {
      await updateHabitMutation.mutateAsync({ id, name, category, subCategory })
      showSuccessToast("Habit updated successfully")
    } catch (err) {
      logger.error(err)
      showError("Error", "Failed to update habit.")
    }
  }

  const listHabits = habitsQuery.data?.habits || []
  const logs = habitsQuery.data?.logs || []

  // Helper check-in check
  const isLogged = (habitId: string, dateStr: string): boolean => {
    return logs.some((l) => l.habitId === habitId && l.date === dateStr && l.status.toLowerCase() === "completed")
  }

  // --- RECAPS LOGIC ---
  const weekStart = useMemo(
    () => startOfWeek(baseDate, { weekStartsOn: userConfig.startOfWeek as 0 | 1 | 2 | 3 | 4 | 5 | 6 }),
    [baseDate, userConfig.startOfWeek]
  )
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  )

  // Calculate Active Month stats
  const currentMonthStr = activeDate.substring(0, 7) // "YYYY-MM"
  const statsQuery = useHabitStatsQuery(currentMonthStr)

  const isStatsLoading = statsQuery.isLoading || habitsQuery.isLoading

  // Prepare weekly chart data from monthlyData logs in-memory
  const chartData = useMemo(
    () =>
      weekDays.map((day) => {
        const dayStr = format(day, "yyyy-MM-dd")
        const completions = logs.filter((l) => l.date === dayStr && l.status.toLowerCase() === "completed").length || 0
        return {
          dayLabel: format(day, "EEE"),
          completions,
        }
      }),
    [weekDays, logs]
  )

  const pendingHabitLogKeys = usePendingHabitLogKeys()

  // Calculate monthly metrics
  const daysInMonth = getDaysInMonth(baseDate)
  const totalHabits = statsQuery.data?.totalHabits || 0
  const completedLogsCount = statsQuery.data?.completedCount || 0
  const totalTargetOpportunity = totalHabits * daysInMonth
  const successRate = totalTargetOpportunity > 0 
    ? Math.round((completedLogsCount / totalTargetOpportunity) * 100) 
    : 0

  return {
    activeDate,
    monthDays,
    isLoadingHabits: habitsQuery.isLoading,
    isErrorHabits: habitsQuery.isError,
    listHabits,
    isLogged,
    newHabitName,
    setNewHabitName,
    newHabitCategory,
    setNewHabitCategory,
    newHabitSubCategory,
    setNewHabitSubCategory,
    showAddForm,
    setShowAddForm,
    handleAddHabit,
    handleDeleteHabit,
    handleToggleLog,
    pendingHabitLogKeys,
    isPendingCreate: createHabitMutation.isPending,
    
    // Recaps Data
    isStatsLoading,
    isStatsError: statsQuery.isError,
    totalHabits,
    completedLogsCount,
    successRate,
    chartData,

    // Navigation
    activeMonthFormatted,
    handlePrevMonth,
    handleNextMonth,
    handleGoToToday,
    setActiveDate,

    // Reorder
    handleReorderHabits,
    isPendingReorder: reorderHabitsMutation.isPending,
    
    // Update
    handleUpdateHabit,
    isPendingUpdate: updateHabitMutation.isPending,
  }
}

export type UseHabitsPageReturn = ReturnType<typeof useHabitsPage>
