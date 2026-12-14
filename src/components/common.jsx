import { useEffect } from 'react'
import { AlertTriangle, Check, X } from 'lucide-react'

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  )
}

export function Panel({ title, subtitle, action, className = '', children }) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && (
        <div className="panel-heading">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action && <div className="panel-action">{action}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function StatusBadge({ children, tone }) {
  const normalized = (tone || children || '').toString().toLowerCase().replace(/[\s/]+/g, '-')
  const className = ['critical', 'high', 'medium', 'low', 'online', 'offline', 'at-risk', 'resolved', 'new', 'investigating', 'blocked', 'allowed', 'flagged'].includes(normalized) ? normalized : 'neutral'
  return <span className={`badge badge-${className}`}><span className="badge-dot" />{children}</span>
}

export function StatCard({ label, value, note, icon: Icon, tone = 'cyan', trend }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon"><Icon size={17} strokeWidth={1.8} /></span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot"><span>{note}</span>{trend && <span className={`trend ${trend.startsWith('-') ? 'trend-down' : ''}`}>{trend}</span>}</div>
    </article>
  )
}

export function SearchBox({ value, onChange, placeholder = 'Search...' }) {
  return (
    <label className="search-box">
      <SearchIcon />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {value && <button className="icon-button search-clear" onClick={() => onChange('')} aria-label="Clear search"><X size={14} /></button>}
    </label>
  )
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
}

export function SelectFilter({ value, onChange, options, label }) {
  return (
    <label className="select-filter">
      {label && <span className="sr-only">{label}</span>}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      <span className="select-chevron">⌄</span>
    </label>
  )
}

export function Modal({ title, subtitle, onClose, children, wide = false }) {
  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKeyDown)
    document.body.classList.add('modal-open')
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('modal-open')
    }
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-heading">
          <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button>
        </div>
        {children}
      </section>
    </div>
  )
}

export function EmptyState({ title, description }) {
  return <div className="empty-state"><span><AlertTriangle size={18} /></span><strong>{title}</strong><p>{description}</p></div>
}

export function DeviceAvatar({ type, size = 36 }) {
  const Icon = type?.toLowerCase().includes('camera') ? '◉' : type?.toLowerCase().includes('lock') ? '⌑' : type?.toLowerCase().includes('gateway') ? '⌘' : '⌁'
  return <span className="device-avatar" style={{ width: size, height: size, fontSize: size * 0.54 }} aria-hidden="true">{Icon}</span>
}

export function SeverityDot({ severity }) {
  return <span className={`severity-dot severity-${severity?.toLowerCase()}`}><span />{severity}</span>
}

export function InlineAction({ onClick, children, icon: Icon = Check, className = '' }) {
  return <button className={`inline-action ${className}`} onClick={onClick}><Icon size={14} />{children}</button>
}
