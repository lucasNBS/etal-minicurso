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
import { ToastProvider } from '@/shared/contexts/ToastProvider'
import { App } from '@/app/App'
import { AppProviders } from '@/app/providers'
import type {
  TaskFilters,
  TaskListResponse,
  UpdateTaskInput,
} from '@/features/task/api/types'
import { taskFormSchema } from '@/features/task/schemas/task-form'
import { api } from '@/lib/api'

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

test('valida o prazo da tarefa antes do envio', () => {
  const values = { name: 'Preparar pauta', description: '', priority: 'medium' }
  const result = taskFormSchema.safeParse({ ...values, dueDate: '2000-01-01' })
  expect(result.error?.issues).toContainEqual(
    expect.objectContaining({
      path: ['dueDate'],
      message: 'O prazo deve ser hoje ou uma data futura.',
    }),
  )
  expect(taskFormSchema.safeParse({ ...values, dueDate: '' }).success).toBe(
    true,
  )
})

test('exibe os erros de campo da API e volta ao quadro ao criar a tarefa', async () => {
  const task: TaskListResponse['data'][number] = {
    id: '3630b938-c4b5-4109-880b-cf86bbf372ac',
    name: 'Preparar pauta',
    description: null,
    priority: 'medium',
    dueDate: null,
    completed: false,
    createdAt: '2026-11-29T12:00:00.000Z',
    updatedAt: '2026-11-29T12:00:00.000Z',
  }
  const failedCreate = deferredFailure()
  const post = vi
    .spyOn(api, 'post')
    .mockReturnValueOnce(failedCreate.promise)
    .mockResolvedValueOnce({ data: { data: task } })
  const get = vi.spyOn(api, 'get').mockResolvedValue({
    data: {
      data: [task],
      meta: { page: 1, limit: 6, total: 1, totalPages: 1 },
    },
  })
  const client = new QueryClient()
  const app = render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/tasks/new']}>
        <ToastProvider>
          <App />
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )

  try {
    const title = screen.getByLabelText('Título')
    const submit = screen.getByRole('button', { name: 'Salvar' })
    fireEvent.change(title, { target: { value: '  Preparar pauta  ' } })
    fireEvent.click(submit)
    expect(
      await screen.findByRole('button', { name: 'Salvando…' }),
    ).toBeDisabled()
    expect(post).toHaveBeenCalledWith('/tasks', {
      name: task.name,
      priority: 'medium',
      description: null,
      dueDate: null,
    })

    failedCreate.reject(
      Object.assign(new Error('HTTP 400'), {
        isAxiosError: true,
        response: {
          data: {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Os dados enviados são inválidos.',
              details: [
                { field: 'description', message: 'Informe um texto válido.' },
                {
                  field: 'dueDate',
                  message: 'O prazo deve ser hoje ou uma data futura.',
                },
              ],
            },
          },
        },
      }),
    )
    expect(
      await screen.findByText('Os dados enviados são inválidos.'),
    ).toBeVisible()
    expect(screen.getByLabelText('Descrição')).toHaveAccessibleDescription(
      'Informe um texto válido.',
    )
    expect(
      screen.getByRole('group', { name: 'Prazo' }),
    ).toHaveAccessibleDescription('O prazo deve ser hoje ou uma data futura.')
    expect(title).toHaveValue('  Preparar pauta  ')
    await waitFor(() => expect(submit).toBeEnabled())
    fireEvent.click(submit)

    expect(await screen.findByText('Tarefa criada.')).toBeVisible()
    expect(
      await screen.findByRole('heading', { name: task.name }),
    ).toBeVisible()
    expect(post).toHaveBeenCalledTimes(2)
  } finally {
    app.unmount()
    client.clear()
    post.mockRestore()
    get.mockRestore()
  }
})

test('edita uma tarefa pelo dropdown e preserva o prazo vencido', async () => {
  let task: TaskListResponse['data'][number] = {
    id: '3630b938-c4b5-4109-880b-cf86bbf372ac',
    name: 'Preparar pauta',
    description: 'Reunir os tópicos',
    priority: 'high',
    dueDate: '2000-01-01',
    completed: false,
    createdAt: '2026-11-29T12:00:00.000Z',
    updatedAt: '2026-11-29T12:00:00.000Z',
  }
  const path = `/tasks/${task.id}`
  const get = vi.spyOn(api, 'get').mockImplementation(async (url) => ({
    data:
      url === path
        ? { data: task }
        : {
            data: [task],
            meta: { page: 1, limit: 6, total: 1, totalPages: 1 },
          },
  }))
  const patch = vi
    .spyOn(api, 'patch')
    .mockImplementation(async (_url, input) => {
      task = { ...task, ...(input as UpdateTaskInput) }
      return { data: { data: task } }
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
    fireEvent.click(
      await screen.findByRole('button', { name: 'Opções da tarefa' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
    const title = await screen.findByLabelText('Título')
    expect(title).toHaveValue(task.name)
    expect(screen.getByLabelText('Descrição')).toHaveValue(task.description)
    expect(screen.getByLabelText('Prioridade')).toHaveValue('high')
    expect(get).toHaveBeenCalledWith(path, expect.anything())

    fireEvent.change(title, { target: { value: 'Revisar pauta' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Tarefa atualizada.')).toBeVisible()
    expect(
      await screen.findByRole('heading', { name: 'Revisar pauta' }),
    ).toBeVisible()
    expect(patch).toHaveBeenCalledWith(path, {
      name: 'Revisar pauta',
      priority: 'high',
      description: 'Reunir os tópicos',
    })
  } finally {
    app.unmount()
    client.clear()
    get.mockRestore()
    patch.mockRestore()
  }
})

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
    expect(screen.getByRole('button', { name: 'Editar' })).toBeEnabled()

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

    const requestCount = get.mock.calls.length
    fireEvent.change(filter, { target: { value: 'completed' } })
    expect(screen.getByText('Nenhuma tarefa encontrada.')).toBeVisible()
    fireEvent.change(filter, { target: { value: 'pending' } })
    expect(screen.getByRole('heading', { name: task.name })).toBeVisible()
    expect(get).toHaveBeenCalledTimes(requestCount)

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
