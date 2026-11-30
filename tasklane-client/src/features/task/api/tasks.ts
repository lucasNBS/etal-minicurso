import {
  queryOptions,
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api } from '@/lib/api'
import type {
  CreateTaskInput,
  TaskErrorResponse,
  TaskFilters,
  TaskListResponse,
  TaskResponse,
  UpdateTaskVariables,
} from '@/features/task/api/types'

export function getTaskError(error: unknown) {
  return isAxiosError<TaskErrorResponse>(error)
    ? error.response?.data?.error
    : undefined
}

const updateTaskKey = ['tasks', 'update'] as const
const deleteTaskKey = ['tasks', 'delete'] as const
const listKey = ['tasks', 'list'] as const

const detailKey = (id: string) => ['tasks', 'detail', id] as const
const taskPath = (id: string) => `/tasks/${encodeURIComponent(id)}`

export function taskListOptions(filters: TaskFilters) {
  return queryOptions({
    queryKey: [...listKey, filters],
    staleTime: 60_000,
    queryFn: async ({ signal }) => {
      const { data } = await api.get<TaskListResponse>('/tasks', {
        params: filters,
        signal,
      })
      return data
    },
  })
}

export function taskDetailOptions(id: string) {
  return queryOptions({
    queryKey: detailKey(id),
    queryFn: async ({ signal }) => {
      const { data } = await api.get<TaskResponse>(taskPath(id), { signal })
      return data.data
    },
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateTaskInput) => {
      const { data } = await api.post<TaskResponse>('/tasks', input)
      return data.data
    },
    onSuccess: (task) => {
      queryClient.setQueryData(detailKey(task.id), task)
      void queryClient.invalidateQueries({ queryKey: listKey })
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: updateTaskKey,
    mutationFn: async ({ id, input }: UpdateTaskVariables) => {
      const { data } = await api.patch<TaskResponse>(taskPath(id), input)
      return data.data
    },
    onSuccess: async (task) => {
      await queryClient.cancelQueries({ queryKey: detailKey(task.id) })
      queryClient.setQueryData(detailKey(task.id), task)
      queryClient.removeQueries({ queryKey: listKey, type: 'inactive' })
      await queryClient.invalidateQueries({ queryKey: listKey })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: deleteTaskKey,
    mutationFn: async (id: string) => {
      await api.delete(taskPath(id))
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: detailKey(id) })
      return queryClient.invalidateQueries({ queryKey: listKey })
    },
  })
}

export function usePendingTaskActions() {
  const updates = useMutationState({
    filters: { mutationKey: updateTaskKey, exact: true, status: 'pending' },
    select: (mutation) => mutation.state.variables as UpdateTaskVariables,
  })
  const deletions = useMutationState({
    filters: { mutationKey: deleteTaskKey, exact: true, status: 'pending' },
    select: (mutation) => mutation.state.variables as string,
  })

  return {
    completedById: new Map(
      updates.flatMap(({ id, input }) =>
        input.completed === undefined ? [] : [[id, input.completed] as const],
      ),
    ),
    deletedIds: new Set(deletions),
  }
}
