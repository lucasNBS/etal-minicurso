import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '@/shared/contexts/toast/ToastProvider'
import { useToast } from '@/shared/hooks/useToast'

const message = 'Tarefa concluída com sucesso.'

function ToastTrigger() {
  const { showToast } = useToast()

  return (
    <button
      type="button"
      onClick={() => showToast({ message, variant: 'success' })}
    >
      Mostrar toast
    </button>
  )
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('ToastProvider', () => {
  it('shows the message and removes it after the default duration and exit animation', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    )

    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar toast' }))
    expect(screen.getByRole('status')).toHaveTextContent(message)

    act(() => vi.advanceTimersByTime(4999))
    expect(screen.getByRole('status')).toHaveTextContent(message)

    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByRole('status')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(200))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
