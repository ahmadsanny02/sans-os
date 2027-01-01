"use client"

import React from "react"
import Image from "next/image"
import { CheckCircle2, Circle, Edit2, Trash2, Trophy } from "lucide-react"
import { BucketItem } from "@/hooks/useBucketList"
import { formatDate } from "@/hooks/useBucketListPage"
import { isOptimizableImage } from "@/lib/utils"

interface BucketGoalCardProps {
  item: BucketItem
  isBrokenImage: boolean
  onImageError: (url: string) => void
  onEdit: (item: BucketItem) => void
  onDelete: (id: string, title: string) => Promise<void>
  onToggleCompleted: (item: BucketItem) => Promise<void>
  isPendingUpdate: boolean
  isPendingDelete: boolean
}

export function BucketGoalCard({
  item,
  isBrokenImage,
  onImageError,
  onEdit,
  onDelete,
  onToggleCompleted,
  isPendingUpdate,
  isPendingDelete,
}: BucketGoalCardProps): React.JSX.Element {
  return (
    <div className="group relative h-64 rounded-2xl border border-border/60 overflow-hidden shadow-md flex flex-col justify-end p-5 select-none bg-black hover:border-primary/30 transition-all duration-300">
      {item.imageUrl && !isBrokenImage ? (
        <Image
          src={item.imageUrl}
          alt={item.title}
          fill
          unoptimized={!isOptimizableImage(item.imageUrl)}
          onError={() => onImageError(item.imageUrl as string)}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className={`object-cover transition-all duration-500 group-hover:scale-105 ${
            item.completed ? "opacity-35 grayscale" : "opacity-60"
          }`}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-slate-900 w-full h-full transition-opacity duration-500 group-hover:opacity-85" />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent z-10 pointer-events-none" />

      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={() => onEdit(item)}
          className="p-1.5 rounded-xl bg-black/60 border border-white/20 text-white hover:bg-black/80 transition-all active:scale-95 cursor-pointer"
          title="Edit Item"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(item.id, item.title)}
          disabled={isPendingDelete}
          className="p-1.5 rounded-xl bg-black/60 border border-white/20 text-rose-400 hover:bg-rose-500/30 transition-all active:scale-95 cursor-pointer"
          title="Delete Item"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative z-20 space-y-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleCompleted(item)}
            disabled={isPendingUpdate}
            aria-label={
              item.completed ? "Mark as not completed" : "Mark as completed"
            }
            className="text-white hover:scale-105 transition-transform shrink-0 cursor-pointer"
          >
            {item.completed ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-400 fill-emerald-950/80" />
            ) : (
              <Circle className="h-6 w-6 text-white/70 hover:text-white" />
            )}
          </button>

          <h4
            className={`text-lg font-black tracking-tight text-white leading-tight ${
              item.completed ? "line-through text-white/50" : ""
            }`}
          >
            {item.title}
          </h4>
        </div>

        {item.completed && item.completedAt && (
          <div className="flex items-center gap-1 pl-8 text-micro font-black uppercase tracking-wider text-emerald-400">
            <Trophy className="h-3 w-3 shrink-0" />
            Achieved: {formatDate(item.completedAt)}
          </div>
        )}
      </div>
    </div>
  )
}
