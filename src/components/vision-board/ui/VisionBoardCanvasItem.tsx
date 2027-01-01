"use client"

import React, { useState } from "react"
import Image from "next/image"
import { motion, PanInfo } from "framer-motion"
import { Image as ImageIcon, Trash2 } from "lucide-react"
import { VisionBoardItem } from "@/hooks/useVisionBoard"
import { isOptimizableImage } from "@/lib/utils"

interface VisionBoardCanvasItemProps {
  item: VisionBoardItem
  isMobile: boolean
  canvasWidth: number
  canvasRef: React.RefObject<HTMLDivElement | null>
  isPendingDelete: boolean
  onDelete: (id: string, e: React.MouseEvent) => Promise<void>
  onDragEnd: (item: VisionBoardItem, info: PanInfo) => void
}

export function VisionBoardCanvasItem({
  item,
  isMobile,
  canvasWidth,
  canvasRef,
  isPendingDelete,
  onDelete,
  onDragEnd,
}: VisionBoardCanvasItemProps): React.JSX.Element {
  const [hasImageError, setHasImageError] = useState(false)
  const isText = item.type === "text"
  const visibleX = Math.min(item.xOffset, Math.max(0, canvasWidth - item.width))

  return (
    <motion.div
      drag={!isMobile}
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={canvasRef}
      onDragEnd={(_, info) => onDragEnd({ ...item, xOffset: visibleX }, info)}
      style={
        isMobile
          ? {
              position: "relative",
              width: "100%",
              height: isText ? "auto" : `${item.height}px`,
              minHeight: isText ? "120px" : "auto",
              zIndex: 10,
            }
          : {
              position: "absolute",
              left: 0,
              top: 0,
              x: visibleX,
              y: item.yOffset,
              width: item.width,
              height: item.height,
              cursor: "grab",
              zIndex: 10,
            }
      }
      whileDrag={
        isMobile ? undefined : { scale: 1.03, cursor: "grabbing", zIndex: 50 }
      }
      className={`group rounded-xl overflow-hidden shadow-md flex flex-col justify-between border ${
        isText
          ? "bg-gradient-to-br from-yellow-500/10 to-amber-500/5 dark:from-yellow-500/15 dark:to-transparent border-yellow-500/30 text-yellow-800 dark:text-yellow-200 p-3"
          : "bg-card border-border/60"
      }`}
    >
      {isText ? (
        <>
          <div className="flex-1 overflow-y-auto text-xs font-semibold pr-4.5 select-none leading-normal">
            {item.content}
          </div>

          <div className="flex justify-between items-center border-t border-yellow-500/20 pt-2 text-micro font-black uppercase tracking-widest text-yellow-700/60 dark:text-yellow-500/60 shrink-0 mt-3">
            <span>Goal Note</span>
            <button
              type="button"
              onClick={(e) => onDelete(item.id, e)}
              disabled={isPendingDelete}
              className="opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1 rounded-xl hover:bg-yellow-500/20 transition-all text-yellow-800 dark:text-yellow-300 shrink-0"
              aria-label="Delete note"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </>
      ) : (
        <div className="relative w-full h-full bg-secondary/15 flex items-center justify-center">
          {!hasImageError ? (
            <Image
              src={item.content}
              alt="Vision board inspiration"
              fill
              sizes="(max-width: 768px) 100vw, 300px"
              className="object-cover pointer-events-none"
              draggable={false}
              unoptimized={!isOptimizableImage(item.content)}
              onError={() => setHasImageError(true)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-3 text-center text-muted-foreground">
              <ImageIcon className="h-8 w-8 mb-1 opacity-50" />
              <span className="text-micro font-medium">Image unavailable</span>
            </div>
          )}

          <div className="absolute top-2 right-2 sm:[@media(hover:hover)]:inset-0 sm:[@media(hover:hover)]:bg-black/40 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 select-none z-20">
            <button
              type="button"
              onClick={(e) => onDelete(item.id, e)}
              disabled={isPendingDelete}
              className="p-2 rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-all shadow-md active:scale-95 shrink-0 cursor-pointer"
              aria-label="Delete image card"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  )
}
