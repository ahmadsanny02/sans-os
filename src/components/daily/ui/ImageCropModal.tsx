"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import { createPortal } from "react-dom"
import {
  Crop,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  Check,
  SkipForward,
  Loader2,
} from "lucide-react"

export interface ImageCropModalProps {
  files: File[]
  onCancel: () => void
  onComplete: (croppedFiles: File[]) => Promise<void>
}

interface AspectOption {
  id: string
  label: string
  ratio: number | null // null = original aspect ratio
}

const ASPECT_OPTIONS: AspectOption[] = [
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "original", label: "Original", ratio: null },
]

const MAX_OUTPUT_DIMENSION = 1600
const STAGE_MAX_WIDTH = 520
const STAGE_MAX_HEIGHT = 360

export function ImageCropModal({
  files,
  onCancel,
  onComplete,
}: ImageCropModalProps): React.JSX.Element | null {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [processedFiles, setProcessedFiles] = useState<File[]>([])
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null)
  const [aspectId, setAspectId] = useState<string>("16:9")
  const [zoom, setZoom] = useState<number>(1)
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null)
  const imgElementRef = useRef<HTMLImageElement | null>(null)
  const stageContainerRef = useRef<HTMLDivElement | null>(null)
  const [stageMaxWidth, setStageMaxWidth] = useState<number>(STAGE_MAX_WIDTH)

  useEffect(() => {
    const updateWidth = (): void => {
      if (stageContainerRef.current) {
        const available = Math.max(220, stageContainerRef.current.clientWidth - 24)
        setStageMaxWidth(Math.min(STAGE_MAX_WIDTH, available))
      }
    }
    updateWidth()
    window.addEventListener("resize", updateWidth)
    return () => window.removeEventListener("resize", updateWidth)
  }, [])

  const currentFile = files[currentIndex]

  // Create and revoke object URL for the active file
  useEffect(() => {
    if (!currentFile) return
    const url = URL.createObjectURL(currentFile)
    setImageUrl(url)
    setNaturalSize(null)
    setZoom(1)
    setOffset({ x: 0, y: 0 })

    return () => {
      URL.revokeObjectURL(url)
    }
  }, [currentFile])

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape" && !isProcessing) {
        onCancel()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onCancel, isProcessing])

  const selectedAspect = ASPECT_OPTIONS.find((a) => a.id === aspectId) || ASPECT_OPTIONS[0]
  const effectiveRatio =
    selectedAspect.ratio ?? (naturalSize ? naturalSize.w / naturalSize.h : 16 / 9)

  // Compute crop box dimensions inside the stage
  const cropBox = (() => {
    let width = stageMaxWidth
    let height = width / effectiveRatio
    if (height > STAGE_MAX_HEIGHT) {
      height = STAGE_MAX_HEIGHT
      width = height * effectiveRatio
    }
    return { width: Math.round(width), height: Math.round(height) }
  })()

  // Compute base cover scale so image always fills cropBox at zoom=1
  const baseScale = naturalSize
    ? Math.max(cropBox.width / naturalSize.w, cropBox.height / naturalSize.h)
    : 1

  const displayedWidth = naturalSize ? naturalSize.w * baseScale * zoom : 0
  const displayedHeight = naturalSize ? naturalSize.h * baseScale * zoom : 0

  const clampOffset = useCallback(
    (x: number, y: number, nextZoom: number): { x: number; y: number } => {
      if (!naturalSize) return { x: 0, y: 0 }
      const dispW = naturalSize.w * baseScale * nextZoom
      const dispH = naturalSize.h * baseScale * nextZoom
      const maxX = Math.max(0, (dispW - cropBox.width) / 2)
      const maxY = Math.max(0, (dispH - cropBox.height) / 2)
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      }
    },
    [naturalSize, baseScale, cropBox.width, cropBox.height]
  )

  // Re-clamp offset when aspect ratio or zoom changes
  useEffect(() => {
    setOffset((prev) => clampOffset(prev.x, prev.y, zoom))
  }, [zoom, aspectId, clampOffset])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offset.x,
      origY: offset.y,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (!isDragging || !dragStartRef.current) return
    const dx = e.clientX - dragStartRef.current.x
    const dy = e.clientY - dragStartRef.current.y
    setOffset(clampOffset(dragStartRef.current.origX + dx, dragStartRef.current.origY + dy, zoom))
  }

  const handlePointerUp = (): void => {
    setIsDragging(false)
    dragStartRef.current = null
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>): void => {
    e.preventDefault()
    const delta = e.deltaY < 0 ? 0.1 : -0.1
    setZoom((prev) => Math.max(1, Math.min(3, Number((prev + delta).toFixed(2)))))
  }

  const advanceQueue = async (nextFile: File): Promise<void> => {
    const nextList = [...processedFiles, nextFile]
    if (currentIndex + 1 < files.length) {
      setProcessedFiles(nextList)
      setCurrentIndex(currentIndex + 1)
    } else {
      await onComplete(nextList)
    }
  }

  const handleSkipCrop = async (): Promise<void> => {
    if (!currentFile || isProcessing) return
    setIsProcessing(true)
    try {
      await advanceQueue(currentFile)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleApplyCrop = async (): Promise<void> => {
    if (!currentFile || !naturalSize || !imgElementRef.current || isProcessing) return

    setIsProcessing(true)
    try {
      const totalScale = baseScale * zoom
      const cropNaturalW = cropBox.width / totalScale
      const cropNaturalH = cropBox.height / totalScale

      const centerX = naturalSize.w / 2 - offset.x / totalScale
      const centerY = naturalSize.h / 2 - offset.y / totalScale

      const sx = Math.max(0, Math.min(naturalSize.w - cropNaturalW, centerX - cropNaturalW / 2))
      const sy = Math.max(0, Math.min(naturalSize.h - cropNaturalH, centerY - cropNaturalH / 2))

      // Cap output size to MAX_OUTPUT_DIMENSION while preserving aspect ratio
      let outW = Math.round(cropNaturalW)
      let outH = Math.round(cropNaturalH)
      if (outW > MAX_OUTPUT_DIMENSION || outH > MAX_OUTPUT_DIMENSION) {
        const downscale = MAX_OUTPUT_DIMENSION / Math.max(outW, outH)
        outW = Math.max(1, Math.round(outW * downscale))
        outH = Math.max(1, Math.round(outH * downscale))
      }

      const canvas = document.createElement("canvas")
      canvas.width = outW
      canvas.height = outH
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        await advanceQueue(currentFile)
        return
      }

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(
        imgElementRef.current,
        sx,
        sy,
        cropNaturalW,
        cropNaturalH,
        0,
        0,
        outW,
        outH
      )

      const outputMime =
        currentFile.type === "image/png"
          ? "image/png"
          : currentFile.type === "image/webp"
            ? "image/webp"
            : "image/jpeg"

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outputMime, 0.9)
      )

      if (!blob) {
        await advanceQueue(currentFile)
        return
      }

      const ext = outputMime === "image/png" ? "png" : outputMime === "image/webp" ? "webp" : "jpg"
      const baseName = currentFile.name.replace(/\.[^.]+$/, "")
      const croppedFile = new File([blob], `${baseName}_cropped.${ext}`, {
        type: outputMime,
        lastModified: Date.now(),
      })

      await advanceQueue(croppedFile)
    } finally {
      setIsProcessing(false)
    }
  }

  if (!currentFile || typeof document === "undefined") return null

  const isLastFile = currentIndex + 1 >= files.length

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Adjust and crop image"
      className="fixed inset-0 z-50 bg-background/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-xl rounded-2xl border border-border/60 bg-card/95 backdrop-blur-md shadow-glass overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/40 px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="rounded-xl bg-primary/10 p-2 text-primary shrink-0">
              <Crop className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-foreground truncate">
                Adjust &amp; Crop Photo
                {files.length > 1 && (
                  <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                    {currentIndex + 1} / {files.length}
                  </span>
                )}
              </h3>
              <p className="text-xs text-muted-foreground truncate">
                Drag to reposition, zoom or pick an aspect ratio before uploading
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className="rounded-xl p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Cancel crop"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Interactive Crop Viewport */}
          <div
            ref={stageContainerRef}
            className="flex items-center justify-center rounded-2xl bg-secondary/40 border border-border/50 p-3 min-h-[260px] sm:min-h-[340px] select-none overflow-hidden"
          >
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              style={{
                width: `${cropBox.width}px`,
                height: `${cropBox.height}px`,
              }}
              className={`relative overflow-hidden rounded-xl border-2 border-primary/80 bg-background/60 shadow-md touch-none ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
            >
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  ref={imgElementRef}
                  src={imageUrl}
                  alt="Crop preview"
                  draggable={false}
                  onLoad={(e) => {
                    const el = e.currentTarget
                    setNaturalSize({ w: el.naturalWidth, h: el.naturalHeight })
                  }}
                  style={{
                    width: displayedWidth ? `${displayedWidth}px` : "100%",
                    height: displayedHeight ? `${displayedHeight}px` : "100%",
                    transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
                  }}
                  className="absolute left-1/2 top-1/2 max-w-none select-none pointer-events-none"
                />
              )}

              {/* Subtle rule-of-thirds grid overlay */}
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-35">
                <div className="border-r border-b border-primary-foreground/60" />
                <div className="border-r border-b border-primary-foreground/60" />
                <div className="border-b border-primary-foreground/60" />
                <div className="border-r border-b border-primary-foreground/60" />
                <div className="border-r border-b border-primary-foreground/60" />
                <div className="border-b border-primary-foreground/60" />
                <div className="border-r border-primary-foreground/60" />
                <div className="border-r border-primary-foreground/60" />
                <div />
              </div>
            </div>
          </div>

          {/* Aspect Ratio Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">Aspect Ratio</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {ASPECT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAspectId(opt.id)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    aspectId === opt.id
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-secondary/40 text-muted-foreground border-border/60 hover:text-foreground hover:bg-secondary/70"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Zoom Slider */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(2))))}
              className="rounded-xl p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              aria-label="Zoom level"
              className="flex-1 accent-primary cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.2).toFixed(2))))}
              className="rounded-xl p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <span className="text-xs font-mono font-bold text-muted-foreground w-10 text-right">
              {zoom.toFixed(1)}x
            </span>
            <button
              type="button"
              onClick={() => {
                setZoom(1)
                setOffset({ x: 0, y: 0 })
              }}
              className="rounded-xl p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
              title="Reset position & zoom"
              aria-label="Reset position and zoom"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/40 px-5 py-3.5 bg-secondary/15">
          <button
            type="button"
            onClick={handleSkipCrop}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border/70 bg-card/60 px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all cursor-pointer disabled:opacity-50"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Use Original</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={isProcessing}
              className="rounded-xl border border-border/70 bg-secondary/30 px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyCrop}
              disabled={isProcessing || !naturalSize}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/95 transition-all cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              )}
              <span>{isLastFile ? "Crop & Upload" : "Next Photo"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
