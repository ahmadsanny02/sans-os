"use client"

import React from "react"
import { Link2, MapPin, RotateCcw, Tag } from "lucide-react"

export interface CategoryBadgeProps {
  category: string
  subCategory?: string | null
  badgeBgClass: string
}

export function CategoryBadge({
  category,
  subCategory,
  badgeBgClass,
}: CategoryBadgeProps): React.JSX.Element {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-micro font-semibold tracking-wide truncate max-w-full ${badgeBgClass}`}
    >
      <Tag className="h-2.5 w-2.5 shrink-0 opacity-70" />
      <span className="truncate">{category}</span>
      {subCategory && (
        <span className="font-normal truncate opacity-70"> • {subCategory}</span>
      )}
    </span>
  )
}

export interface RolloverBadgeProps {
  count: number
}

export function RolloverBadge({ count }: RolloverBadgeProps): React.JSX.Element | null {
  if (count <= 0) return null
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 text-primary px-2 py-0.5 text-micro font-semibold tracking-wide shrink-0"
      title={`Rolled over ${count} time${count > 1 ? "s" : ""}`}
    >
      <RotateCcw className="h-2.5 w-2.5 shrink-0" />
      <span>Rollover{count > 1 ? ` (${count}x)` : ""}</span>
    </span>
  )
}

export interface LocationBadgeProps {
  location: string
  maxWidthClass?: string
}

export function LocationBadge({
  location,
  maxWidthClass = "max-w-[180px]",
}: LocationBadgeProps): React.JSX.Element {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground shrink-0">
      <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
      <span className={`truncate ${maxWidthClass}`}>{location}</span>
    </span>
  )
}

export interface ExternalLinkIconProps {
  href: string
  title?: string
  stopPropagation?: boolean
}

export function ExternalLinkIcon({
  href,
  title = "Open Link",
  stopPropagation = false,
}: ExternalLinkIconProps): React.JSX.Element {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (stopPropagation) e.stopPropagation()
      }}
      className="inline-flex items-center text-primary/80 hover:text-primary transition-colors shrink-0"
      title={title}
      aria-label={title}
    >
      <Link2 className="h-3.5 w-3.5" />
    </a>
  )
}
