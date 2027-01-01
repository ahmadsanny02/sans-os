"use client"

import React from "react"
import { ReadingItem } from "@/hooks/useReading"
import {
  Plus,
  Star,
  Search,
  BookOpen,
  Sparkles,
  Clock,
  BookMarked,
} from "lucide-react"
import { GridCardSkeleton } from "@/components/ui/Skeletons"
import { StatCard } from "@/components/ui/StatCard"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { ReadingProgressModal } from "./ReadingProgressModal"
import { ExtraBookRow, ReadingBookAddForm } from "./ReadingBookAddForm"
import { ReadingBookEditModal } from "./ReadingBookEditModal"
import { ReadingBookCard } from "./ReadingBookCard"

const STATUS_OPTIONS = ["All", "To Read", "Reading", "Completed"]

interface ReadingBoardViewProps {
  isLoading: boolean
  isError: boolean
  showAddForm: boolean
  setShowAddForm: (show: boolean) => void
  editingBook: ReadingItem | null
  setEditingBook: (book: ReadingItem | null) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  selectedStatusFilter: string
  setSelectedStatusFilter: (status: string) => void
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
  handleAddBook: (
    e: React.FormEvent,
    overrideData?: {
      title?: string
      author?: string
      extraRows?: Array<{ id?: string; title: string; author: string }>
    }
  ) => Promise<boolean>
  handleOpenEdit: (book: ReadingItem) => void
  handleUpdateBook: (e: React.FormEvent) => Promise<void>
  handleDeleteBook: (id: string, titleStr: string) => Promise<void>
  handleQuickStartReading: (id: string) => Promise<void>
  handleQuickMarkCompleted: (book: ReadingItem) => void
  totalBooks: number
  readingCount: number
  completedCount: number
  averageRating: number
  filteredBooks: ReadingItem[]
  isPendingCreate: boolean
  isPendingUpdate: boolean
  isPendingDelete: boolean
}

export function ReadingBoardView({
  isLoading,
  isError,
  showAddForm,
  setShowAddForm,
  editingBook,
  setEditingBook,
  searchQuery,
  setSearchQuery,
  selectedStatusFilter,
  setSelectedStatusFilter,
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
  handleAddBook,
  handleOpenEdit,
  handleUpdateBook,
  handleDeleteBook,
  handleQuickStartReading,
  handleQuickMarkCompleted,
  totalBooks,
  readingCount,
  completedCount,
  averageRating,
  filteredBooks,
  isPendingCreate,
  isPendingUpdate,
  isPendingDelete,
}: ReadingBoardViewProps): React.JSX.Element {
  const [selectedProgressBook, setSelectedProgressBook] =
    React.useState<ReadingItem | null>(null)
  const [extraBookRows, setExtraBookRows] = React.useState<ExtraBookRow[]>([])

  const handleBookBatchSubmit = async (
    e: React.FormEvent
  ): Promise<void> => {
    e.preventDefault()
    if (!addTitle.trim() || !addAuthor.trim()) return

    const saved = await handleAddBook(e, {
      title: addTitle,
      author: addAuthor,
      extraRows: extraBookRows,
    })
    if (saved) setExtraBookRows([])
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 animate-in fade-in duration-200">
        <StatCard
          title="Total Books"
          value={totalBooks}
          icon={<BookOpen className="h-6 w-6" />}
          iconBgClass="bg-primary/10"
          iconTextClass="text-primary"
          isLoading={isLoading}
          description="Books registered"
        />

        <StatCard
          title="Currently Reading"
          value={readingCount}
          icon={<Clock className="h-6 w-6" />}
          iconBgClass="bg-blue-500/10"
          iconTextClass="text-blue-500"
          isLoading={isLoading}
          description="Books in progress"
        />

        <StatCard
          title="Completed Books"
          value={
            <>
              {completedCount}
              <span className="text-sm font-bold text-muted-foreground">
                {" "}
                / {totalBooks}
              </span>
            </>
          }
          icon={<BookMarked className="h-6 w-6" />}
          iconBgClass="bg-emerald-500/10"
          iconTextClass="text-emerald-500"
          isLoading={isLoading}
          description={
            totalBooks > 0
              ? `${Math.round((completedCount / totalBooks) * 100)}% completion rate`
              : "0% completion rate"
          }
        />

        <StatCard
          title="Average Rating"
          value={
            <span className="flex items-center gap-1.5">
              {averageRating > 0 ? averageRating.toFixed(1) : "0.0"}
              <Star className="h-5 w-5 text-amber-500 fill-amber-500 inline-block" />
            </span>
          }
          icon={<Sparkles className="h-6 w-6" />}
          iconBgClass="bg-amber-500/10"
          iconTextClass="text-amber-500"
          isLoading={isLoading}
          description="In your personal library"
        />
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-border/40 pb-5">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search book title or author..."
            className="w-full rounded-xl border border-border/60 bg-card/40 pl-10 pr-4 py-2 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 self-start md:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? "Cancel Add" : "Add Book Log"}
        </button>
      </div>

      {showAddForm && (
        <ReadingBookAddForm
          addTitle={addTitle}
          setAddTitle={setAddTitle}
          addAuthor={addAuthor}
          setAddAuthor={setAddAuthor}
          addStatus={addStatus}
          setAddStatus={setAddStatus}
          addRating={addRating}
          setAddRating={setAddRating}
          addReview={addReview}
          setAddReview={setAddReview}
          addFinishedAt={addFinishedAt}
          setAddFinishedAt={setAddFinishedAt}
          addProgress={addProgress}
          setAddProgress={setAddProgress}
          addError={addError}
          extraBookRows={extraBookRows}
          setExtraBookRows={setExtraBookRows}
          isPendingCreate={isPendingCreate}
          onSubmit={handleBookBatchSubmit}
          onCancel={() => {
            setShowAddForm(false)
            setExtraBookRows([])
          }}
        />
      )}

      <div className="overflow-x-auto pb-2 border-b border-border/30">
        <div className="flex gap-2 min-w-max">
          {STATUS_OPTIONS.map((status) => {
            const isActive = selectedStatusFilter === status
            return (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatusFilter(status)}
                className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-glass shadow-glow"
                    : "bg-secondary/20 hover:bg-secondary/50 border-border/60 text-muted-foreground"
                }`}
              >
                {status}
              </button>
            )
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <GridCardSkeleton key={idx} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="Error loading reading journal logs. Please check database." />
      ) : filteredBooks.length === 0 ? (
        <EmptyState
          title="No books found matching criteria."
          description='Click "Add Book Log" to register a book.'
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => (
            <ReadingBookCard
              key={book.id}
              book={book}
              isPendingUpdate={isPendingUpdate}
              isPendingDelete={isPendingDelete}
              onOpenProgress={setSelectedProgressBook}
              onOpenEdit={handleOpenEdit}
              onDelete={handleDeleteBook}
              onQuickStartReading={handleQuickStartReading}
              onQuickMarkCompleted={handleQuickMarkCompleted}
            />
          ))}
        </div>
      )}

      <ReadingBookEditModal
        editingBook={editingBook}
        onClose={() => setEditingBook(null)}
        editTitle={editTitle}
        setEditTitle={setEditTitle}
        editAuthor={editAuthor}
        setEditAuthor={setEditAuthor}
        editStatus={editStatus}
        setEditStatus={setEditStatus}
        editRating={editRating}
        setEditRating={setEditRating}
        editReview={editReview}
        setEditReview={setEditReview}
        editFinishedAt={editFinishedAt}
        setEditFinishedAt={setEditFinishedAt}
        editProgress={editProgress}
        setEditProgress={setEditProgress}
        editError={editError}
        isPendingUpdate={isPendingUpdate}
        onSubmit={handleUpdateBook}
      />

      <ReadingProgressModal
        book={selectedProgressBook}
        onClose={() => setSelectedProgressBook(null)}
      />
    </div>
  )
}
