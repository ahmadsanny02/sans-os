"use client"
import { logger } from "@/lib/logger";

import React, { useState, useEffect, useMemo, useRef } from "react"
import { parsePicUrls, serializePicUrls } from "@/lib/utils"
import { useWorkspaceStore } from "@/store/workspaceStore"
import {
  usePrioritiesQuery,
  useCreatePriorityMutation,
  useTogglePriorityMutation,
  useDeletePriorityMutation,
  useUpdatePriorityMutation,
  useTimetableQuery,
  useCreateTimetableBlockMutation,
  useDeleteTimetableBlockMutation,
  useUpdateTimetableBlockMutation,
  usePendingPriorityIds,
} from "@/hooks/useDaily"
import {
  DailyTodo,
  useDailyTodosQuery,
  useCreateDailyTodoMutation,
  useToggleDailyTodoMutation,
  useDeleteDailyTodoMutation,
  useUpdateDailyTodoMutation,
  useDailyLogQuery,
  useSaveDailyLogMutation,
  usePendingDailyTodoIds,
} from "@/hooks/useDailyLogs"
import {
  useHabitsQuery,
  useToggleLogMutation,
  usePendingHabitIds,
} from "@/hooks/useHabits"
import { format, parseISO, addDays, subDays } from "date-fns"
import { confirmDestructive, showError, showSuccessToast } from "@/lib/sweetalert"
import { useCategories } from "@/hooks/useCategories"

type TabType = "journal" | "gratitude" | "notes"

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60) % 24
  const m = mins % 60
  const hStr = h.toString().padStart(2, "0")
  const mStr = m.toString().padStart(2, "0")
  return `${hStr}:${mStr}`
}

export function useDailyPage() {
  const { categories } = useCategories({ includeSubCategories: false })
  const activeDate = useWorkspaceStore((state) => state.activeDate)
  const setActiveDate = useWorkspaceStore((state) => state.setActiveDate)

  const baseDate = useMemo(() => parseISO(activeDate), [activeDate])

  // Unified form states
  const [entryTitle, setEntryTitle] = useState("")
  const [entryLink, setEntryLink] = useState("")
  const [targetTimetable, setTargetTimetable] = useState(false)
  const [targetTodo, setTargetTodo] = useState(false)
  const [targetPriority, setTargetPriority] = useState(false)
  const [todoCategory, setTodoCategory] = useState("General")
  const [todoSubCategory, setTodoSubCategory] = useState("")
  const [combinedErrorMsg, setCombinedErrorMsg] = useState<string | null>(null)
  const [isPendingCombined, setIsPendingCombined] = useState(false)

  const [chooseDate, setChooseDate] = useState(activeDate)

  // Navigation handlers
  const handlePrevDay = (): void => {
    const newDate = subDays(baseDate, 1)
    setActiveDate(format(newDate, "yyyy-MM-dd"))
  }

  const handleNextDay = (): void => {
    const newDate = addDays(baseDate, 1)
    setActiveDate(format(newDate, "yyyy-MM-dd"))
  }

  const handleGoToToday = (): void => {
    setActiveDate(format(new Date(), "yyyy-MM-dd"))
  }

  const handleAddDailyEntry = async (
    e: React.FormEvent,
    overrideData?: { title?: string; link?: string; extraRows?: Array<{ id?: string; title: string; link: string }> }
  ): Promise<boolean> => {
    e.preventDefault()
    setCombinedErrorMsg(null)
    const mainTitle = (overrideData?.title ?? entryTitle).trim()
    const mainLink = (overrideData?.link ?? entryLink).trim()
    if (!mainTitle) return false

    setIsPendingCombined(true)
    try {
      const promises: Promise<unknown>[] = []

      let addedPrioritiesCount = 0

      const addEntry = (title: string, link: string, orderIdx?: number) => {
        if (targetTimetable) {
          if (timetableStartTime >= timetableEndTime) {
            throw new Error("End time must be after start time.")
          }

          if (timetableScheduleType === "fixed") {
            promises.push(
              createBlockMutation.mutateAsync({
                dayOfWeek: -1,
                startTime: timetableStartTime,
                endTime: timetableEndTime,
                title: title,
                category: timetableCategory,
                subCategory: timetableSubCategory || null,
                color: categories.find((c) => c.name === timetableCategory)?.color || "blue",
                date: undefined,
                isTodo: timetableIsTodo,
                link: link || undefined,
              })
            )
          } else if (timetableScheduleType === "weekly") {
            const daysToCreate = timetableDaysOfWeek.length > 0 ? timetableDaysOfWeek : [timetableDayOfWeek]
            if (daysToCreate.length === 0) {
              throw new Error("Pilih minimal 1 hari untuk jadwal mingguan.")
            }
            for (const day of daysToCreate) {
              promises.push(
                createBlockMutation.mutateAsync({
                  dayOfWeek: day,
                  startTime: timetableStartTime,
                  endTime: timetableEndTime,
                  title: title,
                  category: timetableCategory,
                  subCategory: timetableSubCategory || null,
                  color: categories.find((c) => c.name === timetableCategory)?.color || "blue",
                  date: undefined,
                  isTodo: timetableIsTodo,
                  link: link || undefined,
                })
              )
            }
          } else {
            const targetDayOfWeek = parseISO(chooseDate).getDay()
            const targetDate = chooseDate

            promises.push(
              createBlockMutation.mutateAsync({
                dayOfWeek: targetDayOfWeek,
                startTime: timetableStartTime,
                endTime: timetableEndTime,
                title: title,
                category: timetableCategory,
                subCategory: timetableSubCategory || null,
                color: categories.find((c) => c.name === timetableCategory)?.color || "blue",
                date: targetDate,
                isTodo: timetableIsTodo,
                link: link || undefined,
              })
            )
          }
        }

        if (targetTodo) {
          promises.push(
            createTodoMutation.mutateAsync({
              date: chooseDate,
              text: title,
              link: link || undefined,
              category: todoCategory,
              subCategory: todoSubCategory || null,
            })
          )
        }

        if (targetPriority) {
          if (chooseDate === activeDate && (listPriorities.length + addedPrioritiesCount) >= 5) {
            throw new Error("You can only have a maximum of 5 priorities per day.")
          }
          const finalOrderIdx = orderIdx !== undefined
            ? orderIdx
            : (chooseDate === activeDate ? listPriorities.length + addedPrioritiesCount : undefined)
          addedPrioritiesCount++
          promises.push(
            createPriorityMutation.mutateAsync({
              date: chooseDate,
              text: title,
              orderIndex: finalOrderIdx,
              link: link || undefined,
              category: priorityCategory,
              subCategory: prioritySubCategory || null,
            })
          )
        }
      }

      if (!targetTimetable && !targetTodo && !targetPriority) {
        throw new Error("Please select at least one destination (Timetable, Task, or Priority).")
      }

      // 1. Add primary entry
      addEntry(mainTitle, mainLink)

      // 2. Add extra rows if provided
      if (overrideData?.extraRows && overrideData.extraRows.length > 0) {
        overrideData.extraRows.forEach((row, i) => {
          if (row.title.trim()) {
            const idx = chooseDate === activeDate ? listPriorities.length + 1 + i : undefined
            addEntry(row.title.trim(), row.link.trim(), idx)
          }
        })
      }

      await Promise.all(promises)
      setEntryTitle("")
      setEntryLink("")
      setTimetableSubCategory("")
      setPrioritySubCategory("")
      // Uncheck all destinations to reset cleanly
      setTargetTimetable(false)
      setTargetTodo(false)
      setTargetPriority(false)
      setChooseDate(activeDate)
      showSuccessToast("Daily Flow item added")
      return true
    } catch (err) {
      setCombinedErrorMsg(err instanceof Error ? err.message : "Failed to add entry")
      return false
    } finally {
      setIsPendingCombined(false)
    }
  }

  // ==========================================
  // Priorities State & Handlers
  // ==========================================
  const { data: listPriorities = [], isLoading: prioritiesLoading, isError: prioritiesError } = usePrioritiesQuery(activeDate)
  const createPriorityMutation = useCreatePriorityMutation()
  const togglePriorityMutation = useTogglePriorityMutation(activeDate)
  const deletePriorityMutation = useDeletePriorityMutation()
  const pendingPriorityIds = usePendingPriorityIds()

  const handleTogglePriority = (id: string, completed: boolean): void => {
    if (pendingPriorityIds.includes(id)) return
    togglePriorityMutation.mutate({ id, completed: !completed })
  }

  const updatePriorityMutation = useUpdatePriorityMutation(activeDate)

  const handleUpdatePriority = async (id: string, text: string, link: string, category?: string, subCategory?: string | null, date?: string): Promise<void> => {
    try {
      await updatePriorityMutation.mutateAsync({ id, text, link: link || undefined, category, subCategory, date })
      showSuccessToast("Priority updated")
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to update priority."
      await showError("Error", errMsg)
    }
  }

  const handleDeletePriority = async (id: string): Promise<void> => {
    const isConfirmed = await confirmDestructive(
      "Delete Priority",
      "Are you sure you want to delete this priority?"
    )
    if (!isConfirmed) return
    try {
      await deletePriorityMutation.mutateAsync(id)
      showSuccessToast("Priority deleted")
    } catch {
      await showError("Error", "Failed to delete priority.")
    }
  }

  // ==========================================
  // Todos State & Handlers
  // ==========================================
  const { data: todos = [], isLoading: todosLoading, isError: todosError } = useDailyTodosQuery(activeDate)
  const createTodoMutation = useCreateDailyTodoMutation()
  const toggleTodoMutation = useToggleDailyTodoMutation(activeDate)
  const deleteTodoMutation = useDeleteDailyTodoMutation(activeDate)
  const pendingTodoIds = usePendingDailyTodoIds()

  const handleToggleTodo = (id: string, completed: boolean): void => {
    if (pendingTodoIds.includes(id)) return
    toggleTodoMutation.mutate({ id, completed: !completed })
  }

  const updateTodoMutation = useUpdateDailyTodoMutation(activeDate)

  const handleUpdateTodo = async (
    id: string,
    text: string,
    link: string,
    category?: string,
    subCategory?: string | null
  ): Promise<void> => {
    try {
      await updateTodoMutation.mutateAsync({
        id,
        text,
        link: link || undefined,
        category: category || "General",
        subCategory: subCategory !== undefined ? subCategory : undefined,
      })
      showSuccessToast("Todo updated")
    } catch {
      await showError("Error", "Failed to update todo.")
    }
  }

  const handleDeleteTodo = async (id: string): Promise<void> => {
    const isConfirmed = await confirmDestructive(
      "Delete Todo",
      "Are you sure you want to delete this todo item?"
    )
    if (!isConfirmed) return
    try {
      await deleteTodoMutation.mutateAsync(id)
      showSuccessToast("Todo deleted")
    } catch {
      await showError("Error", "Failed to delete todo.")
    }
  }

  const [promotingTodoIds, setPromotingTodoIds] = useState<string[]>([])

  const handlePromoteTodoToPriority = async (todo: DailyTodo): Promise<void> => {
    if (promotingTodoIds.includes(todo.id)) return

    if (listPriorities.length >= 5) {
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

  // ==========================================
  // Habits Sync State & Handlers
  // ==========================================
  const { data: habitsData, isLoading: habitsLoading, isError: habitsError } = useHabitsQuery(activeDate, activeDate)
  const toggleHabitMutation = useToggleLogMutation()
  const pendingHabitIds = usePendingHabitIds()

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

  const handleToggleHabit = (habitId: string): void => {
    if (pendingHabitIds.includes(habitId)) return
    toggleHabitMutation.mutate({ habitId, date: activeDate })
  }

  // ==========================================
  // Timetable State & Handlers
  // ==========================================
  const { data: timetableList = [], isLoading: timetableLoading, isError: timetableError } = useTimetableQuery()
  const createBlockMutation = useCreateTimetableBlockMutation()
  const deleteBlockMutation = useDeleteTimetableBlockMutation()

  const [showTimetableAddForm, setShowTimetableAddForm] = useState(false)
  const [timetableStartTime, _setTimetableStartTime] = useState("08:00")
  const [timetableEndTime, _setTimetableEndTime] = useState("09:00")
  const [timetableDuration, _setTimetableDuration] = useState("60")
  const [timetableIsTodo, setTimetableIsTodo] = useState(false)
  const [timetableCategory, setTimetableCategory] = useState("General")
  const [timetableSubCategory, setTimetableSubCategory] = useState("")
  const [priorityCategory, setPriorityCategory] = useState("General")
  const [prioritySubCategory, setPrioritySubCategory] = useState("")
  const [timetableScheduleType, setTimetableScheduleType] = useState<"custom" | "weekly" | "fixed">("custom")
  const [prevActiveDate, setPrevActiveDate] = useState(activeDate)
  const [timetableDayOfWeek, setTimetableDayOfWeek] = useState(() => parseISO(activeDate).getDay())
  const [timetableDaysOfWeek, setTimetableDaysOfWeek] = useState<number[]>(() => [parseISO(activeDate).getDay()])

  if (activeDate !== prevActiveDate) {
    setPrevActiveDate(activeDate)
    setChooseDate(activeDate)
    const currentDay = parseISO(activeDate).getDay()
    setTimetableDayOfWeek(currentDay)
    setTimetableDaysOfWeek([currentDay])
  }

  const setTimetableStartTime = (newVal: string) => {
    _setTimetableStartTime(newVal)
    if (timetableDuration) {
      const dur = parseInt(timetableDuration, 10)
      if (!isNaN(dur) && dur > 0) {
        const startMins = timeToMinutes(newVal)
        const endMins = startMins + dur
        _setTimetableEndTime(minutesToTime(endMins))
      }
    }
  }

  const setTimetableEndTime = (newVal: string) => {
    _setTimetableEndTime(newVal)
    if (timetableStartTime) {
      const startMins = timeToMinutes(timetableStartTime)
      const endMins = timeToMinutes(newVal)
      let diff = endMins - startMins
      if (diff < 0) diff += 24 * 60
      _setTimetableDuration(diff.toString())
    }
  }

  const setTimetableDuration = (newVal: string) => {
    _setTimetableDuration(newVal)
    const dur = parseInt(newVal, 10)
    if (!isNaN(dur) && dur > 0 && timetableStartTime) {
      const startMins = timeToMinutes(timetableStartTime)
      const endMins = startMins + dur
      _setTimetableEndTime(minutesToTime(endMins))
    }
  }

  const activeDayBlocks = useMemo(() => {
    const activeDayOfWeek = baseDate.getDay()
    return timetableList
      .filter((block) => block.dayOfWeek === -1 || block.date === activeDate || (block.dayOfWeek === activeDayOfWeek && !block.date))
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [timetableList, activeDate, baseDate])

  const updateBlockMutation = useUpdateTimetableBlockMutation()

  const handleUpdateTimetableBlock = async (body: {
    id: string
    dayOfWeek?: number
    startTime?: string
    endTime?: string
    title?: string
    category?: string
    subCategory?: string | null
    color?: string
    date?: string | null
    isTodo?: boolean
    link?: string
  }): Promise<void> => {
    try {
      await updateBlockMutation.mutateAsync(body)
      showSuccessToast("Schedule block updated")
    } catch {
      await showError("Error", "Failed to update schedule block.")
    }
  }

  const handleDeleteTimetableBlock = async (id: string): Promise<void> => {
    const isConfirmed = await confirmDestructive(
      "Delete Schedule Block",
      "Are you sure you want to delete this time block?"
    )
    if (!isConfirmed) return
    try {
      await deleteBlockMutation.mutateAsync(id)
      showSuccessToast("Schedule block deleted")
    } catch {
      await showError("Error", "Failed to delete schedule block.")
    }
  }

  // ==========================================
  // Reflections State & Handlers
  // ==========================================
  const { data: log, isLoading: logLoading, isError: logError } = useDailyLogQuery(activeDate)
  const saveReflectionsMutation = useSaveDailyLogMutation()

  const [activeReflectionTab, setActiveReflectionTab] = useState<TabType>("journal")
  const [journal, setJournal] = useState("")
  const [notes, setNotes] = useState("")
  const [gratitude, setGratitude] = useState("")

  const loadedLogDateRef = useRef<string | null>(null)

  useEffect(() => {
    if (loadedLogDateRef.current !== activeDate) {
      if (log === undefined) {
        setJournal("")
        setNotes("")
        setGratitude("")
        return
      }
      loadedLogDateRef.current = activeDate
      setJournal(log?.journal || "")
      setNotes(log?.notes || "")
      setGratitude(log?.gratitude || "")
    }
  }, [log, activeDate])

  const handleSaveReflections = async (): Promise<void> => {
    try {
      await saveReflectionsMutation.mutateAsync({
        date: activeDate,
        journal,
        notes,
        gratitude,
      })
      showSuccessToast("Reflections saved")
    } catch (err) {
      logger.error("Failed to save reflections", err)
      await showError("Save Failed", "Failed to save your reflections. Please try again.")
    }
  }

  // ==========================================
  // Pic of the Day State & Handlers
  // ==========================================
  const savePicMutation = useSaveDailyLogMutation()
  const [isUploadingPic, setIsUploadingPic] = useState(false)
  const [isDeletingPic, setIsDeletingPic] = useState(false)
  const [picErrorMsg, setPicErrorMsg] = useState<string | null>(null)

  const picUrls = useMemo(() => parsePicUrls(log?.picUrl), [log?.picUrl])
  const picUrl = picUrls[0] || undefined

  const handleUploadFiles = async (selectedFiles: File[]): Promise<void> => {
    if (selectedFiles.length === 0) return

    setIsUploadingPic(true)
    setPicErrorMsg(null)

    try {
      const formData = new FormData()
      selectedFiles.forEach((file) => {
        formData.append("files", file)
      })
      formData.append("date", activeDate)

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string }
        throw new Error(errData.error || `Failed to upload image (${res.status})`)
      }

      const data = await res.json()
      const newUrls: string[] = Array.isArray(data.urls)
        ? data.urls
        : data.url
          ? [data.url]
          : []

      const updatedUrls = [...picUrls, ...newUrls]

      await savePicMutation.mutateAsync({
        date: activeDate,
        picUrl: serializePicUrls(updatedUrls),
      })
      showSuccessToast(
        newUrls.length > 1
          ? `${newUrls.length} photos uploaded successfully`
          : "Photo uploaded successfully"
      )
    } catch (err) {
      setPicErrorMsg(err instanceof Error ? err.message : "Failed to upload image")
    } finally {
      setIsUploadingPic(false)
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const fileList = e.target.files
    if (!fileList || fileList.length === 0) return

    const selectedFiles = Array.from(fileList)
    if (e.target) {
      e.target.value = ""
    }
    await handleUploadFiles(selectedFiles)
  }

  const handleDeletePic = async (indexToDelete?: number): Promise<void> => {
    if (picUrls.length === 0) return

    const isMultiple = picUrls.length > 1
    const confirmTitle =
      isMultiple && indexToDelete !== undefined
        ? `Remove Photo #${indexToDelete + 1}`
        : "Remove Photo"
    const confirmText =
      isMultiple && indexToDelete !== undefined
        ? `Are you sure you want to remove photo #${indexToDelete + 1}?`
        : "Are you sure you want to remove today's photo?"

    const isConfirmed = await confirmDestructive(confirmTitle, confirmText)
    if (!isConfirmed) return

    setIsDeletingPic(true)
    setPicErrorMsg(null)
    try {
      let updatedUrls: string[] = []
      if (
        typeof indexToDelete === "number" &&
        indexToDelete >= 0 &&
        indexToDelete < picUrls.length
      ) {
        updatedUrls = picUrls.filter((_, idx) => idx !== indexToDelete)
      } else {
        updatedUrls = []
      }

      await savePicMutation.mutateAsync({
        date: activeDate,
        picUrl: serializePicUrls(updatedUrls),
      })
      showSuccessToast("Photo removed successfully")
    } catch (err) {
      logger.error(err)
      setPicErrorMsg("Failed to remove photo")
      await showError("Error", "Failed to remove photo")
    } finally {
      setIsDeletingPic(false)
    }
  }

  return {
    activeDate,
    baseDate,
    handlePrevDay,
    handleNextDay,
    handleGoToToday,

    // Unified Entry states
    entryTitle,
    setEntryTitle,
    entryLink,
    setEntryLink,
    targetTimetable,
    setTargetTimetable,
    targetTodo,
    setTargetTodo,
    targetPriority,
    setTargetPriority,
    todoCategory,
    setTodoCategory,
    todoSubCategory,
    setTodoSubCategory,
    chooseDate,
    setChooseDate,
    combinedErrorMsg,
    setCombinedErrorMsg,
    isPendingCombined,
    handleAddDailyEntry,

    // Priorities
    listPriorities,
    prioritiesLoading,
    prioritiesError,
    handleTogglePriority,
    handleDeletePriority,
    handleUpdatePriority,
    priorityCreatePending: createPriorityMutation.isPending,
    pendingPriorityIds,

    // Todos
    todos,
    todosLoading,
    todosError,
    handleToggleTodo,
    handleDeleteTodo,
    handleUpdateTodo,
    todoCreatePending: createTodoMutation.isPending,
    pendingTodoIds,
    promotingTodoIds,
    handlePromoteTodoToPriority,

    // Timetable
    timetableList,
    timetableLoading,
    timetableError,
    showTimetableAddForm,
    setShowTimetableAddForm,
    timetableStartTime,
    setTimetableStartTime,
    timetableEndTime,
    setTimetableEndTime,
    timetableDuration,
    setTimetableDuration,
    timetableIsTodo,
    setTimetableIsTodo,
    timetableCategory,
    setTimetableCategory,
    timetableSubCategory,
    setTimetableSubCategory,
    priorityCategory,
    setPriorityCategory,
    prioritySubCategory,
    setPrioritySubCategory,
    timetableScheduleType,
    setTimetableScheduleType,
    timetableDayOfWeek,
    setTimetableDayOfWeek,
    timetableDaysOfWeek,
    setTimetableDaysOfWeek,
    handleDeleteTimetableBlock,
    handleUpdateTimetableBlock,
    activeDayBlocks,
    timetableCreatePending: createBlockMutation.isPending,

    // Reflections
    logLoading,
    logError,
    activeReflectionTab,
    setActiveReflectionTab,
    journal,
    setJournal,
    notes,
    setNotes,
    gratitude,
    setGratitude,
    handleSaveReflections,
    reflectionsSavePending: saveReflectionsMutation.isPending,

    // Pics
    isUploadingPic,
    isDeletingPic,
    picErrorMsg,
    picUrl,
    picUrls,
    handleFileChange,
    handleUploadFiles,
    handleDeletePic,
    picSavePending: savePicMutation.isPending || isUploadingPic || isDeletingPic,

    // Habits Checklist Sync
    habits: todayHabits,
    habitsLoading,
    habitsError,
    handleToggleHabit,
    pendingHabitIds,
  }
}

export type UseDailyPageReturn = ReturnType<typeof useDailyPage>
