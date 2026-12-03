"use client";

import React from "react";
import { DailyTodo } from "@/hooks/useDailyLogs";
import { ListTodo, Check, Flame, RotateCcw, Loader2 } from "lucide-react";

interface HabitItem {
  id: string;
  name: string;
  completed: boolean;
  isHabit: true;
}

interface TodosWidgetProps {
  todos: DailyTodo[];
  isLoading: boolean;
  todosError?: boolean;
  habitsError?: boolean;
  handleToggle: (id: string, completed: boolean) => void;
  handlePromoteTodoToPriority?: (todo: DailyTodo) => Promise<void>;
  pendingTodoIds?: string[];
  promotingTodoIds?: string[];
  habits?: HabitItem[];
  handleToggleHabit?: (id: string) => void;
  pendingHabitIds?: string[];
}

export function TodosWidget({
  todos,
  isLoading,
  todosError = false,
  habitsError = false,
  handleToggle,
  handlePromoteTodoToPriority,
  pendingTodoIds = [],
  promotingTodoIds = [],
  habits = [],
  handleToggleHabit,
  pendingHabitIds = [],
}: TodosWidgetProps): React.JSX.Element {
  const completedCount =
    todos.filter((t) => t.completed).length +
    habits.filter((h) => h.completed).length;
  const totalCount = todos.length + habits.length;
  const bothError = todosError && habitsError;

  const sortedHabits = [...habits].sort((a, b) => {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });

  const sortedTodos = [...todos].sort((a, b) => {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });

  return (
    <div className="p-6 space-y-4 bento-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListTodo className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-bold text-foreground">Daily Checklist</h3>
        </div>
        <span className="text-xs bg-secondary/80 px-2 py-1 rounded-full border border-border/40 font-semibold text-muted-foreground flex items-center justify-center min-w-[50px] h-5">
          {isLoading ? (
            <span className="inline-block w-8 h-2.5 bg-muted/30 animate-pulse rounded" />
          ) : (
            `${completedCount}/${totalCount} Done`
          )}
        </span>
      </div>

      <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
        {isLoading ? (
          <div className="pt-1 space-y-2">
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
          </div>
        ) : bothError ? (
          <div className="py-8 text-xs font-semibold text-center border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
            Error loading checklist.
          </div>
        ) : totalCount === 0 && !todosError && !habitsError ? (
          <div className="py-8 text-xs text-center border border-dashed rounded-xl border-border/60 text-muted-foreground">
            No checklist items set for today.
          </div>
        ) : (
          <div className="space-y-3">
            {/* Habits Section */}
            {habitsError ? (
              <div className="py-4 text-xs font-semibold text-center border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
                Error loading habits.
              </div>
            ) : habits.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold tracking-wider text-muted-foreground/70 uppercase px-0.5">
                  Habits
                </p>
                {sortedHabits.map((habit) => {
                  const isHabitPending = pendingHabitIds.includes(habit.id);

                  return (
                    <div
                      key={habit.id}
                      onClick={() => {
                        if (!isHabitPending) {
                          handleToggleHabit?.(habit.id);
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
                      <button
                        type="button"
                        disabled={isHabitPending}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isHabitPending) {
                            handleToggleHabit?.(habit.id);
                          }
                        }}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                          habit.completed
                            ? "bg-primary border-primary text-primary-foreground shadow-glow"
                            : "border-border hover:border-primary/50 bg-card"
                        } ${isHabitPending ? "cursor-wait opacity-80" : "cursor-pointer"}`}
                        aria-label={`Toggle ${habit.name}`}
                      >
                        {isHabitPending ? (
                          <Loader2
                            className={`h-3.5 w-3.5 animate-spin ${
                              habit.completed
                                ? "text-primary-foreground"
                                : "text-primary"
                            }`}
                          />
                        ) : habit.completed ? (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        ) : null}
                      </button>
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
                  );
                })}
              </div>
            )}

            {/* Tasks Section */}
            {todosError ? (
              <div className="py-4 text-xs font-semibold text-center border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
                Error loading daily tasks.
              </div>
            ) : todos.length > 0 && (
              <div className="space-y-2">
                {habits.length > 0 && (
                  <p className="text-xs font-bold tracking-wider text-muted-foreground/70 uppercase px-0.5">
                    Tasks
                  </p>
                )}
                {sortedTodos.map((todo) => {
                  const isTodoPending = pendingTodoIds.includes(todo.id);
                  const isPromoting = promotingTodoIds.includes(todo.id);

                  return (
                    <div
                      key={todo.id}
                      onClick={() => {
                        if (!isTodoPending) {
                          handleToggle(todo.id, todo.completed);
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
                      <button
                        type="button"
                        disabled={isTodoPending}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isTodoPending) {
                            handleToggle(todo.id, todo.completed);
                          }
                        }}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-xl border transition-all mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                          todo.completed
                            ? "bg-primary border-primary text-primary-foreground shadow-glow"
                            : "border-border hover:border-primary/50 bg-card"
                        } ${isTodoPending ? "cursor-wait opacity-80" : "cursor-pointer"}`}
                        aria-label={`Toggle ${todo.text}`}
                      >
                        {isTodoPending ? (
                          <Loader2
                            className={`h-3.5 w-3.5 animate-spin ${
                              todo.completed
                                ? "text-primary-foreground"
                                : "text-primary"
                            }`}
                          />
                        ) : todo.completed ? (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        ) : null}
                      </button>
                    <div className="flex flex-col flex-1 min-w-0 gap-1">
                      <span
                        className={`text-xs font-semibold break-words whitespace-normal leading-snug ${todo.completed
                          ? "line-through text-muted-foreground font-normal"
                          : "text-foreground"
                          }`}
                      >
                        {todo.text}
                      </span>
                      {todo.rolloverCount > 0 && (
                        <div className="flex items-center gap-1">
                          <span
                            className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 text-primary px-1.5 py-0.5 text-micro font-semibold tracking-wide shrink-0"
                            title={`Rolled over ${todo.rolloverCount} time${todo.rolloverCount > 1 ? "s" : ""}`}
                          >
                            <RotateCcw className="w-2 h-2 shrink-0" />
                            <span>
                              Rollover
                              {todo.rolloverCount > 1
                                ? ` (${todo.rolloverCount}x)`
                                : ""}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                    {handlePromoteTodoToPriority && (
                      <button
                        type="button"
                        disabled={isPromoting || isTodoPending}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isPromoting) {
                            handlePromoteTodoToPriority(todo);
                          }
                        }}
                        className="flex h-8 w-8 items-center justify-center transition-colors rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 shrink-0 disabled:opacity-50 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                        title="Move to Top 5 Priorities"
                        aria-label={`Move ${todo.text} to Top 5 Priorities`}
                      >
                        {isPromoting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                        ) : (
                          <Flame className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
