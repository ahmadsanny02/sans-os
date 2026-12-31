"use client"

import { useEffect } from "react"
import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from "@tanstack/react-query"

export interface GoogleCalendarStatus {
  connected: boolean
  isConfigured: boolean
  googleEmail: string | null
  calendarId: string
  timeZone: string
  lastSyncedAt: string | null
}

export interface GoogleSyncResponse {
  success: boolean
  created: number
  updated: number
  deleted: number
  pushed: number
  lastSyncedAt: string
}

const AUTO_SYNC_COOLDOWN_MS = 60 * 1000
let lastAutoSyncAttemptAt = 0

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  return data.error || fallback
}

async function fetchGoogleCalendarStatus(): Promise<GoogleCalendarStatus> {
  const res = await fetch("/api/integrations/google/status")
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to fetch Google Calendar status"))
  }
  return res.json()
}

export function useGoogleCalendarStatusQuery(): UseQueryResult<GoogleCalendarStatus, Error> {
  return useQuery<GoogleCalendarStatus, Error>({
    queryKey: ["google-calendar-status"],
    queryFn: fetchGoogleCalendarStatus,
    staleTime: 60 * 1000,
  })
}

async function triggerGoogleSync(): Promise<GoogleSyncResponse> {
  const res = await fetch("/api/integrations/google/sync", { method: "POST" })
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to sync Google Calendar"))
  }
  return res.json()
}

export function useGoogleCalendarSyncMutation(): UseMutationResult<GoogleSyncResponse, Error, void> {
  const queryClient = useQueryClient()
  return useMutation<GoogleSyncResponse, Error, void>({
    mutationFn: triggerGoogleSync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timetable"] })
      queryClient.invalidateQueries({ queryKey: ["google-calendar-status"] })
    },
  })
}

async function disconnectGoogleCalendar(): Promise<{ success: boolean }> {
  const res = await fetch("/api/integrations/google/disconnect", { method: "POST" })
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to disconnect Google Calendar"))
  }
  return res.json()
}

export function useDisconnectGoogleCalendarMutation(): UseMutationResult<{ success: boolean }, Error, void> {
  const queryClient = useQueryClient()
  return useMutation<{ success: boolean }, Error, void>({
    mutationFn: disconnectGoogleCalendar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["google-calendar-status"] })
    },
  })
}

async function updateGoogleTimeZone(timeZone: string): Promise<{ success: boolean; timeZone: string }> {
  const res = await fetch("/api/integrations/google/status", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ timeZone }),
  })
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to update timezone"))
  }
  return res.json()
}

export function useUpdateGoogleTimeZoneMutation(): UseMutationResult<{ success: boolean; timeZone: string }, Error, string> {
  const queryClient = useQueryClient()
  return useMutation<{ success: boolean; timeZone: string }, Error, string>({
    mutationFn: updateGoogleTimeZone,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["google-calendar-status"] })
    },
  })
}

export function useAutoGoogleCalendarSync(): {
  isConnected: boolean
  isSyncing: boolean
  triggerSync: () => void
} {
  const { data: status } = useGoogleCalendarStatusQuery()
  const syncMutation = useGoogleCalendarSyncMutation()
  const isConnected = Boolean(status?.connected)

  useEffect(() => {
    if (!status?.connected) return

    const now = Date.now()
    const lastServerSync = status.lastSyncedAt ? new Date(status.lastSyncedAt).getTime() : 0
    const mostRecent = Math.max(lastServerSync, lastAutoSyncAttemptAt)

    if (now - mostRecent < AUTO_SYNC_COOLDOWN_MS) return

    lastAutoSyncAttemptAt = now
    syncMutation.mutate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status?.connected])

  return {
    isConnected,
    isSyncing: syncMutation.isPending,
    triggerSync: () => {
      lastAutoSyncAttemptAt = Date.now()
      syncMutation.mutate()
    },
  }
}
