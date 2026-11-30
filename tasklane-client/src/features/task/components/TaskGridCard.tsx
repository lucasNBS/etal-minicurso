import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/shared/components/Button'
import { Modal } from '@/shared/components/Modal'
import { useToast } from '@/shared/hooks/useToast'
import {
  getTaskError,
  useDeleteTask,
  useUpdateTask,
} from '@/features/task/api/tasks'
import type { Task } from '@/features/task/api/types'
import { TaskCard } from '@/features/task/components/TaskCard'

type TaskGridCardProps = {
  task: Task
  actionPending: boolean
}

export function TaskGridCard({ task, actionPending }: TaskGridCardProps) {
  const navigate = useNavigate()
  const titleId = `task-${task.id}-title`
  const discardTitleId = `task-${task.id}-discard-title`
  const discardDescriptionId = `task-${task.id}-discard-description`
  const [discardOpen, setDiscardOpen] = useState(false)
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()
  const { showToast } = useToast()

  async function toggleCompleted() {
    const completed = !task.completed

    try {
      await updateTask.mutateAsync({ id: task.id, input: { completed } })
      showToast({
        variant: 'success',
        message: completed ? 'Tarefa concluída.' : 'Tarefa reaberta.',
      })
    } catch (error) {
      showToast({
        variant: 'error',
        message:
          getTaskError(error)?.message ??
          (completed
            ? 'Não foi possível concluir a tarefa.'
            : 'Não foi possível reabrir a tarefa.'),
      })
    }
  }

  async function discard() {
    try {
      await deleteTask.mutateAsync(task.id)
      setDiscardOpen(false)
      showToast({ variant: 'success', message: 'Tarefa descartada.' })
    } catch (error) {
      showToast({
        variant: 'error',
        message:
          getTaskError(error)?.message ??
          'Não foi possível descartar a tarefa.',
      })
    }
  }

  return (
    <TaskCard.Root
      titleId={titleId}
      completed={task.completed}
      className={
        'flex min-h-44 flex-col px-[clamp(1rem,2.15vw,2rem)] pt-[1.3rem] pb-[1.9rem] min-[36rem]:min-h-[13.55rem]'
      }
    >
      <div className={'flex items-start justify-between gap-2'}>
        <TaskCard.Title id={titleId} title={task.name} />
        <TaskCard.Options
          completed={task.completed}
          disabled={
            actionPending || updateTask.isPending || deleteTask.isPending
          }
          onToggleCompleted={() => void toggleCompleted()}
          onDiscard={() => setDiscardOpen(true)}
          onEdit={() =>
            void navigate(`/tasks/${encodeURIComponent(task.id)}/edit`)
          }
        />
      </div>
      <TaskCard.Description
        description={task.description}
        className="mt-[0.95rem]"
      />
      <div
        className={
          'mt-auto flex flex-wrap items-center justify-between gap-3 pt-[1.45rem] text-[length:clamp(0.9rem,1.25vw,1.12rem)]'
        }
      >
        <TaskCard.Priority priority={task.priority} />
        <TaskCard.Date date={task.dueDate} />
      </div>
      <Modal.Root
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        aria-labelledby={discardTitleId}
        aria-describedby={discardDescriptionId}
      >
        <Modal.Header>
          <Modal.Title id={discardTitleId}>Descartar tarefa?</Modal.Title>
          <Modal.Description id={discardDescriptionId}>
            A tarefa “{task.name}” será excluída permanentemente.
          </Modal.Description>
        </Modal.Header>
        <Modal.Footer>
          <Modal.Close onClick={() => setDiscardOpen(false)}>
            Cancelar
          </Modal.Close>
          <Button
            className="min-h-11 bg-red-700 not-disabled:hover:bg-red-800"
            onClick={() => void discard()}
          >
            Confirmar descarte
          </Button>
        </Modal.Footer>
      </Modal.Root>
    </TaskCard.Root>
  )
}
