"use client"

import React from "react"
import { Priority } from "@/hooks/useDaily"
import { Trash2, Check, RotateCcw, Link2, Pencil, Tag, Loader2 } from "lucide-react"
import { useState } from "react"
import { useCategories } from "@/hooks/useCategories"
import { CustomSelect } from "@/components/ui/CustomSelect"
import { getCategoryStyle, isCategoryInModule } from "@/lib/categoryUtils"

interface PrioritiesListProps {
  listPriorities: Priority[]
  isLoading: boolean
  isError: boolean
  handleToggleCompleted: (id: string, completed: boolean) => void
  handleDeletePriority: (id: string) => Promise<void>
  handleUpdatePriority: (id: string, text: string, link: string, category: string, subCategory: string | null, date?: string) => Promise<void>
  pendingPriorityIds?: string[]
}

export function PrioritiesList({
  listPriorities,
  isLoading,
  isError,
  handleToggleCompleted,
  handleDeletePriority,
  handleUpdatePriority,
  pendingPriorityIds = [],
}: PrioritiesListProps): React.JSX.Element {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState("")
  const [editLink, setEditLink] = useState("")
  const [editCategory, setEditCategory] = useState("General")
  const [editSubCategory, setEditSubCategory] = useState<string | null>(null)
  const [editDate, setEditDate] = useState("")
  const { categories, subCategories } = useCategories()
  const priorityCategories = categories.filter((c) => isCategoryInModule(c.module, "timetable"))
  const defaultFallbackCategories = ["General"]

  const activeCatId = categories.find((c) => c.name.toLowerCase() === editCategory.toLowerCase())?.id
  const availableSubs = activeCatId ? subCategories.filter((sc) => sc.categoryId === activeCatId) : []

  const sortedPriorities = [...listPriorities].sort((a, b) => {
    if (a.completed === b.completed) {
      return a.orderIndex - b.orderIndex
    }
    return a.completed ? 1 : -1
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Top 5 Priorities
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Focus on the 5 most important tasks for today
          </p>
        </div>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-muted-foreground border border-border/40 flex items-center justify-center min-w-[32px] h-6">
          {isLoading ? (
            <span className="inline-block w-4 h-3 bg-muted/30 animate-pulse rounded" />
          ) : (
            `${listPriorities.length}/5`
          )}
        </span>
      </div>

      {/* Priorities List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="space-y-2.5 pt-1">
            <div className="h-12 w-full bg-muted/20 animate-pulse rounded-xl" />
            <div className="h-12 w-full bg-muted/20 animate-pulse rounded-xl" />
          </div>
        ) : isError ? (
          <div className="flex h-32 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/5 text-sm font-semibold text-destructive">
            Error loading priorities. Please check connection.
          </div>
        ) : listPriorities.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/60 py-10 text-center text-sm text-muted-foreground">
            No priorities added for today. Add your first item below!
          </div>
        ) : (
          <div className="space-y-2.5">
            {sortedPriorities.map((priority) => {
              const isPriorityPending = pendingPriorityIds.includes(priority.id)

              return (
                <div
                  key={priority.id}
                  onClick={() => {
                    if (!isPriorityPending && editingId !== priority.id) {
                      handleToggleCompleted(priority.id, priority.completed)
                    }
                  }}
                  className={`flex items-center justify-between rounded-xl border p-4 transition-all duration-200 ${
                    editingId === priority.id
                      ? ""
                      : isPriorityPending
                      ? "cursor-wait"
                      : "cursor-pointer"
                  } ${
                    priority.completed
                      ? "border-border/40 bg-secondary/20 opacity-70"
                      : "border-border/60 bg-card/40 shadow-sm hover:border-primary/30 hover:bg-card/70"
                  }`}
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <button
                      type="button"
                      disabled={isPriorityPending || editingId === priority.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (!isPriorityPending && editingId !== priority.id) {
                          handleToggleCompleted(priority.id, priority.completed)
                        }
                      }}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95 disabled:opacity-50 mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                        priority.completed
                          ? "bg-primary border-primary text-primary-foreground shadow-glow"
                          : "border-border/60 hover:border-primary/50 hover:bg-primary/10 bg-card"
                      } ${
                        isPriorityPending
                          ? "cursor-wait opacity-80"
                          : editingId === priority.id
                          ? "cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
                      aria-label="Toggle task completed"
                    >
                      {isPriorityPending ? (
                        <Loader2
                          className={`h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin ${
                            priority.completed ? "text-primary-foreground" : "text-primary"
                          }`}
                        />
                      ) : priority.completed ? (
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      ) : null}
                    </button>

                  <div className="flex flex-col min-w-0 pr-2 flex-1">
                    {editingId === priority.id ? (
                      <div className="flex flex-col gap-3 w-full py-1" onClick={(e) => e.stopPropagation()}>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            Priority Title
                          </label>
                          <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-2 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/15"
                            placeholder="Priority title..."
                            autoFocus
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                              Category
                            </label>
                            <CustomSelect
                              value={editCategory}
                              onChange={(val) => {
                                setEditCategory(val)
                                setEditSubCategory("")
                              }}
                              options={
                                priorityCategories.length > 0
                                  ? priorityCategories.map((c) => ({ value: c.name, label: c.name }))
                                  : defaultFallbackCategories.map((catName) => ({ value: catName, label: catName }))
                              }
                              size="sm"
                              fullWidth
                            />
                          </div>

                          {availableSubs.length > 0 && (
                            <div className="space-y-1 animate-in fade-in duration-200">
                              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                Sub-category
                              </label>
                              <CustomSelect
                                value={editSubCategory || ""}
                                onChange={(val) => setEditSubCategory(String(val) || null)}
                                options={[
                                  { value: "", label: "None (No sub-category)" },
                                  ...availableSubs.map((sc) => ({ value: sc.name, label: sc.name }))
                                ]}
                                size="sm"
                                fullWidth
                              />
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                              Target Date
                            </label>
                            <input
                              type="date"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/15"
                              required
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                              Reference Link (Optional)
                            </label>
                            <input
                              type="url"
                              value={editLink}
                              onChange={(e) => setEditLink(e.target.value)}
                              className="w-full rounded-xl border border-border/80 bg-background px-3.5 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/15"
                              placeholder="https://..."
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingId(null)
                            }}
                            className="px-3 py-1.5 rounded-xl border border-border text-xs font-bold text-muted-foreground hover:bg-secondary transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation()
                              if (!editText.trim()) return
                              await handleUpdatePriority(
                                priority.id,
                                editText.trim(),
                                editLink.trim(),
                                editCategory,
                                editSubCategory || null,
                                editDate || undefined
                              )
                              setEditingId(null)
                            }}
                            disabled={!editText.trim()}
                            className="px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-1.5 shadow-sm cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1 min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                          <span
                            className={`text-sm font-semibold break-words whitespace-normal leading-snug ${
                              priority.completed ? "line-through text-muted-foreground font-normal" : "text-foreground"
                            }`}
                          >
                            {priority.text}
                          </span>
                          {priority.link && (
                            <a
                              href={priority.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center text-primary/80 hover:text-primary transition-colors shrink-0"
                              title="Open Link"
                            >
                              <Link2 className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>

                        {(priority.category || (priority.rolloverCount > 0 && !priority.completed)) && (
                          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                            {priority.category && (
                              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-micro font-semibold tracking-wide truncate max-w-full ${getCategoryStyle(priority.category, categories).badgeBg}`}>
                                <Tag className="h-2.5 w-2.5 shrink-0 opacity-70" />
                                <span className="truncate">{priority.category}</span>
                                {priority.subCategory && <span className="opacity-70 font-normal truncate"> • {priority.subCategory}</span>}
                              </span>
                            )}
                            {priority.rolloverCount > 0 && !priority.completed && (
                              <span
                                className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 text-primary px-2 py-0.5 text-micro font-semibold tracking-wide shrink-0"
                                title={`Rolled over ${priority.rolloverCount} time${priority.rolloverCount > 1 ? "s" : ""}`}
                              >
                                <RotateCcw className="h-2.5 w-2.5 shrink-0" />
                                <span>Rollover{priority.rolloverCount > 1 ? ` (${priority.rolloverCount}x)` : ""}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {editingId !== priority.id && (
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setEditingId(priority.id)
                        setEditText(priority.text)
                        setEditLink(priority.link || "")
                        setEditCategory(priority.category || "General")
                        setEditSubCategory(priority.subCategory || "")
                        setEditDate(priority.date)
                      }}
                      className="p-1.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      aria-label="Edit priority"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeletePriority(priority.id)
                      }}
                      className="p-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      aria-label="Delete priority"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          </div>
        )}
      </div>
    </div>
  )
}
