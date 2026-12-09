"use client";

import React from "react";
import { DailyTodo } from "@/hooks/useDailyLogs";
import {
  Trash2,
  Check,
  ListTodo,
  Link2,
  Pencil,
  X,
  Flame,
  Tag,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { getCategoryStyle, isCategoryInModule } from "@/lib/categoryUtils";
import { useCategories } from "@/hooks/useCategories";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { useState } from "react";

interface HabitItem {
  id: string;
  name: string;
  completed: boolean;
  isHabit: true;
}

interface DailyTodosProps {
  todos: DailyTodo[];
  isLoading: boolean;
  todosError?: boolean;
  habitsError?: boolean;
  handleToggleCompleted: (id: string, completed: boolean) => void;
  handleDeleteTodo: (id: string) => Promise<void>;
  handleUpdateTodo: (
    id: string,
    text: string,
    link: string,
    category?: string,
    subCategory?: string | null,
  ) => Promise<void>;
  handlePromoteTodoToPriority?: (todo: DailyTodo) => Promise<void>;
  pendingTodoIds?: string[];
  promotingTodoIds?: string[];
  habits?: HabitItem[];
  handleToggleHabit?: (id: string) => void;
  pendingHabitIds?: string[];
}

export function DailyTodos({
  todos,
  isLoading,
  todosError = false,
  habitsError = false,
  handleToggleCompleted,
  handleDeleteTodo,
  handleUpdateTodo,
  handlePromoteTodoToPriority,
  pendingTodoIds = [],
  promotingTodoIds = [],
  habits = [],
  handleToggleHabit,
  pendingHabitIds = [],
}: DailyTodosProps): React.JSX.Element {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editSubCategory, setEditSubCategory] = useState("");
  const { categories, subCategories } = useCategories();
  const timetableCategories = categories.filter((c) =>
    isCategoryInModule(c.module, "timetable"),
  );
  const [editLink, setEditLink] = useState("");

  const completedTodos = todos.filter((t) => t.completed).length;
  const completedHabits = habits.filter((h) => h.completed).length;
  const totalTodos = todos.length;
  const totalHabits = habits.length;
  const completedCount = completedTodos + completedHabits;
  const totalCount = totalTodos + totalHabits;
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold tracking-tight text-foreground">
            <ListTodo className="w-5 h-5 text-primary" />
            Daily Checklist
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Keep track of today&apos;s tasks and routine items
          </p>
        </div>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground border border-border/40 flex items-center justify-center min-w-[50px] h-6">
          {isLoading ? (
            <span className="inline-block w-8 h-3 rounded bg-muted/30 animate-pulse" />
          ) : (
            `${completedCount}/${totalCount} Done`
          )}
        </span>
      </div>

      <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
        {isLoading ? (
          <div className="space-y-2.5 pt-1">
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
            <div className="w-full h-12 bg-muted/20 animate-pulse rounded-xl" />
          </div>
        ) : bothError ? (
          <div className="flex items-center justify-center h-32 text-sm font-semibold border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
            Error loading checklist. Please check connection.
          </div>
        ) : totalCount === 0 && !todosError && !habitsError ? (
          <div className="py-10 text-sm text-center border border-dashed rounded-2xl border-border/60 text-muted-foreground">
            No tasks or habits for today. Add one above!
          </div>
        ) : (
          <div className="space-y-4">
            {/* Habits Section */}
            {habitsError ? (
              <div className="py-4 text-xs font-semibold text-center border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
                Error loading habits.
              </div>
            ) : habits.length > 0 && (
              <div className="space-y-2">
                <div className="px-1 text-xs font-bold tracking-wider uppercase text-muted-foreground/80">
                  Habits
                </div>
                <div className="space-y-2">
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
                        className={`flex items-center justify-between rounded-xl border p-3.5 transition-all duration-200 ${
                          isHabitPending ? "cursor-wait" : "cursor-pointer"
                        } ${
                          habit.completed
                            ? "border-border/40 bg-secondary/20 opacity-70"
                            : "border-border/60 bg-card/40 shadow-sm hover:border-primary/30 hover:bg-card/70"
                        }`}
                      >
                        <div className="flex items-center flex-1 min-w-0 gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isHabitPending) {
                                handleToggleHabit?.(habit.id);
                              }
                            }}
                            disabled={isHabitPending}
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                              habit.completed
                                ? "bg-primary border-primary text-primary-foreground shadow-glow"
                                : "border-border/60 hover:border-primary/50 bg-card"
                            } ${isHabitPending ? "cursor-wait opacity-80" : "cursor-pointer"}`}
                            aria-label="Toggle habit check-in"
                          >
                            {isHabitPending ? (
                              <Loader2
                                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin ${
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
                    );
                  })}
                </div>
              </div>
            )}

            {/* Todos Section */}
            {todosError ? (
              <div className="py-4 text-xs font-semibold text-center border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
                Error loading daily tasks.
              </div>
            ) : todos.length > 0 && (
              <div className="space-y-2">
                <div className="px-1 text-xs font-bold tracking-wider uppercase text-muted-foreground/80">
                  Tasks
                </div>
                <div className="space-y-2">
                  {sortedTodos.map((todo) => {
                    const isTodoPending = pendingTodoIds.includes(todo.id);
                    const isPromoting = promotingTodoIds.includes(todo.id);

                    return (
                      <div
                        key={todo.id}
                        onClick={() => {
                          if (!isTodoPending && editingId !== todo.id) {
                            handleToggleCompleted(todo.id, todo.completed);
                          }
                        }}
                        className={`flex items-center justify-between rounded-xl border p-3.5 transition-all duration-200 ${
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
                          <button
                            type="button"
                            disabled={isTodoPending || editingId === todo.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isTodoPending && editingId !== todo.id) {
                                handleToggleCompleted(todo.id, todo.completed);
                              }
                            }}
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95 disabled:opacity-50 mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                              todo.completed
                                ? "bg-primary border-primary text-primary-foreground shadow-glow"
                                : "border-border/60 hover:border-primary/50 hover:bg-primary/10 bg-card"
                            } ${
                              isTodoPending
                                ? "cursor-wait opacity-80"
                                : editingId === todo.id
                                ? "cursor-not-allowed"
                                : "cursor-pointer"
                            }`}
                            aria-label="Toggle task completion"
                          >
                            {isTodoPending ? (
                              <Loader2
                                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin ${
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
                          {editingId === todo.id ? (
                            <div
                              className="flex flex-col w-full gap-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="text"
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                className="w-full rounded-xl border border-border bg-background px-3 py-1.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                                placeholder="Task text"
                                autoFocus
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <CustomSelect
                                  id="editCategory"
                                  value={editCategory}
                                  onChange={(val) => {
                                    setEditCategory(val);
                                    setEditSubCategory("");
                                  }}
                                  options={
                                    timetableCategories.length > 0
                                      ? timetableCategories.map((c) => ({
                                        value: c.name,
                                        label: c.name,
                                      }))
                                      : [{ value: "General", label: "General" }]
                                  }
                                  fullWidth
                                />
                                {editCategory &&
                                  subCategories.some(
                                    (sc) =>
                                      sc.categoryId ===
                                      categories.find(
                                        (c) =>
                                          c.name.toLowerCase() ===
                                          (editCategory || "").toLowerCase(),
                                      )?.id,
                                  ) && (
                                    <CustomSelect
                                      id="editSubCategory"
                                      value={editSubCategory}
                                      onChange={(val) =>
                                        setEditSubCategory(val)
                                      }
                                      options={[
                                        { value: "", label: "None" },
                                        ...subCategories
                                          .filter(
                                            (sc) =>
                                              sc.categoryId ===
                                              categories.find(
                                                (c) =>
                                                  c.name.toLowerCase() ===
                                                  (
                                                    editCategory || ""
                                                  ).toLowerCase(),
                                              )?.id,
                                          )
                                          .map((sc) => ({
                                            value: sc.name,
                                            label: sc.name,
                                          })),
                                      ]}
                                      fullWidth
                                    />
                                  )}
                              </div>
                              <input
                                type="url"
                                value={editLink}
                                onChange={(e) => setEditLink(e.target.value)}
                                className="w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                                placeholder="Reference Link (optional)"
                              />
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                <span
                                  className={`text-sm font-medium leading-snug break-words ${todo.completed
                                    ? "line-through text-muted-foreground font-normal"
                                    : "text-foreground"
                                    }`}
                                >
                                  {todo.text}
                                </span>
                                {todo.link && (
                                  <a
                                    href={todo.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center transition-colors text-primary/80 hover:text-primary shrink-0"
                                    title="Open Link"
                                  >
                                    <Link2 className="h-3.5 w-3.5" />
                                  </a>
                                )}
                              </div>

                              {(todo.category || todo.rolloverCount > 0) && (
                                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                                  {todo.category && (
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-micro font-semibold tracking-wide truncate max-w-full ${getCategoryStyle(todo.category, categories).badgeBg}`}
                                    >
                                      <Tag className="h-2.5 w-2.5 shrink-0 opacity-70" />
                                      <span className="truncate">
                                        {todo.category}
                                      </span>
                                      {todo.subCategory && (
                                        <span className="font-normal truncate opacity-70">
                                          {" "}
                                          • {todo.subCategory}
                                        </span>
                                      )}
                                    </span>
                                  )}
                                  {todo.rolloverCount > 0 && (
                                    <span
                                      className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 text-primary px-2 py-0.5 text-micro font-semibold tracking-wide shrink-0"
                                      title={`Rolled over ${todo.rolloverCount} time${todo.rolloverCount > 1 ? "s" : ""}`}
                                    >
                                      <RotateCcw className="h-2.5 w-2.5 shrink-0" />
                                      <span>
                                        Rollover
                                        {todo.rolloverCount > 1
                                          ? ` (${todo.rolloverCount}x)`
                                          : ""}
                                      </span>
                                    </span>
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 ml-2 shrink-0">
                        {editingId === todo.id ? (
                          <>
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (!editText.trim()) return;
                                await handleUpdateTodo(
                                  todo.id,
                                  editText.trim(),
                                  editLink.trim(),
                                  editCategory,
                                  editSubCategory || null,
                                );
                                setEditingId(null);
                              }}
                              disabled={!editText.trim()}
                              className="p-1.5 rounded-xl text-primary hover:bg-primary/10 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                              aria-label="Save todo changes"
                            >
                              <Check className="h-4 w-4 stroke-[3]" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingId(null);
                              }}
                              className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                              aria-label="Cancel editing"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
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
                                className="p-1.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors disabled:opacity-50 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                                title="Move to Top 5 Priorities"
                                aria-label={`Move ${todo.text} to Top 5 Priorities`}
                              >
                                {isPromoting ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                ) : (
                                  <Flame className="w-4 h-4" />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingId(todo.id);
                                setEditText(todo.text);
                                setEditLink(todo.link || "");
                                setEditCategory(todo.category || "General");
                                setEditSubCategory(todo.subCategory || "");
                              }}
                              className="p-1.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                              aria-label="Edit todo item"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTodo(todo.id);
                              }}
                              className="p-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                              aria-label="Delete todo item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
