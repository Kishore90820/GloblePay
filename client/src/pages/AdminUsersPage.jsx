import React, { useState } from 'react'
import { adminApi } from '../api/client'
import { Card, Btn, Input, Alert } from '../components/UI'

export default function AdminUsersPage() {
  const [userId, setUserId] = useState('')
  const [loading, setLoading] = useState(null)
  const [message, setMessage] = useState(null)

  const act = async (action) => {
    if (!userId.trim()) { setMessage({ type: 'error', text: 'Enter a user ID first.' }); return }
    setLoading(action)
    setMessage(null)
    const res = action === 'freeze'
      ? await adminApi.freeze(userId.trim())
      : await adminApi.unfreeze(userId.trim())
    setLoading(null)
    if (res.ok) {
      setMessage({ type: 'success', text: `User ${userId.slice(0, 8)}... is now ${res.data.status}.` })
    } else {
      setMessage({ type: 'error', text: res.error?.message || 'Action failed' })
    }
  }

  return (
    <div style={{ padding: '36px 40px', maxWidth: 560, animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand)', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: "'Syne', sans-serif", background: 'rgba(226,121,60,0.1)', padding: '3px 10px', borderRadius: 99 }}>Admin</span>
        </div>
        <h1 style={{ fontSize: 28 }}>User Tools</h1>
        <p style={{ color: 'var(--text-2)', marginTop: 4 }}>Freeze or unfreeze user accounts.</p>
      </div>

      <Card>
        <h2 style={{ fontSize: 16, marginBottom: 20 }}>Freeze / Unfreeze User</h2>

        {message && (
          <div style={{ marginBottom: 16 }}>
            <Alert type={message.type} message={message.text} onClose={() => setMessage(null)} />
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input
            label="User ID (UUID)"
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            value={userId}
            onChange={e => setUserId(e.target.value)}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Btn
              variant="secondary"
              loading={loading === 'freeze'}
              disabled={loading !== null}
              onClick={() => act('freeze')}
              style={{ border: '1px solid rgba(245,197,66,0.3)', color: 'var(--yellow)' }}
            >
              🔒 Freeze
            </Btn>
            <Btn
              variant="secondary"
              loading={loading === 'unfreeze'}
              disabled={loading !== null}
              onClick={() => act('unfreeze')}
              style={{ border: '1px solid rgba(62,207,142,0.3)', color: 'var(--green)' }}
            >
              🔓 Unfreeze
            </Btn>
          </div>
        </div>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>How it works</h2>
        <div style={{ color: 'var(--text-2)', fontSize: 13, lineHeight: 1.7 }}>
          <p>• <strong>Freeze</strong> — prevents the user from logging in or sending/receiving payments. Returns 403 USER_FROZEN on all authenticated requests.</p>
          <p style={{ marginTop: 8 }}>• <strong>Unfreeze</strong> — restores the user's account to ACTIVE status.</p>
          <p style={{ marginTop: 8 }}>• Returns <strong>409 CONFLICT</strong> if the user is already in the target state.</p>
        </div>
      </Card>
    </div>
  )
}
