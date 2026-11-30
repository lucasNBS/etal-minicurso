import { useNavigate } from 'react-router'
import { useToast } from '@/shared/hooks/useToast'
import { getTaskError, useCreateTask } from '@/features/task/api/tasks'
import { TaskForm } from '@/features/task/components/TaskForm'
import type { TaskFormValues } from '@/features/task/types'

const defaultValues: TaskFormValues = {
  name: '',
  priority: 'medium',
  description: '',
  dueDate: '',
}

export function TaskFormPage() {
  const navigate = useNavigate()
  const createTask = useCreateTask()
  const { showToast } = useToast()

  async function submitTask({
    name,
    priority,
    description,
    dueDate,
  }: TaskFormValues) {
    try {
      await createTask.mutateAsync({
        name,
        priority,
        description: description.trim() || null,
        dueDate: dueDate || null,
      })
    } catch (error) {
      const taskError = getTaskError(error)
      showToast({
        variant: 'error',
        message: taskError?.message ?? 'Não foi possível criar a tarefa.',
      })
      return taskError?.details
    }

    showToast({ variant: 'success', message: 'Tarefa criada.' })
    void navigate('/', { replace: true })
  }

  return (
    <div className="mx-auto max-w-[62.25rem]">
      <TaskForm
        label="Nova tarefa"
        defaultValues={defaultValues}
        onSubmit={submitTask}
        cancelTo="/"
      />
    </div>
  )
}
