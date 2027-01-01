"use client"

import React from "react"
import type { TimetableBlock } from "@/hooks/useDaily"

export interface PomodoroActiveBannerProps {
  activeSessionBlock: TimetableBlock | undefined
  isRunning: boolean
}

export function PomodoroActiveBanner({
  activeSessionBlock,
  isRunning,
}: PomodoroActiveBannerProps): React.JSX.Element {
  const isActive = Boolean(isRunning || activeSessionBlock)

  return (
    <div className="rounded-xl border border-primary/25 bg-primary/10 p-3 flex items-center justify-between gap-3 shadow-sm">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative flex h-3 w-3 items-center justify-center shrink-0">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full ${
              isActive ? "bg-primary" : "bg-muted-foreground/40"
            } opacity-75`}
          />
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${
              isActive ? "bg-primary" : "bg-muted-foreground/60"
            }`}
          />
        </div>
        <div className="min-w-0">
          <span className="text-micro font-extrabold uppercase tracking-widest text-primary block">
            Active Session
          </span>
          <h4 className="text-xs font-extrabold text-foreground truncate leading-tight">
            {activeSessionBlock
              ? activeSessionBlock.title
              : isRunning
                ? "Focus Timer Session"
                : "No Scheduled Session Right Now"}
          </h4>
        </div>
      </div>
      {activeSessionBlock && (
        <span className="text-xs font-bold text-primary bg-primary/15 border border-primary/25 px-2.5 py-1 rounded-full shrink-0">
          {activeSessionBlock.startTime} - {activeSessionBlock.endTime}
        </span>
      )}
    </div>
  )
}
