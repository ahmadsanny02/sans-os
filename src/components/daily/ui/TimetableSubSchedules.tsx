"use client"

import React, { useState } from "react"
import {
  TimetableBlock,
  TimetableSubSchedule,
  useCreateTimetableSubScheduleMutation,
  useUpdateTimetableSubScheduleMutation,
  useToggleTimetableSubScheduleMutation,
  useDeleteTimetableSubScheduleMutation,
} from "@/hooks/useDaily"
import { showError } from "@/lib/sweetalert"
import { useWorkspaceStore } from "@/store/workspaceStore"
import { CustomTimePicker } from "@/components/ui/CustomTimePicker"
import { IconActionButton } from "@/components/ui/IconActionButton"
import {
  Trash2,
  Pencil,
  Plus,
  CheckSquare,
  Square,
  X,
  Check,
  ListChecks,
} from "lucide-react"

export interface TimetableSubSchedulesProps {
  block: TimetableBlock
}

export function TimetableSubSchedules({ block }: TimetableSubSchedulesProps): React.JSX.Element {
  const activeDate = useWorkspaceStore((state) => state.activeDate)
  const createSubMutation = useCreateTimetableSubScheduleMutation()
  const updateSubMutation = useUpdateTimetableSubScheduleMutation()
  const toggleSubMutation = useToggleTimetableSubScheduleMutation()
  const deleteSubMutation = useDeleteTimetableSubScheduleMutation()

  const [isAdding, setIsAdding] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newStart, setNewStart] = useState("")
  const [newEnd, setNewEnd] = useState("")

  const [editingSubId, setEditingSubId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [editStart, setEditStart] = useState("")
  const [editEnd, setEditEnd] = useState("")

  const subSchedules = block.subSchedules || []
  const completedCount = subSchedules.filter(
    (s) => s.completed && s.completedDate === activeDate
  ).length
  const totalCount = subSchedules.length
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const handleCreateSub = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!newTitle.trim()) return
    try {
      await createSubMutation.mutateAsync({
        timetableBlockId: block.id,
        title: newTitle.trim(),
        startTime: newStart || null,
        endTime: newEnd || null,
      })
      setNewTitle("")
      setNewStart("")
      setNewEnd("")
      setIsAdding(false)
    } catch (err) {
      await showError("Error", err instanceof Error ? err.message : "Failed to add sub-schedule.")
    }
  }

  const handleStartEditSub = (sub: TimetableSubSchedule): void => {
    setEditingSubId(sub.id)
    setEditTitle(sub.title)
    setEditStart(sub.startTime || "")
    setEditEnd(sub.endTime || "")
  }

  const handleSaveEditSub = async (id: string): Promise<void> => {
    if (!editTitle.trim()) return
    try {
      await updateSubMutation.mutateAsync({
        id,
        title: editTitle.trim(),
        startTime: editStart || null,
        endTime: editEnd || null,
      })
      setEditingSubId(null)
    } catch (err) {
      await showError("Error", err instanceof Error ? err.message : "Failed to update sub-schedule.")
    }
  }

  return (
    <div className="mt-3 pt-3 border-t border-border/40 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
          <ListChecks className="h-3.5 w-3.5 text-primary" />
          <span>Sub Schedules</span>
          {totalCount > 0 && (
            <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary font-extrabold">
              {completedCount}/{totalCount} ({progress}%)
            </span>
          )}
        </div>
        {!isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1 px-2 rounded-xl hover:bg-primary/10 cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>Add Sub</span>
          </button>
        )}
      </div>

      {totalCount > 0 && (
        <div className="w-full h-1.5 rounded-full bg-secondary/80 overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {subSchedules.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {subSchedules.map((sub) => {
            const isCompleted = Boolean(sub.completed && sub.completedDate === activeDate)
            if (editingSubId === sub.id) {
              return (
                <div
                  key={sub.id}
                  className="flex flex-col gap-2 p-2.5 rounded-xl bg-background border border-border text-xs shadow-sm"
                >
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Sub-schedule title..."
                    className="w-full rounded-xl border border-border bg-background px-3 py-1.5 outline-none text-xs focus:border-primary focus:ring-2 focus:ring-primary/20"
                    autoFocus
                  />
                  <div className="flex items-center gap-2">
                    <CustomTimePicker
                      id={`edit-sub-start-${sub.id}`}
                      value={editStart}
                      onChange={setEditStart}
                      showIcon={false}
                      inputClassName="rounded-xl border border-border bg-background px-2 py-1 outline-none text-xs"
                      className="w-20"
                    />
                    <span className="text-muted-foreground text-xs">to</span>
                    <CustomTimePicker
                      id={`edit-sub-end-${sub.id}`}
                      value={editEnd}
                      onChange={setEditEnd}
                      showIcon={false}
                      inputClassName="rounded-xl border border-border bg-background px-2 py-1 outline-none text-xs"
                      className="w-20"
                    />
                    <div className="flex items-center gap-1 ml-auto">
                      <button
                        type="button"
                        onClick={() => handleSaveEditSub(sub.id)}
                        disabled={!editTitle.trim() || updateSubMutation.isPending}
                        aria-label="Save sub-block"
                        className="p-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSubId(null)}
                        aria-label="Cancel editing"
                        className="p-1 rounded-xl bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            }

            return (
              <div
                key={sub.id}
                className="group/sub flex items-center justify-between p-2 rounded-xl bg-background/50 hover:bg-background/90 border border-border/40 transition-all text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
                  <button
                    type="button"
                    onClick={() =>
                      toggleSubMutation.mutate({
                        id: sub.id,
                        completed: !isCompleted,
                        date: activeDate,
                      })
                    }
                    className="text-muted-foreground hover:text-primary transition-colors cursor-pointer shrink-0"
                    title={isCompleted ? "Mark incomplete" : "Mark completed"}
                    aria-label={isCompleted ? `Mark ${sub.title} incomplete` : `Mark ${sub.title} completed`}
                  >
                    {isCompleted ? (
                      <CheckSquare className="h-4 w-4 text-primary" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </button>
                  <span
                    className={`break-words ${
                      isCompleted ? "line-through text-muted-foreground/70" : "text-foreground font-medium"
                    }`}
                  >
                    {sub.title}
                  </span>
                  {(sub.startTime || sub.endTime) && (
                    <span className="shrink-0 text-xs font-semibold text-muted-foreground bg-secondary/60 px-2 py-1 rounded-xl">
                      {sub.startTime || "..."} - {sub.endTime || "..."}
                    </span>
                  )}
                </div>

                <div className="opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover/sub:opacity-100 focus-within:opacity-100 flex items-center gap-1 shrink-0 transition-opacity">
                  <IconActionButton
                    onClick={() => handleStartEditSub(sub)}
                    title="Edit sub-schedule"
                    ariaLabel={`Edit ${sub.title}`}
                    className="p-1"
                  >
                    <Pencil className="h-3 w-3" />
                  </IconActionButton>
                  <IconActionButton
                    onClick={() =>
                      deleteSubMutation.mutate({ id: sub.id, timetableBlockId: block.id })
                    }
                    title="Delete sub-schedule"
                    ariaLabel={`Delete ${sub.title}`}
                    variant="destructive"
                    className="p-1"
                  >
                    <Trash2 className="h-3 w-3" />
                  </IconActionButton>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {isAdding && (
        <form
          onSubmit={handleCreateSub}
          className="flex flex-col gap-2 p-2.5 rounded-xl bg-background border border-primary/30 text-xs shadow-sm"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Sub-schedule title..."
            className="w-full rounded-xl border border-border bg-background px-3 py-1.5 outline-none text-xs focus:border-primary focus:ring-2 focus:ring-primary/20"
            autoFocus
            required
          />
          <div className="flex items-center gap-2">
            <CustomTimePicker
              value={newStart}
              onChange={setNewStart}
              showIcon={false}
              inputClassName="rounded-xl border border-border bg-background px-2.5 py-1 outline-none text-xs"
              className="w-20"
              placeholder="--:--"
            />
            <span className="text-muted-foreground text-xs">to</span>
            <CustomTimePicker
              value={newEnd}
              onChange={setNewEnd}
              showIcon={false}
              inputClassName="rounded-xl border border-border bg-background px-2.5 py-1 outline-none text-xs"
              className="w-20"
              placeholder="--:--"
            />
            <div className="flex items-center gap-1 ml-auto">
              <button
                type="submit"
                disabled={!newTitle.trim() || createSubMutation.isPending}
                className="inline-flex items-center gap-1 rounded-xl bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false)
                  setNewTitle("")
                }}
                aria-label="Cancel add sub-schedule"
                className="p-1 rounded-xl border border-border bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
