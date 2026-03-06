import React, { useEffect, useState } from 'react'
import { adminApi } from '../api/client'
import { Card, Badge, PageLoader, EmptyState, Btn, Alert } from '../components/UI'
import { formatMinor, formatDate, truncateId, severityColor } from '../utils/format'

export default function AdminFraudPage() {
  const [flags, setFlags] = useState([])
  const [loading, setLoading] = useState(true)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState(null)

  const load = async (off = 0, append = false) => {
    setLoading(true)
    setError(null)
    try {
      const res = await adminApi.fraudFlags(100, off)
      if (res.ok) {
        setFlags(prev => append ? [...prev, ...res.data] : res.data)
        setHasMore(res.data.length === 100)
      } else {
        if (!append) setError(res.error?.message || 'Couldn\'t load fraud flags.')
      }
    } catch {
      if (!append) setError('Couldn\'t load fraud flags. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0) }, [])

  if (loading && flags.length === 0) return <PageLoader />

  const bySeverity = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 }
  flags.forEach(f => { bySeverity[f.severity?.toUpperCase()] = (bySeverity[f.severity?.toUpperCase()] || 0) + 1 })

  return (
    <div style={{ padding: '36px 40px', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand)', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: "'Syne', sans-serif", background: 'rgba(226,121,60,0.1)', padding: '3px 10px', borderRadius: 99 }}>Admin</span>
        </div>
        <h1 style={{ fontSize: 28 }}>Fraud Flags</h1>
        <p style={{ color: 'var(--text-2)', marginTop: 4 }}>Flagged transactions for review.</p>
      </div>

      {error && (
        <div style={{ marginBottom: 20 }}>
          <Alert message={error} onClose={() => setError(null)} />
          <Btn variant="secondary" size="sm" style={{ marginTop: 10 }} onClick={() => load(0)}>Try again</Btn>
        </div>
      )}

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Critical', key: 'CRITICAL', color: 'var(--red)' },
          { label: 'High', key: 'HIGH', color: '#ff8c42' },
          { label: 'Medium', key: 'MEDIUM', color: 'var(--yellow)' },
          { label: 'Low', key: 'LOW', color: 'var(--text-3)' },
        ].map(s => (
          <Card key={s.key} style={{ padding: '16px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 800, fontFamily: "'Syne', sans-serif", color: s.color }}>{bySeverity[s.key] || 0}</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {flags.length === 0 ? (
          <EmptyState icon="🛡️" title="No fraud flags" desc="All clear — no flagged transactions" />
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Flag ID', 'Payment ID', 'Type', 'Severity', 'Status', 'Sender', 'Amount', 'Created', 'Reason'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text-3)', fontWeight: 600, fontFamily: "'Syne', sans-serif", fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {flags.map((f, i) => (
                    <tr key={f.id} style={{ borderBottom: i < flags.length - 1 ? '1px solid var(--border)' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-3)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '13px 16px', color: 'var(--text-3)', fontFamily: 'monospace', fontSize: 12 }}>{truncateId(f.id)}</td>
                      <td style={{ padding: '13px 16px', color: 'var(--text-3)', fontFamily: 'monospace', fontSize: 12 }}>{truncateId(f.payment_id)}</td>
                      <td style={{ padding: '13px 16px', color: 'var(--text)' }}>{f.flag_type}</td>
                      <td style={{ padding: '13px 16px' }}>
                        <Badge color={severityColor(f.severity)} bg={`${severityColor(f.severity)}20`}>{f.severity}</Badge>
                      </td>
                      <td style={{ padding: '13px 16px', color: 'var(--text-2)' }}>{f.status}</td>
                      <td style={{ padding: '13px 16px', color: 'var(--text-2)', fontFamily: 'monospace', fontSize: 12 }}>{truncateId(f.sender_user_id)}</td>
                      <td style={{ padding: '13px 16px', fontWeight: 600 }}>{formatMinor(f.sender_amount_minor, 'USD')}</td>
                      <td style={{ padding: '13px 16px', color: 'var(--text-3)', fontSize: 12, whiteSpace: 'nowrap' }}>{formatDate(f.created_at)}</td>
                      <td style={{ padding: '13px 16px', color: 'var(--text-2)', maxWidth: 200 }}>
                        <span title={f.reason || ''}>{f.reason ? (f.reason.length > 40 ? f.reason.slice(0, 40) + '…' : f.reason) : '—'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {hasMore && (
              <div style={{ padding: 20, textAlign: 'center', borderTop: '1px solid var(--border)' }}>
                <Btn variant="secondary" size="sm" loading={loading} onClick={() => { const next = offset + 100; setOffset(next); load(next, true) }}>Load more</Btn>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}
