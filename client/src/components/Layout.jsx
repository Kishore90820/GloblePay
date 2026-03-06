import React from 'react'
import { NavLink } from 'react-router-dom'
import { Home, Send, Activity, Wallet, TrendingUp, User, HelpCircle, Shield, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const TOP_NAV_ITEMS = [
  { to: '/dashboard', icon: Home, label: 'Home' },
  { to: '/send', icon: Send, label: 'Pay' },
  { to: '/friends', icon: Users, label: 'Friends' },
  { to: '/transactions', icon: Activity, label: 'Activity' },
  { to: '/wallets', icon: Wallet, label: 'Wallet' },
  { to: '/rates', icon: TrendingUp, label: 'Rates' },
  { to: '/settings', icon: User, label: 'Profile' },
]

const BOTTOM_NAV_ITEMS = [
  { to: '/dashboard', icon: Home, label: 'Home' },
  { to: '/send', icon: Send, label: 'Pay' },
  { to: '/friends', icon: Users, label: 'Friends' },
  { to: '/transactions', icon: Activity, label: 'Activity' },
  { to: '/wallets', icon: Wallet, label: 'Wallet' },
  { to: '/rates', icon: TrendingUp, label: 'Rates' },
  { to: '/settings', icon: User, label: 'Profile' },
]

const navButtonBase = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '6px 12px',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 500,
  background: 'transparent',
  color: '#9A9490',
  textDecoration: 'none',
  transition: 'all 0.2s',
  border: 'none',
  cursor: 'pointer',
}
const navButtonActive = {
  color: '#E8722A',
  background: 'rgba(232, 114, 42, 0.1)',
}

export default function Layout({ children }) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', position: 'relative' }}>
      {/* Ambient background glow (spec) */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(180, 80, 20, 0.18) 0%, transparent 70%)',
        }}
      />
      {/* Top navigation - desktop only */}
      <header
        className="top-nav"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          height: 56,
          backgroundColor: '#0E0C0A',
          borderBottom: '1px solid #2C2926',
          alignItems: 'center',
        }}
      >
        <div style={{ maxWidth: 1024, margin: '0 auto', padding: '0 16px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #C85510 0%, #E8722A 60%, #F09040 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>G</span>
            </div>
            <span style={{ fontSize: 18, fontWeight: 600, color: '#FFFFFF' }}>GlobePay</span>
          </div>

          <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {TOP_NAV_ITEMS.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                style={({ isActive }) => ({
                  ...navButtonBase,
                  ...(isActive ? navButtonActive : {}),
                })}
              >
                <Icon size={15} />
                <span>{label}</span>
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink
                to="/admin/transactions"
                style={({ isActive }) => ({
                  ...navButtonBase,
                  ...(isActive ? navButtonActive : {}),
                })}
              >
                <Shield size={15} />
                <span>Admin</span>
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      {/* Main content - padding bottom on mobile for fixed bottom nav */}
      <main style={{ flex: 1, minWidth: 0, paddingBottom: 64, position: 'relative', zIndex: 1 }} className="main-with-bottom-nav">
        <style>{`
          @media (min-width: 768px) {
            .main-with-bottom-nav { padding-bottom: 0; }
          }
        `}</style>
        {children}
      </main>

      {/* Bottom navigation - mobile only */}
      <nav
        className="bottom-nav"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          height: 64,
          backgroundColor: '#1C1A17',
          borderTop: '1px solid #2C2926',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingBottom: 'env(safe-area-inset-bottom, 0)',
        }}
      >
        {BOTTOM_NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              color: isActive ? '#E8722A' : '#9A9490',
              textDecoration: 'none',
              fontSize: 12,
              fontWeight: 400,
            })}
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Floating Help button */}
      <button
        type="button"
        aria-label="Help"
        style={{
          position: 'fixed',
          bottom: 80,
          right: 32,
          width: 48,
          height: 48,
          borderRadius: 9999,
          backgroundColor: '#1C1A17',
          border: '1px solid #2C2926',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 40,
          color: '#9A9490',
        }}
        className="help-button"
      >
        <HelpCircle size={20} />
      </button>
      <style>{`
        @media (min-width: 768px) {
          .help-button { bottom: 32px; }
        }
      `}</style>
    </div>
  )
}
