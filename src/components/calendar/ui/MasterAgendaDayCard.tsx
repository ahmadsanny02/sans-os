"use client"

import React from "react"
import { format, isToday } from "date-fns"
import { ArrowRight, Briefcase, Calendar } from "lucide-react"
import { TimetableBlock } from "@/hooks/useDaily"
import { CategoryItem } from "@/hooks/useCategories"
import { getColorStyle } from "@/lib/categoryUtils"

export interface AgendaProjectItem {
  id: string
  name: string
  type: "project" | "task"
  projectName?: string
  deadline: string
  priority: string
  status?: string
  completed?: boolean
}

export interface GroupedAgendaDay {
  dayDate: Date
  dayStr: string
  timetableBlocks: TimetableBlock[]
  projectItems: AgendaProjectItem[]
  totalCount: number
}

interface MasterAgendaDayCardProps {
  group: GroupedAgendaDay
  isSelected: boolean
  categories: CategoryItem[]
  onSelectDate: (dateStr: string) => void
}

export function MasterAgendaDayCard({
  group,
  isSelected,
  categories,
  onSelectDate,
}: MasterAgendaDayCardProps): React.JSX.Element {
  const isTodayDate = isToday(group.dayDate)

  return (
    <div
      className={`rounded-2xl border transition-all p-4 space-y-3.5 ${
        isSelected
          ? "border-primary/40 bg-primary/5 shadow-glass"
          : "border-border/60 bg-card/25 hover:bg-card/50"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/30 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectDate(group.dayStr)}
            className="text-sm font-extrabold text-foreground hover:text-primary transition-colors flex items-center gap-1.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-lg"
          >
            <Calendar className="h-4 w-4 text-primary shrink-0" />
            <span>{format(group.dayDate, "EEEE, MMMM d, yyyy")}</span>
            <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
          </button>

          <div className="flex items-center gap-1.5 flex-wrap">
            {isTodayDate && (
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/30 uppercase tracking-wider">
                Today
              </span>
            )}
            {isSelected && (
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/30 uppercase tracking-wider truncate max-w-full">
                Selected
              </span>
            )}
          </div>
        </div>

        <span className="text-xs font-bold text-muted-foreground bg-secondary/50 px-2.5 py-1 rounded-full border border-border/40 shrink-0 self-start sm:self-auto">
          {group.totalCount} {group.totalCount === 1 ? "item" : "items"}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {group.timetableBlocks.map((b) => {
          const blockColor =
            categories.find(
              (c) => c.name.toLowerCase() === b.category?.toLowerCase()
            )?.color ||
            b.color ||
            "blue"
          const color = getColorStyle(blockColor)
          return (
            <div
              key={b.id}
              className="rounded-xl border p-3.5 text-xs space-y-1.5 bg-card/60 shadow-sm border-border/60"
            >
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span
                  className={`text-micro font-black uppercase tracking-wider px-2 py-1 rounded-full ${color.badgeBg}`}
                >
                  {b.category || "Timetable"}
                </span>
                <span className="text-xs font-bold text-muted-foreground">
                  {b.startTime} - {b.endTime}
                </span>
              </div>
              <p className="font-bold text-foreground leading-relaxed break-words">
                {b.title}
              </p>
            </div>
          )
        })}

        {group.projectItems.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-accent-foreground/25 bg-accent/35 p-3.5 text-xs space-y-1.5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <span className="text-micro font-black uppercase tracking-wider text-accent-foreground flex items-center gap-1">
                <Briefcase className="h-3 w-3" />{" "}
                {item.type === "project" ? "Project Deadline" : "Task Deadline"}
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {item.status && (
                  <span className="text-micro font-extrabold uppercase px-2 py-1 rounded-xl bg-primary/10 text-primary border border-primary/20">
                    {item.status}
                  </span>
                )}
                <span className="text-micro font-extrabold uppercase px-2 py-1 rounded-xl bg-secondary/70 text-foreground border border-border/60">
                  {item.priority}
                </span>
              </div>
            </div>
            <p className="font-bold text-foreground leading-relaxed break-words">
              {item.name}
            </p>
            {item.projectName && (
              <p className="text-xs text-muted-foreground italic">
                Project: {item.projectName}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
