import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useDebouncedCallback } from '@/shared/hooks/useDebouncedCallback'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it('searches once per typing pause using the latest input', () => {
  vi.useFakeTimers()
  const names = ['Ana', 'André', 'Bruno']
  const search = vi.fn((prefix: string) =>
    names.filter((name) => name.startsWith(prefix)),
  )
  const { result } = renderHook(() => useDebouncedCallback(search, 300))

  result.current('A')
  vi.advanceTimersByTime(100)
  result.current('An')
  vi.advanceTimersByTime(299)
  expect(search).not.toHaveBeenCalled()

  vi.advanceTimersByTime(1)
  expect(search).toHaveBeenCalledTimes(1)
  expect(search).toHaveBeenNthCalledWith(1, 'An')
  expect(search).toHaveNthReturnedWith(1, ['Ana', 'André'])

  result.current('Ana')
  vi.advanceTimersByTime(500)
  expect(search).toHaveBeenCalledTimes(2)
  expect(search).toHaveBeenNthCalledWith(2, 'Ana')
  expect(search).toHaveNthReturnedWith(2, ['Ana'])
})
