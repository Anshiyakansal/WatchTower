import { Bell, Check, Clock3, Database, Eye, LockKeyhole, MonitorCog, Save, Shield, SlidersHorizontal, UserRound } from 'lucide-react'
import { PageHeading, Panel } from '../components/common'

export default function Settings({ settings, setSettings }) {
  const update = (key, value) => setSettings((current) => ({ ...current, [key]: value }))
  return (
    <div className="page-content">
      <PageHeading eyebrow="PREFERENCES & CONFIGURATION" title="Settings" description="Customize monitoring behavior and security notifications." action={<span className="saved-indicator"><Check size={13} /> Saved automatically</span>} />
      <div className="settings-layout">
        <div className="settings-main">
          <Panel title={<><MonitorCog size={17} /> Monitoring preferences</>} subtitle="Configure how your IoT environment is observed.">
            <SettingToggle icon={Eye} title="Network monitoring" detail="Continuously monitor network traffic and device activity." checked={settings.monitoring} onChange={(value) => update('monitoring', value)} />
            <div className="setting-divider" />
            <SettingRow icon={Clock3} title="Data refresh interval" detail="How frequently simulated metrics update.">
              <select className="settings-select" value={settings.refreshRate} onChange={(event) => update('refreshRate', event.target.value)}><option>5 seconds</option><option>15 seconds</option><option>30 seconds</option><option>1 minute</option></select>
            </SettingRow>
          </Panel>
          <Panel title={<><Bell size={17} /> Notifications</>} subtitle="Choose which security events should trigger an alert.">
            <SettingToggle icon={Bell} title="Email notifications" detail="Receive incident alerts by email." checked={settings.emailAlerts} onChange={(value) => update('emailAlerts', value)} />
            <div className="setting-divider" />
            <SettingToggle icon={Bell} title="Push notifications" detail="Show new alerts in the notification center." checked={settings.pushAlerts} onChange={(value) => update('pushAlerts', value)} />
            <div className="setting-divider" />
            <SettingToggle icon={Shield} title="Critical alerts only" detail="Suppress notifications below critical severity." checked={settings.criticalOnly} onChange={(value) => update('criticalOnly', value)} />
          </Panel>
          <Panel title={<><SlidersHorizontal size={17} /> Alert thresholds</>} subtitle="Adjust sensitivity for risk notifications.">
            <div className="threshold-setting"><div><strong>Device risk score threshold</strong><small>Alert when a device risk score reaches this value.</small></div><strong className="threshold-number">{settings.threshold}</strong></div>
            <input className="threshold-slider" type="range" min="25" max="95" step="5" value={settings.threshold} style={{ '--progress': `${((settings.threshold - 25) / 70) * 100}%` }} onChange={(event) => update('threshold', Number(event.target.value))} aria-label="Device risk score threshold" />
            <div className="slider-labels"><span>More sensitive · 25</span><span>95 · Less sensitive</span></div>
          </Panel>
        </div>
        <aside className="settings-side">
          <Panel title={<><Database size={16} /> System information</>}>
            <div className="system-info-list">
              <InfoRow label="Platform" value="WatchTower SOC" /><InfoRow label="Version" value="1.0.4 (Demo)" />
              <InfoRow label="Monitoring mode" value={<span className="settings-status"><i />{settings.monitoring ? 'Active' : 'Paused'}</span>} />
              <InfoRow label="Connected devices" value="24 devices" /><InfoRow label="Threat engine" value="Simulation mode" />
              <InfoRow label="Data storage" value="Browser local storage" />
            </div>
          </Panel>
          <Panel className="privacy-panel" title={<><LockKeyhole size={16} /> Privacy & security</>}>
            <div className="privacy-note"><span className="privacy-shield"><Shield size={17} /></span><strong>Your data stays on this device</strong><p>WatchTower is a frontend-only demonstration. Preferences and resolved incidents are saved locally in your browser. No data is sent to a server.</p></div>
          </Panel>
          <div className="settings-version"><UserRound size={15} /> Signed in as <strong>Jordan Davis</strong><span>·</span> Security analyst</div>
        </aside>
      </div>
    </div>
  )
}

function SettingToggle({ icon: Icon, title, detail, checked, onChange }) {
  return <div className="setting-row"><span className="setting-icon"><Icon size={16} /></span><span className="setting-copy"><strong>{title}</strong><small>{detail}</small></span><button className={`toggle ${checked ? 'toggle-on' : ''}`} role="switch" aria-checked={checked} aria-label={title} onClick={() => onChange(!checked)}><i /></button></div>
}

function SettingRow({ icon: Icon, title, detail, children }) {
  return <div className="setting-row"><span className="setting-icon"><Icon size={16} /></span><span className="setting-copy"><strong>{title}</strong><small>{detail}</small></span>{children}</div>
}

function InfoRow({ label, value }) {
  return <div className="info-row"><span>{label}</span><strong>{value}</strong></div>
}
