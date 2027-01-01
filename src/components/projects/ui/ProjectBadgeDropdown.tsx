"use client"

import React, { useEffect, useRef, useState } from "react"
import { Check } from "lucide-react"

export interface ProjectDropdownOption {
  value: string
  label: string
  dotClass?: string
}

export const PROJECT_STATUS_OPTIONS: ProjectDropdownOption[] = [
  { value: "Planning", label: "Planning", dotClass: "bg-slate-400 dark:bg-slate-500" },
  { value: "In Progress", label: "In Progress", dotClass: "bg-blue-400 dark:bg-blue-500" },
  { value: "On Hold", label: "On Hold", dotClass: "bg-amber-400 dark:bg-amber-500" },
  { value: "Completed", label: "Completed", dotClass: "bg-emerald-400 dark:bg-emerald-500" },
]

export const PROJECT_PRIORITY_OPTIONS: ProjectDropdownOption[] = [
  { value: "Low", label: "Low", dotClass: "bg-slate-400 dark:bg-slate-500" },
  { value: "Medium", label: "Medium", dotClass: "bg-primary" },
  { value: "High", label: "High", dotClass: "bg-rose-400 dark:bg-rose-500" },
]

export const PROJECT_PRIORITY_THEMES: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  High: {
    bg: "bg-destructive/10",
    text: "text-destructive",
    border: "border-destructive/20",
  },
  Medium: {
    bg: "bg-primary/10",
    text: "text-primary",
    border: "border-primary/20",
  },
  Low: {
    bg: "bg-secondary",
    text: "text-muted-foreground",
    border: "border-border/60",
  },
}

export const PROJECT_STATUS_THEMES: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  Planning: {
    bg: "bg-secondary",
    text: "text-muted-foreground",
    border: "border-border/60",
  },
  "In Progress": {
    bg: "bg-primary/10",
    text: "text-primary",
    border: "border-primary/20",
  },
  "On Hold": {
    bg: "bg-amber-500/10",
    text: "text-amber-500 dark:text-amber-400",
    border: "border-amber-500/20",
  },
  Completed: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-500 dark:text-emerald-400",
    border: "border-emerald-500/20",
  },
}

interface ProjectBadgeDropdownProps {
  value: string
  options: ProjectDropdownOption[]
  onChange: (value: string) => void
  disabled?: boolean
  theme: { bg: string; text: string; border: string }
  showDot?: boolean
  align?: "left" | "right"
}

export function ProjectBadgeDropdown({
  value,
  options,
  onChange,
  disabled = false,
  theme,
  showDot = false,
  align = "left",
}: ProjectBadgeDropdownProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const selectedOption =
    options.find((opt) => opt.value === value) || options[0]

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation()
          if (!disabled) setIsOpen((prev) => !prev)
        }}
        className={`px-2 py-1 rounded-full border flex items-center gap-1.5 transition-all hover:scale-[1.02] active:scale-95 duration-200 select-none ${theme.bg} ${theme.text} ${theme.border} ${
          disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
        }`}
      >
        {showDot && (
          <div
            className={`h-1.5 w-1.5 rounded-full shadow-[0_0_5px_currentColor] ${
              selectedOption.dotClass || "bg-current"
            }`}
          />
        )}
        <span className="text-micro font-bold uppercase tracking-wider">
          {selectedOption.label}
        </span>
      </button>

      {isOpen && (
        <div
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } mt-1.5 w-36 origin-top-left rounded-xl border border-border/85 bg-card/90 backdrop-blur-md p-1.5 shadow-xl ring-1 ring-black/5 focus:outline-none z-50 animate-in fade-in slide-in-from-top-2 duration-150`}
        >
          <div className="space-y-0.5">
            {options.map((option) => {
              const isSelected = option.value === value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onChange(option.value)
                    setIsOpen(false)
                  }}
                  className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors duration-150 ${
                    isSelected
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-secondary/60 hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {showDot && option.dotClass && (
                      <div
                        className={`h-1.5 w-1.5 rounded-full ${option.dotClass}`}
                      />
                    )}
                    <span>{option.label}</span>
                  </div>
                  {isSelected && (
                    <Check className="h-3 w-3 text-primary stroke-[3]" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
