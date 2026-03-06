import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authApi, paymentsApi, friendsApi } from '../api/client'
import {
  Card,
  Avatar,
  AvatarFallback,
  ToggleSwitch,
  Btn,
} from '../components/UI'
import { formatMinor, formatRelativeTime } from '../utils/format'

export default function SettingsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [balance, setBalance] = useState(null)
  const [txCount, setTxCount] = useState(0)
  const [friends, setFriends] = useState([])
  const [recentTxns, setRecentTxns] = useState([])
  const [pushNotifications, setPushNotifications] = useState(true)
  const [privateByDefault, setPrivateByDefault] = useState(false)

  useEffect(() => {
    authApi.balance().then((res) => res.ok && setBalance(res.data))
    paymentsApi.transactions(5, 0).then((res) => res.ok && setRecentTxns(res.data || []))
    paymentsApi.transactions(500, 0).then((res) => res.ok && setTxCount((res.data || []).length))
    friendsApi.listFriends().then((res) => res.ok && setFriends(res.data || []))
  }, [])

  const name = user?.display_name || user?.email?.split('@')[0] || '—'

  return (
    <div
      style={{
        maxWidth: 448,
        margin: '0 auto',
        padding: '24px 16px',
        animation: 'fadeIn 0.3s ease',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: 16 }}>
          <Avatar size="profile" style={{ border: '2px solid #2C2926' }}>
            <AvatarFallback>{name[0]?.toUpperCase() || '?'}</AvatarFallback>
          </Avatar>
          <div
            style={{
              position: 'absolute',
              bottom: -4,
              right: -4,
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #C85510, #E8722A)',
              border: '2px solid #0E0C0A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            ✓
          </div>
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#FFFFFF', marginBottom: 4 }}>{name}</h1>
        <p style={{ fontSize: 14, color: '#6B6B6B' }}>@{user?.handle ?? '—'}</p>
      </div>

      <div
        style={{
          backgroundColor: '#1C1A17',
          border: '1px solid #2C2926',
          borderRadius: 16,
          padding: 16,
          marginBottom: 24,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 16,
          textAlign: 'center',
        }}
      >
        <div>
          <p style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF' }}>
            {balance ? formatMinor(balance.balanceMinor, balance.currency) : '—'}
          </p>
          <p style={{ fontSize: 12, color: '#6B6B6B' }}>Balance</p>
        </div>
        <div style={{ borderLeft: '1px solid #2C2926', borderRight: '1px solid #2C2926' }}>
          <p style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF' }}>{txCount}</p>
          <p style={{ fontSize: 12, color: '#6B6B6B' }}>Transactions</p>
        </div>
        <div>
          <p style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF' }}>{friends.length}</p>
          <p style={{ fontSize: 12, color: '#6B6B6B' }}>Friends</p>
        </div>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#FFFFFF', marginBottom: 12 }}>Recent Activity</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {recentTxns.length === 0 ? (
            <p style={{ fontSize: 13, color: '#9A9490' }}>No recent activity</p>
          ) : (
            recentTxns.slice(0, 5).map((tx) => {
              const isReceived = tx.receiver_user_id === user?.id
              const amount = isReceived ? tx.receiver_amount_minor : tx.sender_amount_minor
              const currency = isReceived ? tx.receiver_currency : tx.sender_currency
              return (
                <div
                  key={tx.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <Avatar size="sm">
                      <AvatarFallback>?</AvatarFallback>
                    </Avatar>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 14, fontWeight: 500, color: '#FFFFFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {tx.note || 'Payment'}
                      </p>
                      <p style={{ fontSize: 12, color: '#6B6B6B' }}>{formatRelativeTime(tx.created_at)}</p>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: isReceived ? '#4ADE80' : '#E8722A',
                      flexShrink: 0,
                    }}
                  >
                    {isReceived ? '+' : '-'}{formatMinor(amount, currency)}
                  </span>
                </div>
              )
            })
          )}
        </div>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#FFFFFF', marginBottom: 12 }}>
          Friends ({friends.length})
        </h3>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {friends.slice(0, 5).map((f) => (
            <div key={f.id} style={{ textAlign: 'center' }}>
              <Avatar size="md+" style={{ marginBottom: 4 }}>
                <AvatarFallback>{(f.display_name || f.handle)?.[0]?.toUpperCase() || '?'}</AvatarFallback>
              </Avatar>
              <p style={{ fontSize: 12, color: '#9A9490' }}>{f.display_name || f.handle}</p>
            </div>
          ))}
          {friends.length === 0 && <p style={{ fontSize: 13, color: '#9A9490' }}>No friends yet</p>}
        </div>
      </Card>

      <Card style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 12, fontWeight: 600, color: '#6B6B6B', textTransform: 'uppercase', marginBottom: 12 }}>
          PREFERENCES
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: '#252220',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Bell size={14} style={{ color: '#9A9490' }} />
              </div>
              <span style={{ fontSize: 14, color: '#FFFFFF' }}>Push notifications</span>
            </div>
            <ToggleSwitch enabled={pushNotifications} onChange={setPushNotifications} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: '#252220',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Lock size={14} style={{ color: '#9A9490' }} />
              </div>
              <span style={{ fontSize: 14, color: '#FFFFFF' }}>Private by default</span>
            </div>
            <ToggleSwitch enabled={privateByDefault} onChange={setPrivateByDefault} />
          </div>
        </div>
      </Card>

      <div style={{ paddingTop: 24, borderTop: '1px solid #2C2926' }}>
        <Btn
          variant="tertiary"
          style={{ width: '100%' }}
          onClick={() => {
            logout()
            navigate('/login')
          }}
        >
          Log out
        </Btn>
      </div>
    </div>
  )
}
