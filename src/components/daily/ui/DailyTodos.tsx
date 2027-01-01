"use client"

import React, { useState } from "react"
import { DailyTodo } from "@/hooks/useDailyLogs"
import { Trash2, Check, CheckSquare, Pencil, X, Plus, Loader2 } from "lucide-react"
import { CheckToggleButton } from "@/components/ui/CheckToggleButton"
import { IconActionButton } from "@/components/ui/IconActionButton"
import { RolloverBadge } from "@/components/ui/ItemBadges"

interface DailyTodosProps {
  todos: DailyTodo[]
  isLoading: boolean
  todosError?: boolean
  newTodoText: string
  setNewTodoText: (text: string) => void
  handleAddTodo: (e: React.FormEvent) => Promise<void>
  isPendingCreate?: boolean
  handleToggleCompleted: (id: string, completed: boolean) => void
  handleDeleteTodo: (id: string) => Promise<void>
  handleUpdateTodo: (id: string, text: string) => Promise<void>
  pendingTodoIds?: string[]
}

export function DailyTodos({
  todos,
  isLoading,
  todosError = false,
  newTodoText,
  setNewTodoText,
  handleAddTodo,
  isPendingCreate = false,
  handleToggleCompleted,
  handleDeleteTodo,
  handleUpdateTodo,
  pendingTodoIds = [],
}: DailyTodosProps): React.JSX.Element {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState("")

  const completedCount = todos.filter((t) => t.completed).length
  const totalCount = todos.length

  const sortedTodos = [...todos].sort((a, b) => {
    if (a.completed === b.completed) return 0
    return a.completed ? 1 : -1
  })

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight text-foreground">
            <CheckSquare className="w-5 h-5 text-primary shrink-0" />
            <span className="truncate">Today&apos;s To-Do</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
            Keep track of today&apos;s tasks and action items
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

      {/* Inline Quick-Add To-Do Form (Name only) */}
      <form onSubmit={handleAddTodo} className="flex items-center gap-2 w-full">
        <input
          type="text"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          placeholder="Add a new to-do..."
          aria-label="New to-do name"
          className="flex-1 min-w-0 rounded-xl border border-border/60 bg-background/60 px-3 py-2 text-xs sm:text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="submit"
          disabled={isPendingCreate || !newTodoText.trim()}
          className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 sm:px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
        >
          {isPendingCreate ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          )}
          <span>Add</span>
        </button>
      </form>

      <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
        {isLoading ? (
          <div className="space-y-2.5 pt-1">
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
          </div>
        ) : todosError ? (
          <div className="flex items-center justify-center h-32 text-sm font-semibold border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
            Error loading daily tasks. Please check connection.
          </div>
        ) : totalCount === 0 ? (
          <div className="py-10 text-sm text-center border border-dashed rounded-2xl border-border/60 text-muted-foreground">
            No tasks for today. Type a to-do above and press Enter!
          </div>
        ) : (
          <div className="space-y-2">
            {sortedTodos.map((todo) => {
              const isTodoPending = pendingTodoIds.includes(todo.id)

              return (
                <div
                  key={todo.id}
                  onClick={() => {
                    if (!isTodoPending && editingId !== todo.id) {
                      handleToggleCompleted(todo.id, todo.completed)
                    }
                  }}
                  className={`flex items-center justify-between rounded-xl border p-3 sm:p-3.5 transition-all duration-200 ${
                    editingId === todo.id
                      ? ""
                      : isTodoPending
                        ? "cursor-wait"
                        : "cursor-pointer"
                  } ${
                    todo.completed
                      ? "border-border/40 bg-secondary/20 opacity-70"
                      : "border-border/60 bg-card/40 shadow-sm hover:border-primary/30 hover:bg-card/70"
                  }`}
                >
                  <div className="flex items-start flex-1 min-w-0 gap-3">
                    <CheckToggleButton
                      checked={todo.completed}
                      isPending={isTodoPending}
                      disabled={editingId === todo.id}
                      ariaLabel={`Toggle ${todo.text}`}
                      className="mt-0.5"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (!isTodoPending && editingId !== todo.id) {
                          handleToggleCompleted(todo.id, todo.completed)
                        }
                      }}
                    />

                    <div className="flex flex-col flex-1 min-w-0 gap-1">
                      {editingId === todo.id ? (
                        <div
                          className="flex flex-col w-full"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onKeyDown={async (e) => {
                              if (e.key === "Enter" && editText.trim()) {
                                e.preventDefault()
                                await handleUpdateTodo(todo.id, editText.trim())
                                setEditingId(null)
                              } else if (e.key === "Escape") {
                                setEditingId(null)
                              }
                            }}
                            className="w-full rounded-xl border border-border bg-background px-3 py-1.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                            placeholder="To-do name"
                            autoFocus
                          />
                        </div>
                      ) : (
                        <>
                          <span
                            className={`text-sm font-medium leading-snug break-words ${
                              todo.completed
                                ? "line-through text-muted-foreground font-normal"
                                : "text-foreground"
                            }`}
                          >
                            {todo.text}
                          </span>

                          {todo.rolloverCount > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                              <RolloverBadge count={todo.rolloverCount} />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 ml-2 shrink-0">
                    {editingId === todo.id ? (
                      <>
                        <IconActionButton
                          ariaLabel="Save todo changes"
                          disabled={!editText.trim()}
                          className="text-primary"
                          onClick={async (e) => {
                            e.stopPropagation()
                            if (!editText.trim()) return
                            await handleUpdateTodo(todo.id, editText.trim())
                            setEditingId(null)
                          }}
                        >
                          <Check className="h-4 w-4 stroke-[3]" />
                        </IconActionButton>
                        <IconActionButton
                          ariaLabel="Cancel editing"
                          variant="neutral"
                          onClick={(e) => {
                            e.stopPropagation()
                            setEditingId(null)
                          }}
                        >
                          <X className="w-4 h-4" />
                        </IconActionButton>
                      </>
                    ) : (
                      <>
                        <IconActionButton
                          ariaLabel="Edit todo item"
                          onClick={(e) => {
                            e.stopPropagation()
                            setEditingId(todo.id)
                            setEditText(todo.text)
                          }}
                        >
                          <Pencil className="w-4 h-4" />
                        </IconActionButton>
                        <IconActionButton
                          ariaLabel="Delete todo item"
                          variant="destructive"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteTodo(todo.id)
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </IconActionButton>
                      </>
                    )}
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
