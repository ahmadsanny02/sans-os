"use client"

import React from "react"
import {
  AlertCircle,
  Compass,
  Image as ImageIcon,
  Loader2,
  Type as TextIcon,
} from "lucide-react"
import { FormField } from "@/components/ui/FormField"
import { ImageUploadButton } from "@/components/ui/ImageUploadButton"

const IMAGE_PRESETS = [
  {
    name: "Workspace",
    url: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Adventure Peak",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Tech Device Setup",
    url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Financial Success",
    url: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Focus & Fitness",
    url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80",
  },
]

interface VisionBoardAddPanelProps {
  itemType: "text" | "image"
  setItemType: (type: "text" | "image") => void
  content: string
  setContent: (val: string) => void
  width: number
  setWidth: (val: number) => void
  height: number
  setHeight: (val: number) => void
  errorMsg: string | null
  isPendingCreate: boolean
  isUploadingImage: boolean
  onApplyPreset: (url: string) => void
  onSubmit: (e: React.FormEvent) => Promise<void>
  onCancel: () => void
}

export function VisionBoardAddPanel({
  itemType,
  setItemType,
  content,
  setContent,
  width,
  setWidth,
  height,
  setHeight,
  errorMsg,
  isPendingCreate,
  isUploadingImage,
  onApplyPreset,
  onSubmit,
  onCancel,
}: VisionBoardAddPanelProps): React.JSX.Element {
  return (
    <div className="bento-card p-5 animate-in slide-in-from-top-4 duration-200">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="flex items-center gap-4 border-b border-border/40 pb-3">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            Type:
          </span>
          <button
            type="button"
            onClick={() => {
              setItemType("text")
              setContent("")
              setWidth(220)
              setHeight(160)
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              itemType === "text"
                ? "bg-primary/10 text-primary border-primary/20"
                : "border-border/60 text-muted-foreground hover:bg-secondary/40"
            }`}
          >
            <TextIcon className="h-3.5 w-3.5" /> Sticky Note
          </button>
          <button
            type="button"
            onClick={() => {
              setItemType("image")
              setContent("")
              setWidth(240)
              setHeight(160)
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              itemType === "image"
                ? "bg-primary/10 text-primary border-primary/20"
                : "border-border/60 text-muted-foreground hover:bg-secondary/40"
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" /> Image Card
          </button>
        </div>

        {itemType === "image" && (
          <div className="space-y-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <Compass className="h-3.5 w-3.5 text-primary" /> Presets Visual
              Wallpapers
            </span>
            <div className="flex flex-wrap gap-2 pt-0.5">
              {IMAGE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => onApplyPreset(preset.url)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                    content === preset.url
                      ? "bg-primary/10 text-primary border-primary/20"
                      : "border-border/60 text-muted-foreground hover:bg-secondary/40"
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <FormField
            label={
              itemType === "text"
                ? "Sticky Note Content *"
                : "Upload Image or Paste Photo URL *"
            }
            htmlFor="itemContent"
            className="md:col-span-2"
          >
            <div className="flex items-center gap-2">
              <input
                id="itemContent"
                type="text"
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  itemType === "text"
                    ? "e.g., Code daily to build mastery! 🚀"
                    : "e.g., https://unsplash.com/..."
                }
                className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
              {itemType === "image" && (
                <ImageUploadButton onUploaded={setContent} />
              )}
            </div>
          </FormField>

          <div className="grid gap-3 grid-cols-2">
            <FormField label="Width (px)" htmlFor="itemWidth">
              <input
                id="itemWidth"
                type="number"
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                min={120}
                max={400}
                className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </FormField>
            <FormField label="Height (px)" htmlFor="itemHeight">
              <input
                id="itemHeight"
                type="number"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                min={100}
                max={400}
                className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </FormField>
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs text-destructive flex items-center gap-1 font-semibold animate-in slide-in-from-top-1">
            <AlertCircle className="h-3.5 w-3.5" />
            {errorMsg}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-border/40 pt-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-border/40 px-3 py-1.5 text-xs font-semibold hover:bg-muted cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPendingCreate || isUploadingImage}
            className="rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/95 flex items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
          >
            {isPendingCreate ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "Pin to Canvas"
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
