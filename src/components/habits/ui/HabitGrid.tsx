"use client"

import React from "react"
import { Habit } from "@/hooks/useHabits"
import { format } from "date-fns"
import { Plus, Loader2, Sparkles, ChevronLeft, ChevronRight } from "lucide-react"
import { HabitEditModal } from "./HabitEditModal"
import { HabitGridRow } from "./HabitGridRow"

interface HabitGridProps {
  activeDate: string
  monthDays: Date[]
  isLoadingHabits: boolean
  isErrorHabits: boolean
  listHabits: Habit[]
  isLogged: (habitId: string, dateStr: string) => boolean
  newHabitName: string
  setNewHabitName: (name: string) => void
  handleAddHabit: (e: React.FormEvent) => Promise<void>
  handleDeleteHabit: (id: string) => Promise<void>
  handleToggleLog: (habitId: string, date: string) => void
  pendingHabitLogKeys?: string[]
  isPendingCreate: boolean
  handleReorderHabits: (orderedIds: string[]) => Promise<void>
  isPendingReorder: boolean
  onSelectDate?: (dateStr: string) => void
  handleUpdateHabit: (id: string, name: string) => Promise<void>
  isPendingUpdate: boolean
}

export function HabitGrid({
  activeDate,
  monthDays,
  isLoadingHabits,
  isErrorHabits,
  listHabits,
  isLogged,
  newHabitName,
  setNewHabitName,
  handleAddHabit,
  handleDeleteHabit,
  handleToggleLog,
  pendingHabitLogKeys = [],
  isPendingCreate,
  handleReorderHabits,
  isPendingReorder,
  onSelectDate,
  handleUpdateHabit,
  isPendingUpdate,
}: HabitGridProps): React.JSX.Element {
  const [draggedId, setDraggedId] = React.useState<string | null>(null)
  const [isEditOpen, setIsEditOpen] = React.useState(false)
  const [editingHabit, setEditingHabit] = React.useState<Habit | null>(null)
  const [editName, setEditName] = React.useState("")

  const handleOpenEdit = (habit: Habit): void => {
    setEditingHabit(habit)
    setEditName(habit.name)
    setIsEditOpen(true)
  }

  const handleSaveEdit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!editingHabit || !editName.trim()) return
    await handleUpdateHabit(editingHabit.id, editName.trim())
    setIsEditOpen(false)
    setEditingHabit(null)
  }

  const handleDragStart = (e: React.DragEvent, id: string): void => {
    setDraggedId(id)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent): void => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, targetId: string): void => {
    e.preventDefault()
    if (!draggedId || draggedId === targetId) return

    const draggedIdx = listHabits.findIndex((h) => h.id === draggedId)
    const targetIdx = listHabits.findIndex((h) => h.id === targetId)
    if (draggedIdx === -1 || targetIdx === -1) return

    const newHabits = [...listHabits]
    const [draggedItem] = newHabits.splice(draggedIdx, 1)
    newHabits.splice(targetIdx, 0, draggedItem)

    handleReorderHabits(newHabits.map((h) => h.id))
    setDraggedId(null)
  }

  const handleMoveUp = (idx: number): void => {
    if (idx <= 0) return
    const newHabits = [...listHabits]
    const [item] = newHabits.splice(idx, 1)
    newHabits.splice(idx - 1, 0, item)
    handleReorderHabits(newHabits.map((h) => h.id))
  }

  const handleMoveDown = (idx: number): void => {
    if (idx >= listHabits.length - 1) return
    const newHabits = [...listHabits]
    const [item] = newHabits.splice(idx, 1)
    newHabits.splice(idx + 1, 0, item)
    handleReorderHabits(newHabits.map((h) => h.id))
  }

  const scrollContainerRef = React.useRef<HTMLDivElement>(null)
  const prevActiveDateRef = React.useRef<string | null>(null)

  const handleScrollLeft = (): void => {
    scrollContainerRef.current?.scrollBy({ left: -240, behavior: "smooth" })
  }

  const handleScrollRight = (): void => {
    scrollContainerRef.current?.scrollBy({ left: 240, behavior: "smooth" })
  }

  const handleScrollToActive = (): void => {
    if (!scrollContainerRef.current) return
    const activeEl = scrollContainerRef.current.querySelector<HTMLElement>(
      "[data-active-date='true']"
    )
    if (activeEl) {
      const container = scrollContainerRef.current
      const containerWidth = container.clientWidth
      const stickyWidth = window.innerWidth < 640 ? 128 : 256
      const targetLeft = Math.max(
        0,
        activeEl.offsetLeft -
          stickyWidth -
          (containerWidth - stickyWidth) / 2 +
          activeEl.clientWidth / 2
      )
      container.scrollTo({ left: targetLeft, behavior: "smooth" })
    }
  }

  React.useEffect(() => {
    if (!scrollContainerRef.current) return
    if (prevActiveDateRef.current === activeDate) return
    prevActiveDateRef.current = activeDate
    handleScrollToActive()
  }, [activeDate])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            Habits List
          </h3>
          <div className="flex items-center gap-1 sm:hidden">
            <button
              type="button"
              onClick={handleScrollLeft}
              className="p-1.5 rounded-xl bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground active:scale-95 transition-all border border-border/40"
              title="Scroll left"
              aria-label="Scroll dates left"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleScrollToActive}
              className="px-2 py-1 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold tracking-wide active:scale-95 transition-all border border-primary/20"
              title="Go to active date"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleScrollRight}
              className="p-1.5 rounded-xl bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground active:scale-95 transition-all border border-border/40"
              title="Scroll right"
              aria-label="Scroll dates right"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Inline Quick-Add Habit Form */}
        <form
          onSubmit={handleAddHabit}
          className="flex items-center gap-2 w-full sm:w-auto sm:min-w-[340px]"
        >
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="e.g. Workout, Read books 15 mins..."
            aria-label="New habit name"
            className="flex-1 min-w-0 rounded-xl border border-border/60 bg-background/60 px-3.5 py-2 text-xs sm:text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            disabled={isPendingCreate || !newHabitName.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
          >
            {isPendingCreate ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
            <span>Add Habit</span>
          </button>
        </form>
      </div>

      <div
        ref={scrollContainerRef}
        style={{ overflowX: "auto" }}
        className="bento-card scroll-smooth"
      >
        <table className="w-full border-collapse text-center text-sm min-w-[850px] sm:min-w-[1200px]">
          <thead>
            <tr className="bg-secondary/50 text-xs font-bold text-muted-foreground border-b border-border/60 uppercase tracking-wider">
              <th className="sticky left-0 px-2 sm:px-6 py-3 sm:py-4 text-left font-bold text-muted-foreground w-32 sm:w-64 min-w-[128px] sm:min-w-[256px] select-none bg-card/95 backdrop-blur-md z-20 border-r border-border/60 shadow-sm">
                Habit
              </th>
              {monthDays.map((day) => {
                const dayStr = format(day, "yyyy-MM-dd")
                const isSel = dayStr === activeDate
                return (
                  <th
                    key={day.toISOString()}
                    data-active-date={isSel ? "true" : undefined}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectDate?.(dayStr)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        onSelectDate?.(dayStr)
                      }
                    }}
                    className={`px-0.5 sm:px-1 py-2 sm:py-3 font-bold select-none min-w-[32px] sm:min-w-[36px] cursor-pointer hover:bg-secondary/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      isSel ? "text-primary bg-primary/5 font-black" : ""
                    }`}
                    title={`Select ${format(day, "MMMM d, yyyy")}`}
                    aria-label={`Select ${format(day, "MMMM d, yyyy")}`}
                  >
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="text-micro font-black uppercase tracking-wider opacity-75">
                        {format(day, "EE").slice(0, 2)}
                      </span>
                      <span
                        className={`text-xs h-5 w-5 sm:h-6 sm:w-6 flex items-center justify-center rounded-full ${
                          isSel
                            ? "bg-primary text-primary-foreground font-black shadow-glow"
                            : ""
                        }`}
                      >
                        {format(day, "d")}
                      </span>
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {isLoadingHabits ? (
              Array.from({ length: 3 }).map((_, rIdx) => (
                <tr key={rIdx} className="animate-pulse">
                  <td className="p-3 text-left">
                    <div className="h-4 w-24 bg-muted/20 rounded-md" />
                  </td>
                  {monthDays.map((_, dIdx) => (
                    <td key={dIdx} className="p-1">
                      <div className="h-6 w-6 bg-muted/20 rounded mx-auto" />
                    </td>
                  ))}
                </tr>
              ))
            ) : isErrorHabits ? (
              <tr>
                <td
                  colSpan={monthDays.length + 1}
                  className="py-24 text-center text-sm text-destructive bg-card/50 font-semibold"
                >
                  Error loading habits. Please check database configuration.
                </td>
              </tr>
            ) : listHabits.length === 0 ? (
              <tr>
                <td
                  colSpan={monthDays.length + 1}
                  className="py-12 text-center text-sm text-muted-foreground bg-card/50"
                >
                  No habits registered yet. Type a habit name above and press
                  Enter.
                </td>
              </tr>
            ) : (
              listHabits.map((habit, idx) => (
                <HabitGridRow
                  key={habit.id}
                  habit={habit}
                  index={idx}
                  isFirst={idx === 0}
                  isLast={idx === listHabits.length - 1}
                  isDragged={draggedId === habit.id}
                  activeDate={activeDate}
                  monthDays={monthDays}
                  isLogged={isLogged}
                  pendingHabitLogKeys={pendingHabitLogKeys}
                  isPendingReorder={isPendingReorder}
                  onDragStart={handleDragStart}
                  onDragEnd={() => setDraggedId(null)}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onMoveUp={handleMoveUp}
                  onMoveDown={handleMoveDown}
                  onOpenEdit={handleOpenEdit}
                  onDeleteHabit={handleDeleteHabit}
                  onToggleLog={handleToggleLog}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <HabitEditModal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false)
          setEditingHabit(null)
        }}
        onSubmit={handleSaveEdit}
        name={editName}
        onNameChange={setEditName}
        isPendingUpdate={isPendingUpdate}
      />
    </div>
  )
}
