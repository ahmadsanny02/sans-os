"use client"

import React from "react"
import { ListTodo } from "lucide-react"
import { CheckToggleButton } from "@/components/ui/CheckToggleButton"
import { WidgetCardHeader } from "@/components/ui/WidgetCardHeader"

export interface DashboardHabitItem {
  id: string
  name: string
  completed: boolean
  isHabit: true
}

interface HabitsWidgetProps {
  habits: DashboardHabitItem[]
  isLoading: boolean
  isError?: boolean
  handleToggleHabit?: (id: string) => void
  pendingHabitIds?: string[]
}

export function HabitsWidget({
  habits,
  isLoading,
  isError = false,
  handleToggleHabit,
  pendingHabitIds = [],
}: HabitsWidgetProps): React.JSX.Element {
  const completedCount = habits.filter((h) => h.completed).length
  const totalCount = habits.length

  const sortedHabits = [...habits].sort((a, b) => {
    if (a.completed === b.completed) return 0
    return a.completed ? 1 : -1
  })

  return (
    <div className="p-6 space-y-4 bento-card">
      <WidgetCardHeader
        title="Daily Checklist"
        icon={<ListTodo className="w-5 h-5 text-primary shrink-0" />}
        action={
          <span className="text-xs bg-secondary/80 px-2 py-1 rounded-full border border-border/40 font-semibold text-muted-foreground flex items-center justify-center min-w-[50px] h-5">
            {isLoading ? (
              <span className="inline-block w-8 h-2.5 bg-muted/30 animate-pulse rounded" />
            ) : (
              `${completedCount}/${totalCount} Done`
            )}
          </span>
        }
      />

      <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
        {isLoading ? (
          <div className="pt-1 space-y-2">
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
          </div>
        ) : isError ? (
          <div className="py-8 text-xs font-semibold text-center border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
            Error loading habits.
          </div>
        ) : totalCount === 0 ? (
          <div className="py-8 text-xs text-center border border-dashed rounded-xl border-border/60 text-muted-foreground">
            No habits set for today.
          </div>
        ) : (
          sortedHabits.map((habit) => {
            const isHabitPending = pendingHabitIds.includes(habit.id)

            return (
              <div
                key={habit.id}
                onClick={() => {
                  if (!isHabitPending) {
                    handleToggleHabit?.(habit.id)
                  }
                }}
                className={`flex items-center gap-3 rounded-xl border p-3 transition-all duration-200 ${
                  isHabitPending ? "cursor-wait" : "cursor-pointer"
                } ${
                  habit.completed
                    ? "opacity-70 border-border/40 bg-secondary/20 hover:border-border/65"
                    : "border-border/60 bg-card/40 hover:border-primary/30 hover:shadow-sm hover:bg-card/70"
                }`}
              >
                <CheckToggleButton
                  checked={habit.completed}
                  isPending={isHabitPending}
                  ariaLabel={`Toggle ${habit.name}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (!isHabitPending) {
                      handleToggleHabit?.(habit.id)
                    }
                  }}
                />
                <span
                  className={`text-xs font-semibold break-words whitespace-normal leading-tight flex-1 ${
                    habit.completed
                      ? "line-through text-muted-foreground font-normal"
                      : "text-foreground"
                  }`}
                >
                  {habit.name}
                </span>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
