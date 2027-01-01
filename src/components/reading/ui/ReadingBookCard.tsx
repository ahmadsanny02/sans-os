"use client"

import React, { useState } from "react"
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit2,
  History,
  MessageSquare,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
} from "lucide-react"
import { ReadingItem } from "@/hooks/useReading"
import { formatDate } from "@/hooks/useReadingPage"
import { Badge } from "@/components/ui/Badge"
import { IconActionButton } from "@/components/ui/IconActionButton"

interface ReadingBookCardProps {
  book: ReadingItem
  isPendingUpdate: boolean
  isPendingDelete: boolean
  onOpenProgress: (book: ReadingItem) => void
  onOpenEdit: (book: ReadingItem) => void
  onDelete: (id: string, title: string) => Promise<void>
  onQuickStartReading: (id: string) => Promise<void>
  onQuickMarkCompleted: (book: ReadingItem) => void
}

export function ReadingBookCard({
  book,
  isPendingUpdate,
  isPendingDelete,
  onOpenProgress,
  onOpenEdit,
  onDelete,
  onQuickStartReading,
  onQuickMarkCompleted,
}: ReadingBookCardProps): React.JSX.Element {
  const [isReviewExpanded, setIsReviewExpanded] = useState(false)

  return (
    <div className="group relative rounded-2xl border border-border/60 bg-card/40 hover:bg-card/75 p-5 shadow-sm hover:border-primary/30 transition-all duration-300 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-border/30 pb-3">
          <Badge
            variant={
              book.status === "Completed"
                ? "success"
                : book.status === "Reading"
                  ? "info"
                  : "warning"
            }
          >
            {book.status}
          </Badge>

          <div className="flex items-center gap-1.5 opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <IconActionButton
              onClick={() => onOpenProgress(book)}
              ariaLabel={`Progress history for ${book.title}`}
              title="View Progress History & Log"
              variant="primary"
              className="p-1"
            >
              <History className="h-3.5 w-3.5" />
            </IconActionButton>
            <IconActionButton
              onClick={() => onOpenEdit(book)}
              ariaLabel={`Edit ${book.title}`}
              title="Edit Book Details"
              className="p-1"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </IconActionButton>
            <IconActionButton
              onClick={() => onDelete(book.id, book.title)}
              disabled={isPendingDelete}
              ariaLabel={`Delete ${book.title}`}
              title="Delete Book"
              variant="destructive"
              className="p-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </IconActionButton>
          </div>
        </div>

        <div className="mt-4 space-y-1">
          <h4 className="text-lg font-bold tracking-tight text-foreground leading-tight">
            {book.title}
          </h4>
          <p className="text-xs text-muted-foreground italic">
            by {book.author}
          </p>
        </div>

        {book.status !== "Completed" && (
          <div className="mt-4 rounded-xl border border-border/50 bg-secondary/20 p-3.5 space-y-1.5">
            <span className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>Current Progress</span>
            </span>
            <p className="text-xs font-semibold text-foreground leading-snug break-words">
              {book.currentProgress || (
                <span className="text-muted-foreground italic font-normal text-xs">
                  No progress logged yet
                </span>
              )}
            </p>
          </div>
        )}

        {book.status === "Completed" && (
          <div className="mt-4 space-y-3 pt-3 border-t border-border/30">
            {book.rating !== null && (
              <div className="flex items-center gap-0.5 select-none">
                {[1, 2, 3, 4, 5].map((lvl) => {
                  const isGold = lvl <= (book.rating || 0)
                  return (
                    <Star
                      key={lvl}
                      className={`h-4 w-4 ${
                        isGold ? "text-amber-500 fill-amber-500" : "text-muted/20"
                      }`}
                    />
                  )
                })}
              </div>
            )}

            {book.review && (
              <div className="space-y-2 mt-2">
                <button
                  type="button"
                  onClick={() => setIsReviewExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all cursor-pointer select-none py-1 px-2 rounded-xl bg-secondary/10 hover:bg-secondary/20 border border-border/20 active:scale-95"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{isReviewExpanded ? "Hide Review" : "Show Review"}</span>
                  {isReviewExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5 text-muted-foreground/60" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground/60" />
                  )}
                </button>

                {isReviewExpanded && (
                  <div className="rounded-xl bg-secondary/20 border border-border/40 p-3 relative group-hover:bg-secondary/40 transition-colors animate-in fade-in slide-in-from-top-1 duration-150">
                    <MessageSquare className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground/20" />
                    <p className="text-xs text-muted-foreground leading-relaxed pr-6 select-text whitespace-pre-wrap">
                      {book.review}
                    </p>
                  </div>
                )}
              </div>
            )}

            {book.finishedAt && (
              <p className="text-micro text-muted-foreground/80 flex items-center gap-1 mt-1 font-semibold uppercase tracking-wider">
                <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
                Completed: {formatDate(book.finishedAt)}
              </p>
            )}
          </div>
        )}
      </div>

      {book.status !== "Completed" && (
        <div className="border-t border-border/35 pt-4 mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onOpenProgress(book)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-primary/30 hover:border-primary bg-primary/10 hover:bg-primary/20 py-2 text-xs font-bold text-primary transition-all active:scale-[0.98] cursor-pointer"
            title="Add progress update or view history timeline"
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Add Progress
          </button>

          {book.status === "To Read" ? (
            <button
              type="button"
              onClick={() => onQuickStartReading(book.id)}
              disabled={isPendingUpdate}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-primary/30 hover:border-primary bg-primary/10 hover:bg-primary/20 py-2 text-xs font-bold text-primary transition-all active:scale-[0.98] cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5" />
              Start Reading
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onQuickMarkCompleted(book)}
              disabled={isPendingUpdate}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 hover:border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20 py-2 text-xs font-bold text-emerald-500 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Complete Book
            </button>
          )}
        </div>
      )}
    </div>
  )
}
