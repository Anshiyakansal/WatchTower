import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, Bell, ChevronLeft, ChevronRight, CircleHelp, LayoutDashboard, Menu, Network, Search,
  Settings as SettingsIcon, ShieldAlert, ShieldCheck, Sparkles, X, History, RefreshCw, Wifi,
} from 'lucide-react'
import { SearchBox, StatusBadge } from './common'

const navItems = [
  { label: 'Overview', path: '/', icon: LayoutDashboard },
  { label: 'Device Monitoring', path: '/devices', icon: Wifi },
  { label: 'Network Traffic', path: '/network', icon: Activity },
  { label: 'Threat Detection', path: '/threats', icon: ShieldAlert },
  { label: 'Attack History', path: '/history', icon: History },
  { label: 'AI Threat Intelligence', path: '/intelligence', icon: Sparkles },
  { label: 'Settings', path: '/settings', icon: SettingsIcon },
]

const pageNames = Object.fromEntries(navItems.map(({ path, label }) => [path, label]))

export default function Layout({ children, alerts, setAlerts, onRefresh }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const unread = alerts.filter((alert) => alert.unread).length
  const pageTitle = pageNames[location.pathname] || 'Overview'

  useEffect(() => {
    setMobileOpen(false)
    setNotificationsOpen(false)
  }, [location.pathname])

  const submitSearch = (event) => {
    event.preventDefault()
    const query = globalSearch.trim()
    if (!query) return
    navigate(`/devices?search=${encodeURIComponent(query)}`)
    setGlobalSearch('')
  }

  const sidebar = (
    <>
      <div className="brand-row">
        <span className="brand-mark"><ShieldCheck size={21} /></span>
        {!collapsed && <span className="brand-name">watchtower<span>.</span></span>}
        <button className="sidebar-collapse icon-button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
      {!collapsed && <div className="workspace-label">SECURITY CONSOLE <span className="online-indicator" /></div>}
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map(({ label, path, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'} title={collapsed ? label : undefined} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === 'Threat Detection' && !collapsed && <span className="nav-count">5</span>}
          </NavLink>
        ))}
      </nav>
      {!collapsed && <div className="sidebar-bottom">
        <div className="sidebar-health"><span className="health-icon"><CircleHelp size={17} /></span><div><strong>All systems normal</strong><small>Last check just now</small></div></div>
        <div className="sidebar-version">WATCHTOWER SOC <span>v1.0.4</span></div>
      </div>}
    </>
  )

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-is-collapsed' : ''}`}>
      <aside className={`sidebar ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>{sidebar}</aside>
      {mobileOpen && <button className="mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <main className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
            <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{pageTitle}</strong></div>
          </div>
          <div className="topbar-actions">
            <form className="topbar-search" onSubmit={submitSearch}>
              <Search size={16} />
              <input value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Search devices..." aria-label="Search devices" />
              <kbd>⌘ K</kbd>
            </form>
            <div className="system-status"><span className="online-indicator" /> <span>System healthy</span></div>
            <button className="icon-button topbar-refresh" onClick={onRefresh} aria-label="Refresh dashboard" title="Refresh dashboard"><RefreshCw size={17} /></button>
            <div className="notification-wrap">
              <button className={`icon-button notification-button ${notificationsOpen ? 'is-open' : ''}`} onClick={() => setNotificationsOpen(!notificationsOpen)} aria-label={`Notifications, ${unread} unread`}>
                <Bell size={18} />{unread > 0 && <span className="notification-count">{unread}</span>}
              </button>
              {notificationsOpen && <div className="notification-popover">
                <div className="notification-heading"><div><strong>Notifications</strong><span>{unread} unread alerts</span></div><button onClick={() => setAlerts((current) => current.map((alert) => ({ ...alert, unread: false })))}>Mark all read</button></div>
                <div className="notification-list">{alerts.map((alert) => (
                  <button className={`notification-item ${alert.unread ? 'notification-unread' : ''}`} key={alert.id} onClick={() => { navigate('/threats'); setNotificationsOpen(false) }}>
                    <span className={`notification-icon notification-${alert.severity.toLowerCase()}`}><ShieldAlert size={16} /></span>
                    <span className="notification-copy"><strong>{alert.title}</strong><small>{alert.detail}</small><small className="notification-time">{alert.time}</small></span>
                    {alert.unread && <span className="unread-dot" />}
                  </button>
                ))}</div>
                <button className="view-all-notifications" onClick={() => { navigate('/threats'); setNotificationsOpen(false) }}>View all alerts <ChevronRight size={14} /></button>
              </div>}
            </div>
            <span className="topbar-divider" />
            <button className="profile-button" onClick={() => navigate('/settings')} aria-label="Open settings">
              <span className="profile-avatar">JD</span><span className="profile-copy"><strong>Jordan Davis</strong><small>Security analyst</small></span><ChevronRight size={14} className="profile-chevron" />
            </button>
          </div>
        </header>
        <div className="content-area">{children}</div>
        <footer className="app-footer"><span><span className="online-indicator" /> All systems operational</span><span>WatchTower SOC <i>·</i> Frontend simulation environment</span></footer>
      </main>
    </div>
  )
}
