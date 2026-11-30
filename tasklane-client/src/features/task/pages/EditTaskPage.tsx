import { useQuery } from '@tanstack/react-query'
import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { QueryState } from '@/shared/components/QueryState'
import { Skeleton } from '@/shared/components/Skeleton'
import { useToast } from '@/shared/hooks/useToast'
import {
  getTaskError,
  taskDetailOptions,
  useUpdateTask,
} from '@/features/task/api/tasks'
import type { Task } from '@/features/task/api/types'
import { TaskForm } from '@/features/task/components/TaskForm'
import type { TaskFormValues } from '@/features/task/types'

export function EditTaskPage() {
  const { id = '' } = useParams()
  const taskQuery = useQuery(taskDetailOptions(id))

  return (
    <div className="mx-auto max-w-[62.25rem]">
      <h2 className="mb-6 text-2xl font-bold">Editar tarefa</h2>
      {taskQuery.isPending ? (
        <div role="status">
          <span className="sr-only">Carregando tarefa…</span>
          <div
            aria-hidden="true"
            className="grid gap-[clamp(1.25rem,2.25vw,2rem)]"
          >
            <div className="grid gap-[clamp(1.25rem,2.25vw,2rem)] min-[40rem]:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
              <Skeleton className="h-14 rounded-[0.85rem]" />
              <Skeleton className="h-14 rounded-[0.85rem]" />
            </div>
            <div className="grid gap-2.5">
              <Skeleton className="h-[clamp(9rem,14.3vw,13rem)] rounded-[0.85rem]" />
            </div>
            <div className="grid gap-2.5">
              <Skeleton className="h-80 rounded-[0.85rem]" />
            </div>
            <div className="mt-[clamp(0.5rem,2vw,2rem)] flex flex-wrap justify-between gap-3">
              <Skeleton className="h-14 w-28 rounded-[0.85rem] min-[40rem]:w-[13.4rem]" />
              <Skeleton className="h-14 w-28 rounded-[0.85rem] min-[40rem]:w-64" />
            </div>
          </div>
        </div>
      ) : taskQuery.data ? (
        <EditTaskForm key={id} task={taskQuery.data} />
      ) : (
        <QueryState
          icon={CircleAlert}
          title="Não foi possível carregar a tarefa."
          description={
            getTaskError(taskQuery.error)?.message ??
            'Tente carregar a tarefa novamente.'
          }
          onRetry={() => void taskQuery.refetch()}
          isRetrying={taskQuery.isFetching}
        />
      )}
    </div>
  )
}

type EditTaskFormProps = {
  task: Task
}

function EditTaskForm({ task }: EditTaskFormProps) {
  const navigate = useNavigate()
  const updateTask = useUpdateTask()
  const { showToast } = useToast()
  const [defaultValues] = useState<TaskFormValues>(() => ({
    name: task.name,
    priority: task.priority,
    description: task.description ?? '',
    dueDate: task.dueDate ?? '',
  }))

  async function submitTask({
    name,
    priority,
    description,
    dueDate,
  }: TaskFormValues) {
    try {
      await updateTask.mutateAsync({
        id: task.id,
        input: {
          name,
          priority,
          description: description.trim() || null,
          ...(dueDate !== defaultValues.dueDate && {
            dueDate: dueDate || null,
          }),
        },
      })
    } catch (error) {
      const taskError = getTaskError(error)
      showToast({
        variant: 'error',
        message: taskError?.message ?? 'Não foi possível editar a tarefa.',
      })
      return taskError?.details
    }

    showToast({ variant: 'success', message: 'Tarefa atualizada.' })
    void navigate('/', { replace: true })
  }

  return (
    <TaskForm
      label="Editar tarefa"
      defaultValues={defaultValues}
      onSubmit={submitTask}
      cancelTo="/"
    />
  )
}
