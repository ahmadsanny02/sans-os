"use client"

import React from "react"

export interface WidgetCardHeaderProps {
  title: string
  icon: React.ReactNode
  action?: React.ReactNode
  className?: string
}

export function WidgetCardHeader({
  title,
  icon,
  action,
  className = "",
}: WidgetCardHeaderProps): React.JSX.Element {
  return (
    <div className={`flex items-center justify-between gap-2 ${className}`.trim()}>
      <div className="flex items-center gap-2 min-w-0">
        {icon}
        <h3 className="text-lg font-bold text-foreground truncate">{title}</h3>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
