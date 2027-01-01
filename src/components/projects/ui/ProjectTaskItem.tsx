"use client"

import React, { useState } from "react"
import {
  AlertCircle,
  Calendar,
  Check,
  Edit2,
  Plus,
  Trash2,
} from "lucide-react"
import { ProjectTask } from "@/hooks/useProjects"
import { formatDate, formatInputDate, isOverdue } from "@/hooks/useProjectsPage"
import { logger } from "@/lib/logger"
import { CheckToggleButton } from "@/components/ui/CheckToggleButton"
import {
  PROJECT_PRIORITY_OPTIONS,
  PROJECT_PRIORITY_THEMES,
  PROJECT_STATUS_OPTIONS,
  PROJECT_STATUS_THEMES,
  ProjectBadgeDropdown,
} from "./ProjectBadgeDropdown"

interface ProjectTaskItemProps {
  task: ProjectTask
  subTaskInput: string
  subTaskError?: string
  isPendingTaskToggle: boolean
  isPendingTaskUpdate: boolean
  isPendingTaskDelete: boolean
  isPendingSubTaskCreate: boolean
  isPendingSubTaskToggle: boolean
  isPendingSubTaskUpdate: boolean
  isPendingSubTaskDelete: boolean
  onToggleTask: (id: string, completed: boolean) => void
  onUpdateTaskName: (id: string, name: string) => Promise<void>
  onUpdateTaskStatus: (id: string, status: string) => Promise<void>
  onUpdateTaskPriority: (id: string, priority: string) => Promise<void>
  onUpdateTaskDeadline: (id: string, deadline: string) => Promise<void>
  onDeleteTask: (id: string) => Promise<void>
  onSubTaskInputChange: (val: string) => void
  onAddSubTask: (e: React.FormEvent, taskId: string) => Promise<void>
  onToggleSubTask: (id: string, completed: boolean) => void
  onUpdateSubTaskStatus: (id: string, status: string) => Promise<void>
  onDeleteSubTask: (id: string) => Promise<void>
}

export function ProjectTaskItem({
  task,
  subTaskInput,
  subTaskError,
  isPendingTaskToggle,
  isPendingTaskUpdate,
  isPendingTaskDelete,
  isPendingSubTaskCreate,
  isPendingSubTaskToggle,
  isPendingSubTaskUpdate,
  isPendingSubTaskDelete,
  onToggleTask,
  onUpdateTaskName,
  onUpdateTaskStatus,
  onUpdateTaskPriority,
  onUpdateTaskDeadline,
  onDeleteTask,
  onSubTaskInputChange,
  onAddSubTask,
  onToggleSubTask,
  onUpdateSubTaskStatus,
  onDeleteSubTask,
}: ProjectTaskItemProps): React.JSX.Element {
  const [isEditingName, setIsEditingName] = useState(false)
  const [tempTaskName, setTempTaskName] = useState("")

  const isTaskOver = isOverdue(task.deadline, task.completed)
  const taskPriorityTheme =
    PROJECT_PRIORITY_THEMES[task.priority] || PROJECT_PRIORITY_THEMES.Medium
  const taskStatus = task.status || (task.completed ? "Completed" : "Planning")
  const taskStatusTheme =
    PROJECT_STATUS_THEMES[taskStatus] || PROJECT_STATUS_THEMES.Planning

  const handleSaveName = (): void => {
    if (tempTaskName.trim()) {
      onUpdateTaskName(task.id, tempTaskName)
    }
    setIsEditingName(false)
  }

  return (
    <div className="space-y-2">
      <div
        className={`flex items-center justify-between rounded-xl border p-3.5 transition-all duration-200 ${
          task.completed
            ? "border-border/40 bg-secondary/20 opacity-70"
            : "border-border/60 bg-card/40 shadow-sm hover:border-primary/30 hover:bg-card/70"
        }`}
      >
        <div className="flex items-center gap-3.5 flex-1 min-w-0">
          <CheckToggleButton
            checked={task.completed}
            disabled={isPendingTaskToggle}
            onToggle={() => onToggleTask(task.id, task.completed)}
            ariaLabel="Toggle task completed"
            size="sm"
            className="rounded-xl"
          />

          <div className="flex flex-col min-w-0 pr-3">
            {isEditingName ? (
              <input
                type="text"
                value={tempTaskName}
                onChange={(e) => setTempTaskName(e.target.value)}
                onBlur={handleSaveName}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveName()
                  if (e.key === "Escape") setIsEditingName(false)
                }}
                className="bg-secondary/35 border border-border/40 text-xs font-semibold text-foreground rounded-xl px-2.5 py-1 w-full focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                autoFocus
              />
            ) : (
              <span
                onClick={() => {
                  setTempTaskName(task.name)
                  setIsEditingName(true)
                }}
                className={`text-xs font-semibold break-words whitespace-normal leading-tight cursor-pointer hover:text-primary transition-colors flex items-center gap-1.5 group ${
                  task.completed
                    ? "line-through text-muted-foreground font-normal"
                    : "text-foreground"
                }`}
              >
                {task.name}
                <Edit2 className="h-3 w-3 opacity-0 group-hover:opacity-60 transition-opacity text-muted-foreground shrink-0" />
              </span>
            )}

            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-micro font-black uppercase tracking-wider">
              <ProjectBadgeDropdown
                value={taskStatus}
                options={PROJECT_STATUS_OPTIONS}
                onChange={(val) => onUpdateTaskStatus(task.id, val)}
                disabled={isPendingTaskUpdate}
                theme={taskStatusTheme}
                showDot={true}
              />
              <ProjectBadgeDropdown
                value={task.priority}
                options={PROJECT_PRIORITY_OPTIONS}
                onChange={(val) => onUpdateTaskPriority(task.id, val)}
                disabled={isPendingTaskUpdate}
                theme={taskPriorityTheme}
              />
              <div className="relative inline-flex items-center group/deadline">
                <input
                  type="date"
                  value={formatInputDate(task.deadline)}
                  onChange={(e) =>
                    onUpdateTaskDeadline(task.id, e.target.value)
                  }
                  onClick={(e) => {
                    try {
                      e.currentTarget.showPicker()
                    } catch (err) {
                      logger.error(err)
                    }
                  }}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-20"
                  aria-label="Change task deadline"
                />
                <span
                  className={`px-2 py-1 rounded-full border flex items-center gap-1 transition-all ${
                    task.deadline
                      ? isTaskOver
                        ? "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20"
                        : "bg-secondary text-muted-foreground border-border/60 hover:bg-secondary/80"
                      : "bg-secondary/30 text-muted-foreground border-border/30 hover:bg-secondary/60 hover:text-foreground hover:border-border/60"
                  }`}
                >
                  <Calendar className="h-2.5 w-2.5 shrink-0" />
                  <span>
                    {task.deadline ? formatDate(task.deadline) : "Set Deadline"}
                  </span>
                </span>
              </div>
              <span className="px-2 py-1 rounded-full border border-border/30 bg-secondary/30 text-muted-foreground flex items-center gap-1">
                Added: {formatDate(task.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDeleteTask(task.id)}
          disabled={isPendingTaskDelete}
          className="p-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0 cursor-pointer"
          aria-label="Delete task"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="pl-11 pr-2 space-y-2 pb-3 pt-1">
        {task.subTasks && task.subTasks.length > 0 && (
          <div className="space-y-1.5">
            {[...task.subTasks]
              .sort((a, b) => {
                if (a.completed !== b.completed) return a.completed ? 1 : -1
                return a.createdAt.localeCompare(b.createdAt)
              })
              .map((st) => {
                const subTaskStatus =
                  st.status || (st.completed ? "Completed" : "Planning")
                const subTaskStatusTheme =
                  PROJECT_STATUS_THEMES[subTaskStatus] ||
                  PROJECT_STATUS_THEMES.Planning

                return (
                  <div
                    key={st.id}
                    onClick={() =>
                      !isPendingSubTaskToggle &&
                      onToggleSubTask(st.id, st.completed)
                    }
                    className="group flex items-center justify-between py-1.5 px-2 -mx-2 rounded-lg hover:bg-secondary/40 cursor-pointer transition-colors gap-2"
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onToggleSubTask(st.id, st.completed)
                        }}
                        disabled={isPendingSubTaskToggle}
                        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                          st.completed
                            ? "bg-primary border-primary text-primary-foreground"
                            : "border-border/65 hover:border-primary/50 bg-card"
                        }`}
                        aria-label="Toggle subtask completed"
                      >
                        {st.completed && (
                          <Check className="h-2.5 w-2.5 stroke-[4]" />
                        )}
                      </button>
                      <span
                        className={`text-xs min-w-0 break-words ${
                          st.completed
                            ? "line-through text-muted-foreground"
                            : "text-foreground font-medium"
                        }`}
                      >
                        {st.name}
                      </span>
                    </div>
                    <div
                      className="flex items-center gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ProjectBadgeDropdown
                        value={subTaskStatus}
                        options={PROJECT_STATUS_OPTIONS}
                        onChange={(val) => onUpdateSubTaskStatus(st.id, val)}
                        disabled={isPendingSubTaskUpdate}
                        theme={subTaskStatusTheme}
                        showDot={true}
                        align="right"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteSubTask(st.id)
                        }}
                        disabled={isPendingSubTaskDelete}
                        className="opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 p-1 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all shrink-0 cursor-pointer"
                        aria-label="Delete subtask"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )
              })}
          </div>
        )}

        <form
          onSubmit={(e) => onAddSubTask(e, task.id)}
          className="flex items-center gap-2 mt-2"
        >
          <input
            type="text"
            value={subTaskInput}
            onChange={(e) => onSubTaskInputChange(e.target.value)}
            placeholder="Add a sub-task..."
            aria-label="Add a sub-task"
            className="flex-1 min-w-0 bg-transparent border-b border-dashed border-border/60 hover:border-primary/40 focus:border-primary px-1 py-1 text-xs outline-none transition-all placeholder:text-muted-foreground/60"
          />
          <button
            type="submit"
            disabled={isPendingSubTaskCreate || !subTaskInput.trim()}
            aria-label="Add sub-task"
            className="shrink-0 rounded p-1 text-muted-foreground hover:text-primary hover:bg-primary/10 disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </form>
        {subTaskError && (
          <p className="text-xs text-destructive flex items-center gap-1">
            <AlertCircle className="h-3 w-3" /> {subTaskError}
          </p>
        )}
      </div>
    </div>
  )
}
