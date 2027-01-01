"use client"

import React from "react"
import { ListTodo } from "lucide-react"
import { CheckToggleButton } from "@/components/ui/CheckToggleButton"

export interface DailyHabitItem {
  id: string
  name: string
  completed: boolean
  isHabit: true
}

interface DailyHabitsChecklistProps {
  habits: DailyHabitItem[]
  isLoading: boolean
  isError?: boolean
  handleToggleHabit?: (id: string) => void
  pendingHabitIds?: string[]
}

export function DailyHabitsChecklist({
  habits,
  isLoading,
  isError = false,
  handleToggleHabit,
  pendingHabitIds = [],
}: DailyHabitsChecklistProps): React.JSX.Element {
  const completedCount = habits.filter((h) => h.completed).length
  const totalCount = habits.length

  const sortedHabits = [...habits].sort((a, b) => {
    if (a.completed === b.completed) return 0
    return a.completed ? 1 : -1
  })

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight text-foreground">
            <ListTodo className="w-5 h-5 text-primary shrink-0" />
            <span className="truncate">Daily Checklist</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
            Keep track of today&apos;s routine habits
          </p>
        </div>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground border border-border/40 inline-flex items-center justify-center whitespace-nowrap shrink-0">
          {isLoading ? (
            <span className="inline-block w-8 h-3 rounded bg-muted/30 animate-pulse" />
          ) : (
            `${completedCount}/${totalCount} Done`
          )}
        </span>
      </div>

      <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
        {isLoading ? (
          <div className="space-y-2.5 pt-1">
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
          </div>
        ) : isError ? (
          <div className="flex items-center justify-center h-32 text-sm font-semibold border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
            Error loading habits. Please check connection.
          </div>
        ) : totalCount === 0 ? (
          <div className="py-10 text-sm text-center border border-dashed rounded-2xl border-border/60 text-muted-foreground">
            No habits registered yet. Add habits in the Habits module!
          </div>
        ) : (
          <div className="space-y-2">
            {sortedHabits.map((habit) => {
              const isHabitPending = pendingHabitIds.includes(habit.id)

              return (
                <div
                  key={habit.id}
                  onClick={() => {
                    if (!isHabitPending) {
                      handleToggleHabit?.(habit.id)
                    }
                  }}
                  className={`flex items-center justify-between rounded-xl border p-3 sm:p-3.5 transition-all duration-200 ${
                    isHabitPending ? "cursor-wait" : "cursor-pointer"
                  } ${
                    habit.completed
                      ? "border-border/40 bg-secondary/20 opacity-70"
                      : "border-border/60 bg-card/40 shadow-sm hover:border-primary/30 hover:bg-card/70"
                  }`}
                >
                  <div className="flex items-center flex-1 min-w-0 gap-3">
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
                      className={`text-sm font-medium break-words whitespace-normal pr-2 ${
                        habit.completed
                          ? "line-through text-muted-foreground font-normal"
                          : "text-foreground"
                      }`}
                    >
                      {habit.name}
                    </span>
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
