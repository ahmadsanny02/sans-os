"use client"

import React from "react"
import { Modal } from "@/components/ui/Modal"
import { FormField } from "@/components/ui/FormField"

interface SubjectEditModalsProps {
  // Edit Subject
  showEditModal: boolean
  setShowEditModal: (show: boolean) => void
  subjectName: string
  setSubjectName: (val: string) => void
  subjectDesc: string
  setSubjectDesc: (val: string) => void
  subjectStatus: "Planned" | "Learning" | "Completed"
  setSubjectStatus: (val: "Planned" | "Learning" | "Completed") => void
  onSaveSubject: (e: React.FormEvent) => Promise<void>
  // Edit Material
  showEditMaterialModal: boolean
  setShowEditMaterialModal: (show: boolean) => void
  editMatTitle: string
  setEditMatTitle: (val: string) => void
  editMatLink: string
  setEditMatLink: (val: string) => void
  editMatNotes: string
  setEditMatNotes: (val: string) => void
  onSaveEditMaterial: (e: React.FormEvent) => Promise<void>
  // Edit Task
  showEditTaskModal: boolean
  setShowEditTaskModal: (show: boolean) => void
  editTaskTitle: string
  setEditTaskTitle: (val: string) => void
  editTaskDueDate: string
  setEditTaskDueDate: (val: string) => void
  onSaveEditTask: (e: React.FormEvent) => Promise<void>
}

export function SubjectEditModals({
  showEditModal,
  setShowEditModal,
  subjectName,
  setSubjectName,
  subjectDesc,
  setSubjectDesc,
  subjectStatus,
  setSubjectStatus,
  onSaveSubject,
  showEditMaterialModal,
  setShowEditMaterialModal,
  editMatTitle,
  setEditMatTitle,
  editMatLink,
  setEditMatLink,
  editMatNotes,
  setEditMatNotes,
  onSaveEditMaterial,
  showEditTaskModal,
  setShowEditTaskModal,
  editTaskTitle,
  setEditTaskTitle,
  editTaskDueDate,
  setEditTaskDueDate,
  onSaveEditTask,
}: SubjectEditModalsProps): React.JSX.Element {
  return (
    <>
      {showEditModal && (
        <Modal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          title="Edit Subject"
        >
          <form onSubmit={onSaveSubject} className="space-y-4">
            <FormField label="Subject Name">
              <input
                type="text"
                required
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="e.g. Artificial Intelligence"
                className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
              />
            </FormField>

            <FormField label="Description">
              <textarea
                value={subjectDesc}
                onChange={(e) => setSubjectDesc(e.target.value)}
                placeholder="Optional notes..."
                rows={3}
                className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm resize-none"
              />
            </FormField>

            <FormField label="Tracking Status">
              <div className="grid grid-cols-3 gap-2">
                {(["Planned", "Learning", "Completed"] as const).map((s) => {
                  const isActive = subjectStatus === s
                  const activeClass = isActive
                    ? s === "Planned"
                      ? "bg-primary border-primary text-primary-foreground shadow-sm"
                      : s === "Learning"
                        ? "bg-amber-500 border-amber-500 text-white shadow-sm dark:bg-amber-600 dark:border-amber-600"
                        : "bg-emerald-500 border-emerald-500 text-white shadow-sm dark:bg-emerald-600 dark:border-emerald-600"
                    : "border-border hover:border-primary/45 bg-secondary/20 hover:bg-secondary/40 text-foreground/80"
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSubjectStatus(s)}
                      className={`py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${activeClass}`}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>
            </FormField>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2.5 rounded-xl border border-border bg-secondary/30 text-xs font-bold text-muted-foreground hover:bg-secondary/60 hover:text-foreground transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/95 text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showEditMaterialModal && (
        <Modal
          isOpen={showEditMaterialModal}
          onClose={() => setShowEditMaterialModal(false)}
          title="Edit Learning Material"
        >
          <form onSubmit={onSaveEditMaterial} className="space-y-4">
            <FormField label="Material Title">
              <input
                type="text"
                required
                value={editMatTitle}
                onChange={(e) => setEditMatTitle(e.target.value)}
                className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
              />
            </FormField>
            <FormField label="Reference URL Link (optional)">
              <input
                type="url"
                value={editMatLink}
                onChange={(e) => setEditMatLink(e.target.value)}
                className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
              />
            </FormField>
            <FormField label="Brief Notes">
              <textarea
                value={editMatNotes}
                onChange={(e) => setEditMatNotes(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm resize-none"
              />
            </FormField>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEditMaterialModal(false)}
                className="px-4 py-2.5 rounded-xl border border-border bg-secondary/30 text-xs font-bold text-muted-foreground hover:bg-secondary/60 hover:text-foreground transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/95 text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showEditTaskModal && (
        <Modal
          isOpen={showEditTaskModal}
          onClose={() => setShowEditTaskModal(false)}
          title="Edit Learning Task"
        >
          <form onSubmit={onSaveEditTask} className="space-y-4">
            <FormField label="Task Title">
              <input
                type="text"
                required
                value={editTaskTitle}
                onChange={(e) => setEditTaskTitle(e.target.value)}
                className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
              />
            </FormField>
            <FormField label="Due Date">
              <input
                type="date"
                value={editTaskDueDate}
                onChange={(e) => setEditTaskDueDate(e.target.value)}
                className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm text-muted-foreground"
              />
            </FormField>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEditTaskModal(false)}
                className="px-4 py-2.5 rounded-xl border border-border bg-secondary/30 text-xs font-bold text-muted-foreground hover:bg-secondary/60 hover:text-foreground transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/95 text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
