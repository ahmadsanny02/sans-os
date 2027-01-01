"use client"

import React from "react"
import { PomodoroPhase } from "@/store/pomodoroStore"

export function formatPomodoroSeconds(secs: number): string {
  const m = Math.floor(secs / 60)
    .toString()
    .padStart(2, "0")
  const s = (secs % 60).toString().padStart(2, "0")
  return `${m}:${s}`
}

export const POMODORO_PHASE_META: Record<
  PomodoroPhase,
  { label: string; emoji: string; color: string; ring: string }
> = {
  idle: {
    label: "Ready",
    emoji: "",
    color: "text-primary",
    ring: "stroke-primary/40",
  },
  focus: {
    label: "Focus",
    emoji: "",
    color: "text-primary",
    ring: "stroke-primary",
  },
  break: {
    label: "Break",
    emoji: "",
    color: "text-emerald-400",
    ring: "stroke-emerald-500",
  },
  "long-break": {
    label: "Long Break",
    emoji: "",
    color: "text-cyan-400",
    ring: "stroke-cyan-500",
  },
}

interface PomodoroProgressRingProps {
  progress: number
  phase: PomodoroPhase
  children: React.ReactNode
}

export function PomodoroProgressRing({
  progress,
  phase,
  children,
}: PomodoroProgressRingProps): React.JSX.Element {
  const R = 56
  const C = 2 * Math.PI * R
  const offset = C * (1 - progress)
  const meta = POMODORO_PHASE_META[phase]

  return (
    <div className="relative flex items-center justify-center w-36 h-36">
      <svg
        width={144}
        height={144}
        viewBox="0 0 144 144"
        className="-rotate-90 absolute inset-0"
        aria-hidden="true"
      >
        <circle
          cx="72"
          cy="72"
          r={R}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-muted/40"
        />
        <circle
          cx="72"
          cy="72"
          r={R}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className={`transition-all duration-1000 ${meta.ring}`}
          strokeDasharray={C}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center">{children}</div>
    </div>
  )
}
