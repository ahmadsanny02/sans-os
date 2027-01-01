"use client"

import React from "react"
import { AlertCircle, BookOpen, Loader2, Plus, Trash2 } from "lucide-react"
import { CustomSelect } from "@/components/ui/CustomSelect"
import { FormField } from "@/components/ui/FormField"
import {
  READING_STATUS_SELECT_OPTIONS,
  ReadingBookFormFields,
} from "./ReadingBookFormFields"

export interface ExtraBookRow {
  id: string
  title: string
  author: string
  status: string
}

interface ReadingBookAddFormProps {
  addTitle: string
  setAddTitle: (val: string) => void
  addAuthor: string
  setAddAuthor: (val: string) => void
  addStatus: string
  setAddStatus: (val: string) => void
  addRating: number
  setAddRating: (val: number) => void
  addReview: string
  setAddReview: (val: string) => void
  addFinishedAt: string
  setAddFinishedAt: (val: string) => void
  addProgress: string
  setAddProgress: (val: string) => void
  addError: string | null
  extraBookRows: ExtraBookRow[]
  setExtraBookRows: React.Dispatch<React.SetStateAction<ExtraBookRow[]>>
  isPendingCreate: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
  onCancel: () => void
}

export function ReadingBookAddForm({
  addTitle,
  setAddTitle,
  addAuthor,
  setAddAuthor,
  addStatus,
  setAddStatus,
  addRating,
  setAddRating,
  addReview,
  setAddReview,
  addFinishedAt,
  setAddFinishedAt,
  addProgress,
  setAddProgress,
  addError,
  extraBookRows,
  setExtraBookRows,
  isPendingCreate,
  onSubmit,
  onCancel,
}: ReadingBookAddFormProps): React.JSX.Element {
  return (
    <form
      onSubmit={onSubmit}
      className="bento-card p-5 space-y-4 animate-in slide-in-from-top-4 duration-200"
    >
      <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5 border-b border-border/40 pb-2">
        <BookOpen className="h-4.5 w-4.5 text-primary" /> Record New Book
      </h4>

      <ReadingBookFormFields
        idPrefix="add"
        layout="grid"
        title={addTitle}
        onTitleChange={setAddTitle}
        author={addAuthor}
        onAuthorChange={setAddAuthor}
        status={addStatus}
        onStatusChange={setAddStatus}
        rating={addRating}
        onRatingChange={setAddRating}
        finishedAt={addFinishedAt}
        onFinishedAtChange={setAddFinishedAt}
        review={addReview}
        onReviewChange={setAddReview}
        progress={addProgress}
        onProgressChange={setAddProgress}
      />

      {extraBookRows.map((row, idx) => (
        <div
          key={row.id}
          className="pt-3 border-t border-dashed border-border/40 space-y-3 relative"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-primary">
              Book #{idx + 2}
            </span>
            <button
              type="button"
              onClick={() =>
                setExtraBookRows((prev) => prev.filter((r) => r.id !== row.id))
              }
              className="p-1 rounded-xl text-destructive hover:bg-destructive/10 transition-all cursor-pointer"
              title="Remove book"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label={`Title #${idx + 2} *`}>
              <input
                type="text"
                required
                value={row.title}
                onChange={(e) => {
                  const val = e.target.value
                  setExtraBookRows((prev) =>
                    prev.map((r) => (r.id === row.id ? { ...r, title: val } : r))
                  )
                }}
                placeholder="Book Title..."
                className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
              />
            </FormField>

            <FormField label={`Author #${idx + 2} *`}>
              <input
                type="text"
                required
                value={row.author}
                onChange={(e) => {
                  const val = e.target.value
                  setExtraBookRows((prev) =>
                    prev.map((r) =>
                      r.id === row.id ? { ...r, author: val } : r
                    )
                  )
                }}
                placeholder="Author..."
                className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
              />
            </FormField>

            <FormField label={`Status #${idx + 2} *`}>
              <CustomSelect
                value={row.status}
                onChange={(val) =>
                  setExtraBookRows((prev) =>
                    prev.map((r) =>
                      r.id === row.id ? { ...r, status: val } : r
                    )
                  )
                }
                options={READING_STATUS_SELECT_OPTIONS}
                fullWidth
              />
            </FormField>
          </div>
        </div>
      ))}

      <div className="pt-1">
        <button
          type="button"
          onClick={() =>
            setExtraBookRows((prev) => [
              ...prev,
              {
                id: Math.random().toString(),
                title: "",
                author: "",
                status: "To Read",
              },
            ])
          }
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>+ Add Another Book</span>
        </button>
      </div>

      {addError && (
        <p className="text-xs text-destructive flex items-center gap-1 font-semibold">
          <AlertCircle className="h-3.5 w-3.5" />
          {addError}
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
          disabled={isPendingCreate}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          {isPendingCreate ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : extraBookRows.length > 0 ? (
            `Save ${extraBookRows.length + 1} Books`
          ) : (
            "Save Book"
          )}
        </button>
      </div>
    </form>
  )
}
