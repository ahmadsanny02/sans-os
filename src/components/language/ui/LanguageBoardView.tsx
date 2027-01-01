"use client"

import React, { useState, useMemo, useRef, useEffect } from "react"
import { VocabularyLog } from "@/hooks/useLanguage"
import { motion, AnimatePresence } from "framer-motion"
import {
  Plus,
  Search,
  BookOpen,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  Languages,
  Filter,
  ChevronDown,
  Target,
} from "lucide-react"
import { GridCardSkeleton } from "@/components/ui/Skeletons"
import { StatCard } from "@/components/ui/StatCard"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { VocabCard } from "./VocabCard"
import { ExtraVocabRow, VocabAddForm } from "./VocabAddForm"

interface LanguageBoardViewProps {
  vocabList: VocabularyLog[]
  isLoading: boolean
  isError: boolean
  showAddForm: boolean
  setShowAddForm: (show: boolean) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  memorizedFilter: "all" | "memorized" | "unmemorized"
  setMemorizedFilter: (filter: "all" | "memorized" | "unmemorized") => void
  revealedTranslationIds: Record<string, boolean>
  word: string
  setWord: (w: string) => void
  translation: string
  setTranslation: (t: string) => void
  langDirection: string
  setLangDirection: (dir: string) => void
  formError: string | null
  handleAddVocabulary: (
    e: React.FormEvent,
    overrideData?: {
      word?: string
      translation?: string
      extraRows?: Array<{ id?: string; word: string; translation: string }>
    }
  ) => Promise<boolean>
  handleDeleteVocabulary: (id: string, wordStr: string) => Promise<void>
  handleToggleMemorized: (id: string, currentMemorized: boolean) => void
  toggleRevealTranslation: (id: string) => void
  revealAllTranslations: () => void
  hideAllTranslations: () => void
  totalWords: number
  memorizedCount: number
  memorizedPercentage: number
  filteredVocab: VocabularyLog[]
  vocabCreatePending: boolean
  writingCount: number
}

export function LanguageBoardView({
  vocabList,
  isLoading,
  isError,
  showAddForm,
  setShowAddForm,
  searchQuery,
  setSearchQuery,
  memorizedFilter,
  setMemorizedFilter,
  revealedTranslationIds,
  word,
  setWord,
  translation,
  setTranslation,
  langDirection,
  setLangDirection,
  formError,
  handleAddVocabulary,
  handleDeleteVocabulary,
  handleToggleMemorized,
  toggleRevealTranslation,
  revealAllTranslations,
  hideAllTranslations,
  totalWords,
  memorizedCount,
  memorizedPercentage,
  filteredVocab,
  vocabCreatePending,
  writingCount,
}: LanguageBoardViewProps): React.JSX.Element {
  const [dirFilter, setDirFilter] = useState<"all" | "en-id" | "id-en">("all")
  const [collapsedLetters, setCollapsedLetters] = useState<
    Record<string, boolean>
  >({})
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const [extraRows, setExtraRows] = useState<ExtraVocabRow[]>([])

  const handleBatchSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    const primaryWord = word.trim()
    const primaryTrans = translation.trim()
    if (!primaryWord || !primaryTrans) return

    const saved = await handleAddVocabulary(e, {
      word: primaryWord,
      translation: primaryTrans,
      extraRows,
    })
    if (saved) setExtraRows([])
  }

  const toggleLetterCollapse = (key: string): void => {
    setCollapsedLetters((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const vocabByDirection = useMemo(() => {
    const directions = {
      "en-id": [] as VocabularyLog[],
      "id-en": [] as VocabularyLog[],
    }

    filteredVocab.forEach((vocab) => {
      const dir = (
        vocab.langDirection === "id-en" ? "id-en" : "en-id"
      ) as "en-id" | "id-en"
      directions[dir].push(vocab)
    })

    const makeGroupedAlphabetical = (list: VocabularyLog[]) => {
      const groups: Record<string, VocabularyLog[]> = {}
      const sorted = [...list].sort((a, b) => {
        const comp = a.word.toLowerCase().localeCompare(b.word.toLowerCase())
        if (comp !== 0) return comp
        return a.word.localeCompare(b.word)
      })
      sorted.forEach((vocab) => {
        const firstLetter = vocab.word.trim().charAt(0).toUpperCase()
        const letter = /^[A-Z]$/i.test(firstLetter) ? firstLetter : "#"
        if (!groups[letter]) groups[letter] = []
        groups[letter].push(vocab)
      })

      return Object.keys(groups)
        .sort((a, b) => {
          if (a === "#") return 1
          if (b === "#") return -1
          return a.localeCompare(b)
        })
        .map((letter) => ({
          letter,
          words: groups[letter],
        }))
    }

    const result = []
    if (dirFilter === "all" || dirFilter === "en-id") {
      result.push({
        direction: "en-id",
        label: "English ➔ Indonesian (EN ➔ ID)",
        grouped: makeGroupedAlphabetical(directions["en-id"]),
        count: directions["en-id"].length,
      })
    }
    if (dirFilter === "all" || dirFilter === "id-en") {
      result.push({
        direction: "id-en",
        label: "Indonesian ➔ English (ID ➔ EN)",
        grouped: makeGroupedAlphabetical(directions["id-en"]),
        count: directions["id-en"].length,
      })
    }
    return result
  }, [filteredVocab, dirFilter])

  const renderedCount = useMemo(
    () => vocabByDirection.reduce((acc, curr) => acc + curr.count, 0),
    [vocabByDirection]
  )

  const memorizedTodayCount = useMemo(() => {
    const todayStr = new Date().toDateString()
    return vocabList.filter((vocab) => {
      if (!vocab.memorized) return false
      const checkDateStr = vocab.memorizedAt
        ? new Date(vocab.memorizedAt).toDateString()
        : new Date(vocab.createdAt).toDateString()
      return checkDateStr === todayStr
    }).length
  }, [vocabList])

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 animate-in fade-in duration-200">
        <StatCard
          title="Total Vocabulary"
          value={totalWords}
          icon={<BookOpen className="h-6 w-6" />}
          iconBgClass="bg-primary/10"
          iconTextClass="text-primary"
          isLoading={isLoading}
          description="Words registered"
        />

        <StatCard
          title="Memorized Words"
          value={
            <>
              {memorizedCount}
              <span className="text-sm font-bold text-muted-foreground">
                / {totalWords}
              </span>
            </>
          }
          icon={<CheckCircle2 className="h-6 w-6" />}
          iconBgClass="bg-emerald-500/10"
          iconTextClass="text-emerald-500"
          isLoading={isLoading}
          description={`${memorizedPercentage}% of total`}
        />

        <StatCard
          title="Daily Memorized"
          value={
            <>
              {memorizedTodayCount}
              <span className="text-sm font-bold text-muted-foreground">
                / 50
              </span>
            </>
          }
          icon={<Target className="h-6 w-6" />}
          iconBgClass="bg-amber-500/10"
          iconTextClass="text-amber-500"
          isLoading={isLoading}
          description={
            memorizedTodayCount >= 50
              ? "Daily goal completed! 🔥"
              : `${50 - memorizedTodayCount} more words left today`
          }
        />

        <StatCard
          title="Writing Practice"
          value={writingCount}
          icon={<Languages className="h-6 w-6" />}
          iconBgClass="bg-blue-500/10"
          iconTextClass="text-blue-500"
          isLoading={isLoading}
          description="Sentence exercises"
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/40 pb-5">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search word or translation..."
              className="w-full rounded-xl border border-border bg-card/60 pl-10 pr-3.5 py-2 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-sm"
            />
          </div>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              type="button"
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all select-none cursor-pointer ${
                isFilterOpen ||
                dirFilter !== "all" ||
                memorizedFilter !== "all"
                  ? "bg-primary/10 border-primary/30 text-primary"
                  : "border-border bg-card/60 text-muted-foreground hover:text-foreground hover:bg-secondary/40"
              }`}
            >
              <Filter className="h-4 w-4" />
              <span>Filter & Actions</span>
              {(dirFilter !== "all" || memorizedFilter !== "all") && (
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              )}
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-200 ${
                  isFilterOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isFilterOpen && (
              <div className="absolute left-0 mt-2 z-50 w-72 rounded-2xl border border-border bg-card/95 p-4 shadow-xl backdrop-blur-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="space-y-1.5">
                  <span className="text-micro font-extrabold uppercase tracking-wider text-muted-foreground block select-none">
                    Language Direction
                  </span>
                  <div className="space-y-0.5">
                    {(
                      [
                        { id: "all", label: "All Directions" },
                        { id: "en-id", label: "English ➔ Indonesian" },
                        { id: "id-en", label: "Indonesian ➔ English" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDirFilter(opt.id)}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:bg-secondary/40 text-left cursor-pointer ${
                          dirFilter === opt.id
                            ? "text-primary bg-primary/10 font-bold"
                            : "text-foreground"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {dirFilter === opt.id && (
                          <Check className="h-3.5 w-3.5 text-primary stroke-[3]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-border/40" />

                <div className="space-y-1.5">
                  <span className="text-micro font-extrabold uppercase tracking-wider text-muted-foreground block select-none">
                    Status
                  </span>
                  <div className="space-y-0.5">
                    {(
                      [
                        { id: "all", label: "All Words" },
                        { id: "memorized", label: "Memorized / Hafal" },
                        { id: "unmemorized", label: "Learning / Belajar" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMemorizedFilter(opt.id)}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:bg-secondary/40 text-left cursor-pointer ${
                          memorizedFilter === opt.id
                            ? "text-primary bg-primary/10 font-bold"
                            : "text-foreground"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {memorizedFilter === opt.id && (
                          <Check className="h-3.5 w-3.5 text-primary stroke-[3]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-border/40" />

                <div className="space-y-1.5">
                  <span className="text-micro font-extrabold uppercase tracking-wider text-muted-foreground block select-none">
                    Study Assistant
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        revealAllTranslations()
                        setIsFilterOpen(false)
                      }}
                      className="px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-border hover:bg-secondary/40 text-muted-foreground hover:text-foreground transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" /> Reveal All
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        hideAllTranslations()
                        setIsFilterOpen(false)
                      }}
                      className="px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-border hover:bg-secondary/40 text-muted-foreground hover:text-foreground transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <EyeOff className="h-3.5 w-3.5" /> Hide All
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sidebar-primary px-4 py-2.5 text-xs font-semibold text-sidebar-primary-foreground shadow-sm transition-all hover:bg-sidebar-primary/90 hover:scale-[1.02] active:scale-95 self-start md:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? "Cancel Add" : "Add Vocabulary"}
        </button>
      </div>

      {showAddForm && (
        <VocabAddForm
          word={word}
          setWord={setWord}
          translation={translation}
          setTranslation={setTranslation}
          langDirection={langDirection}
          setLangDirection={setLangDirection}
          formError={formError}
          extraRows={extraRows}
          setExtraRows={setExtraRows}
          vocabCreatePending={vocabCreatePending}
          onSubmit={handleBatchSubmit}
          onCancel={() => {
            setShowAddForm(false)
            setExtraRows([])
          }}
        />
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <GridCardSkeleton key={idx} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="Error loading vocabulary logs. Please check database." />
      ) : filteredVocab.length === 0 || renderedCount === 0 ? (
        <EmptyState
          title="No vocabulary matches the search filters."
          description='Click "Add Vocabulary" to record new words.'
        />
      ) : (
        <div className="space-y-12 animate-in fade-in duration-250">
          {vocabByDirection.map(({ direction, label, grouped, count }) => {
            if (count === 0) return null

            return (
              <div key={direction} className="space-y-6">
                <div className="flex items-center gap-2 border-b border-border/40 pb-3">
                  <div
                    className={`h-2.5 w-2.5 rounded-full ${
                      direction === "id-en" ? "bg-amber-500" : "bg-blue-500"
                    }`}
                  />
                  <h3 className="text-sm font-bold text-foreground tracking-wide uppercase select-none">
                    {label}
                  </h3>
                  <span className="text-xs font-extrabold text-muted-foreground px-2 py-1 rounded-full bg-secondary/50 border border-border/50 select-none">
                    {count} words
                  </span>
                </div>

                <div className="space-y-8">
                  {grouped.map(({ letter, words }) => {
                    const groupKey = `${direction}-${letter}`
                    const isCollapsed = collapsedLetters[groupKey] === true

                    return (
                      <div key={letter} className="space-y-3">
                        <button
                          type="button"
                          onClick={() => toggleLetterCollapse(groupKey)}
                          className="w-full flex items-center justify-between p-3 bg-secondary/20 hover:bg-secondary/45 dark:bg-card/40 dark:hover:bg-card/60 border border-border/80 rounded-xl transition-all duration-200 select-none cursor-pointer text-left shadow-sm active:scale-[0.995]"
                        >
                          <div className="flex items-center gap-3">
                            <div className="inline-flex h-8 w-8 items-center justify-center text-xs font-extrabold bg-sidebar-primary text-sidebar-primary-foreground rounded-xl shadow-sm border border-white/5 uppercase select-none">
                              {letter}
                            </div>
                            <span className="text-xs font-bold text-muted-foreground">
                              {words.length}{" "}
                              {words.length === 1 ? "Word" : "Words"} logged
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${
                              isCollapsed ? "" : "rotate-180 text-primary"
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {!isCollapsed && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2, ease: "easeInOut" }}
                              className="overflow-hidden"
                            >
                              <div className="rounded-2xl border border-border bg-card/10 dark:bg-card/5 p-5 shadow-sm mt-1">
                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                  {words.map((vocab) => (
                                    <VocabCard
                                      key={vocab.id}
                                      vocab={vocab}
                                      isRevealed={
                                        Boolean(revealedTranslationIds[vocab.id])
                                      }
                                      onToggleMemorized={handleToggleMemorized}
                                      onDeleteVocabulary={
                                        handleDeleteVocabulary
                                      }
                                      onToggleRevealTranslation={
                                        toggleRevealTranslation
                                      }
                                    />
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
