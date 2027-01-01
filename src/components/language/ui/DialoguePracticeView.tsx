import React, { useEffect, useState } from "react"
import { VocabularyLog, DialogueLog, Formula } from "@/hooks/useLanguage"
import {
  Plus,
  Trash2,
  Loader2,
  Search,
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  MessageSquare,
} from "lucide-react"
import { GridCardSkeleton } from "@/components/ui/Skeletons"
import { SearchableFormulaPicker } from "./SearchableFormulaPicker"
import { SearchableVocabPicker } from "./SearchableVocabPicker"
import { DialogueHistoryList } from "./DialogueHistoryList"

interface DialoguePracticeViewProps {
  vocabList: VocabularyLog[]
  dialogueList: DialogueLog[]
  isLoading: boolean
  isError: boolean
  showDialogueForm: boolean
  setShowDialogueForm: (show: boolean) => void
  dialoguePracticeMode: "vocab" | "formula"
  setDialoguePracticeMode: (mode: "vocab" | "formula") => void
  dialogueActiveHistoryTab: "vocab" | "formula"
  setDialogueActiveHistoryTab: (tab: "vocab" | "formula") => void
  searchQueryDialogue: string
  setSearchQueryDialogue: (q: string) => void
  selectedDialogueVocabId: string
  setSelectedDialogueVocabId: (id: string) => void
  searchDialogueVocabQuery: string
  setSearchDialogueVocabQuery: (q: string) => void
  showDialogueVocabDropdown: boolean
  setShowDialogueVocabDropdown: (show: boolean) => void
  selectedDialogueFormulaId: string
  setSelectedDialogueFormulaId: (id: string) => void
  searchDialogueFormulaQuery: string
  setSearchDialogueFormulaQuery: (q: string) => void
  showDialogueFormulaDropdown: boolean
  setShowDialogueFormulaDropdown: (show: boolean) => void
  filteredDialogueFormulaList: Formula[]
  dialogueEngQ: string
  setDialogueEngQ: (s: string) => void
  dialogueTransQ: string
  setDialogueTransQ: (s: string) => void
  dialogueEngA: string
  setDialogueEngA: (s: string) => void
  dialogueTransA: string
  setDialogueTransA: (s: string) => void
  dialogueFormula: string
  setDialogueFormula: (s: string) => void
  dialogueFormError: string | null
  revealedDialogueTranslationIds: Record<string, boolean>
  handleSelectDialogueVocab: (id: string, word: string) => void
  handleAddDialogue: (
    e: React.FormEvent,
    formData?: {
      dialogueEngQ?: string
      dialogueTransQ?: string
      dialogueEngA?: string
      dialogueTransA?: string
      dialogueFormula?: string
      extraRows?: Array<{
        id?: string
        dialogueEngQ: string
        dialogueTransQ: string
        dialogueEngA: string
        dialogueTransA: string
      }>
    }
  ) => Promise<void>
  handleDeleteDialogue: (id: string, wordStr: string) => Promise<void>
  toggleDialogueTranslation: (id: string) => void
  revealAllDialogueTranslations: () => void
  hideAllDialogueTranslations: () => void
  filteredDialogueVocabList: VocabularyLog[]
  vocabDialogueLogs: DialogueLog[]
  formulaDialogueLogs: DialogueLog[]
  filteredVocabDialogueHistory: DialogueLog[]
  filteredFormulaDialogueHistory: DialogueLog[]
  dialogueCreatePending: boolean
  dialogueDeletePending: boolean
}

export function DialoguePracticeView({
  vocabList,
  isLoading,
  isError,
  showDialogueForm,
  setShowDialogueForm,
  dialoguePracticeMode,
  setDialoguePracticeMode,
  dialogueActiveHistoryTab,
  setDialogueActiveHistoryTab,
  searchQueryDialogue,
  setSearchQueryDialogue,
  selectedDialogueVocabId,
  setSelectedDialogueVocabId,
  searchDialogueVocabQuery,
  setSearchDialogueVocabQuery,
  showDialogueVocabDropdown,
  setShowDialogueVocabDropdown,
  selectedDialogueFormulaId,
  setSelectedDialogueFormulaId,
  searchDialogueFormulaQuery,
  setSearchDialogueFormulaQuery,
  showDialogueFormulaDropdown,
  setShowDialogueFormulaDropdown,
  filteredDialogueFormulaList,
  dialogueFormError,
  revealedDialogueTranslationIds,
  handleSelectDialogueVocab,
  handleAddDialogue,
  handleDeleteDialogue,
  toggleDialogueTranslation,
  revealAllDialogueTranslations,
  hideAllDialogueTranslations,
  filteredDialogueVocabList,
  vocabDialogueLogs,
  formulaDialogueLogs,
  filteredVocabDialogueHistory,
  filteredFormulaDialogueHistory,
  dialogueCreatePending,
  dialogueDeletePending,
}: DialoguePracticeViewProps) {
  const [localDialogueEngQ, setLocalDialogueEngQ] = useState("")
  const [localDialogueTransQ, setLocalDialogueTransQ] = useState("")
  const [localDialogueEngA, setLocalDialogueEngA] = useState("")
  const [localDialogueTransA, setLocalDialogueTransA] = useState("")
  const [localDialogueFormula, setLocalDialogueFormula] = useState("")

  // Reset local form values when form closes
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!showDialogueForm) {
      setLocalDialogueEngQ("")
      setLocalDialogueTransQ("")
      setLocalDialogueEngA("")
      setLocalDialogueTransA("")
      setLocalDialogueFormula("")
      setSelectedDialogueFormulaId("")
      setSearchDialogueFormulaQuery("")
      setSelectedDialogueVocabId("")
      setSearchDialogueVocabQuery("")
    }
  }, [showDialogueForm, setSelectedDialogueFormulaId, setSearchDialogueFormulaQuery, setSelectedDialogueVocabId, setSearchDialogueVocabQuery])
  /* eslint-enable react-hooks/set-state-in-effect */

  // Optional multi-item batch creation state for dialogue practice
  const [extraDialogueRows, setExtraDialogueRows] = useState<Array<{
    id: string
    dialogueEngQ: string
    dialogueTransQ: string
    dialogueEngA: string
    dialogueTransA: string
  }>>([])

  const handleDialogueBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await handleAddDialogue(e, {
      dialogueEngQ: localDialogueEngQ,
      dialogueTransQ: localDialogueTransQ,
      dialogueEngA: localDialogueEngA,
      dialogueTransA: localDialogueTransA,
      dialogueFormula: localDialogueFormula,
      extraRows: extraDialogueRows,
    })
    setExtraDialogueRows([])
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Header Row (Reveal helper, Search, and Toggle Add button) */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-border/40 pb-5 select-none">
        <div className="flex flex-col md:flex-row gap-3 flex-1 max-w-4xl">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground" />
            <input
              type="text"
              value={searchQueryDialogue}
              onChange={(e) => setSearchQueryDialogue(e.target.value)}
              placeholder={
                dialogueActiveHistoryTab === "vocab"
                  ? "Search by vocabulary word or sentences..."
                  : "Search by formula or sentences..."
              }
              className="w-full rounded-xl border border-border/60 bg-card/40 pl-10 pr-4 py-2 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          {/* History Category Selector */}
          <div className="flex gap-1.5 p-0.5 bg-secondary/35 border border-border/30 rounded-xl select-none shrink-0 self-start md:self-auto">
            <button
              onClick={() => {
                setDialogueActiveHistoryTab("vocab")
                setSearchQueryDialogue("")
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                dialogueActiveHistoryTab === "vocab"
                  ? "bg-primary text-primary-foreground shadow-glass shadow-glow font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" /> Vocab-Based ({vocabDialogueLogs.length})
            </button>
            <button
              onClick={() => {
                setDialogueActiveHistoryTab("formula")
                setSearchQueryDialogue("")
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                dialogueActiveHistoryTab === "formula"
                  ? "bg-primary text-primary-foreground shadow-glass shadow-glow font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" /> Formula-Based ({formulaDialogueLogs.length})
            </button>
          </div>

          {/* Study Reveal Actions */}
          <div className="flex items-center gap-1.5 bg-secondary/35 border border-border/30 p-1 rounded-xl shrink-0 self-start md:self-auto select-none">
            <button
              onClick={revealAllDialogueTranslations}
              className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-background text-muted-foreground hover:text-foreground transition-all flex items-center gap-1 cursor-pointer"
              title="Reveal all dialogue translations"
            >
              <Eye className="h-3.5 w-3.5" /> Reveal All
            </button>
            <button
              onClick={hideAllDialogueTranslations}
              className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-background text-muted-foreground hover:text-foreground transition-all flex items-center gap-1 cursor-pointer"
              title="Hide all dialogue translations"
            >
              <EyeOff className="h-3.5 w-3.5" /> Hide All
            </button>
          </div>
        </div>

        {/* Toggle Dialogue Form Button */}
        <button
          onClick={() => setShowDialogueForm(!showDialogueForm)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 hover:scale-[1.02] active:scale-95 self-start lg:self-auto"
        >
          <Plus className="h-4 w-4" />
          {showDialogueForm ? "Cancel Add" : "Add Dialogue"}
        </button>
      </div>

      {/* 2. Dialogue Form Card (Only visible if showDialogueForm is true) */}
      {showDialogueForm && (
        <div className="bento-card !overflow-visible p-5 animate-in slide-in-from-top-4 duration-200">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-bold text-foreground">Add Conversation</h3>
          </div>

          <form onSubmit={handleDialogueBatchSubmit} className="space-y-4">
            {/* Practice Mode Selector Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-secondary/30 rounded-xl mb-5 border border-border/30 select-none max-w-sm">
              <button
                type="button"
                onClick={() => setDialoguePracticeMode("vocab")}
                className={`py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  dialoguePracticeMode === "vocab"
                    ? "bg-primary text-primary-foreground shadow-glass shadow-glow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Vocab-Based
              </button>
              <button
                type="button"
                onClick={() => setDialoguePracticeMode("formula")}
                className={`py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                  dialoguePracticeMode === "formula"
                    ? "bg-primary text-primary-foreground shadow-glass shadow-glow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Formula-Based
              </button>
            </div>

            {dialoguePracticeMode === "formula" && (
              <div className="space-y-4 border-b border-border/40 pb-4 animate-in fade-in duration-200">
                <div className="grid gap-4 sm:grid-cols-2">
                  <SearchableFormulaPicker
                    query={searchDialogueFormulaQuery}
                    onQueryChange={setSearchDialogueFormulaQuery}
                    selectedId={selectedDialogueFormulaId}
                    onSelect={(f) => {
                      setSelectedDialogueFormulaId(f.id)
                      setSearchDialogueFormulaQuery(`${f.name} (${f.formula})`)
                    }}
                    onClearSelection={() => setSelectedDialogueFormulaId("")}
                    isOpen={showDialogueFormulaDropdown}
                    setIsOpen={setShowDialogueFormulaDropdown}
                    formulas={filteredDialogueFormulaList}
                  />

                  <SearchableVocabPicker
                    label="Select Word (Optional)"
                    optional={true}
                    emptyMessage="No vocabulary found. You can still save dialogue with just the formula."
                    query={searchDialogueVocabQuery}
                    onQueryChange={setSearchDialogueVocabQuery}
                    selectedId={selectedDialogueVocabId}
                    onSelect={handleSelectDialogueVocab}
                    onClearSelection={() => setSelectedDialogueVocabId("")}
                    isOpen={showDialogueVocabDropdown}
                    setIsOpen={setShowDialogueVocabDropdown}
                    totalVocabCount={vocabList.length}
                    filteredVocabList={filteredDialogueVocabList}
                  />
                </div>
              </div>
            )}

            {dialoguePracticeMode === "vocab" && (
              <div className="max-w-md">
                <SearchableVocabPicker
                  label="Search & Select Vocabulary Word *"
                  optional={false}
                  emptyMessage="No vocabulary found. Please register vocabulary logs first."
                  query={searchDialogueVocabQuery}
                  onQueryChange={setSearchDialogueVocabQuery}
                  selectedId={selectedDialogueVocabId}
                  onSelect={handleSelectDialogueVocab}
                  onClearSelection={() => setSelectedDialogueVocabId("")}
                  isOpen={showDialogueVocabDropdown}
                  setIsOpen={setShowDialogueVocabDropdown}
                  totalVocabCount={vocabList.length}
                  filteredVocabList={filteredDialogueVocabList}
                />
              </div>
            )}

            {/* English & Translation inputs wrapper */}
            <div className="grid gap-6 sm:grid-cols-2">
              
              {/* USER A: Question Form Inputs */}
              <div className="space-y-3 border-l-2 border-primary pl-3.5 py-1">
                <div className="flex items-center gap-1.5">
                  <span className="h-4 w-4 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                    Q
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    User A (Question)
                  </span>
                </div>
                
                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    value={localDialogueEngQ}
                    onChange={(e) => setLocalDialogueEngQ(e.target.value)}
                    placeholder="English question (e.g., What are you doing?)"
                    className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                  <input
                    type="text"
                    required
                    value={localDialogueTransQ}
                    onChange={(e) => setLocalDialogueTransQ(e.target.value)}
                    placeholder="Indonesian translation (e.g., Apa yang sedang kamu lakukan?)"
                    className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                </div>
              </div>

              {/* USER B: Answer Form Inputs */}
              <div className="space-y-3 border-l-2 border-emerald-500 pl-3.5 py-1">
                <div className="flex items-center gap-1.5">
                  <span className="h-4 w-4 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xs font-bold">
                    A
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                    User B (Answer)
                  </span>
                </div>
                
                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    value={localDialogueEngA}
                    onChange={(e) => setLocalDialogueEngA(e.target.value)}
                    placeholder="English answer (e.g., I am reading a book.)"
                    className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                  <input
                    type="text"
                    required
                    value={localDialogueTransA}
                    onChange={(e) => setLocalDialogueTransA(e.target.value)}
                    placeholder="Indonesian translation (e.g., Saya sedang membaca buku.)"
                    className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                </div>
              </div>

            </div>

            {/* Extra Conversation Rows (Optional Multi-Item Batch Creation) */}
            {extraDialogueRows.map((row, idx) => (
              <div key={row.id} className="pt-3 border-t border-dashed border-border/40 relative space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-muted-foreground">
                    Conversation #{idx + 2}
                  </span>
                  <button
                    type="button"
                    onClick={() => setExtraDialogueRows(extraDialogueRows.filter((r) => r.id !== row.id))}
                    className="p-1 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 transition-all shrink-0 cursor-pointer text-xs flex items-center gap-1"
                    title="Remove conversation row"
                  >
                    <Plus className="h-3.5 w-3.5 rotate-45" /> Remove
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 border-l-2 border-primary/60 pl-3">
                    <span className="text-xs font-bold text-primary">User A (Question) #{idx + 2}</span>
                    <input
                      type="text"
                      required
                      value={row.dialogueEngQ}
                      onChange={(e) => {
                        const updated = [...extraDialogueRows]
                        updated[idx] = { ...updated[idx], dialogueEngQ: e.target.value }
                        setExtraDialogueRows(updated)
                      }}
                      placeholder="English question..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                    <input
                      type="text"
                      required
                      value={row.dialogueTransQ}
                      onChange={(e) => {
                        const updated = [...extraDialogueRows]
                        updated[idx] = { ...updated[idx], dialogueTransQ: e.target.value }
                        setExtraDialogueRows(updated)
                      }}
                      placeholder="Indonesian translation..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                  </div>

                  <div className="space-y-1.5 border-l-2 border-emerald-500/60 pl-3">
                    <span className="text-xs font-bold text-emerald-500">User B (Answer) #{idx + 2}</span>
                    <input
                      type="text"
                      required
                      value={row.dialogueEngA}
                      onChange={(e) => {
                        const updated = [...extraDialogueRows]
                        updated[idx] = { ...updated[idx], dialogueEngA: e.target.value }
                        setExtraDialogueRows(updated)
                      }}
                      placeholder="English answer..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                    <input
                      type="text"
                      required
                      value={row.dialogueTransA}
                      onChange={(e) => {
                        const updated = [...extraDialogueRows]
                        updated[idx] = { ...updated[idx], dialogueTransA: e.target.value }
                        setExtraDialogueRows(updated)
                      }}
                      placeholder="Indonesian translation..."
                      className="w-full rounded-xl border border-border/60 bg-background px-3 py-1.5 text-xs outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                  </div>
                </div>
              </div>
            ))}

            {/* + Add Another Conversation Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() =>
                  setExtraDialogueRows([
                    ...extraDialogueRows,
                    { id: Math.random().toString(), dialogueEngQ: "", dialogueTransQ: "", dialogueEngA: "", dialogueTransA: "" },
                  ])
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors py-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>+ Add Another Conversation</span>
              </button>
            </div>

            {dialogueFormError && (
              <p className="text-xs text-destructive flex items-center gap-1 font-semibold animate-in slide-in-from-top-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {dialogueFormError}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-border/40 pt-3">
              <button
                type="button"
                onClick={() => setShowDialogueForm(false)}
                className="rounded-xl border border-border/40 px-3.5 py-1.5 text-xs font-semibold text-foreground hover:bg-accent transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  dialogueCreatePending ||
                  (dialoguePracticeMode === "vocab" && (!selectedDialogueVocabId || vocabList.length === 0)) ||
                  (dialoguePracticeMode === "formula" && !selectedDialogueFormulaId)
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {dialogueCreatePending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : extraDialogueRows.length > 0 ? (
                  `Save ${extraDialogueRows.length + 1} Dialogues`
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Save Dialogue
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
            <span>Error loading dialogue logs. Please reload the page.</span>
          </div>
        ) : (
          <DialogueHistoryList
            mode={dialogueActiveHistoryTab}
            logs={
              dialogueActiveHistoryTab === "vocab"
                ? filteredVocabDialogueHistory
                : filteredFormulaDialogueHistory
            }
            searchQuery={searchQueryDialogue}
            revealedIds={revealedDialogueTranslationIds}
            deletePending={dialogueDeletePending}
            onToggleReveal={toggleDialogueTranslation}
            onDelete={handleDeleteDialogue}
          />
        )}
      </div>

    </div>
  )
}
