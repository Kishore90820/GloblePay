import React, { useEffect, useState } from 'react'
import { fxApi } from '../api/client'
import { Card, PageLoader, Alert, Btn } from '../components/UI'
import { formatDate } from '../utils/format'

const SUPPORTED_CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'CAD',
  'AUD',
  'CHF',
  'BRL',
  'ZAR',
  'INR',
  'SGD',
  'HKD',
]

export default function RatesPage() {
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('EUR')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [rateData, setRateData] = useState(null)

  const load = () => {
    if (!from || !to) return
    setError(null)
    setLoading(true)
    fxApi
      .convert(from, to)
      .then((res) => {
        if (res.ok) setRateData(res.data)
        else setError(res.error?.message || 'Couldn\'t load rate.')
      })
      .catch(() => setError('Couldn\'t load rate. Check your connection and try again.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSwap = () => {
    setFrom(to)
    setTo(from)
    setTimeout(load, 0)
  }

  return (
    <div style={{ maxWidth: 672, margin: '0 auto', padding: '24px 16px', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 28 }}>FX Rates</h1>
        <p style={{ color: 'var(--text-2)', marginTop: 4 }}>
          Look up the latest conversion rate between any two supported currencies.
        </p>
      </div>

      {error && (
        <div style={{ marginBottom: 20 }}>
          <Alert message={error} onClose={() => setError(null)} />
        </div>
      )}

      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 160px' }}>
            <label
              htmlFor="fx-from"
              style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-2)', fontFamily: "'Syne', sans-serif" }}
            >
              From
            </label>
            <select
              id="fx-from"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              style={{
                width: '100%',
                marginTop: 6,
                background: 'var(--bg-3)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text)',
                padding: '10px 12px',
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            style={{
              borderRadius: '999px',
              border: '1px solid var(--border)',
              background: 'var(--bg-2)',
              padding: '8px 10px',
              cursor: 'pointer',
              fontSize: 14,
              marginTop: 22,
            }}
          >
            ⇄
          </button>

          <div style={{ flex: '1 1 160px' }}>
            <label
              htmlFor="fx-to"
              style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-2)', fontFamily: "'Syne', sans-serif" }}
            >
              To
            </label>
            <select
              id="fx-to"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              style={{
                width: '100%',
                marginTop: 6,
                background: 'var(--bg-3)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text)',
                padding: '10px 12px',
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginLeft: 'auto' }}>
            <Btn size="sm" onClick={load} loading={loading}>
              Get rate
            </Btn>
          </div>
        </div>
      </Card>

      <Card>
        {loading ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-3)' }}>Loading…</div>
        ) : rateData ? (
          <div style={{ padding: 24 }}>
            <div
              style={{
                fontFamily: "'Syne', sans-serif",
                fontWeight: 700,
                fontSize: 20,
                color: 'var(--text)',
                marginBottom: 8,
              }}
            >
              1 {rateData.from} ={' '}
              <span style={{ color: 'var(--brand)', fontSize: 24 }}>{parseFloat(rateData.rate).toFixed(4)}</span>{' '}
              {rateData.to}
            </div>
            {rateData.effective_at && (
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>
                Last updated: {formatDate(rateData.effective_at)}
              </div>
            )}
            {rateData.source && (
              <div style={{ fontSize: 11, color: 'var(--text-3)' }}>Source: {rateData.source}</div>
            )}
          </div>
        ) : (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-3)' }}>
            Choose currencies and click “Get rate” to see the latest FX.
          </div>
        )}
      </Card>
    </div>
  )
}
