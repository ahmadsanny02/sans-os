"use client"

import React, { useEffect, useRef } from "react"
import { AlertCircle } from "lucide-react"
import { VocabularyLog } from "@/hooks/useLanguage"

interface SearchableVocabPickerProps {
  label?: string
  optional?: boolean
  emptyMessage?: string
  query: string
  onQueryChange: (q: string) => void
  selectedId: string
  onSelect: (id: string, word: string) => void
  onClearSelection: () => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  totalVocabCount: number
  filteredVocabList: VocabularyLog[]
}

export function SearchableVocabPicker({
  label = "Select Word (Optional)",
  optional = true,
  emptyMessage = "No vocabulary found. You can still save practice with just the formula.",
  query,
  onQueryChange,
  selectedId,
  onSelect,
  onClearSelection,
  isOpen,
  setIsOpen,
  totalVocabCount,
  filteredVocabList,
}: SearchableVocabPickerProps): React.JSX.Element {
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
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-muted-foreground">
          {label}
        </label>
        {optional && selectedId && (
          <button
            type="button"
            onClick={() => {
              onClearSelection()
              onQueryChange("")
            }}
            className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
          >
            Clear Selection
          </button>
        )}
      </div>

      {totalVocabCount === 0 ? (
        <div
          className={`text-xs border rounded-xl p-2.5 flex items-center gap-1.5 ${
            optional
              ? "border-border/40 bg-muted/20 text-muted-foreground"
              : "border-destructive/25 bg-destructive/5 text-destructive"
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {emptyMessage}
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
              placeholder="Type to filter vocabulary..."
              className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
            {selectedId && (
              <span
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
                title="Word Linked"
              />
            )}
          </div>

          {isOpen && (
            <div className="absolute z-30 w-full mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-border/40 bg-popover text-popover-foreground shadow-md outline-none animate-in fade-in slide-in-from-top-1 duration-150">
              {filteredVocabList.length === 0 ? (
                <div className="px-3 py-2 text-xs text-muted-foreground">
                  No matching vocabulary found
                </div>
              ) : (
                filteredVocabList.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onSelect(v.id, v.word)}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-accent hover:text-accent-foreground transition-colors flex items-center justify-between cursor-pointer ${
                      selectedId === v.id ? "bg-accent/40 font-bold" : ""
                    }`}
                  >
                    <span>{v.word}</span>
                    <span className="text-xs text-muted-foreground italic max-w-[120px] truncate">
                      {v.translation}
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
