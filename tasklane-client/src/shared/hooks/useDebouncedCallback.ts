import { useEffect, useRef } from 'react'

export function useDebouncedCallback<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  delay: number,
) {
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    return () => clearTimeout(timeout.current)
  }, [])

  return (...args: TArgs) => {
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => callback(...args), delay)
  }
}
