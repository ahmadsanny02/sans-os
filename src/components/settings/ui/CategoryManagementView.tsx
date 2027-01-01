"use client"

import React, { useState } from "react"
import {
  Tag,
  Plus,
  Folder,
  CheckSquare,
  Clock,
  GraduationCap,
  Briefcase,
  Layers,
} from "lucide-react"
import { useCategories, CategoryItem } from "@/hooks/useCategories"
import { confirmDestructive, showSuccessToast } from "@/lib/sweetalert"
import { isCategoryInModule } from "@/lib/categoryUtils"
import { CategoryCard } from "./CategoryCard"
import { CategoryFormModal } from "./CategoryFormModal"

const MODULE_OPTIONS = [
  { value: "all", label: "All Modules", icon: Layers },
  { value: "habits", label: "Habits", icon: CheckSquare },
  { value: "timetable", label: "Daily Flow", icon: Clock },
  { value: "learning", label: "Learning", icon: GraduationCap },
  { value: "projects", label: "Projects", icon: Briefcase },
]

export function CategoryManagementView(): React.JSX.Element {
  const {
    categories,
    subCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    addSubCategory,
    updateSubCategory,
    deleteSubCategory,
  } = useCategories()
  const [selectedModule, setSelectedModule] = useState<string>("all")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [name, setName] = useState("")
  const [selectedTargetModules, setSelectedTargetModules] = useState<string[]>([
    "habits",
  ])
  const [color, setColor] = useState("primary")
  const [description, setDescription] = useState("")

  const userCategories = categories.filter((c) => !c.isSystemDefault)
  const filteredCategories = userCategories.filter((cat) =>
    isCategoryInModule(cat.module, selectedModule)
  )

  const handleOpenAddModal = (): void => {
    setEditingId(null)
    setName("")
    setSelectedTargetModules(
      selectedModule === "all" ? ["general"] : [selectedModule]
    )
    setColor("primary")
    setDescription("")
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (cat: CategoryItem): void => {
    setEditingId(cat.id)
    setName(cat.name)
    setSelectedTargetModules(
      cat.module ? cat.module.split(",").map((m) => m.trim()) : ["general"]
    )
    setColor(cat.color)
    setDescription(cat.description || "")
    setIsModalOpen(true)
  }

  const handleSave = (e: React.FormEvent): void => {
    e.preventDefault()
    if (!name.trim()) return

    const moduleValue =
      selectedTargetModules.length > 0
        ? selectedTargetModules.join(",")
        : "general"

    if (editingId) {
      updateCategory(editingId, {
        name,
        module: moduleValue,
        color,
        description,
      })
      showSuccessToast("Category updated")
    } else {
      addCategory({ name, module: moduleValue, color, description })
      showSuccessToast("Category created")
    }
    setIsModalOpen(false)
  }

  const handleDelete = async (id: string, catName: string): Promise<void> => {
    const confirmed = await confirmDestructive(
      "Delete Category",
      `Are you sure you want to delete "${catName}"?`
    )
    if (confirmed) {
      deleteCategory(id)
      showSuccessToast("Category deleted")
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="bento-card p-5 space-y-1">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Total Categories
          </span>
          <div className="text-2xl font-extrabold text-foreground flex items-center gap-2">
            <Tag className="h-5 w-5 text-primary" />
            {userCategories.length}
          </div>
        </div>

        <div className="bento-card p-5 space-y-1">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Active Modules
          </span>
          <div className="text-2xl font-extrabold text-foreground flex items-center gap-2">
            <Folder className="h-5 w-5 text-primary" />
            {new Set(userCategories.map((c) => c.module)).size}
          </div>
        </div>
      </div>

      <div className="bento-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {MODULE_OPTIONS.map((mod) => {
            const Icon = mod.icon
            const isActive = selectedModule === mod.value
            return (
              <button
                key={mod.value}
                type="button"
                onClick={() => setSelectedModule(mod.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {mod.label}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/95 transition-all cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New Category
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCategories.map((cat) => (
          <CategoryCard
            key={cat.id}
            category={cat}
            subCategories={subCategories.filter(
              (sc) => sc.categoryId === cat.id
            )}
            onEdit={handleOpenEditModal}
            onDelete={handleDelete}
            onAddSubCategory={addSubCategory}
            onUpdateSubCategory={updateSubCategory}
            onDeleteSubCategory={deleteSubCategory}
          />
        ))}

        {filteredCategories.length === 0 && (
          <div className="col-span-full bento-card p-12 text-center space-y-3">
            <Tag className="h-10 w-10 text-muted-foreground mx-auto opacity-40" />
            <p className="text-sm font-bold text-foreground">
              No Categories Found
            </p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              No categories exist under the selected module filter. Click
              &quot;New Category&quot; to create one.
            </p>
          </div>
        )}
      </div>

      <CategoryFormModal
        isOpen={isModalOpen}
        isEditing={Boolean(editingId)}
        name={name}
        onNameChange={setName}
        selectedTargetModules={selectedTargetModules}
        onTargetModulesChange={setSelectedTargetModules}
        color={color}
        onColorChange={setColor}
        description={description}
        onDescriptionChange={setDescription}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
      />
    </div>
  )
}
