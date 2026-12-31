"use client"

import React, { useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import {
  Calendar,
  RefreshCw,
  Link2,
  Unlink,
  CheckCircle2,
  AlertCircle,
  Globe,
  Loader2,
} from "lucide-react"
import {
  useGoogleCalendarStatusQuery,
  useGoogleCalendarSyncMutation,
  useDisconnectGoogleCalendarMutation,
  useUpdateGoogleTimeZoneMutation,
} from "@/hooks/useGoogleCalendar"
import { CustomSelect } from "@/components/ui/CustomSelect"
import { confirmDestructive, showError, showSuccessToast } from "@/lib/sweetalert"

const TIMEZONE_OPTIONS = [
  { value: "Asia/Jakarta", label: "WIB — Asia/Jakarta (UTC+7)" },
  { value: "Asia/Makassar", label: "WITA — Asia/Makassar (UTC+8)" },
  { value: "Asia/Jayapura", label: "WIT — Asia/Jayapura (UTC+9)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (UTC+8)" },
  { value: "UTC", label: "UTC (UTC+0)" },
]

export function GoogleCalendarSettingsView(): React.JSX.Element {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { data: status, isLoading, isError, error } = useGoogleCalendarStatusQuery()
  const syncMutation = useGoogleCalendarSyncMutation()
  const disconnectMutation = useDisconnectGoogleCalendarMutation()
  const updateTzMutation = useUpdateGoogleTimeZoneMutation()

  const googleParam = searchParams.get("google")

  useEffect(() => {
    if (!googleParam) return
    if (googleParam === "connected") {
      showSuccessToast("Google Calendar connected & synced")
    } else if (googleParam === "config_error") {
      showError(
        "Configuration Missing",
        "Google OAuth environment variables are not configured on the server yet."
      )
    } else if (googleParam === "no_refresh_token") {
      showError(
        "Authorization Incomplete",
        "Google did not return a refresh token. Please revoke SansOS access in your Google Account and reconnect."
      )
    } else if (googleParam === "error") {
      showError("Connection Failed", "Failed to connect Google Calendar. Please try again.")
    }
    router.replace("/settings?tab=integrations")
  }, [googleParam, router])

  const handleSyncNow = async (): Promise<void> => {
    try {
      const res = await syncMutation.mutateAsync()
      const totalChanges = res.created + res.updated + res.deleted + res.pushed
      showSuccessToast(
        totalChanges > 0
          ? `Synced (${res.created} added, ${res.updated} updated, ${res.deleted} removed, ${res.pushed} pushed)`
          : "Google Calendar is already up to date"
      )
    } catch (err) {
      await showError("Sync Failed", err instanceof Error ? err.message : "Failed to sync Google Calendar.")
    }
  }

  const handleDisconnect = async (): Promise<void> => {
    const confirmed = await confirmDestructive(
      "Disconnect Google Calendar",
      "Existing schedules in SansOS will remain, but two-way sync with Google Calendar will stop."
    )
    if (!confirmed) return
    try {
      await disconnectMutation.mutateAsync()
      showSuccessToast("Google Calendar disconnected")
    } catch (err) {
      await showError("Error", err instanceof Error ? err.message : "Failed to disconnect.")
    }
  }

  const handleTimeZoneChange = async (newTz: string): Promise<void> => {
    try {
      await updateTzMutation.mutateAsync(newTz)
      showSuccessToast(`Timezone updated to ${newTz}`)
    } catch (err) {
      await showError("Error", err instanceof Error ? err.message : "Failed to update timezone.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="bento-card p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-border/40 pb-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-primary/10 p-2.5 text-primary shrink-0">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  Google Calendar Two-Way Sync
                </h2>
                {!isLoading && status?.connected && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Connected
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Automatically sync Daily Flow <strong>Specific Date</strong> schedules two-way with your Primary Google Calendar. All-day events and recurring SansOS fixed/weekly templates are skipped.
              </p>
            </div>
          </div>

          {!isLoading && !isError && (
            <div className="flex items-center gap-2 shrink-0">
              {status?.connected ? (
                <>
                  <button
                    type="button"
                    onClick={handleSyncNow}
                    disabled={syncMutation.isPending}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${syncMutation.isPending ? "animate-spin" : ""}`} />
                    <span>{syncMutation.isPending ? "Syncing..." : "Sync Now"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    disabled={disconnectMutation.isPending}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-xs font-semibold text-destructive hover:bg-destructive/20 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                    <span>Disconnect</span>
                  </button>
                </>
              ) : (
                <a
                  href="/api/integrations/google/connect"
                  className={`inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 ${
                    status && !status.isConfigured ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Connect Google Calendar</span>
                </a>
              )}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-12 w-full rounded-xl bg-muted/20" />
            <div className="h-12 w-2/3 rounded-xl bg-muted/20" />
          </div>
        ) : isError ? (
          <div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-xs font-semibold text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error?.message || "Failed to load Google Calendar connection status."}</span>
          </div>
        ) : (
          <div className="space-y-4">
            {!status?.isConfigured && (
              <div className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-xs text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Google OAuth Environment Variables Missing</p>
                  <p className="text-muted-foreground">
                    Set <code className="font-mono text-foreground">GOOGLE_CLIENT_ID</code>,{" "}
                    <code className="font-mono text-foreground">GOOGLE_CLIENT_SECRET</code>,{" "}
                    <code className="font-mono text-foreground">GOOGLE_REDIRECT_URI</code>, and{" "}
                    <code className="font-mono text-foreground">GOOGLE_TOKEN_ENCRYPTION_KEY</code> in your environment to enable connection.
                  </p>
                </div>
              </div>
            )}

            {status?.connected && (
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border/60 bg-card/40 p-4 space-y-1">
                  <span className="text-micro font-bold uppercase tracking-wider text-muted-foreground">
                    Connected Account
                  </span>
                  <p className="text-sm font-bold text-foreground truncate">
                    {status.googleEmail || "Primary Google Account"}
                  </p>
                  <span className="text-xs text-muted-foreground">Calendar: {status.calendarId}</span>
                </div>

                <div className="rounded-xl border border-border/60 bg-card/40 p-4 space-y-1">
                  <span className="text-micro font-bold uppercase tracking-wider text-muted-foreground">
                    Last Synced
                  </span>
                  <p className="text-sm font-bold text-foreground">
                    {status.lastSyncedAt
                      ? new Date(status.lastSyncedAt).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Not synced yet"}
                  </p>
                  <span className="text-xs text-muted-foreground">Auto-syncs on /daily &amp; /calendar</span>
                </div>

                <div className="rounded-xl border border-border/60 bg-card/40 p-4 space-y-1.5">
                  <label className="text-micro font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Globe className="h-3 w-3 text-primary" />
                    Sync Timezone
                    {updateTzMutation.isPending && <Loader2 className="h-3 w-3 animate-spin text-primary ml-1" />}
                  </label>
                  <CustomSelect
                    value={status.timeZone}
                    onChange={(val) => handleTimeZoneChange(String(val))}
                    options={TIMEZONE_OPTIONS}
                    size="sm"
                    fullWidth
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
