"use client"

import React from "react"
import { Star } from "lucide-react"
import { CustomSelect } from "@/components/ui/CustomSelect"
import { FormField } from "@/components/ui/FormField"

export const READING_STATUS_SELECT_OPTIONS = [
  { value: "To Read", label: "To Read", dotClass: "bg-slate-400 dark:bg-slate-500" },
  { value: "Reading", label: "Reading", dotClass: "bg-amber-400 dark:bg-amber-500" },
  { value: "Completed", label: "Completed", dotClass: "bg-emerald-400 dark:bg-emerald-500" },
]

interface ReadingBookFormFieldsProps {
  idPrefix: string
  layout?: "grid" | "stack"
  title: string
  onTitleChange: (val: string) => void
  author: string
  onAuthorChange: (val: string) => void
  status: string
  onStatusChange: (val: string) => void
  rating: number
  onRatingChange: (val: number) => void
  finishedAt: string
  onFinishedAtChange: (val: string) => void
  review: string
  onReviewChange: (val: string) => void
  progress: string
  onProgressChange: (val: string) => void
}

export function ReadingBookFormFields({
  idPrefix,
  layout = "stack",
  title,
  onTitleChange,
  author,
  onAuthorChange,
  status,
  onStatusChange,
  rating,
  onRatingChange,
  finishedAt,
  onFinishedAtChange,
  review,
  onReviewChange,
  progress,
  onProgressChange,
}: ReadingBookFormFieldsProps): React.JSX.Element {
  return (
    <div className="space-y-4">
      <div
        className={
          layout === "grid"
            ? "grid gap-4 sm:grid-cols-2 md:grid-cols-3"
            : "space-y-3"
        }
      >
        <FormField label="Book Title *" htmlFor={`${idPrefix}BookTitle`}>
          <input
            id={`${idPrefix}BookTitle`}
            type="text"
            required
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. Atomic Habits"
            className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
          />
        </FormField>

        <FormField label="Author *" htmlFor={`${idPrefix}BookAuthor`}>
          <input
            id={`${idPrefix}BookAuthor`}
            type="text"
            required
            value={author}
            onChange={(e) => onAuthorChange(e.target.value)}
            placeholder="e.g. James Clear"
            className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
          />
        </FormField>

        <FormField label="Reading Status *" htmlFor={`${idPrefix}BookStatus`}>
          <CustomSelect
            id={`${idPrefix}BookStatus`}
            value={status}
            onChange={(val) => onStatusChange(val)}
            options={READING_STATUS_SELECT_OPTIONS}
            fullWidth
          />
        </FormField>
      </div>

      {status === "Completed" && (
        <div className="border-t border-border/40 pt-4 space-y-4 animate-in slide-in-from-top-2 duration-150">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-muted-foreground">
              Rating *
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= rating
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => onRatingChange(star)}
                    className="p-1 rounded transition-transform active:scale-90 cursor-pointer"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        active
                          ? "text-amber-500 fill-amber-500 hover:scale-110"
                          : "text-muted-foreground/40 hover:text-amber-500/50"
                      } transition-all`}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          <FormField
            label="Date Finished *"
            htmlFor={`${idPrefix}BookFinishedAt`}
          >
            <input
              id={`${idPrefix}BookFinishedAt`}
              type="date"
              required
              value={finishedAt}
              onChange={(e) => onFinishedAtChange(e.target.value)}
              className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
            />
          </FormField>

          <FormField
            label="Book Review / Key Takeaways"
            htmlFor={`${idPrefix}BookReview`}
          >
            <textarea
              id={`${idPrefix}BookReview`}
              rows={3}
              value={review}
              onChange={(e) => onReviewChange(e.target.value)}
              placeholder="Share what you learned or your thoughts on the book..."
              className="w-full rounded-xl border border-border bg-background/50 p-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none shadow-sm"
            />
          </FormField>
        </div>
      )}

      {status === "Reading" && (
        <div className="border-t border-border/40 pt-4 space-y-4 animate-in slide-in-from-top-2 duration-150">
          <FormField
            label="Current Progress (e.g. Page 120, Chapter 5)"
            htmlFor={`${idPrefix}BookProgress`}
          >
            <input
              id={`${idPrefix}BookProgress`}
              type="text"
              value={progress}
              onChange={(e) => onProgressChange(e.target.value)}
              placeholder="Where are you in the book?"
              className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
            />
          </FormField>
        </div>
      )}
    </div>
  )
}
