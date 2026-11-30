import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Task, UpdateTaskInput } from '@/features/task/api/types'
import { EditTaskPage } from '@/features/task/pages/EditTaskPage'
import { api } from '@/lib/api'
import { ToastProvider } from '@/shared/contexts/toast/ToastProvider'

vi.mock('@/lib/api', () => ({
  api: { get: vi.fn(), patch: vi.fn() },
}))

function renderEditPage(id: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/tasks/${id}/edit`]}>
        <ToastProvider>
          <Routes>
            <Route path="/tasks/:id/edit" element={<EditTaskPage />} />
            <Route path="/" element={<h1>Lista de tarefas</h1>} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.resetAllMocks()
})

describe('EditTaskPage', () => {
  it('shows the API error when the task does not exist', async () => {
    vi.mocked(api.get).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 404,
        data: {
          error: { code: 'TASK_NOT_FOUND', message: 'Tarefa não encontrada.' },
        },
      },
    })

    renderEditPage('missing')

    expect(
      await screen.findByText('Tarefa não encontrada.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('form', { name: 'Editar tarefa' }),
    ).not.toBeInTheDocument()
    expect(api.get).toHaveBeenCalledExactlyOnceWith(
      '/tasks/missing',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
    expect(api.patch).not.toHaveBeenCalled()
  })

  it('prefills the form and saves changes to an existing task', async () => {
    vi.setSystemTime(new Date(2026, 5, 15, 12))
    const task: Task = {
      id: 'task-1',
      name: 'Revisar relatório',
      description: 'Conferir os totais.',
      priority: 'medium',
      dueDate: '2026-06-16',
      completed: false,
      createdAt: '2026-06-15T12:00:00Z',
      updatedAt: '2026-06-15T12:00:00Z',
    }
    const changes = {
      name: 'Revisar relatório mensal',
      description: 'Conferir os totais e os gráficos.',
      priority: 'high',
      dueDate: '2026-06-18',
    } satisfies UpdateTaskInput

    vi.mocked(api.get).mockResolvedValue({ data: { data: task } })
    vi.mocked(api.patch).mockResolvedValue({
      data: { data: { ...task, ...changes } },
    })

    renderEditPage(task.id)

    const form = await screen.findByRole('form', { name: 'Editar tarefa' })
    const title = within(form).getByRole('textbox', { name: 'Título' })
    const description = within(form).getByRole('textbox', { name: 'Descrição' })
    const priority = within(form).getByRole('combobox', { name: 'Prioridade' })
    const calendar = within(form).getByRole('group', { name: 'Prazo' })

    expect(title).toHaveValue(task.name)
    expect(description).toHaveValue(task.description)
    expect(priority).toHaveValue(task.priority)
    expect(
      within(calendar).getByRole('gridcell', { selected: true }),
    ).toContainElement(
      within(calendar).getByRole('button', { name: /16 de junho/ }),
    )

    fireEvent.change(title, { target: { value: changes.name } })
    fireEvent.change(description, { target: { value: changes.description } })
    fireEvent.change(priority, { target: { value: changes.priority } })
    fireEvent.click(
      within(calendar).getByRole('button', { name: /18 de junho/ }),
    )
    fireEvent.click(within(form).getByRole('button', { name: 'Salvar' }))

    expect(
      await screen.findByRole('heading', { name: 'Lista de tarefas' }),
    ).toBeInTheDocument()
    expect(api.patch).toHaveBeenCalledExactlyOnceWith('/tasks/task-1', changes)
    expect(screen.getByRole('status')).toHaveTextContent('Tarefa atualizada.')
  })
})
