"use client"

import React from "react"
import { Target, Zap } from "lucide-react"
import { TimetableBlock } from "@/hooks/useDaily"
import { getColorStyle } from "@/lib/categoryUtils"

function getBlockDuration(block: TimetableBlock): number {
  const [sh, sm] = block.startTime.split(":").map(Number)
  const [eh, em] = block.endTime.split(":").map(Number)
  return eh * 60 + em - (sh * 60 + sm)
}

interface PomodoroBlockListProps {
  mode: "auto" | "manual"
  blocks: TimetableBlock[]
  activeBlockId: string | null
  focusDuration: number
  breakDuration: number
  estimatedSessions?: number
  onSelectBlock?: (id: string) => void
}

export function PomodoroBlockList({
  mode,
  blocks,
  activeBlockId,
  focusDuration,
  breakDuration,
  estimatedSessions = 0,
  onSelectBlock,
}: PomodoroBlockListProps): React.JSX.Element {
  if (blocks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border/40 py-6 text-center text-xs text-muted-foreground">
        {mode === "auto"
          ? "No active or upcoming schedule blocks found for today. "
          : "No schedule blocks found for today. "}
        <a
          href="/daily"
          className="underline text-primary hover:text-primary/80"
        >
          Add one in Daily Flow
        </a>
        .
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {blocks.map((block) => {
        const isActive = block.id === activeBlockId
        const durationMins = getBlockDuration(block)
        const sessions = Math.floor(
          durationMins / (focusDuration + breakDuration)
        )
        const dotStyle = getColorStyle(block.color).dotClass

        const content = (
          <>
            <span
              className={`h-3 w-3 shrink-0 rounded-full ${
                mode === "auto" && isActive
                  ? "bg-emerald-500 animate-pulse"
                  : dotStyle
              }`}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p
                  className={`text-sm font-semibold truncate ${
                    isActive
                      ? mode === "auto"
                        ? "text-emerald-400"
                        : "text-primary"
                      : "text-foreground"
                  }`}
                >
                  {block.title}
                </p>
                {block.dayOfWeek === -1 && (
                  <span className="shrink-0 text-micro bg-primary/10 text-primary border border-primary/20 px-2 py-1 rounded-full font-bold uppercase tracking-wider">
                    Every Day
                  </span>
                )}
                {block.isTodo && (
                  <span className="shrink-0 text-micro bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-1 rounded-full font-bold uppercase tracking-wider">
                    To-Do
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {block.startTime} – {block.endTime} · {durationMins}m
              </p>
            </div>
            {sessions > 0 && (
              <span className="shrink-0 text-micro font-black uppercase tracking-wider bg-primary/10 text-primary border border-primary/20 px-2 py-1 rounded-full flex items-center gap-1">
                ~{sessions} <Target className="h-3 w-3 shrink-0" />
              </span>
            )}
          </>
        )

        if (mode === "manual") {
          return (
            <button
              key={block.id}
              type="button"
              onClick={() => onSelectBlock?.(block.id)}
              className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all cursor-pointer ${
                isActive
                  ? "border-primary/45 bg-primary/10"
                  : "border-border/60 bg-card/45 hover:border-primary/20 hover:bg-card/70"
              }`}
            >
              {content}
            </button>
          )
        }

        return (
          <div
            key={block.id}
            className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 transition-all ${
              isActive
                ? "border-emerald-500/50 bg-emerald-500/10"
                : "border-border/60 bg-card/45 opacity-60"
            }`}
          >
            {content}
          </div>
        )
      })}

      {mode === "auto" && !activeBlockId && (
        <p className="text-xs text-muted-foreground text-center py-1">
          No block is active right now. Start Focus will be blocked until a
          schedule block begins.
        </p>
      )}

      {mode === "manual" && activeBlockId && estimatedSessions > 0 && (
        <div className="rounded-xl bg-primary/5 border border-primary/20 px-4 py-3 flex items-center gap-2 text-xs">
          <Zap className="h-3.5 w-3.5 text-primary shrink-0 animate-pulse" />
          <span className="text-primary/90 font-medium">
            Estimated <strong>{estimatedSessions} Pomodoro sessions</strong> fit
            in this block ({focusDuration}m focus + {breakDuration}m break each).
          </span>
        </div>
      )}
    </div>
  )
}
