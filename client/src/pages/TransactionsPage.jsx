import React, { useEffect, useState } from 'react'
import { Filter, TrendingUp, TrendingDown } from 'lucide-react'
import { paymentsApi } from '../api/client'
import {
  TransactionCard,
  StatsCard,
  Btn,
  Alert,
  PageLoader,
  EmptyState,
  Avatar,
  AvatarFallback,
} from '../components/UI'
import { formatMinor, formatRelativeTime } from '../utils/format'
import { useAuth } from '../context/AuthContext'

const PAGE_SIZE = 20
const FILTERS = ['all', 'sent', 'received']

export default function TransactionsPage() {
  const { user } = useAuth()
  const [txns, setTxns] = useState([])
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState(null)

  const load = async (off = 0, append = false) => {
    setLoading(true)
    setError(null)
    try {
      const res = await paymentsApi.transactions(PAGE_SIZE, off)
      if (res.ok) {
        const data = res.data || []
        setTxns((prev) => (append ? [...prev, ...data] : data))
        setHasMore(data.length === PAGE_SIZE)
      } else {
        if (!append) setError(res.error?.message || "Couldn't load transactions.")
      }
    } catch {
      if (!append) setError("Couldn't load transactions. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [])

  const loadMore = () => {
    const next = offset + PAGE_SIZE
    setOffset(next)
    load(next, true)
  }

  const received = txns.filter((tx) => tx.receiver_user_id === user?.id)
  const sent = txns.filter((tx) => tx.sender_user_id === user?.id)
  const receivedTotal = received.reduce((s, tx) => s + Number(tx.receiver_amount_minor || 0), 0)
  const sentTotal = sent.reduce((s, tx) => s + Number(tx.sender_amount_minor || 0), 0)
  const primaryCurrency = user?.primary_currency || 'USD'

  const filtered = filter === 'sent' ? sent : filter === 'received' ? received : txns

  if (loading && txns.length === 0) return <PageLoader />

  return (
    <div
      style={{
        maxWidth: 672,
        margin: '0 auto',
        padding: '24px 16px',
        animation: 'fadeIn 0.3s ease',
      }}
    >
      {error && (
        <div style={{ marginBottom: 20 }}>
          <Alert message={error} onClose={() => setError(null)} />
          <Btn variant="secondary" size="sm" style={{ marginTop: 10 }} onClick={() => load(0)}>
            Try again
          </Btn>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#FFFFFF' }}>Activity</h1>
        <button
          type="button"
          style={{
            padding: 8,
            background: 'transparent',
            border: 'none',
            borderRadius: 8,
            color: '#9A9490',
            cursor: 'pointer',
          }}
          aria-label="Filter"
        >
          <Filter size={18} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
        <StatsCard
          icon={TrendingUp}
          iconColor="#4ADE80"
          label="Received"
          amount={receivedTotal > 0 ? `+${formatMinor(receivedTotal, primaryCurrency)}` : '+$0.00'}
          subtitle={`${received.length} transactions`}
        />
        <StatsCard
          icon={TrendingDown}
          iconColor="#E8722A"
          label="Sent"
          amount={sentTotal > 0 ? `-${formatMinor(sentTotal, primaryCurrency)}` : '$0.00'}
          subtitle={`${sent.length} transactions`}
        />
      </div>

      <div
        style={{
          display: 'flex',
          gap: 8,
          marginBottom: 16,
        }}
      >
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: 9999,
              fontSize: 14,
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              textTransform: 'capitalize',
              ...(filter === f
                ? { background: 'linear-gradient(135deg, #C85510, #E8722A)', color: '#FFFFFF' }
                : { background: '#252220', color: '#6B6B6B' }),
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0 ? (
          <TransactionCard>
            <EmptyState icon="💸" title="No transactions yet" desc="Send or receive money to see your history here" />
          </TransactionCard>
        ) : (
          filtered.map((tx) => {
            const isReceived = tx.receiver_user_id === user?.id
            const otherId = isReceived ? tx.sender_user_id : tx.receiver_user_id
            const amount = isReceived ? tx.receiver_amount_minor : tx.sender_amount_minor
            const currency = isReceived ? tx.receiver_currency : tx.sender_currency
            return (
              <TransactionCard key={tx.id}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <Avatar size="md">
                      <AvatarFallback>{otherId?.slice(0, 1)?.toUpperCase() || '?'}</AvatarFallback>
                    </Avatar>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 14, fontWeight: 600, color: '#FFFFFF' }}>
                        {otherId?.slice(0, 8)}…
                      </p>
                      <p style={{ fontSize: 14, color: '#D1D5DB', marginTop: 2 }}>{tx.note || 'Payment'}</p>
                      <p style={{ fontSize: 12, color: '#6B6B6B', marginTop: 4 }}>{formatRelativeTime(tx.created_at)}</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p
                      style={{
                        fontSize: 18,
                        fontWeight: 700,
                        color: isReceived ? '#4ADE80' : '#E8722A',
                      }}
                    >
                      {isReceived ? '+' : '-'}{formatMinor(amount, currency)}
                    </p>
                    <p style={{ fontSize: 12, color: '#6B6B6B', textTransform: 'capitalize' }}>
                      {isReceived ? 'received' : 'sent'}
                    </p>
                  </div>
                </div>
              </TransactionCard>
            )
          })
        )}
      </div>

      {hasMore && filtered.length >= PAGE_SIZE && (
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <Btn variant="secondary" size="sm" loading={loading} onClick={loadMore}>
            Load more
          </Btn>
        </div>
      )}
    </div>
  )
}
