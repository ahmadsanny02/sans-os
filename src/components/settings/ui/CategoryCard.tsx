"use client"

import React, { useState } from "react"
import { Check, Edit2, Plus, Tag, Trash2, X } from "lucide-react"
import { CategoryItem, SubCategoryItem } from "@/hooks/useCategories"
import { CATEGORY_COLOR_MAP } from "@/lib/categoryUtils"
import { confirmDestructive, showSuccessToast } from "@/lib/sweetalert"
import { IconActionButton } from "@/components/ui/IconActionButton"

const MODULE_LABEL_MAP: Record<string, string> = {
  timetable: "Daily Flow",
  habits: "Habits",
  learning: "Learning",
  projects: "Projects",
  general: "General",
}

function getBadgeStyle(color: string): string {
  const match = CATEGORY_COLOR_MAP[color]
  return match ? match.badgeBg : CATEGORY_COLOR_MAP.primary.badgeBg
}

interface CategoryCardProps {
  category: CategoryItem
  subCategories: SubCategoryItem[]
  onEdit: (cat: CategoryItem) => void
  onDelete: (id: string, catName: string) => void
  onAddSubCategory: (categoryId: string, name: string) => void
  onUpdateSubCategory: (id: string, name: string) => void
  onDeleteSubCategory: (id: string) => void
}

export function CategoryCard({
  category,
  subCategories,
  onEdit,
  onDelete,
  onAddSubCategory,
  onUpdateSubCategory,
  onDeleteSubCategory,
}: CategoryCardProps): React.JSX.Element {
  const [isAddingSub, setIsAddingSub] = useState(false)
  const [newSubName, setNewSubName] = useState("")
  const [isEditSubMode, setIsEditSubMode] = useState(false)
  const [editingSubId, setEditingSubId] = useState<string | null>(null)
  const [editSubName, setEditSubName] = useState("")

  const badgeClass = getBadgeStyle(category.color)

  const handleDeleteSub = async (id: string, name: string): Promise<void> => {
    const confirmed = await confirmDestructive(
      "Delete Sub-category",
      `Are you sure you want to delete "${name}"?`
    )
    if (confirmed) {
      onDeleteSubCategory(id)
      showSuccessToast("Sub-category deleted")
    }
  }

  return (
    <div className="bento-card p-5 space-y-3 flex flex-col justify-between hover:border-primary/20 transition-all">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${badgeClass}`}
          >
            <Tag className="h-3 w-3" />
            {category.name}
          </span>
        </div>
        {category.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {category.description}
          </p>
        )}
      </div>

      <div className="space-y-2 border-t border-border/40 pt-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Sub-categories
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsEditSubMode((prev) => !prev)}
              className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                isEditSubMode
                  ? "bg-primary/15 text-primary border border-primary/20"
                  : "hover:bg-secondary border border-transparent text-muted-foreground hover:text-foreground"
              }`}
              title="Edit sub-categories"
            >
              <Edit2 className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAddingSub((prev) => !prev)
                setNewSubName("")
              }}
              className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                isAddingSub
                  ? "bg-primary/15 text-primary border-primary/20"
                  : "hover:bg-secondary border-transparent text-primary hover:text-primary/80"
              }`}
              title="Add sub-category"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>

        {isAddingSub && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!newSubName.trim()) return
              onAddSubCategory(category.id, newSubName.trim())
              showSuccessToast("Sub-category created")
              setIsAddingSub(false)
              setNewSubName("")
            }}
            className="flex items-center gap-1.5 animate-in fade-in duration-150 py-1"
          >
            <input
              type="text"
              autoFocus
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
              placeholder="Sub-category name..."
              className="flex-1 rounded-xl border border-border/80 bg-background px-3 py-1 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 text-foreground"
            />
            <button
              type="submit"
              disabled={!newSubName.trim()}
              className="p-1.5 rounded-xl bg-primary text-primary-foreground disabled:opacity-50 transition-colors cursor-pointer"
              title="Save"
            >
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAddingSub(false)
                setNewSubName("")
              }}
              className="p-1.5 rounded-xl text-muted-foreground hover:bg-secondary transition-colors cursor-pointer"
              title="Cancel"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </form>
        )}

        {subCategories.length === 0 && !isAddingSub ? (
          <p className="text-xs text-muted-foreground italic pl-0.5">
            No sub-categories
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {subCategories.map((sc) => {
              if (editingSubId === sc.id) {
                return (
                  <form
                    key={sc.id}
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (!editSubName.trim() || editSubName.trim() === sc.name) {
                        setEditingSubId(null)
                        return
                      }
                      onUpdateSubCategory(sc.id, editSubName.trim())
                      showSuccessToast("Sub-category updated")
                      setEditingSubId(null)
                    }}
                    className="flex items-center gap-1 animate-in fade-in duration-150"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={editSubName}
                      onChange={(e) => setEditSubName(e.target.value)}
                      aria-label="Sub-category name"
                      className="w-28 rounded-xl border border-border/80 bg-background px-2 py-1 text-xs outline-none focus:border-primary text-foreground"
                    />
                    <button
                      type="submit"
                      aria-label="Save sub-category"
                      className="p-1 text-primary hover:bg-primary/10 rounded-xl cursor-pointer"
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSubId(null)}
                      aria-label="Cancel editing"
                      className="p-1 text-muted-foreground hover:bg-secondary rounded-xl cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </form>
                )
              }

              return (
                <div
                  key={sc.id}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border transition-all ${badgeClass}`}
                >
                  <span>{sc.name}</span>
                  {isEditSubMode && (
                    <div className="flex items-center gap-1 ml-1.5 pl-1.5 border-l border-current/25">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSubId(sc.id)
                          setEditSubName(sc.name)
                        }}
                        className="transition-colors text-muted-foreground hover:text-foreground p-0.5 rounded-xl cursor-pointer"
                        title="Rename sub-category"
                      >
                        <Edit2 className="h-2.5 w-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSub(sc.id, sc.name)}
                        className="transition-colors text-muted-foreground hover:text-destructive p-0.5 rounded-xl cursor-pointer"
                        title="Delete sub-category"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-1 text-xs">
        <div className="flex flex-wrap gap-1">
          {(category.module || "general").split(",").map((m) => {
            const modName = m.trim()
            return (
              <span
                key={modName}
                className="text-micro uppercase font-bold text-muted-foreground tracking-wider bg-secondary/60 dark:bg-card/60 px-2 py-1 rounded-xl border border-border/40"
              >
                {MODULE_LABEL_MAP[modName] || modName}
              </span>
            )
          })}
        </div>

        <div className="flex items-center gap-1">
          <IconActionButton
            onClick={() => onEdit(category)}
            ariaLabel={`Edit ${category.name}`}
            title="Edit category"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </IconActionButton>
          {!category.isSystemDefault && (
            <IconActionButton
              onClick={() => onDelete(category.id, category.name)}
              ariaLabel={`Delete ${category.name}`}
              title="Delete category"
              variant="destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </IconActionButton>
          )}
        </div>
      </div>
    </div>
  )
}
