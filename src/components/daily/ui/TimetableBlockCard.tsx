"use client"

import React from "react"
import type { TimetableBlock } from "@/hooks/useDaily"
import { Clock, Pencil, Trash2, CalendarCheck2 } from "lucide-react"
import { IconActionButton } from "@/components/ui/IconActionButton"
import { ExternalLinkIcon, LocationBadge } from "@/components/ui/ItemBadges"
import { TimetableSubSchedules } from "./TimetableSubSchedules"

export interface TimetableBlockCardProps {
  block: TimetableBlock
  duration: string
  theme: { badgeBg: string; text: string; dotClass: string }
  isPassed?: boolean
  onEdit: () => void
  onDelete: () => void
}

export function TimetableBlockCard({
  block,
  duration,
  theme,
  isPassed = false,
  onEdit,
  onDelete,
}: TimetableBlockCardProps): React.JSX.Element {
  return (
    <div
      className={`flex flex-col rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${theme.badgeBg} ${
        isPassed ? "opacity-50 grayscale-[40%] hover:opacity-75" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1 flex-1 min-w-0 pr-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>
              {block.startTime} - {block.endTime}
            </span>
            {duration && (
              <span className="rounded-full bg-background/50 px-2 py-1 text-xs">
                {duration}
              </span>
            )}
            {block.dayOfWeek === -1 && (
              <span className="rounded-full bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary px-2 py-1 text-micro font-extrabold uppercase tracking-wider">
                Every Day
              </span>
            )}
            {block.isTodo && (
              <span className="rounded-full bg-accent text-accent-foreground px-2 py-1 text-micro font-extrabold uppercase tracking-wider">
                To-Do
              </span>
            )}
            {block.googleEventId && (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 text-primary px-2 py-1 text-micro font-extrabold uppercase tracking-wider"
                title="Synced with Google Calendar"
              >
                <CalendarCheck2 className="h-3 w-3 shrink-0" />
                Google
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="text-base font-bold text-foreground break-words whitespace-normal max-w-full">
              {block.title}
            </h4>
            {block.link && <ExternalLinkIcon href={block.link} />}
            {block.location && (
              <LocationBadge location={block.location} maxWidthClass="max-w-[220px]" />
            )}
          </div>

          {block.category && (
            <span className={`inline-block text-xs font-bold tracking-wide uppercase ${theme.text}`}>
              {block.category}
              {block.subCategory && (
                <span className="opacity-70 font-medium"> • {block.subCategory}</span>
              )}
            </span>
          )}
        </div>

        <div className="opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 flex items-center gap-1 transition-all shrink-0">
          <IconActionButton onClick={onEdit} ariaLabel="Edit schedule block">
            <Pencil className="h-4 w-4" />
          </IconActionButton>
          <IconActionButton
            onClick={onDelete}
            ariaLabel="Delete schedule block"
            variant="destructive"
          >
            <Trash2 className="h-4 w-4" />
          </IconActionButton>
        </div>
      </div>

      <TimetableSubSchedules block={block} />
    </div>
  )
}
