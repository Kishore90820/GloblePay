import React, { useEffect, useState } from 'react'
import { adminApi } from '../api/client'
import { Card, StatusBadge, PageLoader, EmptyState, Btn, Alert } from '../components/UI'
import { formatMinor, formatDate, truncateId } from '../utils/format'

const PAGE_SIZE = 50

export default function AdminTransactionsPage() {
  const [txns, setTxns] = useState([])
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [reversing, setReversing] = useState(null)
  const [message, setMessage] = useState(null)
  const [loadError, setLoadError] = useState(null)

  const load = async (off = 0, append = false) => {
    setLoading(true)
    setLoadError(null)
    try {
      const res = await adminApi.transactions(PAGE_SIZE, off)
      if (res.ok) {
        setTxns(prev => append ? [...prev, ...res.data] : res.data)
        setHasMore(res.data.length === PAGE_SIZE)
      } else {
        if (!append) setLoadError(res.error?.message || 'Couldn\'t load transactions.')
      }
    } catch {
      if (!append) setLoadError('Couldn\'t load transactions. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(0) }, [])

  const handleReverse = async (tx) => {
    if (tx.status !== 'COMPLETED') {
      setMessage({ type: 'error', text: 'Only COMPLETED payments can be reversed.' })
      return
    }
    if (!confirm(`Reverse payment ${tx.id.slice(0, 8)}...?`)) return
    setReversing(tx.id)
    const res = await adminApi.reversePayment(tx.id)
    setReversing(null)
    if (res.ok) {
      setMessage({ type: 'success', text: `Payment reversed. Reversal ID: ${res.data.reversalPaymentId.slice(0, 8)}...` })
      load(0)
    } else {
      setMessage({ type: 'error', text: res.error?.message || 'Reversal failed' })
    }
  }

  return (
    <div style={{ padding: '36px 40px', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand)', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: "'Syne', sans-serif", background: 'rgba(226,121,60,0.1)', padding: '3px 10px', borderRadius: 99 }}>Admin</span>
        </div>
        <h1 style={{ fontSize: 28 }}>All Transactions</h1>
        <p style={{ color: 'var(--text-2)', marginTop: 4 }}>Full platform payment history with reversal controls.</p>
      </div>

      {message && (
        <div style={{ marginBottom: 16 }}>
          <Alert type={message.type} message={message.text} onClose={() => setMessage(null)} />
        </div>
      )}

      {loadError && (
        <div style={{ marginBottom: 16 }}>
          <Alert message={loadError} onClose={() => setLoadError(null)} />
          <Btn variant="secondary" size="sm" style={{ marginTop: 10 }} onClick={() => load(0)}>Try again</Btn>
        </div>
      )}

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {loading && txns.length === 0 ? (
          <div style={{ padding: 40, display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid var(--bg-4)', borderTopColor: 'var(--brand)', animation: 'spin 0.7s linear infinite' }} />
          </div>
        ) : txns.length === 0 ? (
          <EmptyState icon="📋" title="No transactions" desc="No payments have been made yet" />
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['ID', 'Sender', 'Receiver', 'Amount Sent', 'Amount Recv', 'Status', 'Date', 'Action'].map(h => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text-3)', fontWeight: 600, fontFamily: "'Syne', sans-serif", fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {txns.map((tx, i) => (
                    <tr key={tx.id} style={{ borderBottom: i < txns.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.1s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-3)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '14px 16px', color: 'var(--text-3)', fontFamily: 'monospace', fontSize: 12 }}>{truncateId(tx.id)}</td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-2)', fontFamily: 'monospace', fontSize: 12 }}>{truncateId(tx.sender_user_id)}</td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-2)', fontFamily: 'monospace', fontSize: 12 }}>{truncateId(tx.receiver_user_id)}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text)' }}>{formatMinor(tx.sender_amount_minor, tx.sender_currency)}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text)' }}>{formatMinor(tx.receiver_amount_minor, tx.receiver_currency)}</td>
                      <td style={{ padding: '14px 16px' }}><StatusBadge status={tx.status} /></td>
                      <td style={{ padding: '14px 16px', color: 'var(--text-3)', whiteSpace: 'nowrap', fontSize: 12 }}>{formatDate(tx.created_at)}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <Btn
                          variant="danger"
                          size="sm"
                          disabled={tx.status !== 'COMPLETED'}
                          loading={reversing === tx.id}
                          onClick={() => handleReverse(tx)}
                        >
                          Reverse
                        </Btn>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {hasMore && (
              <div style={{ padding: 20, textAlign: 'center', borderTop: '1px solid var(--border)' }}>
                <Btn variant="secondary" size="sm" loading={loading} onClick={() => { const next = offset + PAGE_SIZE; setOffset(next); load(next, true) }}>Load more</Btn>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}
