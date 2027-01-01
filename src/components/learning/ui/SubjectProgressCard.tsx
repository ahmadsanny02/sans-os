"use client"

import React from "react"

interface SubjectProgressCardProps {
  icon: React.ReactNode
  title: string
  summaryText: string
  percent: number
  leftLabel: string
  rightLabel: string
}

export function SubjectProgressCard({
  icon,
  title,
  summaryText,
  percent,
  leftLabel,
  rightLabel,
}: SubjectProgressCardProps): React.JSX.Element {
  return (
    <div className="bg-card/45 dark:bg-card/15 border border-border shadow-sm rounded-2xl p-5 space-y-3.5 backdrop-blur-md select-none">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">
            {title}
          </span>
        </div>
        <span className="text-xs font-bold text-foreground">{summaryText}</span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-secondary/80 overflow-hidden border border-border/30">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="flex justify-between items-center text-xs font-bold text-muted-foreground/80">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  )
}
