import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { ToastProvider } from './shared/contexts/ToastProvider'
import { App } from './app/App'
import { AppProviders } from './app/providers'
import type {
  TaskFilters,
  TaskListResponse,
  UpdateTaskInput,
} from './features/task/api/types'
import { api } from './lib/api'

test('exibe o quadro e volta à primeira página ao filtrar tarefas pendentes', async () => {
  const firstPage: TaskListResponse = {
    data: [
      {
        id: '9efe1f41-2699-4fb9-aacc-45da76392539',
        name: 'Revisar relatório',
        description: null,
        priority: 'medium',
        dueDate: null,
        completed: false,
        createdAt: '2026-11-29T12:00:00.000Z',
        updatedAt: '2026-11-29T12:00:00.000Z',
      },
    ],
    meta: { page: 1, limit: 6, total: 7, totalPages: 2 },
  }

  const get = vi
    .spyOn(api, 'get')
    .mockResolvedValueOnce({ data: firstPage })
    .mockResolvedValueOnce({
      data: {
        data: [{ ...firstPage.data[0], name: 'Preparar apresentação' }],
        meta: { ...firstPage.meta, page: 2 },
      },
    })
    .mockResolvedValueOnce({
      data: {
        data: [],
        meta: { ...firstPage.meta, total: 0, totalPages: 0 },
      },
    })
    .mockResolvedValueOnce({
      data: {
        data: [{ ...firstPage.data[0], completed: true }],
        meta: { ...firstPage.meta, total: 1, totalPages: 1 },
      },
    })

  const app = render(
    <AppProviders>
      <App />
    </AppProviders>,
  )

  try {
    expect(
      screen.getByRole('status').querySelectorAll('span[aria-hidden="true"]'),
    ).toHaveLength(6)
    expect(
      screen.getByRole('heading', { name: 'TaskLane', level: 1 }),
    ).toBeVisible()
    expect(
      await screen.findByRole('heading', { name: 'Revisar relatório' }),
    ).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Próxima' }))
    expect(
      await screen.findByRole('heading', { name: 'Preparar apresentação' }),
    ).toBeVisible()

    fireEvent.change(screen.getByLabelText('Estado'), {
      target: { value: 'pending' },
    })
    expect(await screen.findByText('Nenhuma tarefa encontrada.')).toBeVisible()
    expect(
      screen.queryByRole('navigation', { name: 'Paginação das tarefas' }),
    ).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Estado'), {
      target: { value: 'completed' },
    })
    expect(
      await screen.findByRole('heading', { name: 'Revisar relatório' }),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled()

    expect(get).toHaveBeenNthCalledWith(
      2,
      '/tasks',
      expect.objectContaining({
        params: expect.objectContaining({ page: 2, limit: 6 }),
      }),
    )
    expect(get).toHaveBeenNthCalledWith(
      3,
      '/tasks',
      expect.objectContaining({
        params: expect.objectContaining({ page: 1, completed: false }),
      }),
    )

    get.mockResolvedValueOnce({
      data: {
        data: [],
        meta: { ...firstPage.meta, total: 0, totalPages: 0 },
      },
    })
    const search = screen.getByRole('searchbox', { name: 'Buscar por nome' })
    fireEvent.change(search, { target: { value: 'Re' } })
    fireEvent.change(search, { target: { value: ' Revisar ' } })
    expect(search).toHaveValue(' Revisar ')
    expect(get).toHaveBeenCalledTimes(4)

    expect(await screen.findByText('Nenhuma tarefa encontrada.')).toBeVisible()
    expect(get).toHaveBeenCalledTimes(5)
    expect(get).toHaveBeenLastCalledWith(
      '/tasks',
      expect.objectContaining({
        params: expect.objectContaining({
          page: 1,
          name: 'Revisar',
          completed: true,
        }),
      }),
    )
  } finally {
    app.unmount()
    get.mockRestore()
  }
})

function deferredFailure() {
  let rejectRequest!: (error: Error) => void
  const promise = new Promise<never>((_resolve, reject) => {
    rejectRequest = reject
  })

  return { promise, reject: rejectRequest }
}

test('executa as ações do dropdown de uma tarefa', async () => {
  let task: TaskListResponse['data'][number] = {
    id: '9efe1f41-2699-4fb9-aacc-45da76392539',
    name: 'Revisar relatório',
    description: null,
    priority: 'medium',
    dueDate: null,
    completed: false,
    createdAt: '2026-11-29T12:00:00.000Z',
    updatedAt: '2026-11-29T12:00:00.000Z',
  }
  let discarded = false
  const get = vi.spyOn(api, 'get').mockImplementation(async (path) => ({
    data:
      path === '/tasks'
        ? {
            data: discarded ? [] : [task],
            meta: {
              page: 1,
              limit: 6,
              total: discarded ? 0 : 1,
              totalPages: discarded ? 0 : 1,
            },
          }
        : { data: task },
  }))
  const patch = vi
    .spyOn(api, 'patch')
    .mockImplementation(async (_path, input) => {
      task = { ...task, ...(input as UpdateTaskInput) }
      return { data: { data: task } }
    })
  const remove = vi.spyOn(api, 'delete').mockImplementation(async () => {
    discarded = true
    return { status: 204 }
  })
  const app = render(
    <AppProviders>
      <App />
    </AppProviders>,
  )

  try {
    const trigger = await screen.findByRole('button', {
      name: 'Opções da tarefa',
    })
    fireEvent.click(trigger)
    const conclude = screen.getByRole('button', { name: 'Concluir' })
    conclude.focus()
    fireEvent.keyDown(conclude, { key: 'Escape' })
    expect(trigger).toHaveFocus()
    expect(conclude).not.toBeVisible()

    const failedUpdate = deferredFailure()
    patch.mockReturnValueOnce(failedUpdate.promise)
    fireEvent.click(trigger)
    fireEvent.click(conclude)
    expect(await screen.findByText('Concluída')).toBeInTheDocument()
    expect(screen.queryByText('Tarefa concluída.')).not.toBeInTheDocument()

    failedUpdate.reject(new Error('Falha de rede'))
    expect(
      await screen.findByText('Não foi possível concluir a tarefa.'),
    ).toBeVisible()
    expect(screen.queryByText('Concluída')).not.toBeInTheDocument()
    await waitFor(() => expect(trigger).toBeEnabled())

    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }))
    await screen.findByText('Concluída')
    expect(await screen.findByText('Tarefa concluída.')).toBeVisible()
    await waitFor(() => expect(trigger).toBeEnabled())
    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir' }))
    expect(await screen.findByText('Tarefa reaberta.')).toBeVisible()
    await waitFor(() =>
      expect(patch).toHaveBeenLastCalledWith(`/tasks/${task.id}`, {
        completed: false,
      }),
    )

    await waitFor(() => expect(trigger).toBeEnabled())
    fireEvent.click(trigger)
    expect(screen.getByRole('button', { name: 'Editar' })).toBeDisabled()

    const failedDelete = deferredFailure()
    remove.mockReturnValueOnce(failedDelete.promise)
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }))
    const dialog = screen.getByRole('dialog', { name: 'Descartar tarefa?' })
    expect(dialog).toHaveAccessibleDescription(
      'A tarefa “Revisar relatório” será excluída permanentemente.',
    )
    expect(remove).not.toHaveBeenCalled()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    expect(dialog).not.toBeVisible()
    expect(remove).not.toHaveBeenCalled()

    function confirmDiscard() {
      fireEvent.click(screen.getByRole('button', { name: 'Opções da tarefa' }))
      fireEvent.click(screen.getByRole('button', { name: 'Descartar' }))
      const confirmation = screen.getByRole('dialog', {
        name: 'Descartar tarefa?',
      })
      fireEvent.click(
        within(confirmation).getByRole('button', {
          name: 'Confirmar descarte',
        }),
      )
    }

    confirmDiscard()
    expect(await screen.findByText('Nenhuma tarefa encontrada.')).toBeVisible()
    expect(
      screen.queryByRole('heading', { name: 'Revisar relatório' }),
    ).not.toBeInTheDocument()

    failedDelete.reject(new Error('Falha de rede'))
    expect(
      await screen.findByText('Não foi possível descartar a tarefa.'),
    ).toBeVisible()
    expect(
      await screen.findByRole('heading', { name: 'Revisar relatório' }),
    ).toBeVisible()

    confirmDiscard()
    expect(await screen.findByText('Nenhuma tarefa encontrada.')).toBeVisible()
    expect(await screen.findByText('Tarefa descartada.')).toBeVisible()
    expect(remove).toHaveBeenCalledWith(`/tasks/${task.id}`)
    expect(remove).toHaveBeenCalledTimes(2)
  } finally {
    app.unmount()
    get.mockRestore()
    patch.mockRestore()
    remove.mockRestore()
    window.history.replaceState(null, '', '/')
  }
})

test('recarrega um filtro inativo apenas ao abri-lo após concluir uma tarefa', async () => {
  const task: TaskListResponse['data'][number] = {
    id: '3630b938-c4b5-4109-880b-cf86bbf372ac',
    name: 'Validar filtros',
    description: null,
    priority: 'medium',
    dueDate: null,
    completed: false,
    createdAt: '2026-11-29T12:00:00.000Z',
    updatedAt: '2026-11-29T12:00:00.000Z',
  }
  const get = vi.spyOn(api, 'get').mockImplementation(async (_path, config) => {
    const { completed } = config?.params as TaskFilters
    const data =
      completed === undefined || completed === task.completed
        ? [{ ...task }]
        : []

    return {
      data: {
        data,
        meta: {
          page: 1,
          limit: 6,
          total: data.length,
          totalPages: data.length,
        },
      },
    }
  })
  const patch = vi.spyOn(api, 'patch').mockImplementation(async () => {
    task.completed = true
    return { data: { data: { ...task } } }
  })
  const client = new QueryClient()
  const app = render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ToastProvider>
          <App />
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )

  try {
    const filter = screen.getByLabelText('Estado')
    fireEvent.change(filter, { target: { value: 'completed' } })
    await screen.findByText('Nenhuma tarefa encontrada.')
    fireEvent.change(filter, { target: { value: 'pending' } })
    await screen.findByRole('heading', { name: task.name })
    fireEvent.click(screen.getByRole('button', { name: 'Opções da tarefa' }))
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }))
    await screen.findByText('Tarefa concluída.')

    function completedRequests() {
      return get.mock.calls.filter(
        ([, config]) => (config?.params as TaskFilters).completed === true,
      )
    }
    expect(completedRequests()).toHaveLength(1)

    fireEvent.change(filter, { target: { value: 'completed' } })
    expect(
      screen.queryByText('Nenhuma tarefa encontrada.'),
    ).not.toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: task.name }),
    ).toBeVisible()
    expect(screen.getByText('Concluída')).toBeInTheDocument()
    expect(completedRequests()).toHaveLength(2)
  } finally {
    app.unmount()
    client.clear()
    get.mockRestore()
    patch.mockRestore()
  }
})
