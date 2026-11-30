import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Task, TaskListResponse } from '@/features/task/api/types'
import { DashboardPage } from '@/features/task/pages/DashboardPage'
import { api } from '@/lib/api'
import { ToastProvider } from '@/shared/contexts/toast/ToastProvider'

vi.mock('@/lib/api', () => ({
  api: { get: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

const taskName = 'Revisar relatório'
const taskPath = '/tasks/task-1'

function renderDashboard(completed: boolean) {
  const initialTask: Task = {
    id: 'task-1',
    name: taskName,
    description: null,
    priority: 'medium',
    dueDate: null,
    completed,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  }
  let task: Task | undefined = initialTask

  vi.mocked(api.get).mockImplementation(async () => {
    const tasks = task ? [task] : []
    const data: TaskListResponse = {
      data: tasks,
      meta: {
        page: 1,
        limit: 6,
        total: tasks.length,
        totalPages: tasks.length,
      },
    }

    return { data }
  })

  vi.mocked(api.patch).mockImplementation(async (_path, input) => {
    const { completed: nextCompleted } = input as Pick<Task, 'completed'>
    task = { ...initialTask, completed: nextCompleted }
    return { data: { data: task } }
  })

  vi.mocked(api.delete).mockImplementation(async () => {
    task = undefined
    return { status: 204 }
  })

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ToastProvider>
          <DashboardPage />
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

async function openTaskOptions() {
  const card = await screen.findByRole('article', { name: taskName })
  fireEvent.click(
    within(card).getByRole('button', { name: 'Opções da tarefa' }),
  )
  return within(card)
}

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe('DashboardPage', () => {
  it.each([
    { action: 'Concluir', completed: true, message: 'Tarefa concluída.' },
    { action: 'Abrir', completed: false, message: 'Tarefa reaberta.' },
  ])(
    'updates the task when selecting $action',
    async ({ action, completed, message }) => {
      renderDashboard(!completed)

      const card = await openTaskOptions()
      fireEvent.click(card.getByRole('button', { name: action }))

      expect(await screen.findByText(message)).toBeInTheDocument()
      expect(api.patch).toHaveBeenCalledExactlyOnceWith(taskPath, { completed })

      if (completed) {
        expect(card.getByText('Concluída')).toBeInTheDocument()
      } else {
        expect(card.queryByText('Concluída')).not.toBeInTheDocument()
      }
    },
  )

  it('discards the task after confirming in the dialog', async () => {
    renderDashboard(false)

    const card = await openTaskOptions()
    fireEvent.click(card.getByRole('button', { name: 'Descartar' }))

    const dialog = screen.getByRole('dialog', { name: 'Descartar tarefa?' })
    expect(api.delete).not.toHaveBeenCalled()
    expect(screen.getByRole('article', { name: taskName })).toBeInTheDocument()

    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Confirmar descarte' }),
    )

    expect(await screen.findByText('Tarefa descartada.')).toBeInTheDocument()
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(taskPath)
    expect(
      screen.queryByRole('article', { name: taskName }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Nenhuma tarefa encontrada.')).toBeInTheDocument()
  })
})
