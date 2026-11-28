import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from './app/App'
import { AppProviders } from './app/providers'

test('exibe o título TaskLane na página inicial', () => {
  render(
    <AppProviders>
      <App />
    </AppProviders>,
  )

  expect(
    screen.getByRole('heading', { name: 'TaskLane', level: 1 }),
  ).toBeVisible()
})
