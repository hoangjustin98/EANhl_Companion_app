import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from '../App'

describe('App', () => {
  it('opens on Lineups and switches pages from the bottom nav', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Lineups' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Draft' }))
    expect(screen.getByRole('heading', { name: 'Draft' })).toBeInTheDocument()
  })
})
