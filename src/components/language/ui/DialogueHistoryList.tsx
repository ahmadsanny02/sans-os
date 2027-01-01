"use client"

import React from "react"
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  MessageSquare,
  Sparkles,
  Trash2,
} from "lucide-react"
import { DialogueLog } from "@/hooks/useLanguage"

interface DialogueHistoryListProps {
  mode: "vocab" | "formula"
  logs: DialogueLog[]
  searchQuery: string
  revealedIds: Record<string, boolean>
  deletePending: boolean
  onToggleReveal: (id: string) => void
  onDelete: (id: string, label: string) => Promise<void>
}

export function DialogueHistoryList({
  mode,
  logs,
  searchQuery,
  revealedIds,
  deletePending,
  onToggleReveal,
  onDelete,
}: DialogueHistoryListProps): React.JSX.Element {
  if (logs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/40 py-16 text-center text-sm text-muted-foreground bg-card/10 select-none animate-in fade-in duration-200">
        {searchQuery ? (
          <>
            <AlertCircle className="mx-auto h-8 w-8 text-muted-foreground/60 mb-2" />
            <p className="font-bold">No results found</p>
            <p className="text-xs text-muted-foreground/80 mt-1">
              Try adjusting your search keywords.
            </p>
          </>
        ) : (
          <>
            <Sparkles className="mx-auto h-8 w-8 text-primary/60 mb-2 animate-pulse" />
            <p className="font-bold">
              {mode === "vocab"
                ? "No vocab-based dialogue practices yet"
                : "No formula-based dialogue practices yet"}
            </p>
            <p className="text-xs text-muted-foreground/80 mt-1 max-w-xs mx-auto">
              Click &quot;Add Dialogue&quot; above and write a{" "}
              {mode === "vocab" ? "vocab-based" : "formula-based"} Q&amp;A
              conversation practice.
            </p>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {logs.map((log) => {
        const isRevealed = Boolean(revealedIds[log.id])
        const deleteLabel =
          mode === "vocab" ? log.vocabWord || "" : log.formula || ""

        return (
          <div
            key={log.id}
            className="group rounded-2xl border border-border/60 bg-card/40 dark:bg-card/20 p-5 shadow-sm hover:bg-card/65 hover:border-primary/20 transition-all duration-200 backdrop-blur-md relative"
          >
            <div className="flex items-center justify-between mb-4 border-b border-border/40 pb-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {mode === "formula" && log.formula && (
                  <span className="bg-primary/10 text-primary border border-primary/20 rounded-xl px-2.5 py-1 text-xs font-bold flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5" />
                    Formula: {log.formula}
                  </span>
                )}
                {log.vocabWord && (
                  <span className="bg-primary/10 dark:bg-primary/20 text-primary border border-primary/20 rounded-xl px-2.5 py-1 text-xs font-bold flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    Word: {log.vocabWord}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => onToggleReveal(log.id)}
                  title={
                    isRevealed ? "Hide translations" : "Reveal translations"
                  }
                  className="p-1.5 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                >
                  {isRevealed ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(log.id, deleteLabel)}
                  disabled={deletePending}
                  title="Delete dialogue log"
                  className="p-1.5 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col items-start space-y-1 max-w-[85%]">
                <div className="flex items-center gap-1.5 ml-1">
                  <span className="text-xs font-extrabold text-primary uppercase tracking-wide">
                    User A
                  </span>
                </div>
                <div className="bg-primary/[0.07] dark:bg-primary/[0.12] border border-primary/15 rounded-2xl rounded-tl-none px-4 py-3 text-left">
                  <p className="text-sm font-semibold text-foreground leading-relaxed">
                    {log.englishQuestion}
                  </p>
                  {isRevealed && (
                    <div className="mt-2.5 pt-2 border-t border-primary/10 dark:border-primary/20 space-y-2 animate-in fade-in duration-200">
                      <div>
                        <span className="text-micro font-black uppercase tracking-wider text-muted-foreground block mb-0.5">
                          Manual Translation
                        </span>
                        <p className="text-xs text-muted-foreground italic font-semibold">
                          {log.indonesianQuestion}
                        </p>
                      </div>
                      {log.autoTranslationQuestion && (
                        <div className="border-t border-dotted border-primary/10 dark:border-primary/20 pt-1">
                          <span className="text-micro font-black uppercase tracking-wider text-muted-foreground block mb-0.5">
                            Google Translation
                          </span>
                          <p className="text-xs text-muted-foreground/80 italic">
                            {log.autoTranslationQuestion}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end space-y-1 ml-auto max-w-[85%]">
                <div className="flex items-center gap-1.5 mr-1">
                  <span className="text-xs font-extrabold text-emerald-500 uppercase tracking-wide">
                    User B
                  </span>
                </div>
                <div className="bg-emerald-500/[0.07] dark:bg-emerald-500/[0.12] border border-emerald-500/15 rounded-2xl rounded-tr-none px-4 py-3 text-left">
                  <p className="text-sm font-semibold text-foreground leading-relaxed">
                    {log.englishAnswer}
                  </p>
                  {isRevealed && (
                    <div className="mt-2.5 pt-2 border-t border-emerald-500/10 dark:border-emerald-500/20 space-y-2 animate-in fade-in duration-200">
                      <div>
                        <span className="text-micro font-black uppercase tracking-wider text-muted-foreground block mb-0.5">
                          Manual Translation
                        </span>
                        <p className="text-xs text-muted-foreground italic font-semibold">
                          {log.indonesianAnswer}
                        </p>
                      </div>
                      {log.autoTranslationAnswer && (
                        <div className="border-t border-dotted border-emerald-500/10 dark:border-emerald-500/20 pt-1">
                          <span className="text-micro font-black uppercase tracking-wider text-muted-foreground block mb-0.5">
                            Google Translation
                          </span>
                          <p className="text-xs text-muted-foreground/80 italic">
                            {log.autoTranslationAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
