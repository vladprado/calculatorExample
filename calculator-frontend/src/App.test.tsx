/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { calculate } from './api/calculator'

vi.mock('./api/calculator', () => ({ calculate: vi.fn() }))

const calculateMock = vi.mocked(calculate)

describe('calculator form', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('submits the selected operation and displays the result', async () => {
    calculateMock.mockResolvedValue(30)
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Calculate' }))

    expect(await screen.findByText('30', { exact: true })).toBeTruthy()
    expect(calculateMock).toHaveBeenCalledWith('add', 24, 6)
  })

  it('submits square root with one operand', async () => {
    calculateMock.mockResolvedValue(4)
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Square root' }))
    expect(screen.queryByRole('spinbutton', { name: 'Second number' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Calculate' }))

    expect(await screen.findByText('4', { exact: true })).toBeTruthy()
    expect(calculateMock).toHaveBeenCalledWith('sqrt', 24, undefined)
  })

  it('validates missing numbers before calling the API', () => {
    render(<App />)
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Second number' }), {
      target: { value: '' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Calculate' }))

    expect(screen.getByRole('alert').textContent).toBe('Enter a valid second number.')
    expect(calculateMock).not.toHaveBeenCalled()
  })

  it('shows errors returned by the API', async () => {
    calculateMock.mockRejectedValue(new Error('Cannot divide by zero'))
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Division' }))
    fireEvent.click(screen.getByRole('button', { name: 'Calculate' }))

    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      'Cannot divide by zero',
    )
  })
})
