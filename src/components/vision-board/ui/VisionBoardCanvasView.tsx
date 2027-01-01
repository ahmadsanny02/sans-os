"use client"

import React from "react"
import { VisionBoardItem } from "@/hooks/useVisionBoard"
import { PanInfo } from "framer-motion"
import { Plus, Loader2, AlertCircle, Lightbulb } from "lucide-react"
import { useIsUploadingImage } from "@/hooks/useImageUpload"
import { VisionBoardAddPanel } from "./VisionBoardAddPanel"
import { VisionBoardCanvasItem } from "./VisionBoardCanvasItem"

interface VisionBoardCanvasViewProps {
  boardItems: VisionBoardItem[]
  isLoading: boolean
  isError: boolean
  canvasRef: React.RefObject<HTMLDivElement | null>
  showAddMenu: boolean
  setShowAddMenu: (show: boolean) => void
  itemType: "text" | "image"
  setItemType: (type: "text" | "image") => void
  content: string
  setContent: (val: string) => void
  width: number
  setWidth: (val: number) => void
  height: number
  setHeight: (val: number) => void
  errorMsg: string | null
  handleAddItem: (e: React.FormEvent) => Promise<void>
  handleApplyPreset: (url: string) => void
  handleDeleteItem: (id: string, e: React.MouseEvent) => Promise<void>
  handleDragEnd: (item: VisionBoardItem, info: PanInfo) => void
  isPendingCreate: boolean
  isPendingDelete: boolean
}

export function VisionBoardCanvasView({
  boardItems,
  isLoading,
  isError,
  canvasRef,
  showAddMenu,
  setShowAddMenu,
  itemType,
  setItemType,
  content,
  setContent,
  width,
  setWidth,
  height,
  setHeight,
  errorMsg,
  handleAddItem,
  handleApplyPreset,
  handleDeleteItem,
  handleDragEnd,
  isPendingCreate,
  isPendingDelete,
}: VisionBoardCanvasViewProps): React.JSX.Element {
  const [isMobile, setIsMobile] = React.useState(false)
  const isUploadingImage = useIsUploadingImage()
  const [canvasWidth, setCanvasWidth] = React.useState(Infinity)

  React.useEffect(() => {
    if (!canvasRef.current) return
    const observer = new ResizeObserver(([entry]) =>
      setCanvasWidth(entry.contentRect.width)
    )
    observer.observe(canvasRef.current)
    return () => observer.disconnect()
  }, [canvasRef])

  React.useEffect(() => {
    const handleResize = (): void => {
      setIsMobile(window.innerWidth < 768)
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/50 pb-5">
        <div className="space-y-0.5">
          <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Workspace Canvas
          </h3>
          <p className="text-xs text-muted-foreground">
            Drag items to plan out your visions. Absolute coordinates are
            auto-saved.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddMenu(!showAddMenu)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {showAddMenu ? "Close Panel" : "Add Vision Item"}
        </button>
      </div>

      {showAddMenu && (
        <VisionBoardAddPanel
          itemType={itemType}
          setItemType={setItemType}
          content={content}
          setContent={setContent}
          width={width}
          setWidth={setWidth}
          height={height}
          setHeight={setHeight}
          errorMsg={errorMsg}
          isPendingCreate={isPendingCreate}
          isUploadingImage={isUploadingImage}
          onApplyPreset={handleApplyPreset}
          onSubmit={handleAddItem}
          onCancel={() => setShowAddMenu(false)}
        />
      )}

      <div
        ref={canvasRef}
        className={`relative w-full bg-secondary/10 dark:bg-slate-950/20 border border-border/40 rounded-2xl shadow-inner backdrop-blur-[2px] select-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] ${
          isMobile
            ? "h-auto min-h-[400px] p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto"
            : "h-[650px] overflow-hidden"
        }`}
      >
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 select-none pointer-events-none">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
            <p className="text-xs text-muted-foreground font-semibold">
              Loading vision canvas...
            </p>
          </div>
        ) : isError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 select-none">
            <div className="rounded-full bg-destructive/10 p-4 mb-3 text-destructive">
              <AlertCircle className="h-9 w-9" />
            </div>
            <h4 className="text-sm font-bold text-destructive">
              Failed to Load Canvas
            </h4>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs leading-relaxed">
              Error loading vision board items. Please check database
              connection.
            </p>
          </div>
        ) : boardItems.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 select-none pointer-events-none">
            <div className="rounded-full bg-secondary p-4 mb-3 text-muted-foreground/60">
              <Lightbulb className="h-9 w-9 text-primary" />
            </div>
            <h4 className="text-sm font-bold text-foreground">
              Canvas is Empty
            </h4>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs leading-relaxed">
              Pin stickies and visual wallpapers to define your goals. Click
              &quot;Add Vision Item&quot; at the top.
            </p>
          </div>
        ) : (
          boardItems.map((item) => (
            <VisionBoardCanvasItem
              key={item.id}
              item={item}
              isMobile={isMobile}
              canvasWidth={canvasWidth}
              canvasRef={canvasRef}
              isPendingDelete={isPendingDelete}
              onDelete={handleDeleteItem}
              onDragEnd={handleDragEnd}
            />
          ))
        )}
      </div>
    </div>
  )
}
