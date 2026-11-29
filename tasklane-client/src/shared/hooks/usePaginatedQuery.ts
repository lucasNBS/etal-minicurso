import {
  useQuery,
  type QueryKey,
  type UseQueryOptions,
} from '@tanstack/react-query'
import { useState, type SetStateAction } from 'react'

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

type PaginatedQueryOptions<
  TItem,
  TFilters extends object,
  TError,
  TQueryKey extends QueryKey,
> = {
  initialFilters: TFilters
  pageSize?: number
  queryOptions: (
    params: TFilters & PaginationParams,
  ) => UseQueryOptions<
    PaginatedResponse<TItem>,
    TError,
    PaginatedResponse<TItem>,
    TQueryKey
  >
}

export function usePaginatedQuery<
  TItem,
  TFilters extends object,
  TError,
  TQueryKey extends QueryKey,
>({
  initialFilters,
  pageSize = 6,
  queryOptions,
}: PaginatedQueryOptions<TItem, TFilters, TError, TQueryKey>) {
  const [state, setState] = useState({
    page: 1,
    pageSize,
    filters: initialFilters,
  })
  const { page, filters } = state
  const { data, error, status, isFetching, isLoading, refetch } = useQuery(
    queryOptions({ ...filters, page, limit: pageSize }),
  )
  const totalPages = data?.meta.totalPages
  const canGoBack = page > 1
  const canGoForward = totalPages !== undefined && page < totalPages

  function setPage(value: number) {
    if (!Number.isSafeInteger(value) || value < 1) return

    const lastPage = Math.max(1, totalPages ?? value)
    setState((current) => ({ ...current, page: Math.min(value, lastPage) }))
  }

  function setFilters(value: SetStateAction<TFilters>) {
    setState((current) => ({
      ...current,
      page: 1,
      filters: typeof value === 'function' ? value(current.filters) : value,
    }))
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
    filters: {
      values: filters,
      set: setFilters,
      reset: () => setFilters(initialFilters),
    },
    query: { status, isFetching, isLoading, error, refetch },
  }
}
