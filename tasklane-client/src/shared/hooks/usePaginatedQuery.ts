import {
  useQuery,
  type QueryKey,
  type UseQueryOptions,
} from '@tanstack/react-query'
import { useState } from 'react'

export type PaginationParams = {
  page: number
  limit: number
}

export type PaginatedResponse<TItem> = {
  data: TItem[]
  meta: PaginationParams & {
    total: number
    totalPages: number
  }
}

type PaginatedQueryOptions<TItem, TError, TQueryKey extends QueryKey> = {
  pageSize?: number
  queryOptions: (
    params: PaginationParams,
  ) => UseQueryOptions<
    PaginatedResponse<TItem>,
    TError,
    PaginatedResponse<TItem>,
    TQueryKey
  >
}

export function usePaginatedQuery<TItem, TError, TQueryKey extends QueryKey>({
  pageSize = 6,
  queryOptions,
}: PaginatedQueryOptions<TItem, TError, TQueryKey>) {
  const [page, setCurrentPage] = useState(1)
  const { data, error, status, isFetching, isLoading, refetch } = useQuery(
    queryOptions({ page, limit: pageSize }),
  )
  const totalPages = data?.meta.totalPages
  const lastPage = Math.max(1, totalPages ?? page)
  if (page > lastPage) setCurrentPage(lastPage)

  const canGoBack = page > 1
  const canGoForward = totalPages !== undefined && page < totalPages

  function setPage(value: number) {
    if (!Number.isSafeInteger(value) || value < 1) return

    setCurrentPage(totalPages === undefined ? value : Math.min(value, lastPage))
  }

  return {
    items: data?.data ?? [],
    pagination: {
      page,
      pageSize,
      totalItems: data?.meta.total,
      totalPages,
      canGoBack,
      canGoForward,
      setPage,
      previousPage: () => {
        if (canGoBack) setPage(page - 1)
      },
      nextPage: () => {
        if (canGoForward) setPage(page + 1)
      },
    },
    query: {
      status,
      isFetching,
      isLoading,
      error,
      hasError: error != null,
      isEmpty: data?.data.length === 0,
      refetch,
    },
  }
}
