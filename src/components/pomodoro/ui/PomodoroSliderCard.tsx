"use client"

import React from "react"

export interface SliderCardProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  description: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  color: string
  onChange: (v: number) => void
}

export function PomodoroSliderCard({
  icon: Icon,
  label,
  description,
  value,
  min,
  max,
  step,
  unit,
  color,
  onChange,
}: SliderCardProps): React.JSX.Element {
  return (
    <div className="bento-card p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className={`rounded-xl p-2.5 ${color} bg-opacity-10`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">{label}</p>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className={`text-2xl font-black tabular-nums ${color}`}>
          {value}
          <span className="text-sm font-semibold ml-0.5 opacity-70">
            {unit}
          </span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer accent-primary"
        aria-label={label}
      />
      <div className="flex justify-between text-xs text-muted-foreground/60 font-medium">
        <span>
          {min} {unit}
        </span>
        <span>
          {max} {unit}
        </span>
      </div>
    </div>
  )
}

export interface ModeBadgeProps {
  active: boolean
  icon: React.ComponentType<{ className?: string }>
  label: string
  description: string
  onClick: () => void
}

export function PomodoroModeBadge({
  active,
  icon: Icon,
  label,
  description,
  onClick,
}: ModeBadgeProps): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-all cursor-pointer ${
        active
          ? "border-primary/45 bg-primary/10 shadow-glass shadow-glow"
          : "border-border/60 bg-card/40 hover:border-primary/20 hover:bg-card/75"
      }`}
    >
      <div className="flex items-center gap-2">
        <Icon
          className={`h-4 w-4 ${active ? "text-primary" : "text-muted-foreground"}`}
        />
        <span
          className={`text-sm font-bold ${active ? "text-primary" : "text-foreground"}`}
        >
          {label}
        </span>
        {active && (
          <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full font-semibold border border-primary/30">
            Active
          </span>
        )}
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed pl-6">
        {description}
      </p>
    </button>
  )
}
