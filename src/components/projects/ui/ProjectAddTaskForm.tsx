"use client"

import React from "react"
import { AlertCircle, Loader2, Plus, Trash2 } from "lucide-react"
import { CustomSelect } from "@/components/ui/CustomSelect"
import { PROJECT_STATUS_OPTIONS } from "./ProjectBadgeDropdown"

export interface ExtraProjectTaskRow {
  id: string
  name: string
  status: string
  priority: string
  deadline: string
}

interface ProjectAddTaskFormProps {
  taskName: string
  setTaskName: (name: string) => void
  taskStatus: string
  setTaskStatus: (status: string) => void
  taskPriority: string
  setTaskPriority: (priority: string) => void
  taskDeadline: string
  setTaskDeadline: (deadline: string) => void
  taskError: string | null
  extraRows: ExtraProjectTaskRow[]
  setExtraRows: React.Dispatch<React.SetStateAction<ExtraProjectTaskRow[]>>
  isPendingTaskCreate: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
}

export function ProjectAddTaskForm({
  taskName,
  setTaskName,
  taskStatus,
  setTaskStatus,
  taskPriority,
  setTaskPriority,
  taskDeadline,
  setTaskDeadline,
  taskError,
  extraRows,
  setExtraRows,
  isPendingTaskCreate,
  onSubmit,
}: ProjectAddTaskFormProps): React.JSX.Element {
  const statusSelectOptions = PROJECT_STATUS_OPTIONS.map((opt) => ({
    value: opt.value,
    label: opt.label,
  }))

  const prioritySelectOptions = [
    { value: "Low", label: "Low" },
    { value: "Medium", label: "Medium" },
    { value: "High", label: "High" },
  ]

  return (
    <form
      onSubmit={onSubmit}
      className="border-t border-border/40 pt-5 space-y-3 md:sticky md:bottom-0 md:z-10 md:-mx-6 md:!-mb-6 md:px-6 md:pb-5 md:rounded-b-2xl md:bg-background md:max-h-[50dvh] md:overflow-y-auto"
    >
      <div className="flex flex-col gap-3 lg:flex-row">
        <input
          type="text"
          required
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="Add new subtask deliverables..."
          className="flex-1 rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 min-w-0 shadow-sm"
        />
        <div className="grid grid-cols-2 sm:flex sm:flex-nowrap gap-2 shrink-0 select-none">
          <CustomSelect
            value={taskStatus}
            onChange={(val) => setTaskStatus(String(val))}
            options={statusSelectOptions}
            className="col-span-1 sm:w-auto"
          />

          <CustomSelect
            value={taskPriority}
            onChange={(val) => setTaskPriority(String(val))}
            options={prioritySelectOptions}
            className="col-span-1 sm:w-auto"
          />

          <input
            type="date"
            value={taskDeadline}
            onChange={(e) => setTaskDeadline(e.target.value)}
            className="col-span-1 w-full sm:w-[130px] rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
            aria-label="Task deadline selection"
          />

          <button
            type="submit"
            disabled={isPendingTaskCreate || !taskName.trim()}
            className="col-span-1 sm:col-span-1 inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {isPendingTaskCreate ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : (
              <Plus className="h-4.5 w-4.5" />
            )}
          </button>
        </div>
      </div>

      {extraRows.map((row, idx) => (
        <div
          key={row.id}
          className="flex flex-col gap-3 lg:flex-row pt-2 border-t border-dashed border-border/30 relative"
        >
          <input
            type="text"
            required
            value={row.name}
            onChange={(e) => {
              const val = e.target.value
              setExtraRows((prev) =>
                prev.map((r) => (r.id === row.id ? { ...r, name: val } : r))
              )
            }}
            placeholder={`Deliverable #${idx + 2}...`}
            className="flex-1 rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 min-w-0 shadow-sm"
          />

          <div className="grid grid-cols-2 sm:flex sm:flex-nowrap gap-2 shrink-0 select-none">
            <CustomSelect
              value={row.status}
              onChange={(val) =>
                setExtraRows((prev) =>
                  prev.map((r) =>
                    r.id === row.id ? { ...r, status: String(val) } : r
                  )
                )
              }
              options={statusSelectOptions}
              className="col-span-1 sm:w-auto"
            />

            <CustomSelect
              value={row.priority}
              onChange={(val) =>
                setExtraRows((prev) =>
                  prev.map((r) =>
                    r.id === row.id ? { ...r, priority: String(val) } : r
                  )
                )
              }
              options={prioritySelectOptions}
              className="col-span-1 sm:w-auto"
            />

            <input
              type="date"
              value={row.deadline}
              onChange={(e) => {
                const val = e.target.value
                setExtraRows((prev) =>
                  prev.map((r) =>
                    r.id === row.id ? { ...r, deadline: val } : r
                  )
                )
              }}
              className="col-span-1 w-full sm:w-[130px] rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
            />

            <button
              type="button"
              onClick={() =>
                setExtraRows((prev) => prev.filter((r) => r.id !== row.id))
              }
              className="col-span-1 sm:col-span-1 p-2.5 rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 transition-all shrink-0 cursor-pointer flex items-center justify-center"
              title="Remove task"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}

      <div className="pt-1">
        <button
          type="button"
          onClick={() =>
            setExtraRows((prev) => [
              ...prev,
              {
                id: Math.random().toString(),
                name: "",
                status: "Planning",
                priority: "Medium",
                deadline: "",
              },
            ])
          }
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Another Task</span>
        </button>
      </div>

      {taskError && (
        <p className="text-xs text-destructive flex items-center gap-1 font-semibold animate-in slide-in-from-top-1">
          <AlertCircle className="h-3.5 w-3.5" />
          {taskError}
        </p>
      )}
    </form>
  )
}
