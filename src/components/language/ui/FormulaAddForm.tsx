"use client"

import React from "react"
import { AlertCircle, Loader2, Plus, Sparkles, Trash2 } from "lucide-react"
import { FormField } from "@/components/ui/FormField"

export interface ExtraFormulaRow {
  id: string
  name: string
  formula: string
  description: string
}

interface FormulaAddFormProps {
  formulaName: string
  setFormulaName: (name: string) => void
  formulaString: string
  setFormulaString: (formula: string) => void
  formulaDescription: string
  setFormulaDescription: (desc: string) => void
  formulaFormError: string | null
  extraRows: ExtraFormulaRow[]
  setExtraRows: React.Dispatch<React.SetStateAction<ExtraFormulaRow[]>>
  formulaCreatePending: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
  onCancel: () => void
}

export function FormulaAddForm({
  formulaName,
  setFormulaName,
  formulaString,
  setFormulaString,
  formulaDescription,
  setFormulaDescription,
  formulaFormError,
  extraRows,
  setExtraRows,
  formulaCreatePending,
  onSubmit,
  onCancel,
}: FormulaAddFormProps): React.JSX.Element {
  return (
    <div className="bento-card p-5 space-y-4 animate-in slide-in-from-top-4 duration-200">
      <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5 border-b border-border/40 pb-2">
        <Sparkles className="h-4.5 w-4.5 text-primary" /> Register a New Grammar
        Formula
      </h4>

      <form onSubmit={onSubmit} className="space-y-4 pt-1">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Formula Name *" htmlFor="formulaNameInput">
              <input
                id="formulaNameInput"
                type="text"
                required
                value={formulaName}
                onChange={(e) => setFormulaName(e.target.value)}
                placeholder="e.g. Present Continuous, Simple Past"
                className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
              />
            </FormField>

            <FormField label="Formula Pattern *" htmlFor="formulaStringInput">
              <input
                id="formulaStringInput"
                type="text"
                required
                value={formulaString}
                onChange={(e) => setFormulaString(e.target.value)}
                placeholder="e.g. S + am/is/are + V-ing | Q: Aux + S + V1?"
                className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
              />
            </FormField>
          </div>

          <FormField label="Description (Optional)" htmlFor="formulaDescInput">
            <textarea
              id="formulaDescInput"
              value={formulaDescription}
              onChange={(e) => setFormulaDescription(e.target.value)}
              placeholder="Briefly explain the use case or grammar context for this pattern..."
              rows={2}
              className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm resize-none"
            />
          </FormField>

          {extraRows.map((row, idx) => (
            <div
              key={row.id}
              className="space-y-3 pt-3 border-t border-dashed border-border/40 relative"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary">
                  Formula #{idx + 2}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setExtraRows((prev) => prev.filter((r) => r.id !== row.id))
                  }
                  className="p-1 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
                  title="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label={`Formula Name #${idx + 2} *`}>
                  <input
                    type="text"
                    required
                    value={row.name}
                    onChange={(e) => {
                      const val = e.target.value
                      setExtraRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, name: val } : r
                        )
                      )
                    }}
                    placeholder="Formula Name..."
                    className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
                  />
                </FormField>

                <FormField label={`Formula Pattern #${idx + 2} *`}>
                  <input
                    type="text"
                    required
                    value={row.formula}
                    onChange={(e) => {
                      const val = e.target.value
                      setExtraRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, formula: val } : r
                        )
                      )
                    }}
                    placeholder="Pattern..."
                    className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm"
                  />
                </FormField>
              </div>

              <FormField label={`Description #${idx + 2} (Optional)`}>
                <textarea
                  value={row.description}
                  onChange={(e) => {
                    const val = e.target.value
                    setExtraRows((prev) =>
                      prev.map((r) =>
                        r.id === row.id ? { ...r, description: val } : r
                      )
                    )
                  }}
                  placeholder="Description..."
                  rows={2}
                  className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 shadow-sm resize-none"
                />
              </FormField>
            </div>
          ))}

          <div className="pt-1">
            <button
              type="button"
              onClick={() =>
                setExtraRows((prev) => [
                  ...prev,
                  {
                    id: Math.random().toString(),
                    name: "",
                    formula: "",
                    description: "",
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>+ Add Another Formula</span>
            </button>
          </div>
        </div>

        {formulaFormError && (
          <p className="text-xs text-destructive flex items-center gap-1 font-semibold animate-in slide-in-from-top-1">
            <AlertCircle className="h-3.5 w-3.5" />
            {formulaFormError}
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
            disabled={formulaCreatePending}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {formulaCreatePending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : extraRows.length > 0 ? (
              `Save ${extraRows.length + 1} Formulas`
            ) : (
              "Save Formula"
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
