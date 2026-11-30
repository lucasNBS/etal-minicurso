import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { App } from './app/App'
import { AppProviders } from './app/providers'
import type { TaskListResponse } from './features/task/api/types'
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
