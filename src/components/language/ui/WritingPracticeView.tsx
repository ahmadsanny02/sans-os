import React, { useEffect, useState } from "react"
import { VocabularyLog, WritingLog, GroupedWritingLog, Formula } from "@/hooks/useLanguage"
import {
  Plus,
  Trash2,
  Loader2,
  Search,
  AlertCircle,
  PencilLine,
  Check,
  Minus,
  BookOpen,
} from "lucide-react"
import { GridCardSkeleton } from "@/components/ui/Skeletons"
import { SearchableFormulaPicker } from "./SearchableFormulaPicker"
import { SearchableVocabPicker } from "./SearchableVocabPicker"
import { WritingHistoryList } from "./WritingHistoryList"

interface WritingPracticeViewProps {
  showWritingForm: boolean
  setShowWritingForm: (show: boolean) => void
  vocabList: VocabularyLog[]
  writingList: WritingLog[]
  isLoading: boolean
  isError: boolean
  practiceMode: "free" | "vocab" | "formula"
  setPracticeMode: (mode: "free" | "vocab" | "formula") => void
  activeHistoryTab: "vocab" | "free" | "formula"
  setActiveHistoryTab: (tab: "vocab" | "free" | "formula") => void
  searchQueryWriting: string
  setSearchQueryWriting: (q: string) => void
  selectedVocabId: string
  setSelectedVocabId: (id: string) => void
  searchVocabQuery: string
  setSearchVocabQuery: (q: string) => void
  showVocabDropdown: boolean
  setShowVocabDropdown: (show: boolean) => void
  selectedWritingFormulaId: string
  setSelectedWritingFormulaId: (id: string) => void
  searchWritingFormulaQuery: string
  setSearchWritingFormulaQuery: (q: string) => void
  showWritingFormulaDropdown: boolean
  setShowWritingFormulaDropdown: (show: boolean) => void
  filteredWritingFormulaList: Formula[]
  freeEnglish: string
  setFreeEnglish: (s: string) => void
  freeTranslation: string
  setFreeTranslation: (s: string) => void
  vocabEngPos: string
  setVocabEngPos: (s: string) => void
  vocabTransPos: string
  setVocabTransPos: (s: string) => void
  vocabEngNeg: string
  setVocabEngNeg: (s: string) => void
  vocabTransNeg: string
  setVocabTransNeg: (s: string) => void
  vocabEngInt: string
  setVocabEngInt: (s: string) => void
  vocabTransInt: string
  setVocabTransInt: (s: string) => void
  writingFormError: string | null
  handleAddWriting: (
    e: React.FormEvent,
    formData?: {
      freeEnglish?: string
      freeTranslation?: string
      vocabEngPos?: string
      vocabTransPos?: string
      vocabEngNeg?: string
      vocabTransNeg?: string
      vocabEngInt?: string
      vocabTransInt?: string
      vocabFormula?: string
      extraRows?: Array<{
        id?: string
        freeEnglish?: string
        freeTranslation?: string
        vocabId?: string
        vocabQuery?: string
        vocabEngPos?: string
        vocabTransPos?: string
        vocabEngNeg?: string
        vocabTransNeg?: string
        vocabEngInt?: string
        vocabTransInt?: string
      }>
    }
  ) => Promise<void>
  handleDeleteWriting: (id: string) => Promise<void>
  handleSelectVocab: (id: string, word: string) => void
  filteredVocabList: VocabularyLog[]
  vocabWritingLogs: GroupedWritingLog[]
  formulaWritingLogs: WritingLog[]
  freeWritingLogs: WritingLog[]
  filteredGroupedHistory: GroupedWritingLog[]
  filteredFormulaHistory: WritingLog[]
  filteredFreeHistory: WritingLog[]
  writingCreatePending: boolean
  writingDeletePending: boolean
}

export function WritingPracticeView({
  showWritingForm,
  setShowWritingForm,
  vocabList,
  isLoading,
  isError,
  practiceMode,
  setPracticeMode,
  activeHistoryTab,
  setActiveHistoryTab,
  searchQueryWriting,
  setSearchQueryWriting,
  selectedVocabId,
  setSelectedVocabId,
  searchVocabQuery,
  setSearchVocabQuery,
  showVocabDropdown,
  setShowVocabDropdown,
  selectedWritingFormulaId,
  setSelectedWritingFormulaId,
  searchWritingFormulaQuery,
  setSearchWritingFormulaQuery,
  showWritingFormulaDropdown,
  setShowWritingFormulaDropdown,
  filteredWritingFormulaList,
  writingFormError,
  handleAddWriting,
  handleDeleteWriting,
  handleSelectVocab,
  filteredVocabList,
  vocabWritingLogs,
  formulaWritingLogs,
  freeWritingLogs,
  filteredGroupedHistory,
  filteredFormulaHistory,
  filteredFreeHistory,
  writingCreatePending,
  writingDeletePending,
}: WritingPracticeViewProps) {
  const [localFreeEnglish, setLocalFreeEnglish] = useState("")
  const [localFreeTranslation, setLocalFreeTranslation] = useState("")
  const [localVocabEngPos, setLocalVocabEngPos] = useState("")
  const [localVocabTransPos, setLocalVocabTransPos] = useState("")
  const [localVocabEngNeg, setLocalVocabEngNeg] = useState("")
  const [localVocabTransNeg, setLocalVocabTransNeg] = useState("")
  const [localVocabEngInt, setLocalVocabEngInt] = useState("")
  const [localVocabTransInt, setLocalVocabTransInt] = useState("")
  const [localVocabFormula, setLocalVocabFormula] = useState("")

  // Reset local form values when form closes
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!showWritingForm) {
      setLocalFreeEnglish("")
      setLocalFreeTranslation("")
      setLocalVocabEngPos("")
      setLocalVocabTransPos("")
      setLocalVocabEngNeg("")
      setLocalVocabTransNeg("")
      setLocalVocabEngInt("")
      setLocalVocabTransInt("")
      setLocalVocabFormula("")
      setSelectedVocabId("")
      setSearchVocabQuery("")
      setSelectedWritingFormulaId("")
      setSearchWritingFormulaQuery("")
    }
  }, [showWritingForm, setSelectedVocabId, setSearchVocabQuery, setSelectedWritingFormulaId, setSearchWritingFormulaQuery])
  /* eslint-enable react-hooks/set-state-in-effect */

  // Optional multi-item batch creation state for writing practice
  const [extraWritingRows, setExtraWritingRows] = useState<Array<{
    id: string
    freeEnglish: string
    freeTranslation: string
    vocabId: string
    vocabQuery: string
    showDropdown?: boolean
    vocabEngPos: string
    vocabTransPos: string
    vocabEngNeg: string
    vocabTransNeg: string
    vocabEngInt: string
    vocabTransInt: string
  }>>([])

  const handleWritingBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await handleAddWriting(e, {
      freeEnglish: localFreeEnglish,
      freeTranslation: localFreeTranslation,
      vocabEngPos: localVocabEngPos,
      vocabTransPos: localVocabTransPos,
      vocabEngNeg: localVocabEngNeg,
      vocabTransNeg: localVocabTransNeg,
      vocabEngInt: localVocabEngInt,
      vocabTransInt: localVocabTransInt,
      vocabFormula: localVocabFormula,
      extraRows: extraWritingRows,
    })
    setExtraWritingRows([])
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Header Row (Tabs, Search, and Toggle Form Button) */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-border/40 pb-5 select-none">
        <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-2xl">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQueryWriting}
              onChange={(e) => setSearchQueryWriting(e.target.value)}
              placeholder={
                activeHistoryTab === "vocab"
                  ? "Search sentences or vocabulary word..."
                  : activeHistoryTab === "formula"
                  ? "Search formula or vocabulary word..."
                  : "Search free writing sentences..."
              }
              className="w-full rounded-xl border border-border/60 bg-card/40 pl-9 pr-3 py-2 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>
          
          {/* History Category Selector */}
          <div className="flex items-center gap-1 p-1 bg-secondary/35 border border-border/40 rounded-xl overflow-x-auto no-scrollbar w-full sm:w-auto shrink-0 select-none">
            <button
              onClick={() => {
                setActiveHistoryTab("vocab")
                setSearchQueryWriting("")
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ${
                activeHistoryTab === "vocab"
                  ? "bg-primary text-primary-foreground shadow-glass shadow-glow font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" /> Vocab ({vocabWritingLogs.length})
            </button>
            <button
              onClick={() => {
                setActiveHistoryTab("formula")
                setSearchQueryWriting("")
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ${
                activeHistoryTab === "formula"
                  ? "bg-primary text-primary-foreground shadow-glass shadow-glow font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <PencilLine className="h-3.5 w-3.5" /> Formula ({formulaWritingLogs.length})
            </button>
            <button
              onClick={() => {
                setActiveHistoryTab("free")
                setSearchQueryWriting("")
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ${
                activeHistoryTab === "free"
                  ? "bg-primary text-primary-foreground shadow-glass shadow-glow font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <PencilLine className="h-3.5 w-3.5" /> Free ({freeWritingLogs.length})
            </button>
          </div>
        </div>

        {/* Toggle Form Button */}
        <button
          onClick={() => setShowWritingForm(!showWritingForm)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 self-start md:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {showWritingForm ? "Cancel Add" : "Add Writing"}
        </button>
      </div>

      {/* 2. Form Workspace (Only displays if showWritingForm is true) */}
      {showWritingForm && (
        <div className="bento-card !overflow-visible p-5 animate-in slide-in-from-top-4 duration-200">
          <div className="flex items-center gap-2 mb-4">
            <PencilLine className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-bold text-foreground">New Writing Practice</h3>
          </div>

          {/* Practice Mode Selector Toggle */}
          <div className="flex gap-2 p-1 bg-secondary/30 rounded-xl mb-5 border border-border/30 select-none max-w-md">
            <button
              type="button"
              onClick={() => setPracticeMode("free")}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                practiceMode === "free"
                  ? "bg-primary text-primary-foreground shadow-glass shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Free Writing
            </button>
            <button
              type="button"
              onClick={() => {
                setPracticeMode("vocab")
                setSelectedVocabId("")
                setSearchVocabQuery("")
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                practiceMode === "vocab"
                  ? "bg-primary text-primary-foreground shadow-glass shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Vocab-Based
            </button>
            <button
              type="button"
              onClick={() => {
                setPracticeMode("formula")
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                practiceMode === "formula"
                  ? "bg-primary text-primary-foreground shadow-glass shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Formula-Based
            </button>
          </div>

          <form onSubmit={handleWritingBatchSubmit} className="space-y-4">
            {practiceMode === "formula" && (
              <div className="space-y-4 border-b border-border/40 pb-4 animate-in fade-in duration-200">
                <div className="grid gap-4 sm:grid-cols-2">
                  <SearchableFormulaPicker
                    query={searchWritingFormulaQuery}
                    onQueryChange={setSearchWritingFormulaQuery}
                    selectedId={selectedWritingFormulaId}
                    onSelect={(f) => {
                      setSelectedWritingFormulaId(f.id)
                      setSearchWritingFormulaQuery(`${f.name} (${f.formula})`)
                    }}
                    onClearSelection={() => setSelectedWritingFormulaId("")}
                    isOpen={showWritingFormulaDropdown}
                    setIsOpen={setShowWritingFormulaDropdown}
                    formulas={filteredWritingFormulaList}
                  />

                  <SearchableVocabPicker
                    label="Select Word (Optional)"
                    optional={true}
                    emptyMessage="No vocabulary found. You can still save practice with just the formula."
                    query={searchVocabQuery}
                    onQueryChange={setSearchVocabQuery}
                    selectedId={selectedVocabId}
                    onSelect={handleSelectVocab}
                    onClearSelection={() => setSelectedVocabId("")}
                    isOpen={showVocabDropdown}
                    setIsOpen={setShowVocabDropdown}
                    totalVocabCount={vocabList.length}
                    filteredVocabList={filteredVocabList}
                  />
                </div>
              </div>
            )}

            {practiceMode === "vocab" && (
              <div className="space-y-4 border-b border-border/40 pb-4 animate-in fade-in duration-200">
                <div className="max-w-md">
                  <SearchableVocabPicker
                    label="Search & Select Word *"
                    optional={false}
                    emptyMessage="No vocabulary found. Add vocabulary in the first tab first."
                    query={searchVocabQuery}
                    onQueryChange={setSearchVocabQuery}
                    selectedId={selectedVocabId}
                    onSelect={handleSelectVocab}
                    onClearSelection={() => setSelectedVocabId("")}
                    isOpen={showVocabDropdown}
                    setIsOpen={setShowVocabDropdown}
                    totalVocabCount={vocabList.length}
                    filteredVocabList={filteredVocabList}
                  />
                </div>
              </div>
            )}

            {/* FREE & FORMULA WRITING INPUTS */}
            {practiceMode === "free" || practiceMode === "formula" ? (
              <div className="grid gap-4 sm:grid-cols-2 animate-in fade-in duration-200">
                <div className="space-y-1.5">
                  <label htmlFor="freeEnglish" className="text-xs font-bold text-muted-foreground">
                    English Sentence *
                  </label>
                  <textarea
                    id="freeEnglish"
                    rows={3}
                    required
                    value={localFreeEnglish}
                    onChange={(e) => setLocalFreeEnglish(e.target.value)}
                    placeholder={
                      practiceMode === "formula"
                        ? "Type your English sentence practice matching the selected formula here..."
                        : "Type your English sentence practice here..."
                    }
                    className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="freeTranslation" className="text-xs font-bold text-muted-foreground">
                    Indonesian Translation *
                  </label>
                  <textarea
                    id="freeTranslation"
                    rows={3}
                    required
                    value={localFreeTranslation}
                    onChange={(e) => setLocalFreeTranslation(e.target.value)}
                    placeholder="Indonesian translation..."
                    className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none leading-relaxed"
                  />
                </div>
              </div>
            ) : (
              /* VOCAB BASED THREE-SENTENCE INPUTS */
              <div className="grid gap-4 sm:grid-cols-3 animate-in fade-in duration-200">
                
                {/* Positive (+) Sentence Pair */}
                <div className="space-y-2.5 border-l-2 border-emerald-500 pl-3">
                  <div className="flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-500">
                      1. Positive Sentence (+)
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      required
                      value={localVocabEngPos}
                      onChange={(e) => setLocalVocabEngPos(e.target.value)}
                      placeholder="English positive sentence..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                    <input
                      type="text"
                      required
                      value={localVocabTransPos}
                      onChange={(e) => setLocalVocabTransPos(e.target.value)}
                      placeholder="Indonesian translation..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                  </div>
                </div>

                {/* Negative (-) Sentence Pair */}
                <div className="space-y-2.5 border-l-2 border-rose-500 pl-3">
                  <div className="flex items-center gap-1">
                    <Minus className="h-3.5 w-3.5 text-rose-500" />
                    <span className="text-xs font-extrabold uppercase tracking-wide text-rose-500">
                      2. Negative Sentence (-)
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      required
                      value={localVocabEngNeg}
                      onChange={(e) => setLocalVocabEngNeg(e.target.value)}
                      placeholder="English negative sentence..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                    <input
                      type="text"
                      required
                      value={localVocabTransNeg}
                      onChange={(e) => setLocalVocabTransNeg(e.target.value)}
                      placeholder="Indonesian translation..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                  </div>
                </div>

                {/* Interrogative (?) Sentence Pair */}
                <div className="space-y-2.5 border-l-2 border-primary pl-3">
                  <div className="flex items-center gap-1">
                    <span className="h-3.5 w-3.5 text-primary font-extrabold text-xs">?</span>
                    <span className="text-xs font-extrabold uppercase tracking-wide text-primary">
                      3. Interrogative Sentence (?)
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      required
                      value={localVocabEngInt}
                      onChange={(e) => setLocalVocabEngInt(e.target.value)}
                      placeholder="English question sentence..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                    <input
                      type="text"
                      required
                      value={localVocabTransInt}
                      onChange={(e) => setLocalVocabTransInt(e.target.value)}
                      placeholder="Indonesian translation..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                  </div>
                </div>

              </div>
            )}

            {/* Extra Sentence Practice Rows (Optional Multi-Item Batch Creation) */}
            {extraWritingRows.map((row, idx) => (
              <div key={row.id} className="pt-3 border-t border-dashed border-border/40 relative space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-muted-foreground">
                    Sentence Practice #{idx + 2}
                  </span>
                  <button
                    type="button"
                    onClick={() => setExtraWritingRows(extraWritingRows.filter((r) => r.id !== row.id))}
                    className="p-1 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 transition-all shrink-0 cursor-pointer text-xs flex items-center gap-1"
                    title="Remove practice row"
                  >
                    <Plus className="h-3.5 w-3.5 rotate-45" /> Remove
                  </button>
                </div>

                {practiceMode === "vocab" ? (
                  <div className="space-y-3">
                    {/* Search & Select Word for Practice #{idx + 2} */}
                    <div className="space-y-1 relative max-w-md">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-muted-foreground">
                          Select Word for Practice #{idx + 2} (Optional)
                        </label>
                        {row.vocabId && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...extraWritingRows]
                              updated[idx] = { ...updated[idx], vocabId: "" }
                              updated[idx] = { ...updated[idx], vocabQuery: "" }
                              setExtraWritingRows(updated)
                            }}
                            className="text-xs text-destructive hover:underline font-semibold cursor-pointer"
                          >
                            Use Main Word
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={row.vocabQuery}
                          onFocus={() => {
                            const updated = [...extraWritingRows]
                            updated[idx] = { ...updated[idx], showDropdown: true }
                            setExtraWritingRows(updated)
                          }}
                          onChange={(e) => {
                            const updated = [...extraWritingRows]
                            updated[idx] = { ...updated[idx], vocabQuery: e.target.value }
                            updated[idx] = { ...updated[idx], vocabId: "" }
                            updated[idx] = { ...updated[idx], showDropdown: true }
                            setExtraWritingRows(updated)
                          }}
                          placeholder="Type to search word (defaults to main selected word)..."
                          className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                        />
                        {row.vocabId && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="Word Selected" />
                        )}
                      </div>

                      {row.showDropdown && (
                        <div className="absolute z-30 w-full mt-1 max-h-40 overflow-y-auto rounded-xl border border-border/40 bg-popover text-popover-foreground shadow-md outline-none animate-in fade-in duration-150">
                          {vocabList.filter(v => 
                            !row.vocabQuery.trim() || 
                            v.word.toLowerCase().includes(row.vocabQuery.toLowerCase()) || 
                            v.translation.toLowerCase().includes(row.vocabQuery.toLowerCase())
                          ).length === 0 ? (
                            <div className="px-3 py-2 text-xs text-muted-foreground">No matching vocabulary found</div>
                          ) : (
                            vocabList.filter(v => 
                              !row.vocabQuery.trim() || 
                              v.word.toLowerCase().includes(row.vocabQuery.toLowerCase()) || 
                              v.translation.toLowerCase().includes(row.vocabQuery.toLowerCase())
                            ).map((v) => (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => {
                                  const updated = [...extraWritingRows]
                                  updated[idx] = { ...updated[idx], vocabId: v.id }
                                  updated[idx] = { ...updated[idx], vocabQuery: v.word }
                                  updated[idx] = { ...updated[idx], showDropdown: false }
                                  setExtraWritingRows(updated)
                                }}
                                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-accent hover:text-accent-foreground transition-colors flex items-center justify-between cursor-pointer ${
                                  row.vocabId === v.id ? "bg-accent/40 font-bold" : ""
                                }`}
                              >
                                <span>{v.word}</span>
                                <span className="text-xs text-muted-foreground italic max-w-[120px] truncate">{v.translation}</span>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 animate-in fade-in duration-200">
                      {/* Positive (+) Sentence Pair */}
                      <div className="space-y-2.5 border-l-2 border-emerald-500 pl-3">
                        <div className="flex items-center gap-1">
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-500">
                            1. Positive Sentence (+)
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            required
                            value={row.vocabEngPos}
                            onChange={(e) => {
                              const updated = [...extraWritingRows]
                              updated[idx] = { ...updated[idx], vocabEngPos: e.target.value }
                              setExtraWritingRows(updated)
                            }}
                            placeholder="English positive sentence..."
                            className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                          />
                          <input
                            type="text"
                            required
                            value={row.vocabTransPos}
                            onChange={(e) => {
                              const updated = [...extraWritingRows]
                              updated[idx] = { ...updated[idx], vocabTransPos: e.target.value }
                              setExtraWritingRows(updated)
                            }}
                            placeholder="Indonesian translation..."
                            className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                          />
                        </div>
                      </div>

                      {/* Negative (-) Sentence Pair */}
                      <div className="space-y-2.5 border-l-2 border-rose-500 pl-3">
                        <div className="flex items-center gap-1">
                          <Minus className="h-3.5 w-3.5 text-rose-500" />
                          <span className="text-xs font-extrabold uppercase tracking-wide text-rose-500">
                            2. Negative Sentence (-)
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            required
                            value={row.vocabEngNeg}
                            onChange={(e) => {
                              const updated = [...extraWritingRows]
                              updated[idx] = { ...updated[idx], vocabEngNeg: e.target.value }
                              setExtraWritingRows(updated)
                            }}
                            placeholder="English negative sentence..."
                            className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                          />
                          <input
                            type="text"
                            required
                            value={row.vocabTransNeg}
                            onChange={(e) => {
                              const updated = [...extraWritingRows]
                              updated[idx] = { ...updated[idx], vocabTransNeg: e.target.value }
                              setExtraWritingRows(updated)
                            }}
                            placeholder="Indonesian translation..."
                            className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                          />
                        </div>
                      </div>

                      {/* Interrogative (?) Sentence Pair */}
                      <div className="space-y-2.5 border-l-2 border-primary pl-3">
                        <div className="flex items-center gap-1">
                          <span className="h-3.5 w-3.5 text-primary font-extrabold text-xs">?</span>
                          <span className="text-xs font-extrabold uppercase tracking-wide text-primary">
                            3. Interrogative Sentence (?)
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            required
                            value={row.vocabEngInt}
                            onChange={(e) => {
                              const updated = [...extraWritingRows]
                              updated[idx] = { ...updated[idx], vocabEngInt: e.target.value }
                              setExtraWritingRows(updated)
                            }}
                            placeholder="English question sentence..."
                            className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                          />
                          <input
                            type="text"
                            required
                            value={row.vocabTransInt}
                            onChange={(e) => {
                              const updated = [...extraWritingRows]
                              updated[idx] = { ...updated[idx], vocabTransInt: e.target.value }
                              setExtraWritingRows(updated)
                            }}
                            placeholder="Indonesian translation..."
                            className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-muted-foreground">
                        English Sentence #{idx + 2} *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={row.freeEnglish}
                        onChange={(e) => {
                          const updated = [...extraWritingRows]
                          updated[idx] = { ...updated[idx], freeEnglish: e.target.value }
                          setExtraWritingRows(updated)
                        }}
                        placeholder="English sentence..."
                        className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-muted-foreground">
                        Indonesian Translation #{idx + 2} *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={row.freeTranslation}
                        onChange={(e) => {
                          const updated = [...extraWritingRows]
                          updated[idx] = { ...updated[idx], freeTranslation: e.target.value }
                          setExtraWritingRows(updated)
                        }}
                        placeholder="Indonesian translation..."
                        className="w-full rounded-xl border border-border/60 bg-background px-3.5 py-2 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* + Add Another Sentence Practice Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() =>
                  setExtraWritingRows([
                    ...extraWritingRows,
                    {
                      id: Math.random().toString(),
                      freeEnglish: "",
                      freeTranslation: "",
                      vocabId: "",
                      vocabQuery: "",
                      vocabEngPos: "",
                      vocabTransPos: "",
                      vocabEngNeg: "",
                      vocabTransNeg: "",
                      vocabEngInt: "",
                      vocabTransInt: "",
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>+ Add Another Sentence Practice</span>
              </button>
            </div>

            {writingFormError && (
              <p className="text-xs text-destructive flex items-center gap-1 font-semibold animate-in slide-in-from-top-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {writingFormError}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-border/40 pt-3">
              <button
                type="button"
                onClick={() => setShowWritingForm(false)}
                className="rounded-xl border border-border/40 px-3.5 py-1.5 text-xs font-semibold text-foreground hover:bg-accent transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  writingCreatePending ||
                  (practiceMode === "vocab" && (!selectedVocabId || vocabList.length === 0)) ||
                  (practiceMode === "formula" && !selectedWritingFormulaId)
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {writingCreatePending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : extraWritingRows.length > 0 ? (
                  `Save ${extraWritingRows.length + 1} Practices`
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Save Practice
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. History Feed (Flows 1-column full-width) */}
      <div className="space-y-4 w-full">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <GridCardSkeleton key={idx} />
            ))}
          </div>
        ) : isError ? (
          <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 text-sm font-semibold text-destructive">
            <AlertCircle className="h-6 w-6" />
            <span>Error loading writing logs. Please check database.</span>
          </div>
        ) : (
          <WritingHistoryList
            activeTab={activeHistoryTab}
            searchQuery={searchQueryWriting}
            groupedHistory={filteredGroupedHistory}
            formulaHistory={filteredFormulaHistory}
            freeHistory={filteredFreeHistory}
            deletePending={writingDeletePending}
            onDelete={handleDeleteWriting}
          />
        )}
      </div>

    </div>
  )
}
