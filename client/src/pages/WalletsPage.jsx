import React, { useEffect, useState } from 'react'
import { CreditCard, Plus } from 'lucide-react'
import { authApi } from '../api/client'
import {
  BalanceCard,
  Btn,
  Alert,
  PageLoader,
  LargeAmountInput,
} from '../components/UI'
import { formatMinor } from '../utils/format'

const QUICK_AMOUNTS = [20, 50, 100, 200]

export default function WalletsPage() {
  const [balance, setBalance] = useState(null)
  const [wallets, setWallets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [mode, setMode] = useState('add') // add | withdraw
  const [amount, setAmount] = useState('0.00')
  const [paymentMethods] = useState([]) // Placeholder - no API yet

  const load = () => {
    setError(null)
    setLoading(true)
    Promise.all([authApi.balance(), authApi.wallets()]).then(([bRes, wRes]) => {
      if (bRes.ok) setBalance(bRes.data)
      else setError(bRes.error?.message || "Couldn't load balance.")
      if (wRes.ok) setWallets(wRes.data || [])
    }).catch(() => setError("Couldn't load.")).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  if (loading && !balance) return <PageLoader />

  const primaryCurrency = balance?.currency || 'USD'

  return (
    <div
      style={{
        maxWidth: 448,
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

      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#FFFFFF', marginBottom: 24 }}>Wallet</h1>

      <BalanceCard style={{ marginBottom: 16 }}>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>GlobePay Balance</p>
        <p style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 4 }}>
          {balance ? formatMinor(balance.balanceMinor, balance.currency) : '—'}
        </p>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>
          💳 FDIC Insured • Instant transfers
        </p>
      </BalanceCard>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button
          type="button"
          onClick={() => setMode('add')}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: 9999,
            fontSize: 14,
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
            ...(mode === 'add'
              ? { background: 'linear-gradient(135deg, #C85510, #E8722A)', color: '#FFFFFF' }
              : { background: '#252220', color: '#6B6B6B' }),
          }}
        >
          Add Money
        </button>
        <button
          type="button"
          onClick={() => setMode('withdraw')}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: 9999,
            fontSize: 14,
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
            ...(mode === 'withdraw'
              ? { background: 'linear-gradient(135deg, #C85510, #E8722A)', color: '#FFFFFF' }
              : { background: '#252220', color: '#6B6B6B' }),
          }}
        >
          Withdraw
        </button>
      </div>

      <div
        style={{
          backgroundColor: '#1C1A17',
          border: '1px solid #2C2926',
          borderRadius: 16,
          padding: 24,
          marginBottom: 16,
        }}
      >
        <p style={{ fontSize: 12, color: '#6B6B6B', textAlign: 'center', marginBottom: 8 }}>
          Amount to {mode === 'add' ? 'add' : 'withdraw'}
        </p>
        <div style={{ marginBottom: 16 }}>
          <LargeAmountInput
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            currencySymbol={primaryCurrency === 'USD' ? '$' : primaryCurrency}
          />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          {QUICK_AMOUNTS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setAmount(String(n))}
              style={{
                padding: '4px 12px',
                borderRadius: 9999,
                fontSize: 12,
                fontWeight: 500,
                background: '#252220',
                color: '#9A9490',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              ${n}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          backgroundColor: '#1C1A17',
          border: '1px solid #2C2926',
          borderRadius: 16,
          padding: 16,
          marginBottom: 16,
        }}
      >
        <p style={{ fontSize: 12, color: '#6B6B6B', fontWeight: 500, textTransform: 'uppercase', marginBottom: 12 }}>
          FUND FROM
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {paymentMethods.length === 0 ? (
            <p style={{ fontSize: 13, color: '#9A9490', marginBottom: 8 }}>No payment methods added.</p>
          ) : (
            paymentMethods.map((m) => (
              <button
                key={m.id}
                type="button"
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: '#141210',
                  border: '1px solid #2C2926',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: m.color || '#252220',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CreditCard size={16} style={{ color: '#FFFFFF' }} />
                </div>
                <span style={{ fontSize: 14, fontWeight: 500 }}>
                  {m.type} •••• {m.last4}
                </span>
              </button>
            ))
          )}
          <button
            type="button"
            style={{
              width: '100%',
              padding: 12,
              textAlign: 'left',
              background: 'transparent',
              border: 'none',
              fontSize: 14,
              fontWeight: 500,
              color: '#E8722A',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Plus size={16} />
            Add payment method
          </button>
        </div>
      </div>

      <Btn style={{ width: '100%', padding: '12px 24px' }}>+ Add</Btn>

      {wallets.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#F5F5F5', marginBottom: 12 }}>Your wallets</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {wallets.map((w) => (
              <div
                key={w.id}
                style={{
                  backgroundColor: '#1C1A17',
                  border: '1px solid #2C2926',
                  borderRadius: 16,
                  padding: 16,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: 16, fontWeight: 600, color: '#FFFFFF' }}>{w.currency}</span>
                <span style={{ fontSize: 12, color: '#6B6B6B' }}>Wallet</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
