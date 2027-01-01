"use client"

import React from "react"
import { AlertCircle, BookOpen, Loader2 } from "lucide-react"
import { ReadingItem } from "@/hooks/useReading"
import { Modal } from "@/components/ui/Modal"
import { ReadingBookFormFields } from "./ReadingBookFormFields"

interface ReadingBookEditModalProps {
  editingBook: ReadingItem | null
  onClose: () => void
  editTitle: string
  setEditTitle: (val: string) => void
  editAuthor: string
  setEditAuthor: (val: string) => void
  editStatus: string
  setEditStatus: (val: string) => void
  editRating: number
  setEditRating: (val: number) => void
  editReview: string
  setEditReview: (val: string) => void
  editFinishedAt: string
  setEditFinishedAt: (val: string) => void
  editProgress: string
  setEditProgress: (val: string) => void
  editError: string | null
  isPendingUpdate: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
}

export function ReadingBookEditModal({
  editingBook,
  onClose,
  editTitle,
  setEditTitle,
  editAuthor,
  setEditAuthor,
  editStatus,
  setEditStatus,
  editRating,
  setEditRating,
  editReview,
  setEditReview,
  editFinishedAt,
  setEditFinishedAt,
  editProgress,
  setEditProgress,
  editError,
  isPendingUpdate,
  onSubmit,
}: ReadingBookEditModalProps): React.JSX.Element {
  return (
    <Modal
      isOpen={Boolean(editingBook)}
      onClose={onClose}
      title="Edit Book Details"
      icon={<BookOpen className="h-5 w-5 text-primary" />}
    >
      {editingBook && (
        <form onSubmit={onSubmit} className="space-y-4 pt-1">
          <ReadingBookFormFields
            idPrefix="edit"
            layout="stack"
            title={editTitle}
            onTitleChange={setEditTitle}
            author={editAuthor}
            onAuthorChange={setEditAuthor}
            status={editStatus}
            onStatusChange={setEditStatus}
            rating={editRating}
            onRatingChange={setEditRating}
            finishedAt={editFinishedAt}
            onFinishedAtChange={setEditFinishedAt}
            review={editReview}
            onReviewChange={setEditReview}
            progress={editProgress}
            onProgressChange={setEditProgress}
          />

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
              disabled={isPendingUpdate}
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
