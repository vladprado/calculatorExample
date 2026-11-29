import { useState, type FormEvent } from 'react'
import { calculate, type Operation } from './api/calculator'
import './App.css'

const operations: { value: Operation; label: string; symbol: string }[] = [
  { value: 'add', label: 'Addition', symbol: '+' },
  { value: 'subtract', label: 'Subtraction', symbol: '−' },
  { value: 'multiply', label: 'Multiplication', symbol: '×' },
  { value: 'divide', label: 'Division', symbol: '÷' },
  { value: 'power', label: 'Power', symbol: 'xʸ' },
  { value: 'sqrt', label: 'Square root', symbol: '√' },
  { value: 'percentage', label: 'Percentage', symbol: '%' },
]

function App() {
  const [left, setLeft] = useState('24')
  const [right, setRight] = useState('6')
  const [operation, setOperation] = useState<Operation>('add')
  const [result, setResult] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const isUnary = operation === 'sqrt'

  async function handleCalculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setResult(null)

    const first = Number(left)
    const second = Number(right)
    if (!left.trim() || !Number.isFinite(first)) {
      setError('Enter a valid first number.')
      return
    }
    if (!isUnary && (!right.trim() || !Number.isFinite(second))) {
      setError('Enter a valid second number.')
      return
    }

    setIsLoading(true)
    try {
      const value = await calculate(operation, first, isUnary ? undefined : second)
      setResult(value)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The calculation failed.')
    } finally {
      setIsLoading(false)
    }
  }

  function reset() {
    setLeft('')
    setRight('')
    setResult(null)
    setError('')
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Sumwise home">
          <span className="brand-mark" aria-hidden="true">∑</span>
          <span>sumwise</span>
        </a>
        <span className="topbar-note">A little clarity, by the numbers.</span>
      </header>

      <section className="calculator-layout" aria-labelledby="page-title">
        <div className="intro">
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR EVERYDAY CALCULATOR</span>
          <h1 id="page-title">Make numbers<br />make sense.</h1>
          <p>Simple, thoughtful calculations — with a little help from your API.</p>
          <div className="intro-footnote">
            <span className="footnote-line" />
            <span>Precise by design. Easy by nature.</span>
          </div>
        </div>

        <form className="calculator-card" onSubmit={handleCalculate} noValidate>
          <div className="card-heading">
            <div>
              <span className="card-kicker">CALCULATOR</span>
              <h2>Let’s work it out</h2>
            </div>
            <button className="reset-button" type="button" onClick={reset}>Clear</button>
          </div>

          <fieldset className="operation-picker">
            <legend>Choose an operation</legend>
            <div className="operation-grid">
              {operations.map((item) => (
                <button
                  className={`operation-button${operation === item.value ? ' selected' : ''}`}
                  type="button"
                  key={item.value}
                  aria-label={item.label}
                  aria-pressed={operation === item.value}
                  onClick={() => {
                    setOperation(item.value)
                    setError('')
                    setResult(null)
                  }}
                >
                  <span aria-hidden="true">{item.symbol}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className={`input-row${isUnary ? ' unary' : ''}`}>
            <label className="number-field">
              <span>{isUnary ? 'NUMBER' : 'FIRST NUMBER'}</span>
              <input
                type="number"
                inputMode="decimal"
                value={left}
                onChange={(event) => setLeft(event.target.value)}
                placeholder="e.g. 24"
                aria-label={isUnary ? 'Number' : 'First number'}
              />
            </label>
            {!isUnary && (
              <>
                <span className="input-operator" aria-hidden="true">
                  {operations.find((item) => item.value === operation)?.symbol}
                </span>
                <label className="number-field">
                  <span>SECOND NUMBER</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={right}
                    onChange={(event) => setRight(event.target.value)}
                    placeholder="e.g. 6"
                    aria-label="Second number"
                  />
                </label>
              </>
            )}
          </div>

          <button className="calculate-button" type="submit" disabled={isLoading}>
            {isLoading ? 'Calculating…' : 'Calculate'}
            {!isLoading && <span aria-hidden="true">↗</span>}
          </button>

          <div
            className={`result-panel${error ? ' has-error' : ''}`}
            aria-live="polite"
            aria-atomic="true"
          >
            <span className="result-label">{error ? 'SOMETHING WENT WRONG' : 'THE ANSWER'}</span>
            {error ? (
              <p className="error-message" role="alert">{error}</p>
            ) : (
              <output className={`result-value${result === null ? ' placeholder' : ''}`}>
                {result === null ? 'Your result appears here' : result.toLocaleString(undefined, { maximumFractionDigits: 12 })}
              </output>
            )}
          </div>
          <p className="card-caption">Calculations are processed by your local API.</p>
        </form>
      </section>

      <footer className="page-footer">
        <span>SUMWISE <span aria-hidden="true">·</span> BUILT FOR THE EVERYDAY</span>
        <span>Math, without the mystery.</span>
      </footer>
    </main>
  )
}

export default App
