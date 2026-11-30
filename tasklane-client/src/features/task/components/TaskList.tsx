import { ArrowLeft, ArrowRight, CircleAlert, ClipboardList } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/shared/components/Button'
import { QueryState } from '@/shared/components/QueryState'
import { Skeleton } from '@/shared/components/Skeleton'
import { getTaskError, usePendingTaskActions } from '@/features/task/api/tasks'
import type { Task } from '@/features/task/api/types'
import { TaskGridCard } from '@/features/task/components/TaskGridCard'

type TaskListProps = {
  items: Task[]
  completedFilter?: boolean
  pagination: {
    page: number
    pageSize: number
    canGoBack: boolean
    canGoForward: boolean
    previousPage: () => void
    nextPage: () => void
  }
  query: {
    isLoading: boolean
    hasError: boolean
    isEmpty: boolean
    isFetching: boolean
    error: unknown
    refetch: () => void
  }
}

const taskGridClassName =
  'grid grid-cols-1 gap-x-[1.4rem] gap-y-[1.125rem] min-[36rem]:grid-cols-2 min-[64rem]:grid-cols-3'

export function TaskList({
  items,
  completedFilter,
  pagination,
  query,
}: TaskListProps) {
  const { completedById, deletedIds } = usePendingTaskActions()
  const visibleTasks = items
    .map((task) => {
      const completed = completedById.get(task.id)
      return completed === undefined ? task : { ...task, completed }
    })
    .filter(
      (task) =>
        !deletedIds.has(task.id) &&
        (completedFilter === undefined || task.completed === completedFilter),
    )

  let content: ReactNode

  if (query.isLoading) {
    content = (
      <div role="status">
        <span className="sr-only">Carregando tarefas…</span>
        <div aria-hidden="true" className={taskGridClassName}>
          {Array.from({ length: pagination.pageSize }, (_, index) => (
            <Skeleton className="w-full h-60" key={index} />
          ))}
        </div>
      </div>
    )
  } else if (query.hasError) {
    content = (
      <QueryState
        icon={CircleAlert}
        title="Não foi possível carregar as tarefas."
        description={
          getTaskError(query.error)?.message ??
          'Tente carregar a lista novamente.'
        }
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    )
  } else if (query.isEmpty || (items.length > 0 && visibleTasks.length === 0)) {
    content = (
      <QueryState
        icon={ClipboardList}
        title="Nenhuma tarefa encontrada."
        description="Altere os filtros ou crie uma nova tarefa."
      />
    )
  } else if (visibleTasks.length > 0) {
    content = (
      <section className={taskGridClassName} aria-label="Tarefas">
        {visibleTasks.map((task) => (
          <TaskGridCard
            key={task.id}
            task={task}
            actionPending={completedById.has(task.id)}
          />
        ))}
      </section>
    )
  }

  return (
    <>
      {content}
      {!(visibleTasks.length == 0) && !query.hasError && (
        <nav
          aria-label="Paginação das tarefas"
          className="mt-6 flex flex-wrap items-center justify-center gap-3"
        >
          <Button
            aria-label="Anterior"
            variant="secondary"
            className="size-11 min-h-0 p-0"
            disabled={!pagination.canGoBack}
            onClick={() => {
              pagination.previousPage()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <ArrowLeft aria-hidden="true" className="size-5" />
          </Button>
          <Button
            aria-label="Próxima"
            variant="secondary"
            className="size-11 min-h-0 p-0"
            disabled={!pagination.canGoForward}
            onClick={() => {
              pagination.nextPage()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <ArrowRight aria-hidden="true" className="size-5" />
          </Button>
        </nav>
      )}
    </>
  )
}
