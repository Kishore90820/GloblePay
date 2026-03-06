import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authApi, paymentsApi, friendsApi } from '../api/client'
import {
  BalanceCard,
  StatsCard,
  TransactionCard,
  Btn,
  Alert,
  PageLoader,
  EmptyState,
  QuickSendAvatar,
  Avatar,
  AvatarFallback,
  TabPill,
} from '../components/UI'
import { formatMinor, formatRelativeTime } from '../utils/format'

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [balance, setBalance] = useState(null)
  const [wallets, setWallets] = useState([])
  const [txns, setTxns] = useState([])
  const [friends, setFriends] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activityTab, setActivityTab] = useState('friends')

  const load = () => {
    setError(null)
    setLoading(true)
    Promise.all([
      authApi.balance(),
      authApi.wallets(),
      paymentsApi.transactions(15, 0),
      friendsApi.listFriends(),
    ]).then(([b, w, t, f]) => {
      if (b.ok) setBalance(b.data)
      if (w.ok) setWallets(w.data)
      if (t.ok) setTxns(t.data || [])
      if (f.ok) setFriends(f.data || [])
      const err = !b.ok ? b.error?.message : !w.ok ? w.error?.message : !t.ok ? t.error?.message : null
      if (err) setError(err)
    }).catch(() => setError("Couldn't load dashboard. Check your connection and try again."))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) return <PageLoader />

  const moneyIn = txns
    .filter((tx) => tx.receiver_user_id === user?.id)
    .reduce((sum, tx) => sum + Number(tx.receiver_amount_minor || 0), 0)
  const moneyOut = txns
    .filter((tx) => tx.sender_user_id === user?.id)
    .reduce((sum, tx) => sum + Number(tx.sender_amount_minor || 0), 0)
  const primaryCurrency = balance?.currency || user?.primary_currency || 'USD'

  const quickSendContacts = friends.slice(0, 5)
  const recentContactIds = [...new Set(txns.map((tx) => (tx.sender_user_id === user?.id ? tx.receiver_user_id : tx.sender_user_id)))]
  const recentContacts = recentContactIds
    .slice(0, 5)
    .map((id) => {
      const friend = friends.find((f) => f.id === id)
      if (friend) return { id: friend.id, name: friend.display_name || friend.handle, username: `@${friend.handle}` }
      return { id, name: id.slice(0, 8) + '…', username: '' }
    })

  const resolveName = (userId) => {
    const f = friends.find((x) => x.id === userId)
    return f ? (f.display_name || f.handle) : userId?.slice(0, 8) + '…'
  }

  return (
    <div
      style={{
        maxWidth: 1024,
        margin: '0 auto',
        padding: '24px 16px',
        animation: 'fadeIn 0.3s ease',
      }}
    >
      {error && (
        <div style={{ marginBottom: 20 }}>
          <Alert message={error} onClose={() => setError(null)} />
          <Btn variant="secondary" size="sm" style={{ marginTop: 10 }} onClick={load}>
            Try again
          </Btn>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: 24,
        }}
        className="dashboard-grid"
      >
        <style>{`
          @media (min-width: 1024px) {
            .dashboard-grid { grid-template-columns: 2fr 1fr; }
          }
        `}</style>

        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
          {/* Balance card */}
          <BalanceCard>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>Your Balance</p>
            <p style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 4 }}>
              {balance ? formatMinor(balance.balanceMinor, balance.currency) : '—'}
            </p>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)' }}>@{user?.handle ?? '—'}</p>
            <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
              <Link to="/send">
                <Btn variant="secondary">Send</Btn>
              </Link>
              <Link to="/send" state={{ tab: 'request' }}>
                <Btn variant="secondary">Request</Btn>
              </Link>
              <Link to="/wallets">
                <Btn variant="secondary">Add Money</Btn>
              </Link>
            </div>
          </BalanceCard>

          {/* Money In / Out */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <StatsCard
              icon={TrendingUp}
              iconColor="#4ADE80"
              label="Money In"
              amount={moneyIn > 0 ? `+${formatMinor(moneyIn, primaryCurrency)}` : '+$0.00'}
              subtitle="This period"
            />
            <StatsCard
              icon={TrendingDown}
              iconColor="#E8722A"
              label="Money Out"
              amount={moneyOut > 0 ? `-${formatMinor(moneyOut, primaryCurrency)}` : '$0.00'}
              subtitle="This period"
            />
          </div>

          {/* Activity feed */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: '#FFFFFF' }}>Activity Feed</h2>
              <TabPill
                tabs={[
                  { value: 'friends', label: 'Friends' },
                  { value: 'global', label: 'Global' },
                ]}
                activeValue={activityTab}
                onChange={setActivityTab}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {txns.length === 0 ? (
                <TransactionCard>
                  <EmptyState icon="💸" title="No activity yet" desc="Send or receive money to see it here" />
                </TransactionCard>
              ) : (
                txns.slice(0, 10).map((tx) => {
                  const isReceived = tx.receiver_user_id === user?.id
                  const otherId = isReceived ? tx.sender_user_id : tx.receiver_user_id
                  const amount = isReceived ? tx.receiver_amount_minor : tx.sender_amount_minor
                  const currency = isReceived ? tx.receiver_currency : tx.sender_currency
                  return (
                    <TransactionCard key={tx.id}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                        <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 0 }}>
                          <Avatar size="md">
                            <AvatarFallback>{resolveName(otherId)?.[0]?.toUpperCase() || '?'}</AvatarFallback>
                          </Avatar>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                              <span style={{ fontSize: 14, fontWeight: 600, color: '#F5F5F5' }}>
                                {resolveName(otherId)}
                              </span>
                              <span style={{ fontSize: 14, color: '#9A9490' }}>
                                {isReceived ? 'paid you' : 'you paid'}
                              </span>
                            </div>
                            <p style={{ fontSize: 12, color: '#E5E5E5', marginBottom: 4 }}>{tx.note || 'Payment'}</p>
                            <p style={{ fontSize: 12, color: '#6B6B6B' }}>{formatRelativeTime(tx.created_at)}</p>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: 18,
                            fontWeight: 700,
                            color: isReceived ? '#4ADE80' : '#E8722A',
                            flexShrink: 0,
                          }}
                        >
                          {isReceived ? '+' : '-'}{formatMinor(amount, currency)}
                        </span>
                      </div>
                    </TransactionCard>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Right column - Quick Send + Recent */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
          <div
            style={{
              backgroundColor: '#1C1A17',
              border: '1px solid #2C2926',
              borderRadius: 16,
              padding: 16,
            }}
          >
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#F5F5F5', marginBottom: 16 }}>Quick Send</h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {quickSendContacts.length === 0 ? (
                <p style={{ fontSize: 13, color: '#9A9490' }}>Add friends to send quickly</p>
              ) : (
                quickSendContacts.map((c) => (
                  <QuickSendAvatar
                    key={c.id}
                    name={c.display_name || c.handle}
                    onClick={() => navigate('/send', { state: { preselectedUser: c } })}
                  />
                ))
              )}
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#1C1A17',
              border: '1px solid #2C2926',
              borderRadius: 16,
              padding: 16,
            }}
          >
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#F5F5F5', marginBottom: 16 }}>Recent</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recentContacts.length === 0 ? (
                <p style={{ fontSize: 13, color: '#9A9490' }}>No recent activity</p>
              ) : (
                recentContacts.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <Avatar size="sm">
                        <AvatarFallback>{c.name[0]?.toUpperCase() || '?'}</AvatarFallback>
                      </Avatar>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontSize: 14, fontWeight: 500, color: '#F5F5F5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.name}
                        </p>
                        {c.username && (
                          <p style={{ fontSize: 12, color: '#6B6B6B' }}>{c.username}</p>
                        )}
                      </div>
                    </div>
                    <Btn
                      variant="small"
                      onClick={() =>
                        navigate('/send', {
                          state: {
                            preselectedUser: friends.find((f) => f.id === c.id) || {
                              id: c.id,
                              display_name: c.name,
                              handle: (c.username || '').replace('@', ''),
                            },
                          },
                        })
                      }
                    >
                      Pay
                    </Btn>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
