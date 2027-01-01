"use client"

import React from "react"
import {
  Timer,
  Play,
  Save,
  Clock,
  Coffee,
  Star,
  LayoutGrid,
  Zap,
  Calendar,
  Target,
} from "lucide-react"
import { UsePomodoroPageReturn } from "@/hooks/usePomodoroPage"
import { IntegrationMode } from "@/store/pomodoroStore"
import { PomodoroModeBadge, PomodoroSliderCard } from "./PomodoroSliderCard"
import { PomodoroSoundSettingsCard } from "./PomodoroSoundSettingsCard"
import { PomodoroBlockList } from "./PomodoroBlockList"

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

export function PomodoroConfigView({
  localConfig,
  isDirty,
  handleUpdateLocalConfig,
  handleSaveConfig,
  integrationMode,
  handleSetMode,
  selectedBlockId,
  handleSelectBlock,
  todayBlocks,
  autoActiveBlock,
  estimatedSessions,
  timetableLoading,
  todayString,
  currentTime,
  phase,
  handleQuickStart,
}: UsePomodoroPageReturn): React.JSX.Element {
  const currentMins = currentTime.getHours() * 60 + currentTime.getMinutes()
  const autoActiveOrFutureBlocks = todayBlocks
    .filter((block) => timeToMinutes(block.endTime) > currentMins)
    .slice()
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  return (
    <div className="mx-auto max-w-7xl gap-6 flex flex-col py-4 animate-in fade-in duration-200">
      <div className="relative overflow-hidden rounded-2xl border border-border/40 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 p-8 shadow-sm">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
        <div className="relative z-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Timer className="h-3.5 w-3.5" /> Pomodoro Settings
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Focus Configuration
          </h1>
          <p className="text-sm text-muted-foreground">
            Customize your Pomodoro sessions, break durations, and timetable
            block integration.
          </p>
        </div>
      </div>

      <div className="bento-card p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-foreground">
              {phase === "idle" ? "Ready to Focus?" : "Timer in Progress"}
            </p>
            <p className="text-xs text-muted-foreground">
              {phase === "idle"
                ? "Start a session using your current configuration."
                : "A Pomodoro session is already running."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleQuickStart}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-primary hover:bg-primary/95 px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <Play className="h-4 w-4" />
            {phase === "idle" ? "Start Pomodoro" : "Open Timer"}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          Timer Durations
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <PomodoroSliderCard
            icon={Timer}
            label="Focus Duration"
            description="Work sprint length"
            value={localConfig.focusDuration}
            min={5}
            max={60}
            step={5}
            unit="min"
            color="text-primary"
            onChange={(v) => handleUpdateLocalConfig({ focusDuration: v })}
          />
          <PomodoroSliderCard
            icon={Coffee}
            label="Short Break"
            description="Brief rest between sessions"
            value={localConfig.breakDuration}
            min={1}
            max={30}
            step={1}
            unit="min"
            color="text-emerald-500"
            onChange={(v) => handleUpdateLocalConfig({ breakDuration: v })}
          />
          <PomodoroSliderCard
            icon={Star}
            label="Long Break"
            description="Extended rest after full cycle"
            value={localConfig.longBreakDuration}
            min={5}
            max={60}
            step={5}
            unit="min"
            color="text-cyan-500"
            onChange={(v) => handleUpdateLocalConfig({ longBreakDuration: v })}
          />
          <PomodoroSliderCard
            icon={LayoutGrid}
            label="Sessions / Cycle"
            description="Focus sessions before long break"
            value={localConfig.sessionsBeforeLongBreak}
            min={2}
            max={8}
            step={1}
            unit=""
            color="text-amber-500"
            onChange={(v) =>
              handleUpdateLocalConfig({ sessionsBeforeLongBreak: v })
            }
          />
        </div>

        <PomodoroSoundSettingsCard
          config={localConfig}
          onUpdateConfig={handleUpdateLocalConfig}
        />

        <div className="space-y-4">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            Timetable Integration
          </h2>

          <div className="flex flex-col lg:flex-row gap-3">
            <PomodoroModeBadge
              active={integrationMode === "auto"}
              icon={Zap}
              label="Auto"
              description="Automatically detects which schedule block is running right now based on the real-time clock."
              onClick={() => handleSetMode("auto" as IntegrationMode)}
            />
            <PomodoroModeBadge
              active={integrationMode === "manual"}
              icon={Calendar}
              label="Manual"
              description="You choose which schedule block to associate with your Pomodoro session."
              onClick={() => handleSetMode("manual" as IntegrationMode)}
            />
          </div>

          {integrationMode === "auto" && (
            <div className="bento-card p-4 space-y-3">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Timetable Schedule — {todayString}
              </p>
              {timetableLoading ? (
                <div className="space-y-2">
                  <div className="h-14 w-full bg-muted/20 animate-pulse rounded-xl" />
                  <div className="h-14 w-full bg-muted/20 animate-pulse rounded-xl" />
                </div>
              ) : (
                <PomodoroBlockList
                  mode="auto"
                  blocks={autoActiveOrFutureBlocks}
                  activeBlockId={autoActiveBlock?.id ?? null}
                  focusDuration={localConfig.focusDuration}
                  breakDuration={localConfig.breakDuration}
                />
              )}
            </div>
          )}

          {integrationMode === "manual" && (
            <div className="space-y-3">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Select Block for Today — {todayString}
              </p>
              {timetableLoading ? (
                <div className="space-y-2">
                  <div className="h-14 w-full bg-muted/20 animate-pulse rounded-xl" />
                  <div className="h-14 w-full bg-muted/20 animate-pulse rounded-xl" />
                </div>
              ) : (
                <PomodoroBlockList
                  mode="manual"
                  blocks={todayBlocks}
                  activeBlockId={selectedBlockId}
                  focusDuration={localConfig.focusDuration}
                  breakDuration={localConfig.breakDuration}
                  estimatedSessions={estimatedSessions}
                  onSelectBlock={handleSelectBlock}
                />
              )}
            </div>
          )}
        </div>

        <div className="bento-card p-5 space-y-2">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 text-primary" /> How It Works
          </p>
          <ul className="text-xs text-muted-foreground space-y-1.5 list-none">
            <li className="flex gap-2">
              <span className="shrink-0">•</span>
              Click the floating timer button in the bottom-right corner to
              open/close the timer anywhere.
            </li>
            <li className="flex gap-2">
              <span className="shrink-0">•</span>A sound plays every time focus
              or break begins.
            </li>
            <li className="flex gap-2">
              <span className="shrink-0">•</span>
              In <strong className="text-foreground">Auto mode</strong>, the
              timer automatically shows which block you&apos;re in.
            </li>
            <li className="flex gap-2">
              <span className="shrink-0">•</span>
              In <strong className="text-foreground">Manual mode</strong>, pick
              a block to see how many sessions fit within it.
            </li>
          </ul>
        </div>

        {isDirty && (
          <div className="flex items-center justify-self-end gap-4 rounded-2xl border border-primary/30 bg-background/95 backdrop-blur-md px-5 py-3.5 max-w-fit shadow-2xl shadow-glow animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center gap-3 min-w-0">
              <div className="rounded-xl bg-primary/10 p-2 text-primary shrink-0">
                <Zap className="h-5 w-5 animate-pulse" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground">
                  Unsaved Changes
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  You have modified the Pomodoro configuration.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSaveConfig}
              className="flex items-center gap-1.5 shrink-0 rounded-xl bg-primary hover:bg-primary/95 active:scale-95 px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm transition-all cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
