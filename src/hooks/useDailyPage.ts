"use client"
import { logger } from "@/lib/logger";

import React, { useState, useEffect, useMemo, useRef } from "react"
import { parsePicUrls, serializePicUrls } from "@/lib/utils"
import { useWorkspaceStore } from "@/store/workspaceStore"
import {
  useTimetableQuery,
  useCreateTimetableBlockMutation,
  useDeleteTimetableBlockMutation,
  useUpdateTimetableBlockMutation,
} from "@/hooks/useDaily"
import {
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

export interface ExtraDailyFlowRow {
  id: string
  date: string
  startTime: string
  endTime: string
  duration: string
  title: string
  entryType: "online" | "offline"
  link: string
  location: string
  category: string
  subCategory: string
  scheduleType: "custom" | "weekly" | "fixed"
  isTodo: boolean
  daysOfWeek: number[]
}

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
  const [entryType, setEntryType] = useState<"online" | "offline">("online")
  const [entryLink, setEntryLink] = useState("")
  const [entryLocation, setEntryLocation] = useState("")
  const [entryCategory, setEntryCategory] = useState("General")
  const [entrySubCategory, setEntrySubCategory] = useState("")
  const [combinedErrorMsg, setCombinedErrorMsg] = useState<string | null>(null)
  const [isPendingCombined, setIsPendingCombined] = useState(false)
  const [newTodoText, setNewTodoText] = useState("")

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
    overrideData?: {
      title?: string
      link?: string
      location?: string
      extraRows?: ExtraDailyFlowRow[]
    }
  ): Promise<boolean> => {
    e.preventDefault()
    setCombinedErrorMsg(null)
    const mainTitle = (overrideData?.title ?? entryTitle).trim()
    const mainLink = entryType === "online" ? (overrideData?.link ?? entryLink).trim() : ""
    const mainLocation = entryType === "offline" ? (overrideData?.location ?? entryLocation).trim() : ""
    if (!mainTitle) return false

    setIsPendingCombined(true)
    try {
      const promises: Promise<unknown>[] = []

      interface FlowEntryPayload {
        date: string
        startTime: string
        endTime: string
        title: string
        link: string
        location: string
        category: string
        subCategory: string
        scheduleType: "custom" | "weekly" | "fixed"
        isTodo: boolean
        daysOfWeek: number[]
      }

      const addEntry = (item: FlowEntryPayload) => {
        if (item.startTime >= item.endTime) {
          throw new Error("End time must be after start time.")
        }

        const blockColor = categories.find((c) => c.name === item.category)?.color || "blue"

        if (item.scheduleType === "fixed") {
          promises.push(
            createBlockMutation.mutateAsync({
              dayOfWeek: -1,
              startTime: item.startTime,
              endTime: item.endTime,
              title: item.title,
              category: item.category,
              subCategory: item.subCategory || null,
              color: blockColor,
              date: undefined,
              isTodo: item.isTodo,
              link: item.link || undefined,
              location: item.location || null,
            })
          )
        } else if (item.scheduleType === "weekly") {
          if (item.daysOfWeek.length === 0) {
            throw new Error("Pilih minimal 1 hari untuk jadwal mingguan.")
          }
          for (const day of item.daysOfWeek) {
            promises.push(
              createBlockMutation.mutateAsync({
                dayOfWeek: day,
                startTime: item.startTime,
                endTime: item.endTime,
                title: item.title,
                category: item.category,
                subCategory: item.subCategory || null,
                color: blockColor,
                date: undefined,
                isTodo: item.isTodo,
                link: item.link || undefined,
                location: item.location || null,
              })
            )
          }
        } else {
          const targetDayOfWeek = parseISO(item.date).getDay()
          promises.push(
            createBlockMutation.mutateAsync({
              dayOfWeek: targetDayOfWeek,
              startTime: item.startTime,
              endTime: item.endTime,
              title: item.title,
              category: item.category,
              subCategory: item.subCategory || null,
              color: blockColor,
              date: item.date,
              isTodo: item.isTodo,
              link: item.link || undefined,
              location: item.location || null,
            })
          )
        }
      }

      // 1. Add primary entry
      addEntry({
        date: chooseDate,
        startTime: timetableStartTime,
        endTime: timetableEndTime,
        title: mainTitle,
        link: mainLink,
        location: mainLocation,
        category: entryCategory,
        subCategory: entrySubCategory,
        scheduleType: timetableScheduleType,
        isTodo: timetableIsTodo,
        daysOfWeek: timetableDaysOfWeek.length > 0 ? timetableDaysOfWeek : [timetableDayOfWeek],
      })

      // 2. Add extra rows if provided (with their own full configuration)
      if (overrideData?.extraRows && overrideData.extraRows.length > 0) {
        overrideData.extraRows.forEach((row) => {
          if (row.title.trim()) {
            addEntry({
              date: row.date || chooseDate,
              startTime: row.startTime,
              endTime: row.endTime,
              title: row.title.trim(),
              link: row.entryType === "online" ? row.link.trim() : "",
              location: row.entryType === "offline" ? row.location.trim() : "",
              category: row.category || "General",
              subCategory: row.subCategory || "",
              scheduleType: row.scheduleType,
              isTodo: row.isTodo,
              daysOfWeek: row.daysOfWeek,
            })
          }
        })
      }

      await Promise.all(promises)
      setEntryTitle("")
      setEntryLink("")
      setEntryLocation("")
      setEntrySubCategory("")
      setChooseDate(activeDate)
      showSuccessToast("Timetable schedule added")
      return true
    } catch (err) {
      setCombinedErrorMsg(err instanceof Error ? err.message : "Failed to add entry")
      return false
    } finally {
      setIsPendingCombined(false)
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

  const handleAddTodo = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    const trimmed = newTodoText.trim()
    if (!trimmed) return

    try {
      await createTodoMutation.mutateAsync({
        date: activeDate,
        text: trimmed,
      })
      setNewTodoText("")
      showSuccessToast("To-do added")
    } catch {
      await showError("Error", "Failed to add to-do.")
    }
  }

  const handleToggleTodo = (id: string, completed: boolean): void => {
    if (pendingTodoIds.includes(id)) return
    toggleTodoMutation.mutate({ id, completed: !completed })
  }

  const updateTodoMutation = useUpdateDailyTodoMutation(activeDate)

  const handleUpdateTodo = async (id: string, text: string): Promise<void> => {
    try {
      await updateTodoMutation.mutateAsync({ id, text })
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

  const realTodayDate = useWorkspaceStore((state) => state.realTodayDate)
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

  const isViewingToday = activeDate === realTodayDate

  const activeDayBlocks = useMemo(() => {
    const activeDayOfWeek = baseDate.getDay()
    return timetableList
      .filter(
        (block) =>
          block.dayOfWeek === -1 ||
          block.date === activeDate ||
          (block.dayOfWeek === activeDayOfWeek && !block.date)
      )
      .sort((a, b) => {
        if (isViewingToday) {
          const aPassed = a.endTime <= currentTimeStr
          const bPassed = b.endTime <= currentTimeStr
          if (aPassed !== bPassed) return aPassed ? 1 : -1
        }
        return a.startTime.localeCompare(b.startTime)
      })
  }, [timetableList, activeDate, baseDate, isViewingToday, currentTimeStr])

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
    location?: string | null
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
    entryType,
    setEntryType,
    entryLink,
    setEntryLink,
    entryLocation,
    setEntryLocation,
    entryCategory,
    setEntryCategory,
    entrySubCategory,
    setEntrySubCategory,
    chooseDate,
    setChooseDate,
    combinedErrorMsg,
    setCombinedErrorMsg,
    isPendingCombined,
    handleAddDailyEntry,

    // Todos
    todos,
    todosLoading,
    todosError,
    newTodoText,
    setNewTodoText,
    handleAddTodo,
    handleToggleTodo,
    handleDeleteTodo,
    handleUpdateTodo,
    todoCreatePending: createTodoMutation.isPending,
    pendingTodoIds,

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
    timetableScheduleType,
    setTimetableScheduleType,
    timetableDayOfWeek,
    setTimetableDayOfWeek,
    timetableDaysOfWeek,
    setTimetableDaysOfWeek,
    handleDeleteTimetableBlock,
    handleUpdateTimetableBlock,
    activeDayBlocks,
    isViewingToday,
    currentTimeStr,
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
