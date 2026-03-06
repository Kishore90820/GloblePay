import React, { useState, useEffect, useRef } from 'react'
import { Search } from 'lucide-react'
import { friendsApi, authApi } from '../api/client'
import { SearchInput, FriendListItem, Alert } from '../components/UI'

const SEARCH_DEBOUNCE_MS = 300

export default function RequestPage({ embedded = false }) {
  const [friends, setFriends] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [error, setError] = useState('')
  const debounceRef = useRef(null)
  const dropdownRef = useRef(null)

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

  const filteredFriends = friends.filter(
    (f) =>
      !searchQuery.trim() ||
      (f.display_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.handle || '').toLowerCase().includes(searchQuery.toLowerCase())
  )
  const listToShow = searchQuery.trim() ? searchResults : filteredFriends

  const handleRequest = (person) => {
    setError('Request money is not yet available. Use Send to transfer, or ask them to send to you.')
  }

  const content = (
    <>
      {error && (
        <div style={{ marginBottom: 16 }}>
          <Alert message={error} type="info" onClose={() => setError('')} />
        </div>
      )}

      <div style={{ marginBottom: 24 }} ref={dropdownRef}>
        <SearchInput
          icon={Search}
          placeholder="Who do you want to charge?"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => searchQuery && setDropdownOpen(true)}
        />
        {dropdownOpen && searchQuery && (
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
                    setSearchQuery('')
                    setDropdownOpen(false)
                    handleRequest(u)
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

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {friends.map((f) => (
          <FriendListItem
            key={f.id}
            name={f.display_name || f.handle}
            username={`@${f.handle}`}
            onClick={() => handleRequest(f)}
            right={
              <span style={{ fontSize: 12, color: '#E8722A' }}>Request</span>
            }
          />
        ))}
        {friends.length === 0 && (
          <p style={{ fontSize: 13, color: '#9A9490' }}>Add friends first, then you can request money from them.</p>
        )}
      </div>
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
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#FFFFFF', marginBottom: 24 }}>Request Money</h1>
      {content}
    </div>
  )
}
