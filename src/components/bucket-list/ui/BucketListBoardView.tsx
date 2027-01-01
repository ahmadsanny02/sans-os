"use client"

import React, { useState } from "react"
import { BucketItem } from "@/hooks/useBucketList"
import { Plus, Search, Trophy, Compass } from "lucide-react"
import { ImageCardSkeleton } from "@/components/ui/Skeletons"
import { StatCard } from "@/components/ui/StatCard"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { useIsUploadingImage } from "@/hooks/useImageUpload"
import { BucketGoalCard } from "./BucketGoalCard"
import { BucketGoalForm, ExtraBucketRow } from "./BucketGoalForm"
import { BucketGoalEditModal } from "./BucketGoalEditModal"

interface BucketListBoardViewProps {
  isLoading: boolean
  isError: boolean
  showAddForm: boolean
  setShowAddForm: (show: boolean) => void
  editingItem: BucketItem | null
  setEditingItem: (item: BucketItem | null) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  selectedFilter: string
  setSelectedFilter: (filter: string) => void
  addTitle: string
  setAddTitle: (val: string) => void
  addImageUrl: string
  setAddImageUrl: (val: string) => void
  addError: string | null
  editTitle: string
  setEditTitle: (val: string) => void
  editImageUrl: string
  setEditImageUrl: (val: string) => void
  editCompleted: boolean
  setEditCompleted: (val: boolean) => void
  editError: string | null
  handleAddItem: (
    e: React.FormEvent,
    overrideData?: {
      title?: string
      imageUrl?: string
      extraRows?: Array<{ id?: string; title: string; imageUrl: string }>
    }
  ) => Promise<boolean>
  handleOpenEdit: (item: BucketItem) => void
  handleUpdateItem: (e: React.FormEvent) => Promise<void>
  handleDeleteItem: (id: string, titleStr: string) => Promise<void>
  handleToggleCompleted: (item: BucketItem) => Promise<void>
  totalCount: number
  completedCount: number
  activeCount: number
  completionRate: number
  filteredItems: BucketItem[]
  isPendingCreate: boolean
  isPendingUpdate: boolean
  isPendingDelete: boolean
}

export function BucketListBoardView({
  isLoading,
  isError,
  showAddForm,
  setShowAddForm,
  editingItem,
  setEditingItem,
  searchQuery,
  setSearchQuery,
  selectedFilter,
  setSelectedFilter,
  addTitle,
  setAddTitle,
  addImageUrl,
  setAddImageUrl,
  addError,
  editTitle,
  setEditTitle,
  editImageUrl,
  setEditImageUrl,
  editCompleted,
  setEditCompleted,
  editError,
  handleAddItem,
  handleOpenEdit,
  handleUpdateItem,
  handleDeleteItem,
  handleToggleCompleted,
  totalCount,
  completedCount,
  activeCount,
  completionRate,
  filteredItems,
  isPendingCreate,
  isPendingUpdate,
  isPendingDelete,
}: BucketListBoardViewProps): React.JSX.Element {
  const isUploadingImage = useIsUploadingImage()
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({})
  const [extraBucketRows, setExtraBucketRows] = useState<ExtraBucketRow[]>([])

  const handleBucketBatchSubmit = async (
    e: React.FormEvent
  ): Promise<void> => {
    e.preventDefault()
    if (!addTitle.trim()) return

    const saved = await handleAddItem(e, {
      title: addTitle,
      imageUrl: addImageUrl,
      extraRows: extraBucketRows,
    })
    if (saved) setExtraBucketRows([])
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-3 animate-in fade-in duration-200">
        <StatCard
          title="Total Bucket List Goals"
          value={totalCount}
          icon={<Compass className="h-6 w-6" />}
          iconBgClass="bg-primary/10"
          iconTextClass="text-primary"
          isLoading={isLoading}
          description="Dreams registered"
        />

        <StatCard
          title="Achieved Goals"
          value={
            isError ? (
              "N/A"
            ) : (
              <>
                {completedCount}
                <span className="text-xs text-muted-foreground font-semibold">
                  / {totalCount} achieved
                </span>
              </>
            )
          }
          icon={<Trophy className="h-6 w-6" />}
          iconBgClass="bg-emerald-500/10"
          iconTextClass="text-emerald-500"
          isLoading={isLoading}
        />

        <StatCard
          title="Completion Progress"
          value={isError ? "N/A" : `${completionRate}%`}
          isLoading={isLoading}
        >
          <div className="h-2 w-full bg-secondary rounded-full overflow-hidden mt-2.5">
            <div
              style={{
                width: `${isLoading || isError ? 0 : completionRate}%`,
              }}
              className="h-full bg-gradient-to-r from-primary to-emerald-500 transition-all duration-500"
            />
          </div>
        </StatCard>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-border/40 pb-5">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bucket goals..."
            className="w-full rounded-xl border border-border/60 bg-card/40 pl-10 pr-4 py-2 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:scale-[1.02] active:scale-95 self-start md:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? "Cancel Add" : "Add Bucket Goal"}
        </button>
      </div>

      {showAddForm && (
        <BucketGoalForm
          addTitle={addTitle}
          setAddTitle={setAddTitle}
          addImageUrl={addImageUrl}
          setAddImageUrl={setAddImageUrl}
          addError={addError}
          extraBucketRows={extraBucketRows}
          setExtraBucketRows={setExtraBucketRows}
          isPendingCreate={isPendingCreate}
          isUploadingImage={isUploadingImage}
          onSubmit={handleBucketBatchSubmit}
          onCancel={() => {
            setShowAddForm(false)
            setExtraBucketRows([])
          }}
        />
      )}

      <div className="overflow-x-auto pb-2 border-b border-border/30">
        <div className="flex gap-2 min-w-max">
          {["All", "Active", "Achieved"].map((filter) => {
            const isActive = selectedFilter === filter
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setSelectedFilter(filter)}
                className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-glass shadow-glow"
                    : "bg-secondary/35 hover:bg-secondary/50 border-border/40 text-muted-foreground"
                }`}
              >
                {filter}{" "}
                {filter === "Active"
                  ? `(${activeCount})`
                  : filter === "Achieved"
                    ? `(${completedCount})`
                    : `(${totalCount})`}
              </button>
            )
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <ImageCardSkeleton key={idx} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="Error loading bucket list items. Please check database." />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title="No dreams found matching filters."
          description="Let's start adding some goals!"
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <BucketGoalCard
              key={item.id}
              item={item}
              isBrokenImage={Boolean(item.imageUrl && brokenImages[item.imageUrl])}
              onImageError={(url) =>
                setBrokenImages((prev) => ({ ...prev, [url]: true }))
              }
              onEdit={handleOpenEdit}
              onDelete={handleDeleteItem}
              onToggleCompleted={handleToggleCompleted}
              isPendingUpdate={isPendingUpdate}
              isPendingDelete={isPendingDelete}
            />
          ))}
        </div>
      )}

      <BucketGoalEditModal
        editingItem={editingItem}
        onClose={() => setEditingItem(null)}
        editTitle={editTitle}
        setEditTitle={setEditTitle}
        editImageUrl={editImageUrl}
        setEditImageUrl={setEditImageUrl}
        editCompleted={editCompleted}
        setEditCompleted={setEditCompleted}
        editError={editError}
        isPendingUpdate={isPendingUpdate}
        isUploadingImage={isUploadingImage}
        onSubmit={handleUpdateItem}
      />
    </div>
  )
}
