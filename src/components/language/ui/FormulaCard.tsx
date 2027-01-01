"use client"

import React, { useState } from "react"
import {
  Check,
  Edit2,
  MessageSquare,
  PencilLine,
  Trash2,
  X,
} from "lucide-react"
import { Formula } from "@/hooks/useLanguage"
import { IconActionButton } from "@/components/ui/IconActionButton"

interface FormulaCardProps {
  formula: Formula
  stats: { writing: number; dialogue: number; total: number }
  onUpdate: (
    id: string,
    name: string,
    formulaVal: string,
    description: string | null
  ) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function FormulaCard({
  formula,
  stats,
  onUpdate,
  onDelete,
}: FormulaCardProps): React.JSX.Element {
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState("")
  const [editFormulaVal, setEditFormulaVal] = useState("")
  const [editDesc, setEditDesc] = useState("")

  const startEdit = (): void => {
    setEditName(formula.name)
    setEditFormulaVal(formula.formula)
    setEditDesc(formula.description || "")
    setIsEditing(true)
  }

  const saveEdit = async (): Promise<void> => {
    if (!editName.trim() || !editFormulaVal.trim()) return
    await onUpdate(
      formula.id,
      editName.trim(),
      editFormulaVal.trim(),
      editDesc.trim() || null
    )
    setIsEditing(false)
  }

  return (
    <div className="group relative rounded-xl border border-border bg-card/45 dark:bg-card/15 p-5 shadow-sm hover:border-primary/30 transition-all duration-200 flex flex-col justify-between">
      {isEditing ? (
        <div className="space-y-3 w-full">
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder="Formula Name"
            className="w-full text-xs font-bold rounded-xl border border-border/80 bg-background px-3 py-2 outline-none focus:border-primary"
          />
          <input
            type="text"
            value={editFormulaVal}
            onChange={(e) => setEditFormulaVal(e.target.value)}
            placeholder="Formula Pattern"
            className="w-full text-xs font-mono rounded-xl border border-border/80 bg-background px-3 py-2 outline-none focus:border-primary"
          />
          <textarea
            value={editDesc}
            onChange={(e) => setEditDesc(e.target.value)}
            placeholder="Description"
            rows={2}
            className="w-full text-xs rounded-xl border border-border/80 bg-background px-3 py-2 outline-none focus:border-primary resize-none"
          />
          <div className="flex justify-end gap-1.5 pt-2 border-t border-border/30">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="p-1.5 rounded-xl bg-secondary hover:bg-secondary/80 text-muted-foreground transition-all cursor-pointer"
              title="Cancel"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={saveEdit}
              disabled={!editName.trim() || !editFormulaVal.trim()}
              className="p-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground transition-all disabled:opacity-50 cursor-pointer"
              title="Save Changes"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-3.5">
            <div className="flex items-start justify-between gap-2 border-b border-border/40 pb-2.5">
              <span className="text-xs font-extrabold text-muted-foreground/50 tracking-wider">
                FORMULA
              </span>

              <div className="flex items-center gap-1.5 opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <IconActionButton
                  onClick={startEdit}
                  ariaLabel={`Edit ${formula.name}`}
                  title="Edit formula"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </IconActionButton>
                <IconActionButton
                  onClick={() => onDelete(formula.id)}
                  ariaLabel={`Delete ${formula.name}`}
                  title="Delete formula"
                  variant="destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </IconActionButton>
              </div>
            </div>

            <h4 className="text-base font-bold tracking-tight text-foreground leading-none">
              {formula.name}
            </h4>

            <div className="font-mono bg-primary/5 border border-primary/10 text-primary px-3 py-2 rounded-xl text-xs font-bold leading-relaxed max-w-full overflow-x-auto select-all shadow-inner">
              {formula.formula}
            </div>

            {formula.description ? (
              <p className="text-xs text-muted-foreground/90 leading-relaxed">
                {formula.description}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground/40 italic">
                No description provided.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-border/30 pt-3 mt-4">
            <div className="flex gap-1.5">
              {stats.total > 0 ? (
                <>
                  {stats.writing > 0 && (
                    <span className="px-2 py-1 rounded-full text-micro font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-0.5">
                      <PencilLine className="h-2 w-2" /> Write: {stats.writing}
                    </span>
                  )}
                  {stats.dialogue > 0 && (
                    <span className="px-2 py-1 rounded-full text-micro font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-0.5">
                      <MessageSquare className="h-2 w-2" /> Dialog:{" "}
                      {stats.dialogue}
                    </span>
                  )}
                </>
              ) : (
                <span className="px-2 py-1 rounded-full text-micro font-black uppercase tracking-wider bg-muted text-muted-foreground border border-border/50">
                  Unpracticed
                </span>
              )}
            </div>

            <span className="text-micro font-bold text-muted-foreground/40 select-none">
              Added {new Date(formula.createdAt).toLocaleDateString()}
            </span>
          </div>
        </>
      )}
    </div>
  )
}
