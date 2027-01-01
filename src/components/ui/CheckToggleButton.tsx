"use client"

import React from "react"
import { Check, Loader2 } from "lucide-react"

export interface CheckToggleButtonProps {
  checked: boolean
  isPending?: boolean
  disabled?: boolean
  ariaLabel: string
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void
  className?: string
}

export function CheckToggleButton({
  checked,
  isPending = false,
  disabled = false,
  ariaLabel,
  onClick,
  className = "",
}: CheckToggleButtonProps): React.JSX.Element {
  return (
    <button
      type="button"
      disabled={disabled || isPending}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={checked}
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-95 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
        checked
          ? "bg-primary border-primary text-primary-foreground shadow-glow"
          : "border-border/60 hover:border-primary/50 hover:bg-primary/10 bg-card"
      } ${
        isPending
          ? "cursor-wait opacity-80"
          : disabled
            ? "cursor-not-allowed"
            : "cursor-pointer"
      } ${className}`.trim()}
    >
      {isPending ? (
        <Loader2
          className={`h-3.5 w-3.5 animate-spin ${
            checked ? "text-primary-foreground" : "text-primary"
          }`}
        />
      ) : checked ? (
        <Check className="h-3.5 w-3.5 stroke-[3]" />
      ) : null}
    </button>
  )
}
