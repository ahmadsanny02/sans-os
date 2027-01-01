"use client"

import React from "react"

export interface FormFieldProps {
  label: React.ReactNode
  htmlFor?: string
  className?: string
  labelClassName?: string
  children: React.ReactNode
}

export function FormField({
  label,
  htmlFor,
  className = "",
  labelClassName = "",
  children,
}: FormFieldProps): React.JSX.Element {
  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      <label
        htmlFor={htmlFor}
        className={`text-xs font-bold text-muted-foreground flex items-center gap-1 ${labelClassName}`.trim()}
      >
        {label}
      </label>
      {children}
    </div>
  )
}
