"use client"

import React from "react"

export interface IconActionButtonProps {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void
  ariaLabel: string
  title?: string
  disabled?: boolean
  variant?: "primary" | "destructive" | "neutral"
  className?: string
  children: React.ReactNode
}

const VARIANT_CLASSES: Record<"primary" | "destructive" | "neutral", string> = {
  primary: "text-muted-foreground hover:text-primary hover:bg-primary/10",
  destructive: "text-muted-foreground hover:text-destructive hover:bg-destructive/10",
  neutral: "text-muted-foreground hover:text-foreground hover:bg-secondary",
}

export function IconActionButton({
  onClick,
  ariaLabel,
  title,
  disabled = false,
  variant = "primary",
  className = "",
  children,
}: IconActionButtonProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      className={`p-1.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </button>
  )
}
