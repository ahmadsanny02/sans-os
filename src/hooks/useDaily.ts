import {
  useQuery,
  useMutation,
  useQueryClient,
  useMutationState,
  type UseQueryResult,
  type UseMutationResult,
} from "@tanstack/react-query"
import { useWorkspaceStore } from "@/store/workspaceStore"

export interface Priority {
  id: string
  userId: string
  date: string
  text: string
  category: string
  subCategory?: string | null
  orderIndex: number
  completed: boolean
  rolloverCount: number
  link: string | null
  location?: string | null
  createdAt: string
}

export interface TimetableSubSchedule {
  id: string
  userId: string
  timetableBlockId: string
  title: string
  startTime?: string | null
  endTime?: string | null
  completed: boolean
  completedDate?: string | null
  createdAt: string
}

export interface TimetableBlock {
  id: string
  userId: string
  dayOfWeek: number
  startTime: string
  endTime: string
  title: string
  category: string
  subCategory?: string | null
  color: string
  link: string | null
  location?: string | null
  createdAt: string
  date: string | null
  isTodo: boolean
  googleEventId?: string | null
  googleCalendarId?: string | null
  googleEtag?: string | null
  syncSource?: string
  subSchedules?: TimetableSubSchedule[]
}

export interface CreatePriorityInput {
  date: string
  text: string
  orderIndex?: number
  link?: string
  location?: string | null
  category?: string
  subCategory?: string | null
}

export interface UpdatePriorityInput {
  id: string
  text?: string
  link?: string
  location?: string | null
  category?: string
  subCategory?: string | null
  date?: string
}

export interface CreateTimetableBlockInput {
  dayOfWeek: number
  startTime: string
  endTime: string
  title: string
  category?: string
  color?: string
  date?: string
  isTodo?: boolean
  link?: string
  location?: string | null
  subCategory?: string | null
  subSchedules?: Array<{ title: string; startTime?: string; endTime?: string }>
}

export interface UpdateTimetableBlockInput {
  id: string
  dayOfWeek?: number
  startTime?: string
  endTime?: string
  title?: string
  category?: string
  color?: string
  date?: string | null
  isTodo?: boolean
  link?: string
  location?: string | null
  subCategory?: string | null
}

export interface CreateTimetableSubScheduleInput {
  timetableBlockId: string
  title: string
  startTime?: string | null
  endTime?: string | null
}

export interface UpdateTimetableSubScheduleInput {
  id: string
  title?: string
  startTime?: string | null
  endTime?: string | null
}

// --- PRIORITIES ---

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  const errorData = (await res.json().catch(() => ({}))) as { error?: string }
  return errorData.error || fallback
}

async function fetchPriorities(date: string): Promise<Priority[]> {
  const res = await fetch(`/api/priorities?date=${date}`)
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to fetch priorities"))
  }
  return res.json()
}

export function usePrioritiesQuery(date: string): UseQueryResult<Priority[], Error> {
  const realTodayDate = useWorkspaceStore((state) => state.realTodayDate)
  return useQuery<Priority[]>({
    queryKey: ["priorities", date, realTodayDate],
    queryFn: () => fetchPriorities(date),
    enabled: !!date,
  })
}

async function fetchPrioritiesRange(startDate: string, endDate: string): Promise<Priority[]> {
  const res = await fetch(`/api/priorities?startDate=${startDate}&endDate=${endDate}`)
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to fetch priorities range"))
  }
  return res.json()
}

export function usePrioritiesRangeQuery(startDate: string, endDate: string): UseQueryResult<Priority[], Error> {
  return useQuery<Priority[]>({
    queryKey: ["priorities-range", startDate, endDate],
    queryFn: () => fetchPrioritiesRange(startDate, endDate),
    enabled: !!startDate && !!endDate,
  })
}

async function createPriority(body: CreatePriorityInput): Promise<Priority> {
  const res = await fetch("/api/priorities", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to create priority"))
  }
  return res.json()
}

export function useCreatePriorityMutation(): UseMutationResult<Priority, Error, CreatePriorityInput> {
  const queryClient = useQueryClient()
  return useMutation<Priority, Error, CreatePriorityInput>({
    mutationFn: createPriority,
    onSuccess: (newPriority, variables) => {
      const queryCache = queryClient.getQueryCache()
      const queries = queryCache.findAll({ queryKey: ["priorities", variables.date], exact: false })
      queries.forEach((q) => {
        const old = q.state.data as Priority[] | undefined
        if (Array.isArray(old)) {
          queryClient.setQueryData(
            q.queryKey,
            [...old.filter((p) => p.id !== newPriority.id), newPriority].sort((a, b) => a.orderIndex - b.orderIndex)
          )
        }
      })
      queryClient.invalidateQueries({ queryKey: ["priorities"] })
      queryClient.invalidateQueries({ queryKey: ["priorities-range"] })
    },
  })
}

async function togglePriority(body: { id: string; completed: boolean }): Promise<Priority> {
  const res = await fetch("/api/priorities", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    throw new Error("Failed to toggle priority")
  }
  return res.json()
}

export function useTogglePriorityMutation(date: string): UseMutationResult<
  Priority,
  Error,
  { id: string; completed: boolean },
  { previousQueriesData: { queryKey: readonly unknown[]; data: unknown }[] }
> {
  const queryClient = useQueryClient()
  return useMutation<
    Priority,
    Error,
    { id: string; completed: boolean },
    { previousQueriesData: { queryKey: readonly unknown[]; data: unknown }[] }
  >({
    mutationKey: ["toggle-priority"],
    mutationFn: togglePriority,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["priorities", date] })
      const queryCache = queryClient.getQueryCache()
      const queries = queryCache.findAll({ queryKey: ["priorities", date], exact: false })

      const previousQueriesData = queries.map((q) => ({
        queryKey: q.queryKey,
        data: q.state.data,
      }))

      queries.forEach((q) => {
        const oldData = q.state.data as Priority[] | undefined
        if (Array.isArray(oldData)) {
          queryClient.setQueryData(
            q.queryKey,
            oldData.map((p) =>
              p.id === variables.id ? { ...p, completed: variables.completed } : p
            )
          )
        }
      })

      return { previousQueriesData }
    },
    onError: (err, variables, context) => {
      if (context?.previousQueriesData) {
        context.previousQueriesData.forEach((q) => {
          queryClient.setQueryData(q.queryKey, q.data)
        })
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["priorities"] })
      queryClient.invalidateQueries({ queryKey: ["priorities-range"] })
    },
  })
}

export function usePendingPriorityIds(): string[] {
  const pending = useMutationState({
    filters: { mutationKey: ["toggle-priority"], status: "pending" },
    select: (mutation) => {
      const vars = mutation.state.variables as { id?: string } | undefined
      return vars?.id
    },
  })
  return pending.filter((id): id is string => typeof id === "string")
}

async function deletePriority(id: string): Promise<{ success: boolean }> {
  const res = await fetch(`/api/priorities?id=${id}`, {
    method: "DELETE",
  })
  if (!res.ok) {
    throw new Error("Failed to delete priority")
  }
  return res.json()
}

export function useDeletePriorityMutation(): UseMutationResult<
  { success: boolean },
  Error,
  string,
  { previousQueriesData: { queryKey: readonly unknown[]; data: unknown }[] }
> {
  const queryClient = useQueryClient()
  return useMutation<
    { success: boolean },
    Error,
    string,
    { previousQueriesData: { queryKey: readonly unknown[]; data: unknown }[] }
  >({
    mutationFn: deletePriority,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["priorities"] })
      const queryCache = queryClient.getQueryCache()
      const queries = queryCache.findAll({ queryKey: ["priorities"], exact: false })

      const previousQueriesData = queries.map((q) => ({
        queryKey: q.queryKey,
        data: q.state.data,
      }))

      queries.forEach((q) => {
        const oldData = q.state.data as Priority[] | undefined
        if (Array.isArray(oldData)) {
          queryClient.setQueryData(q.queryKey, oldData.filter((p) => p.id !== id))
        }
      })

      return { previousQueriesData }
    },
    onError: (err, id, context) => {
      if (context?.previousQueriesData) {
        context.previousQueriesData.forEach((q) => {
          queryClient.setQueryData(q.queryKey, q.data)
        })
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["priorities"] })
      queryClient.invalidateQueries({ queryKey: ["priorities-range"] })
      queryClient.invalidateQueries({ queryKey: ["timetable"] })
    },
  })
}

// --- TIMETABLE ---

async function fetchTimetable(): Promise<TimetableBlock[]> {
  const res = await fetch("/api/timetable")
  if (!res.ok) {
    throw new Error("Failed to fetch timetable")
  }
  return res.json()
}

export function useTimetableQuery(): UseQueryResult<TimetableBlock[], Error> {
  return useQuery<TimetableBlock[]>({
    queryKey: ["timetable"],
    queryFn: fetchTimetable,
  })
}

async function createTimetableBlock(body: CreateTimetableBlockInput): Promise<TimetableBlock> {
  const res = await fetch("/api/timetable", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    throw new Error("Failed to create timetable block")
  }
  return res.json()
}

export function useCreateTimetableBlockMutation(): UseMutationResult<
  TimetableBlock,
  Error,
  CreateTimetableBlockInput
> {
  const queryClient = useQueryClient()
  return useMutation<TimetableBlock, Error, CreateTimetableBlockInput>({
    mutationFn: createTimetableBlock,
    onSuccess: (newBlock) => {
      queryClient.setQueryData<TimetableBlock[]>(["timetable"], (old) => {
        if (!old) return [newBlock]
        return [...old.filter((b) => b.id !== newBlock.id), newBlock]
      })
      queryClient.invalidateQueries({ queryKey: ["timetable"] })
      if (newBlock.date) {
        queryClient.invalidateQueries({ queryKey: ["priorities"] })
        queryClient.invalidateQueries({ queryKey: ["priorities-range"] })
      }
    },
  })
}

async function deleteTimetableBlock(id: string): Promise<{ success: boolean }> {
  const res = await fetch(`/api/timetable?id=${id}`, {
    method: "DELETE",
  })
  if (!res.ok) {
    throw new Error("Failed to delete timetable block")
  }
  return res.json()
}

export function useDeleteTimetableBlockMutation(): UseMutationResult<
  { success: boolean },
  Error,
  string,
  { previous: TimetableBlock[] | undefined }
> {
  const queryClient = useQueryClient()
  return useMutation<{ success: boolean }, Error, string, { previous: TimetableBlock[] | undefined }>({
    mutationFn: deleteTimetableBlock,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["timetable"] })
      const previous = queryClient.getQueryData<TimetableBlock[]>(["timetable"])
      if (previous) {
        queryClient.setQueryData<TimetableBlock[]>(
          ["timetable"],
          previous.filter((b) => b.id !== id)
        )
      }
      return { previous }
    },
    onError: (err, id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["timetable"], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["timetable"] })
      queryClient.invalidateQueries({ queryKey: ["priorities"] })
      queryClient.invalidateQueries({ queryKey: ["priorities-range"] })
    },
  })
}

async function updatePriority(body: UpdatePriorityInput): Promise<Priority> {
  const res = await fetch("/api/priorities", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to update priority"))
  }
  return res.json()
}

export function useUpdatePriorityMutation(date: string): UseMutationResult<Priority, Error, UpdatePriorityInput> {
  const queryClient = useQueryClient()
  return useMutation<Priority, Error, UpdatePriorityInput>({
    mutationFn: updatePriority,
    onSuccess: (updatedPriority) => {
      queryClient.setQueryData<Priority[]>(["priorities", date], (old) => {
        if (!old) return []
        if (updatedPriority.date !== date) {
          return old.filter((p) => p.id !== updatedPriority.id)
        }
        return old.map((p) => (p.id === updatedPriority.id ? updatedPriority : p))
      })
      queryClient.invalidateQueries({ queryKey: ["priorities"] })
      queryClient.invalidateQueries({ queryKey: ["priorities-range"] })
    },
  })
}

async function updateTimetableBlock(body: UpdateTimetableBlockInput): Promise<TimetableBlock> {
  const res = await fetch("/api/timetable", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to update timetable block"))
  }
  return res.json()
}

export function useUpdateTimetableBlockMutation(): UseMutationResult<
  TimetableBlock,
  Error,
  UpdateTimetableBlockInput
> {
  const queryClient = useQueryClient()
  return useMutation<TimetableBlock, Error, UpdateTimetableBlockInput>({
    mutationFn: updateTimetableBlock,
    onSuccess: (updatedBlock) => {
      queryClient.setQueryData<TimetableBlock[]>(["timetable"], (old) => {
        if (!old) return [updatedBlock]
        return old.map((b) => (b.id === updatedBlock.id ? updatedBlock : b))
      })
      queryClient.invalidateQueries({ queryKey: ["timetable"] })
      queryClient.invalidateQueries({ queryKey: ["priorities"] })
      queryClient.invalidateQueries({ queryKey: ["priorities-range"] })
    },
  })
}

// --- TIMETABLE SUB-SCHEDULES ---

async function createTimetableSubSchedule(body: CreateTimetableSubScheduleInput): Promise<TimetableSubSchedule> {
  const res = await fetch("/api/timetable/sub", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const errorData = await res.json()
    throw new Error(errorData.error || "Failed to create sub-schedule")
  }
  return res.json()
}

export function useCreateTimetableSubScheduleMutation(): UseMutationResult<
  TimetableSubSchedule,
  Error,
  CreateTimetableSubScheduleInput
> {
  const queryClient = useQueryClient()
  return useMutation<TimetableSubSchedule, Error, CreateTimetableSubScheduleInput>({
    mutationFn: createTimetableSubSchedule,
    onSuccess: (newSub) => {
      queryClient.setQueryData<TimetableBlock[]>(["timetable"], (old) => {
        if (!old) return old
        return old.map((b) => {
          if (b.id === newSub.timetableBlockId) {
            const subs = b.subSchedules || []
            return { ...b, subSchedules: [...subs, newSub] }
          }
          return b
        })
      })
      queryClient.invalidateQueries({ queryKey: ["timetable"] })
    },
  })
}

async function updateTimetableSubSchedule(body: UpdateTimetableSubScheduleInput): Promise<TimetableSubSchedule> {
  const res = await fetch("/api/timetable/sub", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const errorData = await res.json()
    throw new Error(errorData.error || "Failed to update sub-schedule")
  }
  return res.json()
}

export function useUpdateTimetableSubScheduleMutation(): UseMutationResult<
  TimetableSubSchedule,
  Error,
  UpdateTimetableSubScheduleInput
> {
  const queryClient = useQueryClient()
  return useMutation<TimetableSubSchedule, Error, UpdateTimetableSubScheduleInput>({
    mutationFn: updateTimetableSubSchedule,
    onSuccess: (updatedSub) => {
      queryClient.setQueryData<TimetableBlock[]>(["timetable"], (old) => {
        if (!old) return old
        return old.map((b) => {
          if (b.id === updatedSub.timetableBlockId) {
            const subs = (b.subSchedules || []).map((s) => (s.id === updatedSub.id ? updatedSub : s))
            return { ...b, subSchedules: subs }
          }
          return b
        })
      })
      queryClient.invalidateQueries({ queryKey: ["timetable"] })
    },
  })
}

async function toggleTimetableSubSchedule(body: {
  id: string
  completed: boolean
  date?: string
}): Promise<TimetableSubSchedule> {
  const res = await fetch("/api/timetable/sub", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const errorData = await res.json()
    throw new Error(errorData.error || "Failed to toggle sub-schedule")
  }
  return res.json()
}

export function useToggleTimetableSubScheduleMutation(): UseMutationResult<
  TimetableSubSchedule,
  Error,
  { id: string; completed: boolean; date?: string },
  { previous: TimetableBlock[] | undefined }
> {
  const queryClient = useQueryClient()
  return useMutation<
    TimetableSubSchedule,
    Error,
    { id: string; completed: boolean; date?: string },
    { previous: TimetableBlock[] | undefined }
  >({
    mutationFn: toggleTimetableSubSchedule,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["timetable"] })
      const previous = queryClient.getQueryData<TimetableBlock[]>(["timetable"])
      if (previous) {
        queryClient.setQueryData<TimetableBlock[]>(
          ["timetable"],
          previous.map((b) => ({
            ...b,
            subSchedules: (b.subSchedules || []).map((s) =>
              s.id === variables.id
                ? {
                    ...s,
                    completed: variables.completed,
                    completedDate: variables.completed ? (variables.date || null) : null,
                  }
                : s
            ),
          }))
        )
      }
      return { previous }
    },
    onError: (err, variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["timetable"], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["timetable"] })
    },
  })
}

async function deleteTimetableSubSchedule(id: string): Promise<{ success: boolean }> {
  const res = await fetch(`/api/timetable/sub?id=${id}`, {
    method: "DELETE",
  })
  if (!res.ok) {
    const errorData = await res.json()
    throw new Error(errorData.error || "Failed to delete sub-schedule")
  }
  return res.json()
}

export function useDeleteTimetableSubScheduleMutation(): UseMutationResult<
  { success: boolean },
  Error,
  { id: string; timetableBlockId: string },
  { previous: TimetableBlock[] | undefined }
> {
  const queryClient = useQueryClient()
  return useMutation<
    { success: boolean },
    Error,
    { id: string; timetableBlockId: string },
    { previous: TimetableBlock[] | undefined }
  >({
    mutationFn: ({ id }) => deleteTimetableSubSchedule(id),
    onMutate: async ({ id, timetableBlockId }) => {
      await queryClient.cancelQueries({ queryKey: ["timetable"] })
      const previous = queryClient.getQueryData<TimetableBlock[]>(["timetable"])
      if (previous) {
        queryClient.setQueryData<TimetableBlock[]>(
          ["timetable"],
          previous.map((b) => {
            if (b.id === timetableBlockId) {
              return {
                ...b,
                subSchedules: (b.subSchedules || []).filter((s) => s.id !== id),
              }
            }
            return b
          })
        )
      }
      return { previous }
    },
    onError: (err, vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["timetable"], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["timetable"] })
    },
  })
}
