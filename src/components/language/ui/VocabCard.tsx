"use client"

import React from "react"
import { Eye, Lightbulb, Trash2 } from "lucide-react"
import { VocabularyLog } from "@/hooks/useLanguage"
import { Badge } from "@/components/ui/Badge"
import { CheckToggleButton } from "@/components/ui/CheckToggleButton"
import { IconActionButton } from "@/components/ui/IconActionButton"

function capitalizeFirstLetter(str: string | null | undefined): string {
  if (!str) return ""
  const trimmed = str.trim()
  if (trimmed.length === 0) return ""
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

interface VocabCardProps {
  vocab: VocabularyLog
  isRevealed: boolean
  onToggleMemorized: (id: string, currentMemorized: boolean) => void
  onDeleteVocabulary: (id: string, wordStr: string) => Promise<void>
  onToggleRevealTranslation: (id: string) => void
}

export const VocabCard = React.memo(function VocabCard({
  vocab,
  isRevealed,
  onToggleMemorized,
  onDeleteVocabulary,
  onToggleRevealTranslation,
}: VocabCardProps): React.JSX.Element {
  const meanings = vocab.translation
    .split(/[,;]/)
    .map((t) => t.trim())
    .filter(Boolean)

  return (
    <div
      className={`group relative rounded-2xl border p-5 shadow-sm transition-all duration-300 flex flex-col justify-between backdrop-blur-md ${
        vocab.memorized
          ? "border-border/40 bg-secondary/10 dark:bg-card/5 opacity-75"
          : "border-border bg-card/45 dark:bg-card/15 hover:border-primary/40 hover:shadow-md hover:shadow-primary/5 hover:translate-y-[-2px]"
      }`}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 border-b border-border/40 pb-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="primary">VOCAB</Badge>
          </div>
          <div className="flex items-center gap-2">
            <CheckToggleButton
              checked={vocab.memorized}
              onClick={() => onToggleMemorized(vocab.id, vocab.memorized)}
              ariaLabel="Toggle word memorized"
              className="h-6 w-6 rounded-xl"
            />
            <IconActionButton
              onClick={() => onDeleteVocabulary(vocab.id, vocab.word)}
              ariaLabel={`Delete word ${vocab.word}`}
              variant="destructive"
              className="opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </IconActionButton>
          </div>
        </div>

        <div className="space-y-2 mt-3.5 flex-1">
          <h4
            className={`text-2xl font-black tracking-tight text-foreground leading-none ${
              vocab.memorized ? "text-muted-foreground" : ""
            }`}
          >
            {capitalizeFirstLetter(vocab.word)}
          </h4>
        </div>

        <div className="my-4.5">
          <div className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground mb-2 select-none flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Lightbulb className="h-3 w-3 text-primary" /> Translation
            </span>
          </div>

          <div
            onClick={() => onToggleRevealTranslation(vocab.id)}
            className={`relative min-h-[56px] flex flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all p-3.5 cursor-pointer select-none ${
              isRevealed
                ? "bg-secondary/20 dark:bg-background/20 border-border/50 text-foreground"
                : "bg-primary/5 hover:bg-primary/10 border-primary/20 hover:border-primary/45 text-primary hover:scale-[1.01] active:scale-95 shadow-sm"
            }`}
          >
            {isRevealed ? (
              <div className="w-full space-y-2.5">
                <div className="flex flex-wrap gap-1.5 justify-center w-full">
                  {meanings.map((meaning, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1.5 text-xs font-bold rounded-xl border bg-card/65 text-foreground border-border/60 shadow-sm transition-all hover:bg-card hover:scale-[1.02]"
                    >
                      {capitalizeFirstLetter(meaning)}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider transition-colors">
                <Eye className="h-4 w-4 stroke-[2.5]" /> Click to reveal
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})
