import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi, friendsApi } from '../api/client'
import { Card, Btn, Input, Alert } from '../components/UI'
import { useAuth } from '../context/AuthContext'

const SEARCH_DEBOUNCE_MS = 300
const FRIENDS_SHOW_MAX = 50

export default function FriendsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [friends, setFriends] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Add friend: search
  const [addMode, setAddMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [sendingRequestTo, setSendingRequestTo] = useState(null)
  const debounceRef = useRef(null)
  const dropdownRef = useRef(null)

  const load = () => {
    setLoading(true)
    Promise.all([friendsApi.listRequests(), friendsApi.listFriends()]).then(([reqRes, friendsRes]) => {
      setLoading(false)
      if (reqRes.ok) setRequests(reqRes.data || [])
      if (friendsRes.ok) setFriends(friendsRes.data || [])
    })
  }

  useEffect(() => { load() }, [])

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
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [searchQuery])

  useEffect(() => {
    function close(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false)
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])

  const handleAccept = async (requestId) => {
    setError('')
    const res = await friendsApi.acceptRequest(requestId)
    if (res.ok) { load(); setSuccess('Friend added.') }
    else setError(res.error?.message || 'Failed to accept')
  }

  const handleReject = async (requestId) => {
    setError('')
    const res = await friendsApi.rejectRequest(requestId)
    if (res.ok) { load(); setSuccess('Request rejected.') }
    else setError(res.error?.message || 'Failed to reject')
  }

  const handleRemoveFriend = async (friendUserId) => {
    setError('')
    const res = await friendsApi.removeFriend(friendUserId)
    if (res.ok) { load(); setSuccess('Friend removed.') }
    else setError(res.error?.message || 'Failed to remove')
  }

  const handleSendRequest = async (u) => {
    setError('')
    setSendingRequestTo(u.id)
    const res = await friendsApi.sendRequest({ addresseeUserId: u.id })
    setSendingRequestTo(null)
    if (res.ok) {
      setSuccess(`${u.display_name || u.handle} was sent a friend request.`)
      setAddMode(false)
      setSearchQuery('')
      setSearchResults([])
      load()
    } else {
      setError(res.error?.message || 'Failed to send request')
    }
  }

  const handleSendMoney = (friend) => {
    navigate('/send', { state: { preselectedUser: friend } })
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '24px 16px', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, color: 'var(--text)' }}>Friends</h1>
        <p style={{ color: 'var(--text-2)', marginTop: 4 }}>Manage friend requests and your friends list.</p>
      </div>

      {(error || success) && (
        <Alert
          message={error || success}
          onClose={() => { setError(''); setSuccess('') }}
          type={error ? 'error' : 'success'}
        />
      )}

      {loading ? (
        <Card><div style={{ padding: 24, textAlign: 'center', color: 'var(--text-3)' }}>Loading…</div></Card>
      ) : (
        <>
          {/* Pending requests */}
          <Card style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: "'Syne', sans-serif", marginBottom: 14 }}>
              Pending requests
            </h2>
            {requests.length === 0 ? (
              <p style={{ color: 'var(--text-3)', fontSize: 14 }}>No pending friend requests.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {requests.map((r) => (
                  <li
                    key={r.id}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                      padding: '12px 0', borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <span style={{ fontSize: 14, color: 'var(--text)' }}>
                      {r.requester?.display_name || '—'} <span style={{ color: 'var(--text-3)' }}>(@{r.requester?.handle})</span> wants to be friends
                    </span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => handleAccept(r.id)}
                        style={{
                          padding: '6px 14px', background: 'var(--green)', color: '#fff', border: 'none',
                          borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        }}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(r.id)}
                        style={{
                          padding: '6px 14px', background: 'transparent', color: 'var(--text-3)', border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Add friend */}
          <Card style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: "'Syne', sans-serif", marginBottom: 14 }}>
              Add friend
            </h2>
            {!addMode ? (
              <Btn onClick={() => setAddMode(true)} size="sm">+ Add friend</Btn>
            ) : (
              <div style={{ position: 'relative' }} ref={dropdownRef}>
                <Input
                  placeholder="Search by name or @username"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery && setDropdownOpen(true)}
                />
                <button
                  type="button"
                  onClick={() => { setAddMode(false); setSearchQuery(''); setSearchResults([]) }}
                  style={{ marginLeft: 8, padding: '8px 12px', fontSize: 13, color: 'var(--text-3)', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                {dropdownOpen && searchQuery && (
                  <div style={{
                    position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 4,
                    background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                    maxHeight: 220, overflowY: 'auto', zIndex: 10, boxShadow: 'var(--shadow)',
                  }}>
                    {searchLoading ? (
                      <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-3)', fontSize: 13 }}>Searching…</div>
                    ) : searchResults.length === 0 ? (
                      <div style={{ padding: 16, color: 'var(--text-3)', fontSize: 13 }}>No users found.</div>
                    ) : (
                      searchResults.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          disabled={sendingRequestTo === u.id}
                          onClick={() => handleSendRequest(u)}
                          style={{
                            width: '100%', padding: '12px 16px', textAlign: 'left', background: 'none', border: 'none',
                            color: 'var(--text)', fontSize: 14, cursor: sendingRequestTo === u.id ? 'wait' : 'pointer',
                            borderBottom: '1px solid var(--border)',
                          }}
                        >
                          {u.display_name || '—'} <span style={{ color: 'var(--text-3)' }}>(@{u.handle})</span>
                          {sendingRequestTo === u.id ? ' …' : ''}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* Your friends */}
          <Card>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: "'Syne', sans-serif", marginBottom: 14 }}>
              Your friends
            </h2>
            {friends.length === 0 ? (
              <p style={{ color: 'var(--text-3)', fontSize: 14 }}>No friends yet. Add someone or wait for requests.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {friends.slice(0, FRIENDS_SHOW_MAX).map((f) => (
                  <li
                    key={f.id}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                      padding: '12px 0', borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <span style={{ fontSize: 14, color: 'var(--text)' }}>
                      {f.display_name || '—'} <span style={{ color: 'var(--text-3)' }}>(@{f.handle})</span>
                    </span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => handleSendMoney(f)}
                        style={{
                          padding: '6px 14px', background: 'var(--brand)', color: '#fff', border: 'none',
                          borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        }}
                      >
                        Send
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFriend(f.id)}
                        style={{
                          padding: '6px 14px', background: 'transparent', color: 'var(--text-3)', border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-sm)', fontSize: 13, cursor: 'pointer',
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {friends.length > FRIENDS_SHOW_MAX && (
              <p style={{ marginTop: 12, fontSize: 12, color: 'var(--text-3)' }}>Showing first {FRIENDS_SHOW_MAX} friends.</p>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
