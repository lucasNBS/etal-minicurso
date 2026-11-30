import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Task } from '@/features/task/api/types'
import { TaskFormPage } from '@/features/task/pages/TaskFormPage'
import { api } from '@/lib/api'
import { ToastProvider } from '@/shared/contexts/toast/ToastProvider'

vi.mock('@/lib/api', () => ({
  api: { post: vi.fn() },
}))

function renderCreatePage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/tasks/new']}>
        <ToastProvider>
          <Routes>
            <Route path="/tasks/new" element={<TaskFormPage />} />
            <Route path="/" element={<h1>Lista de tarefas</h1>} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.setSystemTime(new Date(2026, 5, 15, 12))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.resetAllMocks()
})

describe('TaskFormPage', () => {
  it('shows field errors for a missing title and a past due date', async () => {
    renderCreatePage()

    const title = screen.getByRole('textbox', { name: 'Título' })
    const dueDate = screen.getByRole('group', { name: 'Prazo' })
    fireEvent.click(
      within(dueDate).getByRole('button', { name: /14 de junho/ }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByText('Informe o título.')).toBeInTheDocument()
    expect(title).toHaveAccessibleDescription('Informe o título.')
    expect(dueDate).toHaveAccessibleDescription(
      'O prazo deve ser hoje ou uma data futura.',
    )
    expect(api.post).not.toHaveBeenCalled()
    expect(
      screen.getByRole('form', { name: 'Nova tarefa' }),
    ).toBeInTheDocument()
  })

  it('creates a task with valid data and returns to the list', async () => {
    const input = {
      name: 'Revisar relatório',
      priority: 'medium',
      description: 'Conferir os totais.',
      dueDate: '2026-06-16',
    } satisfies Pick<Task, 'name' | 'priority' | 'description' | 'dueDate'>

    const createdTask: Task = {
      ...input,
      id: 'task-1',
      completed: false,
      createdAt: '2026-06-15T12:00:00Z',
      updatedAt: '2026-06-15T12:00:00Z',
    }
    vi.mocked(api.post).mockResolvedValue({ data: { data: createdTask } })
    renderCreatePage()

    fireEvent.change(screen.getByRole('textbox', { name: 'Título' }), {
      target: { value: input.name },
    })
    fireEvent.change(screen.getByRole('textbox', { name: 'Descrição' }), {
      target: { value: input.description },
    })
    const dueDate = screen.getByRole('group', { name: 'Prazo' })
    fireEvent.click(
      within(dueDate).getByRole('button', { name: /16 de junho/ }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(
      await screen.findByRole('heading', { name: 'Lista de tarefas' }),
    ).toBeInTheDocument()
    expect(api.post).toHaveBeenCalledExactlyOnceWith('/tasks', input)
    expect(screen.getByRole('status')).toHaveTextContent('Tarefa criada.')
  })
})
