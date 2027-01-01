"use client"

import React from "react"
import { AlertCircle, Heart, Loader2, Plus, Sparkles, Trash2 } from "lucide-react"
import { FormField } from "@/components/ui/FormField"
import { ImageUploadButton } from "@/components/ui/ImageUploadButton"

const BUCKET_PRESETS = [
  {
    name: "Mount Fuji",
    url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Aurora Borealis",
    url: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Paris Adventure",
    url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Tropical Beach",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Deep Ocean Dive",
    url: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80",
  },
]

export interface ExtraBucketRow {
  id: string
  title: string
  imageUrl: string
}

interface BucketGoalFormProps {
  addTitle: string
  setAddTitle: (val: string) => void
  addImageUrl: string
  setAddImageUrl: (val: string) => void
  addError: string | null
  extraBucketRows: ExtraBucketRow[]
  setExtraBucketRows: React.Dispatch<React.SetStateAction<ExtraBucketRow[]>>
  isPendingCreate: boolean
  isUploadingImage: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
  onCancel: () => void
}

export function BucketGoalForm({
  addTitle,
  setAddTitle,
  addImageUrl,
  setAddImageUrl,
  addError,
  extraBucketRows,
  setExtraBucketRows,
  isPendingCreate,
  isUploadingImage,
  onSubmit,
  onCancel,
}: BucketGoalFormProps): React.JSX.Element {
  return (
    <form
      onSubmit={onSubmit}
      className="bento-card p-5 space-y-4 animate-in slide-in-from-top-4 duration-200"
    >
      <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5 border-b border-border/40 pb-2">
        <Sparkles className="h-4.5 w-4.5 text-primary" /> Log a New Life Goal
      </h4>

      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="What is your dream? *" htmlFor="addGoalTitle">
          <input
            id="addGoalTitle"
            type="text"
            required
            value={addTitle}
            onChange={(e) => setAddTitle(e.target.value)}
            placeholder="e.g. Scuba Dive in Great Barrier Reef"
            className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
          />
        </FormField>

        <FormField label="Inspirational Photo Image URL" htmlFor="addGoalImg">
          <div className="flex items-center gap-2">
            <input
              id="addGoalImg"
              type="text"
              value={addImageUrl}
              onChange={(e) => setAddImageUrl(e.target.value)}
              placeholder="e.g. https://images.unsplash.com/photo-..."
              className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
            />
            <ImageUploadButton onUploaded={setAddImageUrl} />
          </div>
        </FormField>
      </div>

      <div className="space-y-2">
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
          <Heart className="h-3.5 w-3.5 text-primary" /> Or pick a preset dream
          location
        </span>
        <div className="flex flex-wrap gap-2">
          {BUCKET_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => setAddImageUrl(preset.url)}
              className={`px-3 py-1 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                addImageUrl === preset.url
                  ? "bg-primary/10 text-primary border-primary/20"
                  : "border-border/60 text-muted-foreground hover:bg-secondary/40"
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {extraBucketRows.map((row, idx) => (
        <div
          key={row.id}
          className="pt-3 border-t border-dashed border-border/40 relative space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-primary">
              Goal #{idx + 2}
            </span>
            <button
              type="button"
              onClick={() =>
                setExtraBucketRows((prev) => prev.filter((r) => r.id !== row.id))
              }
              className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
              title="Remove goal"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField label={`Dream Title #${idx + 2} *`}>
              <input
                type="text"
                required
                value={row.title}
                onChange={(e) => {
                  const val = e.target.value
                  setExtraBucketRows((prev) =>
                    prev.map((r) => (r.id === row.id ? { ...r, title: val } : r))
                  )
                }}
                placeholder="Dream title..."
                className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
              />
            </FormField>

            <FormField label={`Inspirational Photo Image URL #${idx + 2}`}>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={row.imageUrl}
                  onChange={(e) => {
                    const val = e.target.value
                    setExtraBucketRows((prev) =>
                      prev.map((r) =>
                        r.id === row.id ? { ...r, imageUrl: val } : r
                      )
                    )
                  }}
                  placeholder="Image URL..."
                  className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
                />
                <ImageUploadButton
                  onUploaded={(url) =>
                    setExtraBucketRows((rows) =>
                      rows.map((r) =>
                        r.id === row.id ? { ...r, imageUrl: url } : r
                      )
                    )
                  }
                />
              </div>
            </FormField>
          </div>
        </div>
      ))}

      <div className="pt-1">
        <button
          type="button"
          onClick={() =>
            setExtraBucketRows((prev) => [
              ...prev,
              { id: Math.random().toString(), title: "", imageUrl: "" },
            ])
          }
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>+ Add Another Goal</span>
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
          disabled={isPendingCreate || isUploadingImage}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          {isPendingCreate ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : extraBucketRows.length > 0 ? (
            `Save ${extraBucketRows.length + 1} Dreams`
          ) : (
            "Save Dream"
          )}
        </button>
      </div>
    </form>
  )
}
