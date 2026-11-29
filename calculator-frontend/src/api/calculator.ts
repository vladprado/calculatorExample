export type Operation =
  | 'add'
  | 'subtract'
  | 'multiply'
  | 'divide'
  | 'power'
  | 'sqrt'
  | 'percentage'

interface ApiError {
  message?: string
}

function hasMessage(body: unknown): body is ApiError {
  return typeof body === 'object'
    && body !== null
    && 'message' in body
    && typeof body.message === 'string'
}

export async function calculate(
  operation: Operation,
  left: number,
  right?: number,
): Promise<number> {
  const response = await fetch(`/api/calculator/${operation}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(right === undefined ? { left } : { left, right }),
  })

  if (!response.ok) {
    let message = 'The calculation could not be completed.'
    try {
      const body: unknown = await response.json()
      if (hasMessage(body)) message = body.message ?? message
    } catch {
      message = 'The calculation could not be completed.'
    }
    throw new Error(message)
  }

  const body: unknown = await response.json()
  if (
    typeof body !== 'object'
    || body === null
    || !('result' in body)
    || typeof body.result !== 'number'
    || !Number.isFinite(body.result)
  ) {
    throw new Error('The server returned an invalid result.')
  }
  return body.result
}
