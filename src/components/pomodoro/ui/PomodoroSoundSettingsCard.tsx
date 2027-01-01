"use client"

import React from "react"
import { Volume2 } from "lucide-react"
import { PomodoroConfig } from "@/store/pomodoroStore"
import { playPomodoroSound } from "@/lib/pomodoro-sound"
import { CustomSelect } from "@/components/ui/CustomSelect"

interface PomodoroSoundSettingsCardProps {
  config: PomodoroConfig
  onUpdateConfig: (partial: Partial<PomodoroConfig>) => void
}

export function PomodoroSoundSettingsCard({
  config,
  onUpdateConfig,
}: PomodoroSoundSettingsCardProps): React.JSX.Element {
  return (
    <div className="space-y-4">
      <h2 className="text-base font-bold text-foreground flex items-center gap-2">
        <Volume2 className="h-4 w-4 text-primary" />
        Sound Settings
      </h2>

      <div className="bento-card p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <span className="text-sm font-bold text-foreground">
              Sound Notifications
            </span>
            <p className="text-xs text-muted-foreground">
              Play acoustic tones when a focus or break period starts.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {config.soundEnabled && (
              <div className="flex items-center gap-1.5 rounded-xl bg-secondary/60 border border-border/40 p-1">
                <span className="text-xs text-muted-foreground font-semibold px-2 uppercase tracking-wider">
                  Test:
                </span>
                <button
                  type="button"
                  onClick={() => playPomodoroSound("focus", config)}
                  className="flex items-center gap-1 rounded-lg hover:bg-secondary/90 px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all active:scale-95 cursor-pointer"
                  title="Test focus sound"
                >
                  Focus
                </button>
                <div className="h-3 w-px bg-border/40" />
                <button
                  type="button"
                  onClick={() => playPomodoroSound("break", config)}
                  className="flex items-center gap-1 rounded-lg hover:bg-secondary/90 px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all active:scale-95 cursor-pointer"
                  title="Test break sound"
                >
                  Break
                </button>
                <div className="h-3 w-px bg-border/40" />
                <button
                  type="button"
                  onClick={() => playPomodoroSound("long-break", config)}
                  className="flex items-center gap-1 rounded-lg hover:bg-secondary/90 px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all active:scale-95 cursor-pointer"
                  title="Test long break sound"
                >
                  Long
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() =>
                onUpdateConfig({ soundEnabled: !config.soundEnabled })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                config.soundEnabled ? "bg-primary" : "bg-muted"
              }`}
              role="switch"
              aria-checked={config.soundEnabled}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  config.soundEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {config.soundEnabled && (
          <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-border/30">
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-foreground">
                <span>Sound Volume</span>
                <span className="text-muted-foreground">
                  {Math.round((config.soundVolume ?? 0.5) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.05}
                value={config.soundVolume}
                onChange={(e) =>
                  onUpdateConfig({ soundVolume: Number(e.target.value) })
                }
                className="w-full h-2 rounded-full appearance-none cursor-pointer accent-primary bg-secondary"
                aria-label="Sound notification volume"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-bold text-foreground">
                Sound Style (Tone Type)
              </span>
              <CustomSelect
                value={config.soundType}
                onChange={(val) =>
                  onUpdateConfig({
                    soundType: val as
                      | "sine"
                      | "triangle"
                      | "square"
                      | "sawtooth",
                  })
                }
                options={[
                  { value: "sine", label: "Sine (Soft Chime)" },
                  { value: "triangle", label: "Triangle (Retro Warm)" },
                  { value: "square", label: "Square (Retro Arcade)" },
                  { value: "sawtooth", label: "Sawtooth (Bright Alarm)" },
                ]}
                fullWidth
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
