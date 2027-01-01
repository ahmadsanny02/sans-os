"use client"

import React from "react"
import { Trash2 } from "lucide-react"
import { GroupedWritingLog, WritingLog } from "@/hooks/useLanguage"

function formatWritingTimestamp(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

interface SentenceBlockProps {
  badgeLabel: string
  badgeClass: string
  borderClass: string
  log: WritingLog
}

function GroupedSentenceBlock({
  badgeLabel,
  badgeClass,
  borderClass,
  log,
}: SentenceBlockProps): React.JSX.Element {
  return (
    <div className="space-y-1">
      <div className="flex items-center">
        <span
          className={`px-2 py-1 rounded-xl text-micro font-black uppercase tracking-wider border ${badgeClass}`}
        >
          {badgeLabel}
        </span>
      </div>
      <p className="text-sm font-semibold tracking-tight text-foreground leading-relaxed">
        {log.englishSentence}
      </p>
      <div
        className={`text-xs text-muted-foreground/80 leading-relaxed italic space-y-0.5 pl-2 border-l ${borderClass}`}
      >
        <p className="font-semibold text-muted-foreground/90">
          {log.indonesianTranslation}
        </p>
        {log.autoTranslation && (
          <p className="text-muted-foreground/50 text-xs not-italic">
            Google: {log.autoTranslation}
          </p>
        )}
      </div>
    </div>
  )
}

interface WritingHistoryListProps {
  activeTab: "vocab" | "free" | "formula"
  searchQuery: string
  groupedHistory: GroupedWritingLog[]
  formulaHistory: WritingLog[]
  freeHistory: WritingLog[]
  deletePending: boolean
  onDelete: (id: string) => Promise<void>
}

export function WritingHistoryList({
  activeTab,
  searchQuery,
  groupedHistory,
  formulaHistory,
  freeHistory,
  deletePending,
  onDelete,
}: WritingHistoryListProps): React.JSX.Element {
  if (activeTab === "vocab") {
    if (groupedHistory.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-border/40 py-16 text-center text-sm text-muted-foreground bg-card/10 select-none animate-in fade-in duration-200">
          {searchQuery
            ? "No sentences match your search query."
            : "No vocab-based sentences recorded yet. Click 'Add Writing' to practice!"}
        </div>
      )
    }

    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-in fade-in duration-300">
        {groupedHistory.map((group) => (
          <div
            key={group.id}
            className="group relative rounded-xl border border-border/60 bg-card/40 dark:bg-card/15 p-4 shadow-sm hover:border-primary/30 hover:bg-card/75 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-border/30 pb-2 mb-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-micro font-extrabold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20 shadow-sm">
                  Word: {group.vocabWord}
                </span>

                <button
                  type="button"
                  onClick={() => onDelete(group.allIds.join(","))}
                  disabled={deletePending}
                  className="opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all shrink-0 cursor-pointer"
                  aria-label="Delete sentence group"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {group.positive && (
                <GroupedSentenceBlock
                  badgeLabel="Positive"
                  badgeClass="bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-500/20"
                  borderClass="border-emerald-500/30"
                  log={group.positive}
                />
              )}
              {group.negative && (
                <GroupedSentenceBlock
                  badgeLabel="Negative"
                  badgeClass="bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-500/20"
                  borderClass="border-rose-500/30"
                  log={group.negative}
                />
              )}
              {group.interrogative && (
                <GroupedSentenceBlock
                  badgeLabel="Interrogative"
                  badgeClass="bg-primary/10 text-primary border-primary/20"
                  borderClass="border-primary/30"
                  log={group.interrogative}
                />
              )}
            </div>

            <div className="mt-3.5 text-micro font-semibold text-muted-foreground/60 text-right border-t border-border/20 pt-2 animate-in fade-in duration-200">
              {formatWritingTimestamp(group.createdAt)}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const singleLogs = activeTab === "formula" ? formulaHistory : freeHistory
  if (singleLogs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/40 py-16 text-center text-sm text-muted-foreground bg-card/10 select-none animate-in fade-in duration-200">
        {searchQuery
          ? "No sentences match your search query."
          : activeTab === "formula"
            ? "No formula-based sentences recorded yet. Click 'Add Writing' to practice!"
            : "No free writing logs recorded yet. Click 'Add Writing' to practice!"}
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-in fade-in duration-300">
      {singleLogs.map((log) => (
        <div
          key={log.id}
          className="group relative rounded-xl border border-border/60 bg-card/40 dark:bg-card/15 p-4 shadow-sm hover:border-primary/30 hover:bg-card/75 transition-all duration-300 flex flex-col justify-between"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/30 pb-2 mb-2">
              <div className="flex flex-wrap gap-1.5 items-center">
                {activeTab === "formula" ? (
                  <>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-micro font-extrabold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20 shadow-sm">
                      Formula: {log.formula}
                    </span>
                    {log.vocabWord && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-micro font-extrabold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20 shadow-sm">
                        Word: {log.vocabWord}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="px-2 py-1 rounded-xl text-micro font-extrabold uppercase tracking-wider bg-secondary/40 text-muted-foreground border border-border/55">
                    Free Writing
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDelete(log.id)}
                disabled={deletePending}
                className="opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all shrink-0 cursor-pointer"
                aria-label="Delete sentence log"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-sm font-semibold tracking-tight text-foreground leading-relaxed">
              {log.englishSentence}
            </p>

            <div className="pt-1.5 border-t border-dashed border-border/30 mt-2 space-y-2">
              <div>
                <span className="text-micro font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                  {activeTab === "formula" ? "Translation" : "Manual Translation"}
                </span>
                <p className="text-xs text-muted-foreground leading-relaxed italic font-semibold">
                  {log.indonesianTranslation}
                </p>
              </div>
              {log.autoTranslation && (
                <div className="border-t border-dotted border-border/40 pt-1">
                  <span className="text-micro font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                    Google Translation
                  </span>
                  <p className="text-xs text-muted-foreground/80 leading-relaxed italic">
                    {log.autoTranslation}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 text-micro font-semibold text-muted-foreground/60 text-right">
            {formatWritingTimestamp(log.createdAt)}
          </div>
        </div>
      ))}
    </div>
  )
}
