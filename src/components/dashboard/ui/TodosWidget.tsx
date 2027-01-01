"use client"

import React from "react"
import { DailyTodo } from "@/hooks/useDailyLogs"
import { CheckSquare } from "lucide-react"
import { CheckToggleButton } from "@/components/ui/CheckToggleButton"
import { RolloverBadge } from "@/components/ui/ItemBadges"
import { WidgetCardHeader } from "@/components/ui/WidgetCardHeader"

interface TodosWidgetProps {
  todos: DailyTodo[]
  isLoading: boolean
  todosError?: boolean
  handleToggle: (id: string, completed: boolean) => void
  pendingTodoIds?: string[]
}

export function TodosWidget({
  todos,
  isLoading,
  todosError = false,
  handleToggle,
  pendingTodoIds = [],
}: TodosWidgetProps): React.JSX.Element {
  const completedCount = todos.filter((t) => t.completed).length
  const totalCount = todos.length

  const sortedTodos = [...todos].sort((a, b) => {
    if (a.completed === b.completed) return 0
    return a.completed ? 1 : -1
  })

  return (
    <div className="p-6 space-y-4 bento-card">
      <WidgetCardHeader
        title="Today's To-Do"
        icon={<CheckSquare className="w-5 h-5 text-primary shrink-0" />}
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
        ) : todosError ? (
          <div className="py-8 text-xs font-semibold text-center border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
            Error loading daily tasks.
          </div>
        ) : totalCount === 0 ? (
          <div className="py-8 text-xs text-center border border-dashed rounded-xl border-border/60 text-muted-foreground">
            No tasks set for today.
          </div>
        ) : (
          sortedTodos.map((todo) => {
            const isTodoPending = pendingTodoIds.includes(todo.id)

            return (
              <div
                key={todo.id}
                onClick={() => {
                  if (!isTodoPending) {
                    handleToggle(todo.id, todo.completed)
                  }
                }}
                className={`flex items-start gap-3 rounded-xl border p-3 transition-all duration-200 ${
                  isTodoPending ? "cursor-wait" : "cursor-pointer"
                } ${
                  todo.completed
                    ? "opacity-70 border-border/40 bg-secondary/20 hover:border-border/65"
                    : "border-border/60 bg-card/40 hover:border-primary/30 hover:shadow-sm hover:bg-card/70"
                }`}
              >
                <CheckToggleButton
                  checked={todo.completed}
                  isPending={isTodoPending}
                  ariaLabel={`Toggle ${todo.text}`}
                  className="mt-0.5"
                  onClick={(e) => {
                    e.stopPropagation()
                    if (!isTodoPending) {
                      handleToggle(todo.id, todo.completed)
                    }
                  }}
                />
                <div className="flex flex-col flex-1 min-w-0 gap-1">
                  <span
                    className={`text-xs font-semibold break-words whitespace-normal leading-snug ${
                      todo.completed
                        ? "line-through text-muted-foreground font-normal"
                        : "text-foreground"
                    }`}
                  >
                    {todo.text}
                  </span>
                  {todo.rolloverCount > 0 && (
                    <div className="flex items-center gap-1">
                      <RolloverBadge count={todo.rolloverCount} />
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
