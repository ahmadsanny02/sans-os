"use client"

import React, { useState } from "react"
import { Project, ProjectTask } from "@/hooks/useProjects"
import { formatDate, formatInputDate, isOverdue } from "@/hooks/useProjectsPage"
import { useCategories } from "@/hooks/useCategories"
import {
  Plus,
  Calendar,
  Trophy,
  TrendingUp,
  Inbox,
  AlertTriangle,
  ChevronLeft,
  Edit2,
} from "lucide-react"
import { ListSkeleton } from "@/components/ui/Skeletons"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorState } from "@/components/ui/ErrorState"
import { isCategoryInModule } from "@/lib/categoryUtils"
import {
  PROJECT_PRIORITY_OPTIONS,
  PROJECT_PRIORITY_THEMES,
  PROJECT_STATUS_OPTIONS,
  PROJECT_STATUS_THEMES,
  ProjectBadgeDropdown,
} from "./ProjectBadgeDropdown"
import { AddProjectForm } from "./AddProjectForm"
import { ProjectListCard } from "./ProjectListCard"
import { ProjectTaskItem } from "./ProjectTaskItem"
import {
  ExtraProjectTaskRow,
  ProjectAddTaskForm,
} from "./ProjectAddTaskForm"

interface ProjectBoardViewProps {
  projectsList: Project[]
  isLoading: boolean
  isError: boolean
  selectedProjectId: string | null
  setSelectedProjectId: (id: string | null) => void
  showAddProject: boolean
  setShowAddProject: (show: boolean) => void
  projectName: string
  setProjectName: (name: string) => void
  projectDesc: string
  setProjectDesc: (desc: string) => void
  projectPriority: string
  setProjectPriority: (priority: string) => void
  projectStatus: string
  setProjectStatus: (status: string) => void
  projectDeadline: string
  setProjectDeadline: (deadline: string) => void
  projectCategory: string
  setProjectCategory: (category: string) => void
  projectSubCategory: string
  setProjectSubCategory: (category: string) => void
  projectError: string | null
  taskName: string
  setTaskName: (name: string) => void
  taskStatus: string
  setTaskStatus: (status: string) => void
  taskPriority: string
  setTaskPriority: (priority: string) => void
  taskDeadline: string
  setTaskDeadline: (deadline: string) => void
  taskError: string | null
  activeProject: Project | null
  handleAddProject: (e: React.FormEvent) => Promise<void>
  handleDeleteProject: (id: string, e: React.MouseEvent) => Promise<void>
  handleAddTask: (
    e: React.FormEvent,
    overrideData?: {
      name?: string
      status?: string
      priority?: string
      deadline?: string
      extraRows?: Array<{
        id?: string
        name: string
        status?: string
        priority?: string
        deadline: string
      }>
    }
  ) => Promise<boolean>
  handleDeleteTask: (id: string) => Promise<void>
  handleToggleTask: (id: string, completed: boolean) => void
  subTaskInputs: Record<string, string>
  setSubTaskInputs: React.Dispatch<React.SetStateAction<Record<string, string>>>
  subTaskErrors: Record<string, string>
  handleAddSubTask: (e: React.FormEvent, taskId: string) => Promise<void>
  handleDeleteSubTask: (id: string) => Promise<void>
  handleToggleSubTask: (id: string, completed: boolean) => void
  handleUpdateProjectStatus: (id: string, status: string) => Promise<void>
  handleUpdateProjectPriority: (id: string, priority: string) => Promise<void>
  handleUpdateTaskStatus: (id: string, status: string) => Promise<void>
  handleUpdateTaskPriority: (id: string, priority: string) => Promise<void>
  handleUpdateSubTaskStatus: (id: string, status: string) => Promise<void>
  handleUpdateProjectDeadline: (id: string, deadline: string) => Promise<void>
  handleUpdateTaskDeadline: (id: string, deadline: string) => Promise<void>
  handleUpdateProjectName: (id: string, name: string) => Promise<void>
  handleUpdateProjectDesc: (
    id: string,
    description: string | null
  ) => Promise<void>
  handleUpdateProjectCategory: (
    id: string,
    category: string,
    subCategory: string | null
  ) => Promise<void>
  handleUpdateTaskName: (id: string, name: string) => Promise<void>
  isPendingProjectCreate: boolean
  isPendingProjectDelete: boolean
  isPendingTaskCreate: boolean
  isPendingTaskDelete: boolean
  isPendingTaskToggle: boolean
  isPendingSubTaskCreate: boolean
  isPendingSubTaskDelete: boolean
  isPendingSubTaskToggle: boolean
  isPendingProjectUpdate: boolean
  isPendingTaskUpdate: boolean
  isPendingSubTaskUpdate: boolean
}

export function ProjectBoardView({
  projectsList,
  isLoading,
  isError,
  selectedProjectId,
  setSelectedProjectId,
  showAddProject,
  setShowAddProject,
  projectName,
  setProjectName,
  projectDesc,
  setProjectDesc,
  projectPriority,
  setProjectPriority,
  projectStatus,
  setProjectStatus,
  projectDeadline,
  setProjectDeadline,
  projectCategory,
  setProjectCategory,
  projectSubCategory,
  setProjectSubCategory,
  projectError,
  taskName,
  setTaskName,
  taskStatus,
  setTaskStatus,
  taskPriority,
  setTaskPriority,
  taskDeadline,
  setTaskDeadline,
  taskError,
  activeProject,
  handleAddProject,
  handleDeleteProject,
  handleAddTask,
  handleDeleteTask,
  handleToggleTask,
  subTaskInputs,
  setSubTaskInputs,
  subTaskErrors,
  handleAddSubTask,
  handleDeleteSubTask,
  handleToggleSubTask,
  handleUpdateProjectStatus,
  handleUpdateProjectPriority,
  handleUpdateTaskStatus,
  handleUpdateTaskPriority,
  handleUpdateSubTaskStatus,
  handleUpdateProjectDeadline,
  handleUpdateTaskDeadline,
  handleUpdateProjectName,
  handleUpdateProjectDesc,
  handleUpdateProjectCategory,
  handleUpdateTaskName,
  isPendingProjectCreate,
  isPendingProjectDelete,
  isPendingTaskCreate,
  isPendingTaskDelete,
  isPendingTaskToggle,
  isPendingSubTaskCreate,
  isPendingSubTaskDelete,
  isPendingSubTaskToggle,
  isPendingProjectUpdate,
  isPendingTaskUpdate,
  isPendingSubTaskUpdate,
}: ProjectBoardViewProps): React.JSX.Element {
  const { categories, subCategories } = useCategories()
  const projectCategories = categories.filter((c) =>
    isCategoryInModule(c.module, "projects")
  )
  const defaultFallbackCategories = ["General"]

  const activeAddCatId = categories.find(
    (c) => c.name.toLowerCase() === projectCategory.toLowerCase()
  )?.id
  const availableAddSubs = activeAddCatId
    ? subCategories.filter((sc) => sc.categoryId === activeAddCatId)
    : []

  const activeProjectCatId = activeProject
    ? categories.find(
        (c) => c.name.toLowerCase() === activeProject.category.toLowerCase()
      )?.id
    : undefined
  const activeProjectSubCategories = activeProjectCatId
    ? subCategories.filter((sc) => sc.categoryId === activeProjectCatId)
    : []

  const categoryOptions =
    projectCategories.length > 0
      ? projectCategories.map((c) => ({ value: c.name, label: c.name }))
      : defaultFallbackCategories.map((catName) => ({
          value: catName,
          label: catName,
        }))

  const [isEditingProjectName, setIsEditingProjectName] = useState(false)
  const [tempProjectName, setTempProjectName] = useState("")
  const [isEditingProjectDesc, setIsEditingProjectDesc] = useState(false)
  const [tempProjectDesc, setTempProjectDesc] = useState("")
  const [extraProjectTaskRows, setExtraProjectTaskRows] = useState<
    ExtraProjectTaskRow[]
  >([])

  const handleTaskBatchSubmit = async (
    e: React.FormEvent
  ): Promise<void> => {
    e.preventDefault()
    if (!taskName.trim()) return

    const saved = await handleAddTask(e, {
      name: taskName,
      status: taskStatus,
      priority: taskPriority,
      deadline: taskDeadline,
      extraRows: extraProjectTaskRows,
    })
    if (saved) setExtraProjectTaskRows([])
  }

  const handleSaveProjectName = (): void => {
    if (
      activeProject &&
      tempProjectName.trim() &&
      tempProjectName.trim() !== activeProject.name
    ) {
      handleUpdateProjectName(activeProject.id, tempProjectName)
    }
    setIsEditingProjectName(false)
  }

  const handleSaveProjectDesc = (): void => {
    if (activeProject) {
      const descVal = tempProjectDesc.trim() || null
      if (descVal !== activeProject.description) {
        handleUpdateProjectDesc(activeProject.id, descVal)
      }
    }
    setIsEditingProjectDesc(false)
  }

  const sortedProjects = [...projectsList].sort((a, b) => {
    const aCompleted = a.status === "Completed"
    const bCompleted = b.status === "Completed"
    if (aCompleted !== bCompleted) return aCompleted ? 1 : -1

    if (a.deadline && b.deadline) {
      const aTime = new Date(a.deadline).getTime()
      const bTime = new Date(b.deadline).getTime()
      if (aTime !== bTime) return aTime - bTime
    } else if (a.deadline) {
      return -1
    } else if (b.deadline) {
      return 1
    }

    const priorityWeights: Record<string, number> = {
      High: 3,
      Medium: 2,
      Low: 1,
    }
    const aWeight = priorityWeights[a.priority] || 2
    const bWeight = priorityWeights[b.priority] || 2
    if (aWeight !== bWeight) return bWeight - aWeight

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return (
    <div className="grid gap-6 md:grid-cols-12 md:grid-rows-[minmax(0,1fr)] md:flex-1 md:min-h-[28rem] animate-in fade-in duration-200 w-full min-w-0">
      <div
        className={`md:col-span-5 xl:col-span-4 space-y-6 min-w-0 md:h-full md:overflow-y-auto md:p-1 ${
          selectedProjectId ? "hidden md:block" : "block"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              Projects List
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Select or create a workspace
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddProject(!showAddProject)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-tr from-primary to-primary/80 px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-[0_4px_14px_0_rgba(var(--primary),0.39)] transition-all hover:shadow-[0_6px_20px_rgba(var(--primary),0.23)] hover:scale-[1.02] active:scale-95 shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {showAddProject ? "Cancel" : "Add Project"}
          </button>
        </div>

        {showAddProject && (
          <AddProjectForm
            projectName={projectName}
            setProjectName={setProjectName}
            projectDesc={projectDesc}
            setProjectDesc={setProjectDesc}
            projectCategory={projectCategory}
            setProjectCategory={setProjectCategory}
            projectSubCategory={projectSubCategory}
            setProjectSubCategory={setProjectSubCategory}
            projectPriority={projectPriority}
            setProjectPriority={setProjectPriority}
            projectStatus={projectStatus}
            setProjectStatus={setProjectStatus}
            projectDeadline={projectDeadline}
            setProjectDeadline={setProjectDeadline}
            projectError={projectError}
            categoryOptions={categoryOptions}
            availableAddSubs={availableAddSubs}
            isPendingProjectCreate={isPendingProjectCreate}
            onSubmit={handleAddProject}
            onCancel={() => setShowAddProject(false)}
          />
        )}

        <div className="space-y-3.5">
          {isLoading ? (
            <div className="space-y-3">
              <div className="h-24 w-full bg-muted/25 dark:bg-card/15 animate-pulse rounded-2xl border border-border/60" />
              <div className="h-24 w-full bg-muted/25 dark:bg-card/15 animate-pulse rounded-2xl border border-border/60" />
            </div>
          ) : isError ? (
            <ErrorState
              className="h-44 text-xs font-semibold"
              message="Error loading projects."
            />
          ) : projectsList.length === 0 ? (
            <EmptyState
              className="py-12 p-2"
              title="No projects added yet."
              description="Create a project to start planning."
            />
          ) : (
            sortedProjects.map((project: Project) => (
              <ProjectListCard
                key={project.id}
                project={project}
                isSelected={project.id === selectedProjectId}
                categories={categories}
                isPendingDelete={isPendingProjectDelete}
                onSelect={setSelectedProjectId}
                onDelete={handleDeleteProject}
              />
            ))
          )}
        </div>
      </div>

      <div
        key={selectedProjectId ?? "none"}
        className={`md:col-span-7 xl:col-span-8 min-w-0 md:h-full md:overflow-y-auto md:p-1 ${
          !selectedProjectId ? "hidden md:block" : "block"
        }`}
      >
        {isLoading ? (
          <div className="bento-card p-6 min-h-[400px] space-y-6">
            <div className="border-b border-border/40 pb-4 space-y-2 animate-pulse">
              <div className="h-6 w-1/3 bg-muted/70 rounded-md" />
              <div className="h-4 w-1/2 bg-muted/60 rounded-md" />
            </div>
            <ListSkeleton count={4} />
          </div>
        ) : isError ? (
          <ErrorState
            className="min-h-[400px] h-auto p-8"
            message="Failed to load active workspace."
          />
        ) : !activeProject ? (
          <EmptyState
            className="min-h-[400px] py-16 p-8"
            title="No Project Selected"
            description="Select an existing workspace from the list or create a new project to start scheduling task deliverables."
            icon={
              <div className="rounded-full bg-secondary p-4 text-muted-foreground/60">
                <Inbox className="h-10 w-10" />
              </div>
            }
          />
        ) : (
          <div className="bento-card !overflow-visible p-4 sm:p-6 min-h-[400px] space-y-6">
            <div className="border-b border-border/40 pb-5 space-y-4">
              <button
                type="button"
                onClick={() => setSelectedProjectId(null)}
                className="md:hidden inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground mb-1 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
                Back to Projects
              </button>

              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex flex-col gap-2 flex-1 min-w-0">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-primary uppercase tracking-widest">
                    <TrendingUp className="h-3.5 w-3.5" /> Workspace Agenda
                  </span>
                  {isEditingProjectName ? (
                    <input
                      type="text"
                      value={tempProjectName}
                      onChange={(e) => setTempProjectName(e.target.value)}
                      onBlur={handleSaveProjectName}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveProjectName()
                        if (e.key === "Escape") setIsEditingProjectName(false)
                      }}
                      className="bg-secondary/40 border border-border/50 text-2xl font-black text-foreground rounded-xl px-3.5 py-1.5 w-full focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all max-w-md shadow-inner"
                      autoFocus
                    />
                  ) : (
                    <h3
                      onClick={() => {
                        setTempProjectName(activeProject.name)
                        setIsEditingProjectName(true)
                      }}
                      className="text-2xl font-black text-foreground tracking-tight cursor-pointer hover:text-primary transition-colors flex items-center gap-2 group w-fit"
                    >
                      {activeProject.name}
                      <Edit2 className="h-4 w-4 opacity-0 group-hover:opacity-60 transition-opacity text-muted-foreground" />
                    </h3>
                  )}
                  {isEditingProjectDesc ? (
                    <textarea
                      value={tempProjectDesc}
                      onChange={(e) => setTempProjectDesc(e.target.value)}
                      onBlur={handleSaveProjectDesc}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault()
                          handleSaveProjectDesc()
                        }
                        if (e.key === "Escape") setIsEditingProjectDesc(false)
                      }}
                      rows={2}
                      className="bg-secondary/40 border border-border/50 text-sm text-foreground rounded-xl p-3 w-full resize-none focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all shadow-inner"
                      autoFocus
                    />
                  ) : (
                    <p
                      onClick={() => {
                        setTempProjectDesc(activeProject.description || "")
                        setIsEditingProjectDesc(true)
                      }}
                      className="text-sm text-muted-foreground leading-relaxed cursor-pointer hover:text-primary transition-colors min-h-[1.5rem] flex items-center gap-2 group w-fit"
                    >
                      {activeProject.description || (
                        <span className="italic text-xs opacity-50">
                          Add description...
                        </span>
                      )}
                      <Edit2 className="h-3.5 w-3.5 opacity-0 group-hover:opacity-60 transition-opacity text-muted-foreground" />
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-micro font-bold tracking-wider uppercase self-start">
                  <ProjectBadgeDropdown
                    value={activeProject.category || "General"}
                    options={categoryOptions}
                    onChange={(val) =>
                      handleUpdateProjectCategory(activeProject.id, val, null)
                    }
                    disabled={isPendingProjectUpdate}
                    theme={{
                      bg: "bg-primary/10",
                      text: "text-primary",
                      border: "border-primary/20",
                    }}
                    align="right"
                  />
                  {activeProjectSubCategories.length > 0 && (
                    <ProjectBadgeDropdown
                      value={activeProject.subCategory || "None"}
                      options={[
                        { value: "", label: "None" },
                        ...activeProjectSubCategories.map((sc) => ({
                          value: sc.name,
                          label: sc.name,
                        })),
                      ]}
                      onChange={(val) =>
                        handleUpdateProjectCategory(
                          activeProject.id,
                          activeProject.category,
                          val || null
                        )
                      }
                      disabled={isPendingProjectUpdate}
                      theme={{
                        bg: "bg-primary/10",
                        text: "text-primary/80",
                        border: "border-primary/15",
                      }}
                      align="right"
                    />
                  )}
                  <ProjectBadgeDropdown
                    value={activeProject.status}
                    options={PROJECT_STATUS_OPTIONS}
                    onChange={(val) =>
                      handleUpdateProjectStatus(activeProject.id, val)
                    }
                    disabled={isPendingProjectUpdate}
                    theme={
                      PROJECT_STATUS_THEMES[activeProject.status] ||
                      PROJECT_STATUS_THEMES.Planning
                    }
                    showDot={true}
                    align="right"
                  />
                  <ProjectBadgeDropdown
                    value={activeProject.priority}
                    options={PROJECT_PRIORITY_OPTIONS}
                    onChange={(val) =>
                      handleUpdateProjectPriority(activeProject.id, val)
                    }
                    disabled={isPendingProjectUpdate}
                    theme={
                      PROJECT_PRIORITY_THEMES[activeProject.priority] ||
                      PROJECT_PRIORITY_THEMES.Medium
                    }
                    align="right"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-primary shrink-0" />
                  <span>Deadline: </span>
                  <span className="relative inline-block font-semibold text-foreground cursor-pointer hover:text-primary transition-colors underline decoration-dotted decoration-border/60 hover:decoration-primary">
                    {activeProject.deadline
                      ? formatDate(activeProject.deadline)
                      : "No deadline"}
                    <input
                      type="date"
                      value={formatInputDate(activeProject.deadline)}
                      onChange={(e) =>
                        handleUpdateProjectDeadline(
                          activeProject.id,
                          e.target.value
                        )
                      }
                      onClick={(e) => {
                        try {
                          e.currentTarget.showPicker()
                        } catch {}
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                      aria-label="Change project deadline"
                    />
                  </span>
                  {activeProject.deadline &&
                    isOverdue(
                      activeProject.deadline,
                      activeProject.status === "Completed"
                    ) && (
                      <span className="text-xs font-bold text-rose-500 flex items-center gap-1 bg-rose-500/10 px-2 py-1 rounded-full border border-rose-500/20 ml-2 uppercase animate-pulse">
                        <AlertTriangle className="h-3 w-3" /> Overdue
                      </span>
                    )}
                </div>

                <span className="text-border/40 select-none">•</span>

                <div className="flex items-center gap-1.5">
                  <span className="font-medium">Added:</span>
                  <span className="font-semibold text-foreground">
                    {formatDate(activeProject.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-amber-500" />
                Tasks Checklist
              </h4>

              {activeProject.tasks.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground border border-dashed border-border/60 rounded-xl bg-background/50">
                  No deliverables created for this project. Use the form below
                  to add your first subtask.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {[...activeProject.tasks]
                    .sort((a, b) => {
                      if (a.completed !== b.completed)
                        return a.completed ? 1 : -1
                      return (
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                      )
                    })
                    .map((task: ProjectTask) => (
                      <ProjectTaskItem
                        key={task.id}
                        task={task}
                        subTaskInput={subTaskInputs[task.id] || ""}
                        subTaskError={subTaskErrors[task.id]}
                        isPendingTaskToggle={isPendingTaskToggle}
                        isPendingTaskUpdate={isPendingTaskUpdate}
                        isPendingTaskDelete={isPendingTaskDelete}
                        isPendingSubTaskCreate={isPendingSubTaskCreate}
                        isPendingSubTaskToggle={isPendingSubTaskToggle}
                        isPendingSubTaskUpdate={isPendingSubTaskUpdate}
                        isPendingSubTaskDelete={isPendingSubTaskDelete}
                        onToggleTask={handleToggleTask}
                        onUpdateTaskName={handleUpdateTaskName}
                        onUpdateTaskStatus={handleUpdateTaskStatus}
                        onUpdateTaskPriority={handleUpdateTaskPriority}
                        onUpdateTaskDeadline={handleUpdateTaskDeadline}
                        onDeleteTask={handleDeleteTask}
                        onSubTaskInputChange={(val) =>
                          setSubTaskInputs((prev) => ({
                            ...prev,
                            [task.id]: val,
                          }))
                        }
                        onAddSubTask={handleAddSubTask}
                        onToggleSubTask={handleToggleSubTask}
                        onUpdateSubTaskStatus={handleUpdateSubTaskStatus}
                        onDeleteSubTask={handleDeleteSubTask}
                      />
                    ))}
                </div>
              )}
            </div>

            <ProjectAddTaskForm
              taskName={taskName}
              setTaskName={setTaskName}
              taskStatus={taskStatus}
              setTaskStatus={setTaskStatus}
              taskPriority={taskPriority}
              setTaskPriority={setTaskPriority}
              taskDeadline={taskDeadline}
              setTaskDeadline={setTaskDeadline}
              taskError={taskError}
              extraRows={extraProjectTaskRows}
              setExtraRows={setExtraProjectTaskRows}
              isPendingTaskCreate={isPendingTaskCreate}
              onSubmit={handleTaskBatchSubmit}
            />
          </div>
        )}
      </div>
    </div>
  )
}
