"use client"

import React from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { SubCategoryItem } from "@/hooks/useCategories"
import { CustomSelect } from "@/components/ui/CustomSelect"
import { FormField } from "@/components/ui/FormField"
import {
  PROJECT_PRIORITY_OPTIONS,
  PROJECT_STATUS_OPTIONS,
} from "./ProjectBadgeDropdown"

interface AddProjectFormProps {
  projectName: string
  setProjectName: (name: string) => void
  projectDesc: string
  setProjectDesc: (desc: string) => void
  projectCategory: string
  setProjectCategory: (category: string) => void
  projectSubCategory: string
  setProjectSubCategory: (subCategory: string) => void
  projectPriority: string
  setProjectPriority: (priority: string) => void
  projectStatus: string
  setProjectStatus: (status: string) => void
  projectDeadline: string
  setProjectDeadline: (deadline: string) => void
  projectError: string | null
  categoryOptions: Array<{ value: string; label: string }>
  availableAddSubs: SubCategoryItem[]
  isPendingProjectCreate: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
  onCancel: () => void
}

export function AddProjectForm({
  projectName,
  setProjectName,
  projectDesc,
  setProjectDesc,
  projectCategory,
  setProjectCategory,
  projectSubCategory,
  setProjectSubCategory,
  projectPriority,
  setProjectPriority,
  projectStatus,
  setProjectStatus,
  projectDeadline,
  setProjectDeadline,
  projectError,
  categoryOptions,
  availableAddSubs,
  isPendingProjectCreate,
  onSubmit,
  onCancel,
}: AddProjectFormProps): React.JSX.Element {
  return (
    <form
      onSubmit={onSubmit}
      className="bento-card !overflow-visible p-4 space-y-4 animate-in slide-in-from-top-4 duration-200"
    >
      <FormField label="Project Name" htmlFor="projectName">
        <input
          id="projectName"
          type="text"
          required
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="e.g., SansOS redesign, Travel planning..."
          className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
        />
      </FormField>

      <FormField label="Description" htmlFor="projectDesc">
        <textarea
          id="projectDesc"
          rows={2}
          value={projectDesc}
          onChange={(e) => setProjectDesc(e.target.value)}
          placeholder="Write description or goals..."
          className="w-full rounded-xl border border-border bg-background/50 p-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none shadow-sm"
        />
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Category" htmlFor="projectCategory">
          <CustomSelect
            id="projectCategory"
            value={projectCategory}
            onChange={(val) => {
              setProjectCategory(val)
              setProjectSubCategory("")
            }}
            options={categoryOptions}
            fullWidth
          />
        </FormField>

        {availableAddSubs.length > 0 && (
          <FormField
            label="Sub-category"
            htmlFor="projectSubCategory"
            className="animate-in fade-in duration-200"
          >
            <CustomSelect
              id="projectSubCategory"
              value={projectSubCategory}
              onChange={(val) => setProjectSubCategory(val)}
              options={[
                { value: "", label: "None (No sub-category)" },
                ...availableAddSubs.map((sc) => ({
                  value: sc.name,
                  label: sc.name,
                })),
              ]}
              fullWidth
            />
          </FormField>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Priority" htmlFor="projectPriority">
          <CustomSelect
            id="projectPriority"
            value={projectPriority}
            onChange={(val) => setProjectPriority(val)}
            options={PROJECT_PRIORITY_OPTIONS}
            fullWidth
          />
        </FormField>

        <FormField label="Status" htmlFor="projectStatus">
          <CustomSelect
            id="projectStatus"
            value={projectStatus}
            onChange={(val) => setProjectStatus(val)}
            options={PROJECT_STATUS_OPTIONS}
            fullWidth
          />
        </FormField>
      </div>

      <FormField label="Deadline" htmlFor="projectDeadline">
        <input
          id="projectDeadline"
          type="date"
          value={projectDeadline}
          onChange={(e) => setProjectDeadline(e.target.value)}
          className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
        />
      </FormField>

      {projectError && (
        <p className="text-xs text-destructive flex items-center gap-1 font-semibold">
          <AlertCircle className="h-3.5 w-3.5" />
          {projectError}
        </p>
      )}

      <div className="flex justify-end gap-2 border-t border-border/40 pt-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-secondary/30 px-4 py-2.5 text-xs font-semibold text-muted-foreground shadow-sm transition-all hover:bg-secondary/60 hover:text-foreground hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPendingProjectCreate}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          {isPendingProjectCreate ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            "Create Workspace"
          )}
        </button>
      </div>
    </form>
  )
}
