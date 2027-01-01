"use client"

import React from "react"

export interface ToggleSwitchCardProps {
  checked: boolean
  onToggle: () => void
  title: string
  subtitle?: string
  className?: string
}

export function ToggleSwitchCard({
  checked,
  onToggle,
  title,
  subtitle,
  className = "",
}: ToggleSwitchCardProps): React.JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`flex items-center justify-between w-full rounded-xl border px-3 py-2 transition-all duration-200 text-left h-[38px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
        checked
          ? "border-primary/50 bg-primary/10 text-primary shadow-sm"
          : "border-border bg-card/25 hover:border-border/80 hover:bg-card/40 text-muted-foreground"
      } ${className}`.trim()}
    >
      <div className="flex flex-col justify-center min-w-0">
        <span className={`text-xs font-bold leading-tight ${checked ? "text-primary" : "text-foreground"}`}>
          {title}
        </span>
        {subtitle && (
          <span className="text-label opacity-70 leading-tight truncate">
            {subtitle}
          </span>
        )}
      </div>
      <div
        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out px-0.5 ${
          checked ? "bg-primary" : "bg-secondary"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-primary-foreground shadow transition duration-200 ease-in-out ${
            checked ? "translate-x-3" : "translate-x-0"
          }`}
        />
      </div>
    </button>
  )
}
