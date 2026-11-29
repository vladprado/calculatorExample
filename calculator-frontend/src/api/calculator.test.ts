import { beforeEach, describe, expect, it, vi } from 'vitest'
import { calculate } from './calculator'

describe('calculate', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends binary operations to the API and returns the result', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ operation: 'add', result: 5 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(calculate('add', 2, 3)).resolves.toBe(5)
    expect(fetchMock).toHaveBeenCalledWith('/api/calculator/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ left: 2, right: 3 }),
    })
  })

  it('omits the second operand for unary operations', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ result: 3 }), { status: 200 }),
    ))

    await expect(calculate('sqrt', 9)).resolves.toBe(3)
    expect(fetch).toHaveBeenCalledWith(
      '/api/calculator/sqrt',
      expect.objectContaining({ body: JSON.stringify({ left: 9 }) }),
    )
  })

  it('surfaces the backend validation message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Cannot divide by zero' }), { status: 400 }),
    ))

    await expect(calculate('divide', 4, 0)).rejects.toThrow('Cannot divide by zero')
  })

  it('uses a fallback message for non-JSON errors and rejects invalid results', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(new Response('unavailable', { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: 'NaN' }), { status: 200 })))

    await expect(calculate('add', 1, 2))
      .rejects.toThrow('The calculation could not be completed.')
    await expect(calculate('add', 1, 2))
      .rejects.toThrow('The server returned an invalid result.')
  })
})
