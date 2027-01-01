"use client"

import React from "react"
import { AlertCircle, Loader2, Plus, Trash2 } from "lucide-react"
import { FormField } from "@/components/ui/FormField"

export interface ExtraVocabRow {
  id: string
  word: string
  translation: string
}

interface VocabAddFormProps {
  word: string
  setWord: (w: string) => void
  translation: string
  setTranslation: (t: string) => void
  langDirection: string
  setLangDirection: (dir: string) => void
  formError: string | null
  extraRows: ExtraVocabRow[]
  setExtraRows: React.Dispatch<React.SetStateAction<ExtraVocabRow[]>>
  vocabCreatePending: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
  onCancel: () => void
}

export function VocabAddForm({
  word,
  setWord,
  translation,
  setTranslation,
  langDirection,
  setLangDirection,
  formError,
  extraRows,
  setExtraRows,
  vocabCreatePending,
  onSubmit,
  onCancel,
}: VocabAddFormProps): React.JSX.Element {
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5 shadow-sm backdrop-blur-md space-y-4 animate-in slide-in-from-top-4 duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/40 pb-3">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5 select-none">
          <Plus className="h-4.5 w-4.5 text-primary" /> Add New Vocabulary
        </h3>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 pt-2">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider select-none">
              Language Direction / Arah Bahasa
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => setLangDirection("en-id")}
                className={`flex-1 py-2 px-3 text-xs font-extrabold rounded-xl border transition-all active:scale-[0.99] cursor-pointer ${
                  langDirection === "en-id"
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "border-border text-muted-foreground hover:bg-secondary/40"
                }`}
              >
                English ➔ Indonesian (EN ➔ ID)
              </button>
              <button
                type="button"
                onClick={() => setLangDirection("id-en")}
                className={`flex-1 py-2 px-3 text-xs font-extrabold rounded-xl border transition-all active:scale-[0.99] cursor-pointer ${
                  langDirection === "id-en"
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "border-border text-muted-foreground hover:bg-secondary/40"
                }`}
              >
                Indonesian ➔ English (ID ➔ EN)
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label={
                langDirection === "id-en"
                  ? "Word (Indonesian) *"
                  : "Word (English) *"
              }
              htmlFor="vocabWord"
            >
              <input
                id="vocabWord"
                type="text"
                required
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder={
                  langDirection === "id-en"
                    ? "e.g. Belajar"
                    : "e.g. Ephemeral"
                }
                className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm"
              />
            </FormField>

            <FormField
              label={
                langDirection === "id-en"
                  ? "Translation (English) *"
                  : "Translation (Indonesian) *"
              }
              htmlFor="vocabTrans"
            >
              <input
                id="vocabTrans"
                type="text"
                required
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                placeholder={
                  langDirection === "id-en"
                    ? "e.g. Study, learn"
                    : "e.g. Temporary, brief"
                }
                className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm"
              />
            </FormField>
          </div>

          {extraRows.map((row, idx) => (
            <div
              key={row.id}
              className="grid gap-4 sm:grid-cols-2 pt-3 border-t border-dashed border-border/40 relative"
            >
              <FormField label={`Word #${idx + 2} *`}>
                <input
                  type="text"
                  required
                  value={row.word}
                  onChange={(e) => {
                    const val = e.target.value
                    setExtraRows((prev) =>
                      prev.map((r) => (r.id === row.id ? { ...r, word: val } : r))
                    )
                  }}
                  placeholder="Word..."
                  className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm"
                />
              </FormField>

              <FormField label={`Translation #${idx + 2} *`}>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={row.translation}
                    onChange={(e) => {
                      const val = e.target.value
                      setExtraRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, translation: val } : r
                        )
                      )
                    }}
                    placeholder="Translation..."
                    className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setExtraRows((prev) => prev.filter((r) => r.id !== row.id))
                    }
                    className="p-2.5 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 transition-all shrink-0 cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </FormField>
            </div>
          ))}

          <div className="pt-1">
            <button
              type="button"
              onClick={() =>
                setExtraRows((prev) => [
                  ...prev,
                  { id: Math.random().toString(), word: "", translation: "" },
                ])
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>+ Add Another Word</span>
            </button>
          </div>
        </div>

        {formError && (
          <p className="text-xs text-destructive flex items-center gap-1 font-semibold animate-in slide-in-from-top-1">
            <AlertCircle className="h-3.5 w-3.5" />
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-border/40 pt-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary/30 px-4 py-2.5 text-xs font-semibold text-muted-foreground shadow-sm transition-all hover:bg-secondary/60 hover:text-foreground hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={vocabCreatePending}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sidebar-primary px-4 py-2.5 text-xs font-semibold text-sidebar-primary-foreground shadow-sm transition-all hover:bg-sidebar-primary/90 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {vocabCreatePending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : extraRows.length > 0 ? (
              `Save ${extraRows.length + 1} Words`
            ) : (
              "Save Word"
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
