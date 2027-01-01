"use client"

import React from "react"
import {
  AlertTriangle,
  Calendar,
  Folder,
  FolderOpen,
  Trash2,
} from "lucide-react"
import { Project } from "@/hooks/useProjects"
import { CategoryItem } from "@/hooks/useCategories"
import { formatDate, isOverdue } from "@/hooks/useProjectsPage"
import { getCategoryStyle } from "@/lib/categoryUtils"
import {
  PROJECT_PRIORITY_THEMES,
  PROJECT_STATUS_THEMES,
} from "./ProjectBadgeDropdown"

interface ProjectListCardProps {
  project: Project
  isSelected: boolean
  categories: CategoryItem[]
  isPendingDelete: boolean
  onSelect: (id: string) => void
  onDelete: (id: string, e: React.MouseEvent) => Promise<void>
}

export function ProjectListCard({
  project,
  isSelected,
  categories,
  isPendingDelete,
  onSelect,
  onDelete,
}: ProjectListCardProps): React.JSX.Element {
  const totalTasks = project.tasks.length
  const completedTasks = project.tasks.filter((t) => t.completed).length
  const progressPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const priorityTheme =
    PROJECT_PRIORITY_THEMES[project.priority] || PROJECT_PRIORITY_THEMES.Medium
  const statusTheme =
    PROJECT_STATUS_THEMES[project.status] || PROJECT_STATUS_THEMES.Planning
  const isOver = isOverdue(project.deadline, project.status === "Completed")

  return (
    <div
      onClick={() => onSelect(project.id)}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onKeyDown={(e) => {
        if (
          e.target === e.currentTarget &&
          (e.key === "Enter" || e.key === " ")
        ) {
          e.preventDefault()
          onSelect(project.id)
        }
      }}
      className={`outline-none focus-visible:ring-2 focus-visible:ring-primary group relative rounded-2xl border p-5 transition-all duration-300 cursor-pointer select-none overflow-hidden min-w-0 ${
        isSelected
          ? "border-primary/50 bg-gradient-to-br from-primary/10 via-card to-card shadow-[0_0_30px_-5px_rgba(var(--primary),0.3)]"
          : "border-border/40 bg-card/40 hover:bg-card/80 shadow-sm hover:border-primary/30 hover:shadow-glow"
      }`}
    >
      <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 transition-opacity opacity-0 group-hover:opacity-100" />

      <div className="relative space-y-4 min-w-0">
        <div className="flex items-start justify-between gap-3 min-w-0">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                isSelected
                  ? "bg-primary/20 border-primary/30 text-primary"
                  : "bg-secondary/50 border-border/50 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 group-hover:border-primary/20"
              }`}
            >
              {isSelected ? (
                <FolderOpen className="h-5 w-5 animate-in fade-in" />
              ) : (
                <Folder className="h-5 w-5" />
              )}
            </div>
            <div className="space-y-1 min-w-0 pt-0.5">
              <h4 className="text-sm font-bold text-foreground truncate leading-tight group-hover:text-primary transition-colors">
                {project.name}
              </h4>
              {project.description && (
                <p className="text-xs text-muted-foreground line-clamp-1 leading-normal">
                  {project.description}
                </p>
              )}
              <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                <div className="px-2.5 py-1 text-micro rounded-full border border-border/30 bg-secondary/30 text-muted-foreground font-medium w-fit">
                  Added: {formatDate(project.createdAt)}
                </div>
                {project.category && (
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-1 text-micro font-bold border uppercase tracking-wider ${
                      getCategoryStyle(project.category, categories).badgeBg
                    }`}
                  >
                    {project.category}
                    {project.subCategory && (
                      <span className="opacity-70 font-medium ml-1">
                        {" "}
                        • {project.subCategory}
                      </span>
                    )}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => onDelete(project.id, e)}
            disabled={isPendingDelete}
            className="opacity-100 sm:[@media(hover:hover)]:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all shrink-0 cursor-pointer"
            aria-label={`Delete project ${project.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-2 bg-background/40 rounded-xl p-3 border border-border/30">
          <div className="flex justify-between items-center text-xs font-bold text-muted-foreground uppercase tracking-wider">
            <span>Progress</span>
            <span className="text-foreground">
              {completedTasks}/{totalTasks} ({progressPct}%)
            </span>
          </div>
          <div className="h-2 w-full bg-secondary/80 dark:bg-white/10 rounded-full overflow-hidden border border-border/20">
            <div
              className="h-full bg-gradient-to-r from-primary/80 to-primary rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(var(--primary),0.5)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-micro font-bold uppercase tracking-wider">
          <span
            className={`px-2.5 py-1 rounded-full border flex items-center gap-1 ${statusTheme.bg} ${statusTheme.text} ${statusTheme.border}`}
          >
            <div
              className={`h-1.5 w-1.5 rounded-full ${statusTheme.text
                .split(" ")[0]
                .replace("text-", "bg-")} shadow-[0_0_5px_currentColor]`}
            />
            {project.status}
          </span>
          <span
            className={`px-2.5 py-1 rounded-full border ${priorityTheme.bg} ${priorityTheme.text} ${priorityTheme.border}`}
          >
            {project.priority}
          </span>
          {project.deadline && (
            <span
              className={`px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
                isOver
                  ? "bg-rose-500/10 text-rose-500 border-rose-500/20 dark:text-rose-400"
                  : "bg-slate-500/10 text-slate-500 border-slate-500/20"
              }`}
            >
              <Calendar className="h-3 w-3 shrink-0" />
              <span>{formatDate(project.deadline)}</span>
              {isOver && (
                <AlertTriangle className="h-3 w-3 shrink-0 animate-pulse text-rose-500" />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
