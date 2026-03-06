import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Btn, Input, Alert } from '../components/UI'

function AuthShell({ children, title, sub }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse 60% 50% at 50% -10%, rgba(226,121,60,0.12), transparent)',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 420, animation: 'fadeIn 0.4s ease' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 16, background: 'var(--brand)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 800, color: '#fff',
            fontFamily: "'Syne', sans-serif",
            boxShadow: '0 8px 32px rgba(226,121,60,0.4)',
            marginBottom: 16,
          }}>G</div>
          <h1 style={{ fontSize: 26, color: 'var(--text)' }}>{title}</h1>
          <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 6 }}>{sub}</p>
        </div>

        <div style={{
          background: 'var(--bg-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '32px',
        }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await login(form.email, form.password)
    setLoading(false)
    if (res.ok) {
      navigate('/dashboard')
    } else {
      setError(res.error?.message || 'Email or password is wrong.')
      setForm(f => ({ ...f, password: '' }))
    }
  }

  return (
    <AuthShell title="Welcome back" sub="Sign in to your GlobePay account">
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {error && <Alert message={error} onClose={() => setError('')} />}
        <Input
          label="Email"
          type="email" placeholder="you@example.com"
          value={form.email}
          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          required
        />
        <Input
          label="Password"
          type="password" placeholder="••••••••"
          value={form.password}
          onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
          required
        />
        <Btn type="submit" loading={loading} style={{ width: '100%', marginTop: 8 }}>
          Sign in
        </Btn>
      </form>
      <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text-3)' }}>
        No account?{' '}
        <Link to="/signup" style={{ color: 'var(--brand)', fontWeight: 600 }}>Sign up</Link>
      </p>
    </AuthShell>
  )
}

const HANDLE_HINT = '3–32 characters: letters (a-z), numbers, underscores only.'

export function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: '', password: '', display_name: '', handle: '',
    country_code: '', primary_currency: 'USD',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handle = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const body = { ...form }
    if (body.handle) body.handle = body.handle.trim().toLowerCase()
    if (!body.country_code) delete body.country_code
    const res = await signup(body)
    setLoading(false)
    if (res.ok) navigate('/dashboard')
    else setError(res.error?.message || 'Signup failed')
  }

  return (
    <AuthShell title="Create account" sub="Start sending money globally">
      <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {error && <Alert message={error} onClose={() => setError('')} />}
        <Input
          label="Username (@)"
          placeholder="alice"
          value={form.handle}
          onChange={e => set('handle', e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase().slice(0, 32))}
          required
        />
        <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: -8 }}>{HANDLE_HINT}</p>
        <Input label="Display name" placeholder="Alice" value={form.display_name} onChange={e => set('display_name', e.target.value)} />
        <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} required />
        <Input label="Password" type="password" placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} required />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input label="Country (2-letter)" placeholder="US" maxLength={2} value={form.country_code} onChange={e => set('country_code', e.target.value.toUpperCase())} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label htmlFor="signup-currency" style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-2)', fontFamily: "'Syne', sans-serif" }}>Currency</label>
            <select
              id="signup-currency"
              name="primary_currency"
              value={form.primary_currency}
              onChange={e => set('primary_currency', e.target.value)}
              style={{
                background: 'var(--bg-3)', border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)', color: 'var(--text)',
                padding: '12px 14px', fontSize: 14,
              }}>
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
        </div>
        <Btn type="submit" loading={loading} style={{ width: '100%', marginTop: 8 }}>
          Create account
        </Btn>
      </form>
      <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text-3)' }}>
        Have an account?{' '}
        <Link to="/login" style={{ color: 'var(--brand)', fontWeight: 600 }}>Sign in</Link>
      </p>
    </AuthShell>
  )
}
