"use client"

import React from "react"
import {
  Link2,
  MapPin,
  Globe,
  Building2,
  Calendar,
  CalendarDays,
  Repeat,
} from "lucide-react"
import type { CategoryItem, SubCategoryItem } from "@/hooks/useCategories"
import { CustomSelect } from "@/components/ui/CustomSelect"
import { CustomTimePicker } from "@/components/ui/CustomTimePicker"
import { FormField } from "@/components/ui/FormField"
import { ToggleSwitchCard } from "@/components/ui/ToggleSwitchCard"
import { DayOfWeekChecklist } from "./DayOfWeekChecklist"

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

export function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60) % 24
  const m = mins % 60
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`
}

const SCHEDULE_TYPE_OPTIONS: Array<{
  value: "custom" | "weekly" | "fixed"
  label: string
  shortLabel: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  {
    value: "custom",
    label: "Specific Date (One-off)",
    shortLabel: "Specific Date",
    icon: Calendar,
  },
  {
    value: "weekly",
    label: "Specific Day(s) (Weekly)",
    shortLabel: "Weekly Days",
    icon: CalendarDays,
  },
  {
    value: "fixed",
    label: "Every Day (Fixed)",
    shortLabel: "Every Day",
    icon: Repeat,
  },
]

export interface FlowEntryFieldsProps {
  idPrefix: string
  date: string
  setDate: (v: string) => void
  startTime: string
  setStartTime: (v: string) => void
  endTime: string
  setEndTime: (v: string) => void
  duration: string
  setDuration: (v: string) => void
  title: string
  setTitle: (v: string) => void
  entryType: "online" | "offline"
  setEntryType: (v: "online" | "offline") => void
  link: string
  setLink: (v: string) => void
  location: string
  setLocation: (v: string) => void
  category: string
  setCategory: (v: string) => void
  subCategory: string
  setSubCategory: (v: string) => void
  scheduleType: "custom" | "weekly" | "fixed"
  setScheduleType: (v: "custom" | "weekly" | "fixed") => void
  isTodo: boolean
  setIsTodo: (v: boolean) => void
  daysOfWeek: number[]
  setDaysOfWeek: (days: number[]) => void
  categories: CategoryItem[]
  flowCategories: CategoryItem[]
  subCategories: SubCategoryItem[]
}

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"

export function FlowEntryFields({
  idPrefix,
  date,
  setDate,
  startTime,
  setStartTime,
  endTime,
  setEndTime,
  duration,
  setDuration,
  title,
  setTitle,
  entryType,
  setEntryType,
  link,
  setLink,
  location,
  setLocation,
  category,
  setCategory,
  subCategory,
  setSubCategory,
  scheduleType,
  setScheduleType,
  isTodo,
  setIsTodo,
  daysOfWeek,
  setDaysOfWeek,
  categories,
  flowCategories,
  subCategories,
}: FlowEntryFieldsProps): React.JSX.Element {
  const defaultFallbackCategories = ["General"]
  const activeCatId = categories.find(
    (c) => c.name.toLowerCase() === category.toLowerCase()
  )?.id
  const availableSubs = activeCatId
    ? subCategories.filter((sc) => sc.categoryId === activeCatId)
    : []

  const showDateField = scheduleType === "custom"

  return (
    <div className="space-y-5">
      {/* 1. Schedule Type Choice Buttons */}
      <div className="space-y-3">
        <FormField label="Schedule Type">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-xl bg-secondary/40 p-1 border border-border/60">
            {SCHEDULE_TYPE_OPTIONS.map(({ value, label, shortLabel, icon: Icon }) => {
              const isActive = scheduleType === value
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setScheduleType(value)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden md:inline">{label}</span>
                  <span className="md:hidden">{shortLabel}</span>
                </button>
              )
            })}
          </div>
        </FormField>

        {scheduleType === "weekly" && (
          <div className="animate-in fade-in duration-200">
            <DayOfWeekChecklist
              selectedDays={daysOfWeek}
              onChange={setDaysOfWeek}
            />
          </div>
        )}
      </div>

      {/* 2. Date (when Specific Date) & Start Time - Duration - End Time */}
      <div
        className={`grid gap-4 sm:grid-cols-2 ${
          showDateField ? "lg:grid-cols-4" : "lg:grid-cols-3"
        }`}
      >
        {showDateField && (
          <FormField label="Date" htmlFor={`${idPrefix}-date`}>
            <input
              id={`${idPrefix}-date`}
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
        )}

        <FormField label="Start Time" htmlFor={`${idPrefix}-startTime`}>
          <CustomTimePicker
            id={`${idPrefix}-startTime`}
            required
            value={startTime}
            onChange={setStartTime}
          />
        </FormField>

        <FormField label="Duration (minutes)" htmlFor={`${idPrefix}-duration`}>
          <input
            id={`${idPrefix}-duration`}
            type="number"
            min="1"
            required
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>

        <FormField label="End Time" htmlFor={`${idPrefix}-endTime`}>
          <CustomTimePicker
            id={`${idPrefix}-endTime`}
            required
            value={endTime}
            onChange={setEndTime}
          />
        </FormField>
      </div>

      {/* 3. Name of Schedule */}
      <FormField label="Name of Schedule *" htmlFor={`${idPrefix}-title`}>
        <input
          id={`${idPrefix}-title`}
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Code Review, Gym Session, Morning Standup..."
          className={`${INPUT_CLASS} py-2.5`}
        />
      </FormField>

      {/* 4. Type (Online / Offline) + Conditional Link / Location */}
      <div className="grid gap-4 md:grid-cols-12 items-end">
        <FormField label="Type (Online / Offline)" className="md:col-span-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-secondary/40 p-1 border border-border/60">
            <button
              type="button"
              onClick={() => setEntryType("online")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all cursor-pointer ${
                entryType === "online"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Online</span>
            </button>
            <button
              type="button"
              onClick={() => setEntryType("offline")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all cursor-pointer ${
                entryType === "offline"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Offline</span>
            </button>
          </div>
        </FormField>

        <div className="md:col-span-8">
          {entryType === "online" ? (
            <FormField
              htmlFor={`${idPrefix}-link`}
              label={
                <>
                  <Link2 className="h-3.5 w-3.5 text-primary" />
                  <span>Meeting / Reference Link (Optional)</span>
                </>
              }
            >
              <input
                id={`${idPrefix}-link`}
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="e.g. https://meet.google.com/..., https://zoom.us/j/..."
                className={`${INPUT_CLASS} py-2.5`}
              />
            </FormField>
          ) : (
            <FormField
              htmlFor={`${idPrefix}-location`}
              label={
                <>
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  <span>Location (Optional)</span>
                </>
              }
            >
              <input
                id={`${idPrefix}-location`}
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Ruang Meeting Lt. 2, Kopi Kenangan, Kampus..."
                className={`${INPUT_CLASS} py-2.5`}
              />
            </FormField>
          )}
        </div>
      </div>

      {/* 5. Category, Sub-category & Focus Task */}
      <div className="relative z-20 border-t border-dashed border-border/60 pt-4">
        <div
          className={`grid gap-4 sm:grid-cols-2 ${
            availableSubs.length > 0 ? "lg:grid-cols-3" : "lg:grid-cols-2"
          }`}
        >
          <FormField label="Category" htmlFor={`${idPrefix}-category`}>
            <CustomSelect
              id={`${idPrefix}-category`}
              value={category}
              onChange={(val) => {
                setCategory(String(val))
                setSubCategory("")
              }}
              options={
                flowCategories.length > 0
                  ? flowCategories.map((c) => ({
                      value: c.name,
                      label: c.name,
                    }))
                  : defaultFallbackCategories.map((catName) => ({
                      value: catName,
                      label: catName,
                    }))
              }
              fullWidth
            />
          </FormField>

          {availableSubs.length > 0 && (
            <FormField
              label="Sub-category"
              htmlFor={`${idPrefix}-subCategory`}
              className="animate-in fade-in duration-200"
            >
              <CustomSelect
                id={`${idPrefix}-subCategory`}
                value={subCategory}
                onChange={(val) => setSubCategory(String(val))}
                options={[
                  { value: "", label: "None (No sub-category)" },
                  ...availableSubs.map((sc) => ({
                    value: sc.name,
                    label: sc.name,
                  })),
                ]}
                fullWidth
              />
            </FormField>
          )}

          <div className="flex items-end pb-0.5">
            <ToggleSwitchCard
              checked={isTodo}
              onToggle={() => setIsTodo(!isTodo)}
              title="To-Do / Focus Task"
              subtitle="Integrate in Pomodoro"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
