import React from 'react'

// ─── Design tokens (from spec) ─────────────────────────────────────────────
const BRAND_GRADIENT = 'linear-gradient(135deg, #C85510 0%, #E8722A 60%, #F09040 100%)'
const BRAND_GRADIENT_SHORT = 'linear-gradient(135deg, #C85510, #E8722A)'

// ─── Buttons (spec: Primary, Secondary, Tertiary, Small) ───────────────────
export function Btn({
  children,
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  style,
  type = 'button',
  ...props
}) {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    fontFamily: 'system-ui, sans-serif',
    fontWeight: variant === 'small' ? 600 : variant === 'secondary' ? 500 : 600,
    borderRadius: 9999,
    transition: 'all 0.2s',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1,
    border: 'none',
    outline: 'none',
  }
  const variants = {
    primary: {
      padding: '10px 24px',
      fontSize: 14,
      color: '#FFFFFF',
      background: BRAND_GRADIENT_SHORT,
    },
    secondary: {
      padding: '8px 16px',
      fontSize: 14,
      color: '#FFFFFF',
      backgroundColor: 'rgba(0,0,0,0.25)',
    },
    tertiary: {
      padding: '6px 16px',
      fontSize: 14,
      color: '#6B6B6B',
      backgroundColor: '#252220',
    },
    small: {
      padding: '6px 16px',
      fontSize: 12,
      color: '#FFFFFF',
      background: BRAND_GRADIENT_SHORT,
    },
    // Legacy
    ghost: { padding: '12px 24px', fontSize: 14, background: 'transparent', color: 'var(--text-2)' },
    danger: {
      padding: '12px 24px',
      fontSize: 14,
      background: 'rgba(255,87,87,0.12)',
      color: 'var(--red)',
      border: '1px solid rgba(255,87,87,0.25)',
    },
  }
  const s = variants[variant] || variants.primary
  const pad = size === 'lg' ? { padding: '12px 32px', fontSize: 16 } : size === 'sm' ? { padding: '6px 16px', fontSize: 13 } : {}
  return (
    <button
      type={type}
      style={{ ...base, ...s, ...pad, ...style }}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner size={14} color="currentColor" />}
      {children}
    </button>
  )
}

// ─── Spinner ─────────────────────────────────────────────────────────────
export function Spinner({ size = 20, color = 'var(--brand)' }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: '2px solid rgba(255,255,255,0.1)',
        borderTopColor: color,
        animation: 'spin 0.7s linear infinite',
        flexShrink: 0,
      }}
    />
  )
}

// ─── Cards ────────────────────────────────────────────────────────────────
export function Card({ children, style, hover, ...props }) {
  return (
    <div
      style={{
        background: '#1C1A17',
        border: '1px solid #2C2926',
        borderRadius: 16,
        padding: 24,
        transition: 'border-color 0.2s',
        ...(hover && { borderColor: 'transparent' }),
        ...style,
      }}
      onMouseEnter={hover ? (e) => { e.currentTarget.style.borderColor = '#3C3733' } : undefined}
      onMouseLeave={hover ? (e) => { e.currentTarget.style.borderColor = '#2C2926' } : undefined}
      {...props}
    >
      {children}
    </div>
  )
}

/** Transaction card: rounded-2xl, p-4, hover border #3C3733 */
export function TransactionCard({ children, style, ...props }) {
  return (
    <div
      style={{
        backgroundColor: '#1C1A17',
        border: '1px solid #2C2926',
        borderRadius: 16,
        padding: 16,
        transition: 'border-color 0.2s',
        ...style,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3C3733' }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2C2926' }}
      {...props}
    >
      {children}
    </div>
  )
}

/** Balance card: gradient + internal glow overlay */
export function BalanceCard({ children, style, ...props }) {
  return (
    <div
      style={{
        borderRadius: 24,
        padding: 24,
        color: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden',
        background: BRAND_GRADIENT,
        ...style,
      }}
      {...props}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.2) 0%, transparent 55%)',
        }}
      />
      <div style={{ position: 'relative', zIndex: 10 }}>{children}</div>
    </div>
  )
}

/** Stats card: icon row, amount, subtitle. iconColor = '#4ADE80' | '#E8722A' */
export function StatsCard({ icon: Icon, iconColor = '#4ADE80', label, amount, subtitle, style, ...props }) {
  return (
    <div
      style={{
        borderRadius: 16,
        padding: 16,
        backgroundColor: '#1C1A17',
        border: '1px solid #2C2926',
        ...style,
      }}
      {...props}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: iconColor, marginBottom: 8 }}>
        {Icon && <Icon size={14} />}
        <span style={{ fontSize: 12, fontWeight: 500 }}>{label}</span>
      </div>
      <p style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF', marginBottom: 4 }}>{amount}</p>
      {subtitle && <p style={{ fontSize: 12, color: '#9A9490' }}>{subtitle}</p>}
    </div>
  )
}

// ─── Inputs ──────────────────────────────────────────────────────────────
export function Input({
  label,
  error,
  id: idProp,
  style,
  containerStyle,
  ...props
}) {
  const generatedId = React.useId()
  const id = idProp ?? generatedId
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, ...containerStyle }}>
      {label && (
        <label htmlFor={id} style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)' }}>
          {label}
        </label>
      )}
      <input
        style={{
          background: '#141210',
          border: `1px solid ${error ? '#E8722A' : '#2C2926'}`,
          borderRadius: 12,
          color: '#E5E5E5',
          padding: '10px 14px',
          fontSize: 14,
          width: '100%',
          outline: 'none',
          transition: 'border-color 0.15s',
          ...style,
        }}
        {...props}
        id={id}
      />
      {error && <span style={{ fontSize: 12, color: '#E8722A' }}>{error}</span>}
    </div>
  )
}

/** Search / text input with optional left icon. Spec: bg #141210, rounded-xl, border #2C2926 */
export function SearchInput({
  icon: Icon,
  placeholder = 'Search...',
  value,
  onChange,
  onFocus,
  onBlur,
  style,
  containerStyle,
  inputRef,
  ...props
}) {
  return (
    <div style={{ position: 'relative', ...containerStyle }}>
      {Icon && (
        <span
          style={{
            position: 'absolute',
            left: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#6B6B6B',
            pointerEvents: 'none',
          }}
        >
          <Icon size={16} />
        </span>
      )}
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        style={{
          width: '100%',
          paddingLeft: Icon ? 36 : 16,
          paddingRight: 16,
          paddingTop: 10,
          paddingBottom: 10,
          borderRadius: 12,
          fontSize: 14,
          color: '#E5E5E5',
          outline: 'none',
          backgroundColor: '#141210',
          border: '1px solid #2C2926',
          ...style,
        }}
        {...props}
      />
    </div>
  )
}

/** Large amount input: $ prefix + big centered number. Spec: text-5xl, transparent bg, no spinners */
export function LargeAmountInput({ value, onChange, currencySymbol = '$', style, inputStyle, ...props }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>
      <span style={{ fontSize: 30, color: '#6B6B6B', marginRight: 8 }}>{currencySymbol}</span>
      <input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={onChange}
        style={{
          width: 192,
          fontSize: 48,
          fontWeight: 700,
          color: '#FFFFFF',
          textAlign: 'center',
          outline: 'none',
          background: 'transparent',
          border: 'none',
          ...inputStyle,
        }}
        {...props}
      />
    </div>
  )
}

// ─── Toggle switch ───────────────────────────────────────────────────────
export function ToggleSwitch({ enabled, onChange, style, ...props }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      style={{
        position: 'relative',
        width: 40,
        height: 20,
        borderRadius: 9999,
        border: 'none',
        cursor: 'pointer',
        backgroundColor: enabled ? '#E8722A' : '#3A3633',
        transition: 'background-color 0.2s',
        ...style,
      }}
      {...props}
    >
      <div
        style={{
          position: 'absolute',
          top: 2,
          left: enabled ? 22 : 2,
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: '#FFFFFF',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
          transition: 'left 0.2s',
        }}
      />
    </button>
  )
}

// ─── Tab pill (surface container, pill tabs) ──────────────────────────────
export function TabPill({ tabs, activeValue, onChange, style }) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 4,
        padding: 4,
        borderRadius: 9999,
        backgroundColor: '#252220',
        ...style,
      }}
    >
      {tabs.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          style={{
            padding: '4px 12px',
            borderRadius: 9999,
            fontSize: 12,
            fontWeight: 500,
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
            ...(activeValue === value
              ? { backgroundColor: '#E8722A', color: '#FFFFFF' }
              : { backgroundColor: 'transparent', color: '#6B6B6B' }),
          }}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

// ─── Avatar ──────────────────────────────────────────────────────────────
const AVATAR_SIZES = { sm: 36, md: 40, 'md+': 44, lg: 48, xl: 56, profile: 96 }
export function Avatar({ size = 'md', className, style, children, ...props }) {
  const px = typeof size === 'number' ? size : AVATAR_SIZES[size] ?? 40
  return (
    <div
      style={{
        width: px,
        height: px,
        borderRadius: '50%',
        overflow: 'hidden',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#252220',
        color: '#9A9490',
        fontSize: px * 0.45,
        fontWeight: 600,
        ...style,
      }}
      className={className}
      {...props}
    >
      {children}
    </div>
  )
}

export function AvatarImage({ src, alt }) {
  return (
    <img
      src={src}
      alt={alt ?? ''}
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    />
  )
}

export function AvatarFallback({ children }) {
  return <span style={{ lineHeight: 1 }}>{children}</span>
}

// ─── Step indicator ──────────────────────────────────────────────────────
export function StepIndicator({ steps, currentIndex, style }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', ...style }}>
      {steps.map((label, i) => {
        const active = i === currentIndex
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 600,
                ...(active
                  ? { background: BRAND_GRADIENT_SHORT, color: '#FFFFFF' }
                  : { backgroundColor: '#252220', color: '#6B6B6B' }),
              }}
            >
              {i + 1}
            </div>
            <span style={{ fontSize: 14, fontWeight: 500, color: active ? '#FFFFFF' : '#6B6B6B' }}>
              {label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

// ─── Quick send avatar (avatar + hover badge with arrow) ───────────────────
export function QuickSendAvatar({ src, name, onClick, style }) {
  const [hover, setHover] = React.useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        opacity: hover ? 0.8 : 1,
        transition: 'opacity 0.2s',
        ...style,
      }}
    >
      <div style={{ position: 'relative' }}>
        <Avatar size="md+">
          {src ? <AvatarImage src={src} /> : <AvatarFallback>{name ? name[0].toUpperCase() : '?'}</AvatarFallback>}
        </Avatar>
        <div
          style={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            width: 16,
            height: 16,
            borderRadius: '50%',
            backgroundColor: '#E8722A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: hover ? 1 : 0,
            transition: 'opacity 0.2s',
          }}
        >
          <ArrowRightIcon size={8} style={{ color: '#FFFFFF' }} />
        </div>
      </div>
      {name && <span style={{ fontSize: 12, color: '#9A9490' }}>{name}</span>}
    </button>
  )
}

function ArrowRightIcon({ size, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={style}>
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  )
}

// ─── Friend list item (avatar, name, username, chevron, hover orange border) ─
export function FriendListItem({ avatar, name, username, onClick, right, style, ...props }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: '100%',
        borderRadius: 16,
        padding: 16,
        border: '1px solid #2C2926',
        backgroundColor: '#1C1A17',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: 'pointer',
        transition: 'border-color 0.2s',
        textAlign: 'left',
        ...style,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(232, 114, 42, 0.4)' }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2C2926' }}
      {...props}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar size="md">
          {avatar ? <AvatarImage src={avatar} /> : <AvatarFallback>{name ? name[0].toUpperCase() : '?'}</AvatarFallback>}
        </Avatar>
        <div>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#FFFFFF' }}>{name}</p>
          <p style={{ fontSize: 12, color: '#6B6B6B' }}>{username}</p>
        </div>
      </div>
      {right ?? <ChevronRightIcon size={16} style={{ color: '#6B6B6B' }} />}
    </button>
  )
}

function ChevronRightIcon({ size, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={style}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  )
}

// ─── Legacy / shared ─────────────────────────────────────────────────────
export function Badge({ children, color, bg }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 10px',
        borderRadius: 9999,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        color: color || 'var(--text-2)',
        background: bg || 'var(--bg-surface)',
      }}
    >
      {children}
    </span>
  )
}

export function StatusBadge({ status }) {
  const map = {
    COMPLETED: { color: 'var(--success)', bg: 'rgba(74, 222, 128, 0.12)' },
    ACTIVE: { color: 'var(--success)', bg: 'rgba(74, 222, 128, 0.12)' },
    OPEN: { color: 'var(--success)', bg: 'rgba(74, 222, 128, 0.12)' },
    PENDING: { color: '#FACC15', bg: 'rgba(250, 204, 21, 0.1)' },
    FROZEN: { color: '#FACC15', bg: 'rgba(250, 204, 21, 0.1)' },
    FAILED: { color: 'var(--error)', bg: 'rgba(232, 114, 42, 0.1)' },
    CLOSED: { color: 'var(--text-body)', bg: 'var(--bg-surface)' },
    REVERSED: { color: 'var(--text-secondary)', bg: 'var(--bg-surface)' },
  }
  const s = map[status?.toUpperCase()] || { color: 'var(--text-2)', bg: 'var(--bg-surface)' }
  return (
    <Badge color={s.color} bg={s.bg}>
      {status}
    </Badge>
  )
}

export function Alert({ type = 'error', message, onClose }) {
  if (!message) return null
  const colors = {
    error: { bg: 'rgba(232, 114, 42, 0.1)', border: 'rgba(232, 114, 42, 0.3)', color: '#E8722A' },
    success: { bg: 'rgba(74, 222, 128, 0.12)', border: 'rgba(74, 222, 128, 0.3)', color: '#4ADE80' },
    info: { bg: 'rgba(232, 114, 42, 0.1)', border: 'rgba(232, 114, 42, 0.3)', color: '#E8722A' },
  }
  const c = colors[type]
  return (
    <div
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 12,
        padding: '12px 16px',
        color: c.color,
        fontSize: 13,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        animation: 'fadeIn 0.2s ease',
      }}
    >
      <span>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}
        >
          ×
        </button>
      )}
    </div>
  )
}

export function Divider({ label, style }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, ...style }}>
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      {label && <span style={{ fontSize: 12, color: 'var(--text-body)', whiteSpace: 'nowrap' }}>{label}</span>}
      <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
    </div>
  )
}

export function EmptyState({ icon = '📭', title, desc }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-body)' }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>{title}</div>
      {desc && <div style={{ fontSize: 13 }}>{desc}</div>}
    </div>
  )
}

export function PageLoader() {
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <Spinner size={32} />
    </div>
  )
}

export function SectionTitle({ children, sub, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: '#FFFFFF' }}>{children}</h2>
        {sub && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{sub}</p>}
      </div>
      {action}
    </div>
  )
}
