"use client"

import React from "react"
import { isPast, isToday } from "date-fns"
import { Calendar, Edit2, Plus, Trash2 } from "lucide-react"
import { LearningTask } from "@/hooks/useLearning"
import { EmptyState } from "@/components/ui/EmptyState"
import { CheckToggleButton } from "@/components/ui/CheckToggleButton"
import { IconActionButton } from "@/components/ui/IconActionButton"

interface SubjectTasksTabProps {
  tasks: LearningTask[]
  taskTitle: string
  setTaskTitle: (val: string) => void
  taskDueDate: string
  setTaskDueDate: (val: string) => void
  onAddTask: (e: React.FormEvent) => Promise<void>
  onToggleTask: (id: string, completed: boolean) => void
  onOpenEditTask: (task: LearningTask) => void
  onDeleteTask: (id: string) => void
}

export function SubjectTasksTab({
  tasks,
  taskTitle,
  setTaskTitle,
  taskDueDate,
  setTaskDueDate,
  onAddTask,
  onToggleTask,
  onOpenEditTask,
  onDeleteTask,
}: SubjectTasksTabProps): React.JSX.Element {
  return (
    <div className="space-y-4">
      <form
        onSubmit={onAddTask}
        className="bg-card/45 dark:bg-card/15 border border-border/60 shadow-sm rounded-2xl p-5 space-y-4"
      >
        <span className="text-xs font-black uppercase tracking-widest text-muted-foreground block select-none">
          Add New Task
        </span>
        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
          <input
            type="text"
            required
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Task/todo title..."
            className="flex-1 min-w-[200px] rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm"
          />
          <input
            type="date"
            value={taskDueDate}
            onChange={(e) => setTaskDueDate(e.target.value)}
            className="rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all shadow-sm text-muted-foreground"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </form>

      {tasks.length === 0 ? (
        <EmptyState
          title="No learning tasks"
          description="Add tasks, objectives, or items to stay aligned with your goals."
        />
      ) : (
        <div className="grid gap-2">
          {tasks.map((task) => {
            const isOverdue =
              task.dueDate &&
              !task.completed &&
              isPast(new Date(task.dueDate)) &&
              !isToday(new Date(task.dueDate))
            return (
              <div
                key={task.id}
                className="group flex items-start justify-between gap-3 p-4 bg-card/30 dark:bg-card/5 hover:bg-card/50 hover:border-primary/10 border border-border/40 rounded-xl transition-all shadow-sm"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <CheckToggleButton
                    checked={task.completed}
                    onClick={() => onToggleTask(task.id, task.completed)}
                    ariaLabel="Toggle task completion"
                    className="mt-0.5 rounded-lg"
                  />

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <span
                      className={`text-sm font-bold leading-normal block ${
                        task.completed
                          ? "text-muted-foreground line-through font-semibold"
                          : "text-foreground"
                      }`}
                    >
                      {task.title}
                    </span>
                    {task.dueDate && (
                      <span
                        className={`inline-flex items-center gap-1 text-micro font-extrabold tracking-wide uppercase ${
                          isOverdue ? "text-rose-500" : "text-muted-foreground"
                        }`}
                      >
                        <Calendar className="h-3 w-3" />
                        Due:{" "}
                        {new Date(task.dueDate).toLocaleDateString("en-US", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {isOverdue && " (Overdue)"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  <IconActionButton
                    onClick={() => onOpenEditTask(task)}
                    ariaLabel={`Edit ${task.title}`}
                    title="Edit Task"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </IconActionButton>
                  <IconActionButton
                    onClick={() => onDeleteTask(task.id)}
                    ariaLabel="Delete task"
                    title="Delete Task"
                    variant="destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </IconActionButton>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
