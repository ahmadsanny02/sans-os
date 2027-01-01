"use client"

import React from "react"
import {
  CheckCircle,
  Clock,
  Edit2,
  ExternalLink,
  HelpCircle,
  Plus,
  Trash2,
} from "lucide-react"
import { LearningMaterial } from "@/hooks/useLearning"
import { EmptyState } from "@/components/ui/EmptyState"
import { IconActionButton } from "@/components/ui/IconActionButton"

interface SubjectMaterialsTabProps {
  materials: LearningMaterial[]
  matTitle: string
  setMatTitle: (val: string) => void
  matLink: string
  setMatLink: (val: string) => void
  matNotes: string
  setMatNotes: (val: string) => void
  onAddMaterial: (e: React.FormEvent) => Promise<void>
  onToggleMaterialStatus: (id: string, status: string) => void
  onOpenEditMaterial: (mat: LearningMaterial) => void
  onDeleteMaterial: (id: string) => void
}

export function SubjectMaterialsTab({
  materials,
  matTitle,
  setMatTitle,
  matLink,
  setMatLink,
  matNotes,
  setMatNotes,
  onAddMaterial,
  onToggleMaterialStatus,
  onOpenEditMaterial,
  onDeleteMaterial,
}: SubjectMaterialsTabProps): React.JSX.Element {
  return (
    <div className="space-y-4">
      <form
        onSubmit={onAddMaterial}
        className="bg-card/45 dark:bg-card/15 border border-border/60 shadow-sm rounded-2xl p-5 space-y-4"
      >
        <span className="text-xs font-black uppercase tracking-widest text-muted-foreground block select-none">
          Add New Material
        </span>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={matTitle}
            onChange={(e) => setMatTitle(e.target.value)}
            placeholder="Material title..."
            className="rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
          />
          <input
            type="url"
            value={matLink}
            onChange={(e) => setMatLink(e.target.value)}
            placeholder="Reference URL link (optional)..."
            className="rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
          />
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={matNotes}
            onChange={(e) => setMatNotes(e.target.value)}
            placeholder="Brief notes about the material..."
            className="flex-1 rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </form>

      {materials.length === 0 ? (
        <EmptyState
          title="No learning materials"
          description="Add articles, documentation, or links to reference files to organize your study plan."
        />
      ) : (
        <div className="grid gap-2">
          {materials.map((mat) => (
            <div
              key={mat.id}
              className="group flex items-start justify-between gap-3 p-4 bg-card/30 dark:bg-card/5 hover:bg-card/50 hover:border-primary/10 border border-border/40 rounded-xl transition-all shadow-sm"
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onToggleMaterialStatus(mat.id, mat.status)}
                  className="mt-0.5 cursor-pointer"
                  title={`Status: ${mat.status}. Click to change.`}
                >
                  {mat.status === "Completed" ? (
                    <CheckCircle className="h-5 w-5 text-emerald-500 stroke-[2.5]" />
                  ) : mat.status === "In Progress" ? (
                    <Clock className="h-5 w-5 text-amber-500 stroke-[2.5]" />
                  ) : (
                    <HelpCircle className="h-5 w-5 text-muted-foreground/60 hover:text-foreground" />
                  )}
                </button>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-sm font-bold leading-normal ${
                        mat.status === "Completed"
                          ? "text-muted-foreground line-through font-semibold"
                          : "text-foreground"
                      }`}
                    >
                      {mat.title}
                    </span>
                    {mat.linkUrl && (
                      <a
                        href={mat.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-0.5 text-xs font-bold"
                      >
                        Link <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                  {mat.notes && (
                    <p className="text-xs text-muted-foreground/90 font-medium leading-relaxed max-w-3xl">
                      {mat.notes}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <IconActionButton
                  onClick={() => onOpenEditMaterial(mat)}
                  ariaLabel={`Edit ${mat.title}`}
                  title="Edit Material"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </IconActionButton>
                <IconActionButton
                  onClick={() => onDeleteMaterial(mat.id)}
                  ariaLabel="Delete material"
                  title="Delete Material"
                  variant="destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </IconActionButton>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
