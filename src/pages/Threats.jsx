import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertOctagon, ArrowRight, Check, ChevronRight, Clock3, ShieldAlert, ShieldCheck } from 'lucide-react'
import { severityOrder } from '../data/threats'
import { Modal, PageHeading, Panel, SearchBox, SeverityDot, StatusBadge } from '../components/common'

export default function Threats({ threats, onResolve }) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('All severities')
  const [selected, setSelected] = useState(null)
  const active = threats.filter((threat) => threat.status !== 'Resolved')
  const filtered = useMemo(() => threats.filter((threat) => {
    const text = `${threat.id} ${threat.type} ${threat.device} ${threat.sourceIp}`.toLowerCase()
    return text.includes(search.toLowerCase()) && (severity === 'All severities' || threat.severity === severity)
  }), [threats, search, severity])

  useEffect(() => {
    const id = params.get('selected')
    if (id) {
      setSelected(threats.find((threat) => threat.id === id) || null)
      setParams((current) => { const next = new URLSearchParams(current); next.delete('selected'); return next }, { replace: true })
    }
  }, [params, setParams, threats])

  return (
    <div className="page-content">
      <PageHeading eyebrow="REAL-TIME DETECTION" title="Threat detection" description="Investigate suspicious activity across your IoT environment." action={<span className="live-chip"><span /> DETECTION ACTIVE</span>} />
      <div className="threat-summary-grid">
        <SummaryCard label="Active threats" value={active.length} detail="Need investigation" icon={ShieldAlert} tone="orange" />
        <SummaryCard label="Critical severity" value={active.filter((item) => item.severity === 'Critical').length} detail="Immediate attention" icon={AlertOctagon} tone="red" />
        <SummaryCard label="Investigating" value={active.filter((item) => item.status === 'Investigating').length} detail="Currently in progress" icon={Clock3} tone="blue" />
        <SummaryCard label="Resolved today" value={threats.filter((item) => item.status === 'Resolved').length} detail="Incidents contained" icon={ShieldCheck} tone="green" />
      </div>
      <Panel title="Detected threats" subtitle="Review incident evidence, confidence and response status." className="table-panel" action={<span className="table-count-pill">{active.length} active</span>}>
        <div className="table-toolbar">
          <SearchBox value={search} onChange={setSearch} placeholder="Search ID, attack, device, or IP..." />
          <label className="select-filter"><select value={severity} onChange={(event) => setSeverity(event.target.value)}>{severityOrder.map((option) => <option key={option}>{option}</option>)}</select><span className="select-chevron">⌄</span></label>
        </div>
        <div className="table-scroll"><table className="data-table threats-table"><thead><tr><th>THREAT</th><th>AFFECTED DEVICE</th><th>SOURCE IP</th><th>DETECTED</th><th>SEVERITY</th><th>CONFIDENCE</th><th>STATUS</th><th /></tr></thead><tbody>
          {filtered.map((threat) => <tr key={threat.id} className="clickable-row" onClick={() => setSelected(threat)}>
            <td><div className="threat-id-cell"><span className={`threat-type-icon severity-${threat.severity.toLowerCase()}`}><ShieldAlert size={16} /></span><span><strong>{threat.type}</strong><small>{threat.id}</small></span></div></td>
            <td><strong className="table-primary">{threat.device}</strong><small className="table-subtext">{threat.deviceId}</small></td>
            <td className="mono-cell">{threat.sourceIp}</td><td className="muted-cell">{formatDate(threat.timestamp)}</td><td><SeverityDot severity={threat.severity} /></td>
            <td><ConfidenceBar value={threat.confidence} /></td><td><StatusBadge>{threat.status}</StatusBadge></td><td><ChevronRight size={16} className="row-chevron" /></td>
          </tr>)}
        </tbody></table>{filtered.length === 0 && <div className="table-empty">No threats match the selected filters.</div>}</div>
        <div className="table-footer"><span>Showing <strong>{filtered.length}</strong> incident{filtered.length === 1 ? '' : 's'}</span><span>Detection engine <i className="online-indicator" /></span></div>
      </Panel>
      {selected && <Modal title={selected.type} subtitle={`${selected.id} · Detected ${formatDate(selected.timestamp)}`} onClose={() => setSelected(null)} wide>
        <div className="threat-detail-banner">
          <div className={`threat-type-icon threat-detail-icon severity-${selected.severity.toLowerCase()}`}><ShieldAlert size={19} /></div>
          <div><SeverityDot severity={selected.severity} /><p>{selected.summary}</p></div>
          <StatusBadge>{selected.status}</StatusBadge>
        </div>
        <div className="detail-grid threat-detail-grid">
          <DetailItem label="Affected device" value={selected.device} /><DetailItem label="Device ID" value={selected.deviceId} mono />
          <DetailItem label="Source IP address" value={selected.sourceIp} mono /><DetailItem label="Detection time" value={formatDate(selected.timestamp)} />
          <DetailItem label="Confidence score" value={`${selected.confidence}%`} /><DetailItem label="Incident status" value={selected.status} />
        </div>
        <div className="impact-note"><strong>Potential impact</strong><p>{selected.impact}</p></div>
        <div className="modal-actions">
          <button className="secondary-button" onClick={() => { setSelected(null); navigate(`/intelligence?threat=${selected.id}`) }}>Analyze with threat intelligence <ArrowRight size={14} /></button>
          {selected.status !== 'Resolved' && <button className="primary-button" onClick={() => { onResolve(selected.id); setSelected((current) => ({ ...current, status: 'Resolved' })) }}><Check size={15} /> Resolve incident</button>}
        </div>
      </Modal>}
    </div>
  )
}

function SummaryCard({ label, value, detail, icon: Icon, tone }) {
  return <article className={`threat-summary threat-summary-${tone}`}><span className="threat-summary-icon"><Icon size={17} /></span><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></article>
}

function ConfidenceBar({ value }) {
  return <div className="confidence-cell"><span><i style={{ width: `${value}%` }} /></span><strong>{value}%</strong></div>
}

function DetailItem({ label, value, mono }) {
  return <div className="detail-item"><span>{label}</span><strong className={mono ? 'mono-cell' : ''}>{value}</strong></div>
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}
