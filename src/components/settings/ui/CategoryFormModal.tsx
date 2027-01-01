"use client"

import React from "react"
import {
  Briefcase,
  Check,
  CheckSquare,
  Clock,
  GraduationCap,
  Layers,
  Tag,
} from "lucide-react"
import { CATEGORY_COLOR_MAP } from "@/lib/categoryUtils"
import { Modal } from "@/components/ui/Modal"
import { FormField } from "@/components/ui/FormField"

const TARGET_MODULES = [
  { id: "timetable", label: "Daily Flow / Timetable", icon: Clock },
  { id: "habits", label: "Habits", icon: CheckSquare },
  { id: "learning", label: "Learning Hub", icon: GraduationCap },
  { id: "projects", label: "Projects", icon: Briefcase },
]

const COLOR_OPTIONS = [
  { value: "primary", label: "Primary Indigo" },
  { value: "emerald", label: "Emerald Green" },
  { value: "blue", label: "Sky Blue" },
  { value: "violet", label: "Violet Purple" },
  { value: "rose", label: "Rose Pink" },
  { value: "amber", label: "Amber Orange" },
  { value: "cyan", label: "Cyan Teal" },
  { value: "orange", label: "Orange" },
  { value: "pink", label: "Pink" },
  { value: "teal", label: "Teal" },
  { value: "fuchsia", label: "Fuchsia" },
  { value: "slate", label: "Slate" },
].map((item) => ({
  ...item,
  dotClass: (CATEGORY_COLOR_MAP[item.value] || CATEGORY_COLOR_MAP.primary)
    .dotClass,
}))

interface CategoryFormModalProps {
  isOpen: boolean
  isEditing: boolean
  name: string
  onNameChange: (val: string) => void
  selectedTargetModules: string[]
  onTargetModulesChange: (modules: string[]) => void
  color: string
  onColorChange: (val: string) => void
  description: string
  onDescriptionChange: (val: string) => void
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
}

export function CategoryFormModal({
  isOpen,
  isEditing,
  name,
  onNameChange,
  selectedTargetModules,
  onTargetModulesChange,
  color,
  onColorChange,
  description,
  onDescriptionChange,
  onClose,
  onSubmit,
}: CategoryFormModalProps): React.JSX.Element {
  const isGeneralChecked = selectedTargetModules.includes("general")

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Category" : "New Category"}
      icon={<Tag className="h-4 w-4 text-primary" />}
      maxWidth="max-w-md"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField label="Category Name" htmlFor="categoryName">
          <input
            id="categoryName"
            type="text"
            required
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Health, Deep Work, AI Learning"
            className="w-full rounded-xl border border-border bg-secondary/30 px-3.5 py-2 text-xs text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-colors"
          />
        </FormField>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            Target Modules (Check all that apply)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-secondary/20 dark:bg-card/30 border border-border/60 p-3 rounded-2xl">
            {TARGET_MODULES.map((item) => {
              const isChecked = selectedTargetModules.includes(item.id)
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    let updated = isChecked
                      ? selectedTargetModules.filter((m) => m !== item.id)
                      : [
                          ...selectedTargetModules.filter(
                            (m) => m !== "general"
                          ),
                          item.id,
                        ]
                    if (updated.length === 0) updated = ["general"]
                    onTargetModulesChange(updated)
                  }}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                    isChecked
                      ? "bg-primary/15 border-primary/40 text-primary shadow-xs"
                      : "bg-background/50 dark:bg-background/30 border-border/60 text-muted-foreground hover:bg-card hover:text-foreground"
                  }`}
                >
                  <div
                    className={`h-4 w-4 rounded-xl border flex items-center justify-center shrink-0 transition-all ${
                      isChecked
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-border/80 bg-background/80"
                    }`}
                  >
                    {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                  </div>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}

            <button
              type="button"
              onClick={() => {
                onTargetModulesChange(
                  isGeneralChecked ? ["habits"] : ["general"]
                )
              }}
              className={`sm:col-span-2 flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                isGeneralChecked
                  ? "bg-primary/15 border-primary/40 text-primary shadow-xs"
                  : "bg-background/50 dark:bg-background/30 border-border/60 text-muted-foreground hover:bg-card hover:text-foreground"
              }`}
            >
              <div
                className={`h-4 w-4 rounded-xl border flex items-center justify-center shrink-0 transition-all ${
                  isGeneralChecked
                    ? "bg-primary border-primary text-primary-foreground"
                    : "border-border/80 bg-background/80"
                }`}
              >
                {isGeneralChecked && <Check className="h-3 w-3 stroke-[3]" />}
              </div>
              <Layers className="h-4 w-4 shrink-0" />
              <span>General / Universal (Applies to all modules)</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            Color Badge Style
          </label>
          <div className="grid grid-cols-6 gap-2">
            {COLOR_OPTIONS.map((c) => {
              const isSelected = color === c.value
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => onColorChange(c.value)}
                  className={`h-8 w-8 rounded-full flex items-center justify-center border transition-all cursor-pointer ${c.dotClass} ${
                    isSelected
                      ? "border-primary ring-2 ring-primary/40 scale-110 shadow-sm"
                      : "border-border/60 hover:border-muted-foreground/45 hover:scale-105"
                  }`}
                  title={c.label}
                >
                  {isSelected && (
                    <Check className="h-4 w-4 text-white drop-shadow-sm animate-in zoom-in duration-200" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <FormField label="Description (Optional)" htmlFor="categoryDescription">
          <textarea
            id="categoryDescription"
            rows={2}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Brief explanation of what belongs in this category..."
            className="w-full rounded-xl border border-border bg-secondary/30 px-3.5 py-2 text-xs text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-colors"
          />
        </FormField>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border/60 bg-secondary/30 px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/95 transition-all cursor-pointer"
          >
            Save Category
          </button>
        </div>
      </form>
    </Modal>
  )
}
