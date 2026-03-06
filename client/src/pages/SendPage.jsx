import React, { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { Search } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import { authApi, paymentsApi, friendsApi } from '../api/client'
import {
  Card,
  Btn,
  Alert,
  StatusBadge,
  SearchInput,
  StepIndicator,
  FriendListItem,
  LargeAmountInput,
} from '../components/UI'
import { formatMinor } from '../utils/format'
import { useAuth } from '../context/AuthContext'

const SEARCH_DEBOUNCE_MS = 300
const STEPS = ['Select', 'Amount', 'Confirm']

export default function SendPage({ embedded = false }) {
  const location = useLocation()
  const { user } = useAuth()
  const [form, setForm] = useState({
    amount: '',
    currency: user?.primary_currency || 'USD',
  })
  const [selectedUser, setSelectedUser] = useState(null)
  const [friends, setFriends] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const debounceRef = useRef(null)
  const dropdownRef = useRef(null)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  useEffect(() => {
    const preselected = location.state?.preselectedUser
    if (preselected?.id) {
      setSelectedUser(preselected)
      setSearchQuery('')
      setSearchResults([])
    }
  }, [location.state?.preselectedUser])

  // Sync send currency to sender's primary currency when user loads (so non-USD users send from their wallet)
  useEffect(() => {
    if (user?.primary_currency) {
      setForm((f) => ({ ...f, currency: user.primary_currency }))
    }
  }, [user?.primary_currency])

  useEffect(() => {
    friendsApi.listFriends().then((res) => {
      if (res.ok) setFriends(res.data || [])
    })
  }, [])

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      setDropdownOpen(false)
      return
    }
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setSearchLoading(true)
      authApi.searchUsers(searchQuery.trim(), 10).then((res) => {
        setSearchLoading(false)
        if (res.ok) setSearchResults(res.data || [])
        else setSearchResults([])
        setDropdownOpen(true)
      })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [searchQuery])

  useEffect(() => {
    function close(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false)
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])

  const handleSend = async (e) => {
    e?.preventDefault()
    setError('')
    setResult(null)
    if (!selectedUser) {
      setError('Please search and select a recipient.')
      return
    }
    const amountMinor = Math.round(parseFloat(form.amount) * 100)
    if (isNaN(amountMinor) || amountMinor <= 0) {
      setError('Please enter a valid amount.')
      return
    }

    setLoading(true)
    const res = await paymentsApi.send(
      { receiverUserId: selectedUser.id, amountMinor, currency: form.currency },
      uuidv4()
    )
    setLoading(false)

    if (res.ok) {
      setResult(res.data)
      setForm((f) => ({ ...f, amount: '' }))
      setSelectedUser(null)
      setSearchQuery('')
    } else {
      setError(res.error?.message || 'Payment failed')
    }
  }

  const filteredFriends = friends.filter(
    (f) =>
      !searchQuery.trim() ||
      (f.display_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.handle || '').toLowerCase().includes(searchQuery.toLowerCase())
  )
  const listToShow = searchQuery.trim() ? searchResults : filteredFriends
  const currentStep = result ? 3 : selectedUser ? 2 : 1

  const content = (
    <>
      <StepIndicator steps={STEPS} currentIndex={currentStep - 1} style={{ marginBottom: 24 }} />

      {error && (
        <div style={{ marginBottom: 16 }}>
          <Alert message={error} onClose={() => setError('')} />
        </div>
      )}

      {result ? (
        <Card style={{ borderColor: 'rgba(74,222,128,0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'rgba(74,222,128,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
                color: '#4ADE80',
              }}
            >
              ✓
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#4ADE80' }}>Payment Sent!</div>
              <div style={{ fontSize: 12, color: '#9A9490' }}>ID: {result.paymentId}</div>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <StatusBadge status={result.status} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ResultRow label="You sent" value={formatMinor(result.senderAmountMinor, result.senderCurrency)} />
            <ResultRow label="They received" value={formatMinor(result.receiverAmountMinor, result.receiverCurrency)} />
            {result.fxRate && result.senderCurrency !== result.receiverCurrency && (
              <ResultRow label="FX Rate" value={`1 ${result.senderCurrency} = ${result.fxRate} ${result.receiverCurrency}`} />
            )}
          </div>
          <Btn variant="secondary" style={{ marginTop: 16 }} onClick={() => { setResult(null) }}>
            Send another
          </Btn>
        </Card>
      ) : (
        <>
          {/* Step 1: Select */}
          <div style={{ marginBottom: 24, position: 'relative' }} ref={dropdownRef}>
            <SearchInput
              icon={Search}
              placeholder="Search friends..."
              value={selectedUser ? `${selectedUser.display_name || '—'} (@${selectedUser.handle})` : searchQuery}
              onChange={(e) => {
                if (selectedUser) {
                  setSelectedUser(null)
                  setSearchResults([])
                }
                setSearchQuery(e.target.value)
              }}
              onFocus={() => {
                if (selectedUser) {
                  setSelectedUser(null)
                  setSearchQuery('')
                }
                if (searchQuery) setDropdownOpen(true)
              }}
            />
            {dropdownOpen && searchQuery && !selectedUser && (
              <div
                style={{
                  position: 'absolute',
                  left: 16,
                  right: 16,
                  maxWidth: 416,
                  marginTop: 4,
                  background: '#1C1A17',
                  border: '1px solid #2C2926',
                  borderRadius: 12,
                  maxHeight: 220,
                  overflowY: 'auto',
                  zIndex: 10,
                  boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
                }}
              >
                {searchLoading ? (
                  <div style={{ padding: 16, textAlign: 'center', color: '#9A9490', fontSize: 13 }}>Searching…</div>
                ) : listToShow.length === 0 ? (
                  <div style={{ padding: 16, color: '#9A9490', fontSize: 13 }}>No users found.</div>
                ) : (
                  listToShow.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setSelectedUser(u)
                        setSearchQuery('')
                        setDropdownOpen(false)
                      }}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        textAlign: 'left',
                        background: 'none',
                        border: 'none',
                        color: '#FFFFFF',
                        fontSize: 14,
                        cursor: 'pointer',
                        borderBottom: '1px solid #2C2926',
                      }}
                    >
                      {u.display_name || '—'} <span style={{ color: '#9A9490' }}>(@{u.handle})</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Friends list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            {friends.map((f) => (
              <FriendListItem
                key={f.id}
                name={f.display_name || f.handle}
                username={`@${f.handle}`}
                onClick={() => {
                  setSelectedUser(f)
                  setSearchQuery('')
                  setDropdownOpen(false)
                }}
              />
            ))}
            {friends.length === 0 && !searchQuery && (
              <p style={{ fontSize: 13, color: '#9A9490' }}>Add friends to send money, or search by name or @username.</p>
            )}
          </div>

          {/* Step 2 & 3: Amount + Confirm */}
          {selectedUser && (
            <Card>
              <p style={{ fontSize: 14, color: '#E5E5E5', marginBottom: 16 }}>
                Sending to <strong style={{ color: '#FFFFFF' }}>{selectedUser.display_name || selectedUser.handle}</strong> (@{selectedUser.handle})
              </p>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: '#6B6B6B', display: 'block', marginBottom: 8 }}>Amount</label>
                <LargeAmountInput
                  value={form.amount}
                  onChange={(e) => set('amount', e.target.value)}
                  currencySymbol={form.currency === 'USD' ? '$' : form.currency}
                />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: '#6B6B6B', display: 'block', marginBottom: 8 }}>Currency</label>
                <select
                  value={form.currency}
                  onChange={(e) => set('currency', e.target.value)}
                  style={{
                    width: '100%',
                    background: '#141210',
                    border: '1px solid #2C2926',
                    borderRadius: 12,
                    color: '#E5E5E5',
                    padding: '10px 14px',
                    fontSize: 14,
                  }}
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="JPY">JPY</option>
                  <option value="CAD">CAD</option>
                  <option value="AUD">AUD</option>
                  <option value="CHF">CHF</option>
                  <option value="BRL">BRL</option>
                  <option value="ZAR">ZAR</option>
                  <option value="INR">INR</option>
                  <option value="SGD">SGD</option>
                  <option value="HKD">HKD</option>
                </select>
              </div>
              <Btn
                type="button"
                loading={loading}
                disabled={!form.amount || parseFloat(form.amount) <= 0}
                style={{ width: '100%' }}
                onClick={() => handleSend()}
              >
                Send {form.amount ? formatMinor(Math.round(parseFloat(form.amount || 0) * 100), form.currency) : 'Payment'}
              </Btn>
            </Card>
          )}
        </>
      )}
    </>
  )

  if (embedded) return content
  return (
    <div
      style={{
        maxWidth: 448,
        margin: '0 auto',
        padding: '24px 16px',
        animation: 'fadeIn 0.3s ease',
      }}
    >
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#FFFFFF', marginBottom: 24 }}>Send Money</h1>
      {content}
    </div>
  )
}

function ResultRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #2C2926' }}>
      <span style={{ fontSize: 13, color: '#E5E5E5' }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 600, color: '#FFFFFF' }}>{value}</span>
    </div>
  )
}
