"use client"

import React from "react"
import { format } from "date-fns"
import {
  Check,
  ChevronDown,
  ChevronUp,
  Edit2,
  GripVertical,
  Loader2,
  Trash2,
} from "lucide-react"
import { Habit } from "@/hooks/useHabits"
import { IconActionButton } from "@/components/ui/IconActionButton"

const CHECKED_THEME = {
  color: "text-primary",
  bg: "bg-primary/10",
  border: "border-primary/20",
}

interface HabitGridRowProps {
  habit: Habit
  index: number
  isFirst: boolean
  isLast: boolean
  isDragged: boolean
  activeDate: string
  monthDays: Date[]
  isLogged: (habitId: string, dateStr: string) => boolean
  pendingHabitLogKeys: string[]
  isPendingReorder: boolean
  onDragStart: (e: React.DragEvent, id: string) => void
  onDragEnd: () => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent, targetId: string) => void
  onMoveUp: (idx: number) => void
  onMoveDown: (idx: number) => void
  onOpenEdit: (habit: Habit) => void
  onDeleteHabit: (id: string) => Promise<void>
  onToggleLog: (habitId: string, date: string) => void
}

export function HabitGridRow({
  habit,
  index,
  isFirst,
  isLast,
  isDragged,
  activeDate,
  monthDays,
  isLogged,
  pendingHabitLogKeys,
  isPendingReorder,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  onMoveUp,
  onMoveDown,
  onOpenEdit,
  onDeleteHabit,
  onToggleLog,
}: HabitGridRowProps): React.JSX.Element {
  return (
    <tr
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, habit.id)}
      className={`transition-colors hover:bg-secondary/15 group ${
        isDragged ? "opacity-30 bg-secondary/35" : ""
      }`}
    >
      <td className="sticky left-0 px-2 sm:px-4 py-2 sm:py-3 text-left w-32 sm:w-64 min-w-[128px] sm:min-w-[256px] bg-card/95 backdrop-blur-md z-10 border-r border-border/60 select-none">
        <div className="flex items-center justify-between gap-1 sm:gap-1.5">
          <div className="flex items-center gap-0.5 sm:gap-1 min-w-0 flex-1">
            <div
              draggable
              onDragStart={(e) => onDragStart(e, habit.id)}
              onDragEnd={onDragEnd}
              className="hidden sm:block cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground transition-colors p-0.5 shrink-0"
              title="Drag to reorder"
            >
              <GripVertical className="h-4 w-4" />
            </div>

            <div className="flex flex-col shrink-0">
              <button
                type="button"
                onClick={() => onMoveUp(index)}
                disabled={isFirst || isPendingReorder}
                className="text-muted-foreground/40 hover:text-foreground hover:bg-secondary rounded p-0.5 disabled:opacity-20 disabled:pointer-events-none transition-all"
                title="Move up"
                aria-label="Move habit up"
              >
                <ChevronUp className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onMoveDown(index)}
                disabled={isLast || isPendingReorder}
                className="text-muted-foreground/40 hover:text-foreground hover:bg-secondary rounded p-0.5 disabled:opacity-20 disabled:pointer-events-none transition-all"
                title="Move down"
                aria-label="Move habit down"
              >
                <ChevronDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </button>
            </div>

            <div className="flex flex-col min-w-0 flex-1 ml-0.5 sm:ml-1">
              <p
                className="text-xs sm:text-sm font-semibold text-foreground leading-tight truncate"
                title={habit.name}
              >
                {habit.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-0.5 opacity-100 sm:[@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-within:opacity-100 shrink-0">
            <IconActionButton
              onClick={() => onOpenEdit(habit)}
              ariaLabel={`Edit ${habit.name}`}
              variant="primary"
              className="p-1 sm:p-1.5"
            >
              <Edit2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </IconActionButton>
            <IconActionButton
              onClick={() => onDeleteHabit(habit.id)}
              ariaLabel={`Delete ${habit.name}`}
              variant="destructive"
              className="p-1 sm:p-1.5"
            >
              <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </IconActionButton>
          </div>
        </div>
      </td>

      {monthDays.map((day) => {
        const dayStr = format(day, "yyyy-MM-dd")
        const checked = isLogged(habit.id, dayStr)
        const isPending = pendingHabitLogKeys.includes(`${habit.id}:${dayStr}`)
        const isSelColumn = dayStr === activeDate

        return (
          <td
            key={dayStr}
            className={`px-0.5 sm:px-1 py-2 sm:py-3 text-center ${
              isSelColumn ? "bg-primary/5" : ""
            }`}
          >
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => onToggleLog(habit.id, dayStr)}
                disabled={isPending}
                className={`flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-xl border text-transparent transition-all hover:scale-105 active:scale-95 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  checked
                    ? `${CHECKED_THEME.bg} ${CHECKED_THEME.color} ${CHECKED_THEME.border} border-2 !text-current`
                    : "border-border/60 hover:border-primary/50 hover:bg-secondary/60"
                }`}
                aria-label={`Mark ${habit.name} on ${format(day, "MMMM d, yyyy")}`}
                aria-pressed={checked}
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin text-primary" />
                ) : checked ? (
                  <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 stroke-[3]" />
                ) : null}
              </button>
            </div>
          </td>
        )
      })}
    </tr>
  )
}
