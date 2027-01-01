"use client"

import React, { useState, useMemo } from "react"
import { Formula, WritingLog, DialogueLog } from "@/hooks/useLanguage"
import {
  Plus,
  Search,
  AlertCircle,
  Sparkles,
  Braces,
  PencilLine,
  Activity,
} from "lucide-react"
import { StatCard } from "@/components/ui/StatCard"
import { FormulaCard } from "./FormulaCard"
import { ExtraFormulaRow, FormulaAddForm } from "./FormulaAddForm"

interface FormulaListViewProps {
  formulaList: Formula[]
  writingList: WritingLog[]
  dialogueList: DialogueLog[]
  isLoading: boolean
  isError: boolean
  showFormulaForm: boolean
  setShowFormulaForm: (show: boolean) => void
  formulaName: string
  setFormulaName: (name: string) => void
  formulaString: string
  setFormulaString: (formula: string) => void
  formulaDescription: string
  setFormulaDescription: (desc: string) => void
  searchQueryFormula: string
  setSearchQueryFormula: (query: string) => void
  formulaFormError: string | null
  handleAddFormula: (
    e: React.FormEvent,
    overrideData?: {
      name?: string
      formula?: string
      description?: string
      extraRows?: Array<{
        id?: string
        name: string
        formula: string
        description?: string
      }>
    }
  ) => Promise<boolean>
  handleUpdateFormula: (
    id: string,
    name: string,
    formulaVal: string,
    description: string | null
  ) => Promise<void>
  handleDeleteFormula: (id: string) => Promise<void>
  filteredFormulas: Formula[]
  formulaCreatePending: boolean
}

export function FormulaListView({
  formulaList = [],
  writingList = [],
  dialogueList = [],
  isLoading,
  isError,
  showFormulaForm,
  setShowFormulaForm,
  formulaName,
  setFormulaName,
  formulaString,
  setFormulaString,
  formulaDescription,
  setFormulaDescription,
  searchQueryFormula,
  setSearchQueryFormula,
  formulaFormError,
  handleAddFormula,
  handleUpdateFormula,
  handleDeleteFormula,
  filteredFormulas,
  formulaCreatePending,
}: FormulaListViewProps): React.JSX.Element {
  const [extraFormulaRows, setExtraFormulaRows] = useState<ExtraFormulaRow[]>(
    []
  )

  const { totalFormulas, practicedCount, practiceCoverage } = useMemo(() => {
    const total = formulaList.length
    const practicedIds = new Set<string>()
    writingList.forEach((w) => {
      if (w.formulaId) practicedIds.add(w.formulaId)
    })
    dialogueList.forEach((d) => {
      if (d.formulaId) practicedIds.add(d.formulaId)
    })
    const practiced = practicedIds.size
    return {
      totalFormulas: total,
      practicedCount: practiced,
      practiceCoverage: total > 0 ? Math.round((practiced / total) * 100) : 0,
    }
  }, [formulaList, writingList, dialogueList])

  const formulaPracticeStats = useMemo(() => {
    const stats: Record<
      string,
      { writing: number; dialogue: number; total: number }
    > = {}
    formulaList.forEach((f) => {
      stats[f.id] = { writing: 0, dialogue: 0, total: 0 }
    })
    writingList.forEach((w) => {
      if (w.formulaId && stats[w.formulaId]) {
        stats[w.formulaId].writing++
        stats[w.formulaId].total++
      }
    })
    dialogueList.forEach((d) => {
      if (d.formulaId && stats[d.formulaId]) {
        stats[d.formulaId].dialogue++
        stats[d.formulaId].total++
      }
    })
    return stats
  }, [formulaList, writingList, dialogueList])

  const handleFormulaBatchSubmit = async (
    e: React.FormEvent
  ): Promise<void> => {
    e.preventDefault()
    if (!formulaName.trim() || !formulaString.trim()) return

    const saved = await handleAddFormula(e, {
      name: formulaName,
      formula: formulaString,
      description: formulaDescription,
      extraRows: extraFormulaRows,
    })
    if (saved) setExtraFormulaRows([])
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-3 animate-in fade-in duration-200">
        <StatCard
          title="Total Formulas"
          value={totalFormulas}
          icon={<Braces className="h-6 w-6" />}
          iconBgClass="bg-primary/10"
          iconTextClass="text-primary"
          isLoading={isLoading}
          description="Registered patterns"
        />

        <StatCard
          title="Practiced Patterns"
          value={
            <>
              {practicedCount}
              <span className="text-sm font-bold text-muted-foreground">
                / {totalFormulas}
              </span>
            </>
          }
          icon={<Activity className="h-6 w-6" />}
          iconBgClass="bg-emerald-500/10"
          iconTextClass="text-emerald-500"
          isLoading={isLoading}
          description={`${practiceCoverage}% coverage rate`}
        />

        <StatCard
          title="Total Practice Logs"
          value={
            writingList.filter((w) => w.formulaId).length +
            dialogueList.filter((d) => d.formulaId).length
          }
          icon={<PencilLine className="h-6 w-6" />}
          iconBgClass="bg-amber-500/10"
          iconTextClass="text-amber-500"
          isLoading={isLoading}
          description="Formula practices saved"
        />
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-border/40 pb-5">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground/60" />
          <input
            type="text"
            placeholder="Search formula names, patterns, or descriptions..."
            value={searchQueryFormula}
            onChange={(e) => setSearchQueryFormula(e.target.value)}
            className="w-full rounded-xl border border-border/60 bg-card/45 pl-10 pr-4 py-2 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowFormulaForm(!showFormulaForm)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:scale-[1.02] active:scale-95 self-start md:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {showFormulaForm ? "Cancel Add" : "Add Formula"}
        </button>
      </div>

      {showFormulaForm && (
        <FormulaAddForm
          formulaName={formulaName}
          setFormulaName={setFormulaName}
          formulaString={formulaString}
          setFormulaString={setFormulaString}
          formulaDescription={formulaDescription}
          setFormulaDescription={setFormulaDescription}
          formulaFormError={formulaFormError}
          extraRows={extraFormulaRows}
          setExtraRows={setExtraFormulaRows}
          formulaCreatePending={formulaCreatePending}
          onSubmit={handleFormulaBatchSubmit}
          onCancel={() => {
            setShowFormulaForm(false)
            setExtraFormulaRows([])
          }}
        />
      )}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 rounded-2xl bg-card/35 border border-border/40 animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 text-sm font-semibold text-destructive">
          <AlertCircle className="h-6 w-6" />
          <span>Error loading formulas. Please reload the page.</span>
        </div>
      ) : filteredFormulas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/40 py-16 text-center text-sm text-muted-foreground bg-card/10 select-none animate-in fade-in duration-200">
          {searchQueryFormula ? (
            <>
              <AlertCircle className="mx-auto h-8 w-8 text-muted-foreground/60 mb-2" />
              <p className="font-bold">No results found</p>
              <p className="text-xs text-muted-foreground/80 mt-1">
                Try adjusting your search query.
              </p>
            </>
          ) : (
            <>
              <Sparkles className="mx-auto h-8 w-8 text-primary/60 mb-2 animate-pulse" />
              <p className="font-bold">No formulas registered yet</p>
              <p className="text-xs text-muted-foreground/80 mt-1 max-w-xs mx-auto">
                Click &quot;Add Formula&quot; above to register your first
                grammar formula.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFormulas.map((f) => (
            <FormulaCard
              key={f.id}
              formula={f}
              stats={
                formulaPracticeStats[f.id] || {
                  writing: 0,
                  dialogue: 0,
                  total: 0,
                }
              }
              onUpdate={handleUpdateFormula}
              onDelete={handleDeleteFormula}
            />
          ))}
        </div>
      )}
    </div>
  )
}
