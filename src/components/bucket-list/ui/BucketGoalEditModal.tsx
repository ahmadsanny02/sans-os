"use client"

import React from "react"
import { AlertCircle, Compass, Loader2 } from "lucide-react"
import { BucketItem } from "@/hooks/useBucketList"
import { Modal } from "@/components/ui/Modal"
import { FormField } from "@/components/ui/FormField"
import { ImageUploadButton } from "@/components/ui/ImageUploadButton"

interface BucketGoalEditModalProps {
  editingItem: BucketItem | null
  onClose: () => void
  editTitle: string
  setEditTitle: (val: string) => void
  editImageUrl: string
  setEditImageUrl: (val: string) => void
  editCompleted: boolean
  setEditCompleted: (val: boolean) => void
  editError: string | null
  isPendingUpdate: boolean
  isUploadingImage: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
}

export function BucketGoalEditModal({
  editingItem,
  onClose,
  editTitle,
  setEditTitle,
  editImageUrl,
  setEditImageUrl,
  editCompleted,
  setEditCompleted,
  editError,
  isPendingUpdate,
  isUploadingImage,
  onSubmit,
}: BucketGoalEditModalProps): React.JSX.Element {
  return (
    <Modal
      isOpen={Boolean(editingItem)}
      onClose={onClose}
      title="Edit Bucket Goal"
      icon={<Compass className="h-5 w-5 text-primary" />}
    >
      {editingItem && (
        <form onSubmit={onSubmit} className="space-y-4 pt-1">
          <div className="space-y-3">
            <FormField label="What is your dream? *" htmlFor="editGoalTitle">
              <input
                id="editGoalTitle"
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
              />
            </FormField>

            <FormField label="Image URL" htmlFor="editGoalImg">
              <div className="flex items-center gap-2">
                <input
                  id="editGoalImg"
                  type="text"
                  value={editImageUrl}
                  onChange={(e) => setEditImageUrl(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
                />
                <ImageUploadButton onUploaded={setEditImageUrl} />
              </div>
            </FormField>

            <div className="flex items-center gap-2 pt-2 select-none">
              <input
                id="editGoalCompleted"
                type="checkbox"
                checked={editCompleted}
                onChange={(e) => setEditCompleted(e.target.checked)}
                className="rounded border-border/60 text-primary outline-none focus:ring-primary h-4 w-4 shrink-0 cursor-pointer"
              />
              <label
                htmlFor="editGoalCompleted"
                className="text-sm font-bold text-muted-foreground cursor-pointer"
              >
                Mark as Achieved
              </label>
            </div>
          </div>

          {editError && (
            <p className="text-xs text-destructive flex items-center gap-1 font-semibold">
              <AlertCircle className="h-3.5 w-3.5" />
              {editError}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-border/40 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-secondary/30 px-4 py-2.5 text-xs font-semibold text-muted-foreground shadow-sm transition-all hover:bg-secondary/60 hover:text-foreground hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPendingUpdate || isUploadingImage}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {isPendingUpdate ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
