"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Trash2, BookOpen, ListTodo, Edit2 } from "lucide-react"
import { useLearningSubjectPage } from "@/hooks/useLearningSubjectPage"
import { Badge } from "@/components/ui/Badge"
import { HeaderPage } from "@/components/ui/HeaderPage"
import { ErrorState } from "@/components/ui/ErrorState"
import { GridCardSkeleton } from "@/components/ui/Skeletons"
import { SubjectProgressCard } from "./SubjectProgressCard"
import { SubjectMaterialsTab } from "./SubjectMaterialsTab"
import { SubjectTasksTab } from "./SubjectTasksTab"
import { SubjectEditModals } from "./SubjectEditModals"

interface SubjectDetailViewProps {
  subjectId: string
}

export function SubjectDetailView({
  subjectId,
}: SubjectDetailViewProps): React.JSX.Element {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"materials" | "tasks">("materials")

  const {
    subject,
    isLoading,
    isError,
    showEditModal,
    setShowEditModal,
    handleOpenEdit,
    handleSaveSubject,
    handleDeleteSubject,
    subjectName,
    setSubjectName,
    subjectDesc,
    setSubjectDesc,
    subjectStatus,
    setSubjectStatus,
    matTitle,
    setMatTitle,
    matNotes,
    setMatNotes,
    matLink,
    setMatLink,
    handleAddMaterial,
    handleToggleMaterialStatus,
    handleDeleteMaterial,
    taskTitle,
    setTaskTitle,
    taskDueDate,
    setTaskDueDate,
    handleAddTask,
    handleToggleTask,
    handleDeleteTask,
    showEditMaterialModal,
    setShowEditMaterialModal,
    editMatTitle,
    setEditMatTitle,
    editMatNotes,
    setEditMatNotes,
    editMatLink,
    setEditMatLink,
    handleOpenEditMaterial,
    handleSaveEditMaterial,
    showEditTaskModal,
    setShowEditTaskModal,
    editTaskTitle,
    setEditTaskTitle,
    editTaskDueDate,
    setEditTaskDueDate,
    handleOpenEditTask,
    handleSaveEditTask,
  } = useLearningSubjectPage(subjectId)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl gap-6 flex flex-col py-4 animate-in fade-in duration-200">
        <div className="h-6 w-32 bg-secondary/40 rounded animate-pulse" />
        <div className="h-32 w-full bg-secondary/20 rounded-2xl animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2">
          <GridCardSkeleton />
          <GridCardSkeleton />
        </div>
      </div>
    )
  }

  if (isError || !subject) {
    return (
      <div className="mx-auto max-w-7xl gap-6 flex flex-col py-4 animate-in fade-in duration-200">
        <Link
          href="/learning"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learning Hub
        </Link>
        <ErrorState message="Subject Not Found: The learning subject you are looking for does not exist or has been deleted." />
      </div>
    )
  }

  const totalMats = subject.materials.length
  const completedMats = subject.materials.filter(
    (m) => m.status === "Completed"
  ).length
  const inProgressMats = subject.materials.filter(
    (m) => m.status === "In Progress"
  ).length
  const progressPercentMats =
    totalMats > 0 ? Math.round((completedMats / totalMats) * 100) : 0

  const totalTasks = subject.tasks.length
  const completedTasks = subject.tasks.filter((t) => t.completed).length
  const progressPercentTasks =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const onDelete = async (): Promise<void> => {
    const deleted = await handleDeleteSubject()
    if (deleted) {
      router.push("/learning")
    }
  }

  return (
    <div className="mx-auto max-w-7xl gap-6 flex flex-col py-4 animate-in fade-in duration-200">
      <HeaderPage
        title={subject.name}
        description={
          <div className="space-y-1.5 mt-1">
            {subject.description && (
              <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
                {subject.description}
              </p>
            )}
            <div className="flex items-center gap-2 pt-1">
              <span className="w-3 h-3 rounded-full inline-block shadow-sm bg-primary" />
              <Badge
                variant={
                  subject.status === "Completed"
                    ? "success"
                    : subject.status === "Learning"
                      ? "warning"
                      : "primary"
                }
              >
                {subject.status}
              </Badge>
            </div>
          </div>
        }
        icon={<BookOpen className="h-6 w-6 text-primary" />}
        extraActions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenEdit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-secondary/30 px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all shadow-sm cursor-pointer"
            >
              <Edit2 className="h-3.5 w-3.5" /> Edit
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20 transition-all shadow-sm cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        }
      />

      <div>
        <Link
          href="/learning"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learning Hub
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SubjectProgressCard
          icon={<BookOpen className="h-4 w-4 text-primary" />}
          title="Materials Progress"
          summaryText={`${progressPercentMats}% (${completedMats}/${totalMats} Read)`}
          percent={progressPercentMats}
          leftLabel={`In Progress: ${inProgressMats}`}
          rightLabel={`Planned: ${totalMats - completedMats - inProgressMats}`}
        />
        <SubjectProgressCard
          icon={<ListTodo className="h-4 w-4 text-primary" />}
          title="Tasks Progress"
          summaryText={`${progressPercentTasks}% (${completedTasks}/${totalTasks} Done)`}
          percent={progressPercentTasks}
          leftLabel={`Pending: ${totalTasks - completedTasks}`}
          rightLabel={`Completed: ${completedTasks}`}
        />
      </div>

      <div className="space-y-4">
        <div className="flex border-b border-border/40">
          <button
            type="button"
            onClick={() => setActiveTab("materials")}
            className={`px-5 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 -mb-[2px] ${
              activeTab === "materials"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground/80"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Materials ({totalMats})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tasks")}
            className={`px-5 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 -mb-[2px] ${
              activeTab === "tasks"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground/80"
            }`}
          >
            <ListTodo className="h-4 w-4" />
            Tasks ({totalTasks})
          </button>
        </div>

        <div className="space-y-4 min-h-[300px]">
          {activeTab === "materials" ? (
            <SubjectMaterialsTab
              materials={subject.materials}
              matTitle={matTitle}
              setMatTitle={setMatTitle}
              matLink={matLink}
              setMatLink={setMatLink}
              matNotes={matNotes}
              setMatNotes={setMatNotes}
              onAddMaterial={handleAddMaterial}
              onToggleMaterialStatus={handleToggleMaterialStatus}
              onOpenEditMaterial={handleOpenEditMaterial}
              onDeleteMaterial={handleDeleteMaterial}
            />
          ) : (
            <SubjectTasksTab
              tasks={subject.tasks}
              taskTitle={taskTitle}
              setTaskTitle={setTaskTitle}
              taskDueDate={taskDueDate}
              setTaskDueDate={setTaskDueDate}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onOpenEditTask={handleOpenEditTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </div>
      </div>

      <SubjectEditModals
        showEditModal={showEditModal}
        setShowEditModal={setShowEditModal}
        subjectName={subjectName}
        setSubjectName={setSubjectName}
        subjectDesc={subjectDesc}
        setSubjectDesc={setSubjectDesc}
        subjectStatus={subjectStatus}
        setSubjectStatus={setSubjectStatus}
        onSaveSubject={handleSaveSubject}
        showEditMaterialModal={showEditMaterialModal}
        setShowEditMaterialModal={setShowEditMaterialModal}
        editMatTitle={editMatTitle}
        setEditMatTitle={setEditMatTitle}
        editMatLink={editMatLink}
        setEditMatLink={setEditMatLink}
        editMatNotes={editMatNotes}
        setEditMatNotes={setEditMatNotes}
        onSaveEditMaterial={handleSaveEditMaterial}
        showEditTaskModal={showEditTaskModal}
        setShowEditTaskModal={setShowEditTaskModal}
        editTaskTitle={editTaskTitle}
        setEditTaskTitle={setEditTaskTitle}
        editTaskDueDate={editTaskDueDate}
        setEditTaskDueDate={setEditTaskDueDate}
        onSaveEditTask={handleSaveEditTask}
      />
    </div>
  )
}
