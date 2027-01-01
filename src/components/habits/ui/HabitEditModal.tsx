"use client"

import React from "react"
import { Edit2, Loader2 } from "lucide-react"
import { Modal } from "@/components/ui/Modal"
import { FormField } from "@/components/ui/FormField"

interface HabitEditModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (e: React.FormEvent) => Promise<void>
  name: string
  onNameChange: (val: string) => void
  isPendingUpdate: boolean
}

export function HabitEditModal({
  isOpen,
  onClose,
  onSubmit,
  name,
  onNameChange,
  isPendingUpdate,
}: HabitEditModalProps): React.JSX.Element {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Habit"
      icon={<Edit2 className="h-5 w-5 text-primary" />}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField label="Habit Name" htmlFor="editHabitName">
          <input
            id="editHabitName"
            type="text"
            required
            autoFocus
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Workout, Read books..."
            className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </FormField>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border/40 px-3.5 py-2 text-xs font-semibold hover:bg-muted cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPendingUpdate || !name.trim()}
            className="rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/95 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {isPendingUpdate ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </form>
    </Modal>
  )
}
