"use client"

import React, { useEffect, useRef } from "react"
import { AlertCircle } from "lucide-react"
import { Formula } from "@/hooks/useLanguage"

interface SearchableFormulaPickerProps {
  query: string
  onQueryChange: (q: string) => void
  selectedId: string
  onSelect: (formula: Formula) => void
  onClearSelection: () => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  formulas: Formula[]
}

export function SearchableFormulaPicker({
  query,
  onQueryChange,
  selectedId,
  onSelect,
  onClearSelection,
  isOpen,
  setIsOpen,
  formulas,
}: SearchableFormulaPickerProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [setIsOpen])

  return (
    <div className="space-y-1.5 relative" ref={containerRef}>
      <label className="text-xs font-bold text-muted-foreground">
        Search &amp; Select Formula *
      </label>
      {formulas.length === 0 && query === "" ? (
        <div className="text-xs border border-destructive/25 bg-destructive/5 text-destructive rounded-xl p-2.5 flex items-center gap-1.5">
          <AlertCircle className="h-4 w-4 shrink-0" />
          No formulas found. Add formulas in the Formula List tab first.
        </div>
      ) : (
        <>
          <div className="relative">
            <input
              type="text"
              value={query}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                onQueryChange(e.target.value)
                onClearSelection()
                setIsOpen(true)
              }}
              placeholder="Search registered formulas..."
              className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
            {selectedId && (
              <span
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-2 w-2 rounded-full bg-primary animate-pulse"
                title="Formula Selected"
              />
            )}
          </div>

          {isOpen && (
            <div className="absolute z-30 w-full mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-border/40 bg-popover text-popover-foreground shadow-md outline-none animate-in fade-in slide-in-from-top-1 duration-150">
              {formulas.length === 0 ? (
                <div className="px-3 py-2 text-xs text-muted-foreground">
                  No matching formulas found
                </div>
              ) : (
                formulas.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onSelect(f)
                      setIsOpen(false)
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-accent hover:text-accent-foreground transition-colors flex items-center justify-between cursor-pointer ${
                      selectedId === f.id ? "bg-accent/40 font-bold" : ""
                    }`}
                  >
                    <span className="font-semibold">{f.name}</span>
                    <span className="text-xs text-muted-foreground italic font-mono max-w-[120px] truncate">
                      {f.formula}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
