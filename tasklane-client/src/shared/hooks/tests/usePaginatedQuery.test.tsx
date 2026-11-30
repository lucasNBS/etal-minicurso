import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { usePaginatedQuery } from '@/shared/hooks/usePaginatedQuery'

const tasks = Array.from({ length: 10 }, (_, index) => ({
  id: index + 1,
  completed: index % 2 === 0,
}))

function renderPaginatedQuery() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })

  function Wrapper({ children }: PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }

  return renderHook(
    ({ completed }: { completed?: boolean }) =>
      usePaginatedQuery({
        pageSize: 6,
        queryOptions: ({ page, limit }) => ({
          queryKey: ['tasks', completed, page, limit],
          queryFn: async () => {
            const filteredTasks =
              completed === undefined
                ? tasks
                : tasks.filter((task) => task.completed === completed)
            const start = (page - 1) * limit

            return {
              data: filteredTasks.slice(start, start + limit),
              meta: {
                page,
                limit,
                total: filteredTasks.length,
                totalPages: Math.ceil(filteredTasks.length / limit),
              },
            }
          },
        }),
      }),
    { wrapper: Wrapper, initialProps: {} },
  )
}

afterEach(cleanup)

describe('usePaginatedQuery', () => {
  it('returns only the six items on the first page', async () => {
    const { result } = renderPaginatedQuery()

    await waitFor(() => expect(result.current.items).toEqual(tasks.slice(0, 6)))
    expect(result.current.pagination).toMatchObject({
      page: 1,
      pageSize: 6,
      totalItems: 10,
      totalPages: 2,
      canGoBack: false,
      canGoForward: true,
    })
  })

  it('goes to the next page and back to the first page', async () => {
    const { result } = renderPaginatedQuery()

    await waitFor(() =>
      expect(result.current.pagination.canGoForward).toBe(true),
    )
    act(() => result.current.pagination.nextPage())

    await waitFor(() => expect(result.current.items).toEqual(tasks.slice(6)))
    expect(result.current.pagination).toMatchObject({
      page: 2,
      canGoBack: true,
      canGoForward: false,
    })

    act(() => result.current.pagination.previousPage())

    await waitFor(() => expect(result.current.items).toEqual(tasks.slice(0, 6)))
    expect(result.current.pagination.page).toBe(1)
  })

  it('returns different results and totals when the filter changes', async () => {
    const { result, rerender } = renderPaginatedQuery()

    await waitFor(() => expect(result.current.pagination.totalItems).toBe(10))
    rerender({ completed: true })

    await waitFor(() =>
      expect(result.current.items.map((task) => task.id)).toEqual([
        1, 3, 5, 7, 9,
      ]),
    )
    expect(result.current.pagination).toMatchObject({
      totalItems: 5,
      totalPages: 1,
      canGoForward: false,
    })

    rerender({ completed: false })

    await waitFor(() =>
      expect(result.current.items.map((task) => task.id)).toEqual([
        2, 4, 6, 8, 10,
      ]),
    )
  })
})
