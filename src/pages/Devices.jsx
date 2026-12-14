import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownUp, ChevronRight, Cpu, MemoryStick, SlidersHorizontal, Wifi } from 'lucide-react'
import { deviceTypes } from '../data/devices'
import { DeviceAvatar, Modal, PageHeading, Panel, SearchBox, StatusBadge } from '../components/common'

export default function Devices({ devices }) {
  const [params, setParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState(null)
  const [status, setStatus] = useState('All status')
  const [type, setType] = useState('All types')
  const [sortByRisk, setSortByRisk] = useState(false)
  const query = params.get('search') || ''
  const selected = devices.find((device) => device.id === selectedId) || null
  const filtered = useMemo(() => {
    let rows = devices.filter((device) => {
      const searchMatch = `${device.id} ${device.name} ${device.type} ${device.ip}`.toLowerCase().includes(query.toLowerCase())
      return searchMatch && (status === 'All status' || device.status === status) && (type === 'All types' || device.type === type)
    })
    if (sortByRisk) rows = [...rows].sort((a, b) => b.risk - a.risk)
    return rows
  }, [devices, query, status, type, sortByRisk])

  return (
    <div className="page-content">
      <PageHeading eyebrow="ASSET INVENTORY" title="Device monitoring" description="Monitor health, connectivity and risk across every IoT endpoint." action={<span className="live-chip"><span /> {devices.filter((device) => device.status === 'Online').length} DEVICES ONLINE</span>} />
      <div className="device-summary-row">
        <div><Wifi size={16} /><span><strong>{devices.length}</strong> registered devices</span></div>
        <div><span className="health-dot health-online" /><span><strong>{devices.filter((device) => device.status === 'Online').length}</strong> online</span></div>
        <div><span className="health-dot health-at-risk" /><span><strong>{devices.filter((device) => device.status === 'At risk').length}</strong> at risk</span></div>
        <div><span className="health-dot health-offline" /><span><strong>{devices.filter((device) => device.status === 'Offline').length}</strong> offline</span></div>
      </div>
      <Panel className="table-panel" title="Connected devices" subtitle="Select a device to inspect its current status and risk profile." action={<button className="secondary-button" onClick={() => setSortByRisk(!sortByRisk)}><ArrowDownUp size={14} />{sortByRisk ? 'Risk: highest first' : 'Sort by risk'}</button>}>
        <div className="table-toolbar">
          <SearchBox value={query} onChange={(value) => setParams(value ? { search: value } : {})} placeholder="Search name, ID, or IP..." />
          <div className="toolbar-filters">
            <label className="select-filter"><SlidersHorizontal size={14} /><select value={status} onChange={(event) => setStatus(event.target.value)}><option>All status</option><option>Online</option><option>At risk</option><option>Offline</option></select><span className="select-chevron">⌄</span></label>
            <label className="select-filter"><select value={type} onChange={(event) => setType(event.target.value)}>{deviceTypes.map((option) => <option key={option}>{option}</option>)}</select><span className="select-chevron">⌄</span></label>
          </div>
        </div>
        <div className="table-scroll"><table className="data-table devices-table">
          <thead><tr><th>DEVICE</th><th>IP ADDRESS</th><th>STATUS</th><th>CPU</th><th>MEMORY</th><th>LAST SEEN</th><th>RISK SCORE</th><th /></tr></thead>
          <tbody>{filtered.map((device) => <tr className="clickable-row" key={device.id} onClick={() => setSelectedId(device.id)}>
            <td><div className="device-cell"><DeviceAvatar type={device.type} /><span><strong>{device.name}</strong><small>{device.id} <i>·</i> {device.type}</small></span></div></td>
            <td className="mono-cell">{device.ip}</td><td><StatusBadge>{device.status}</StatusBadge></td>
            <td><UsageMeter value={device.cpu} color={device.cpu > 75 ? 'red' : 'cyan'} /></td>
            <td><UsageMeter value={device.memory} color={device.memory > 80 ? 'orange' : 'blue'} /></td>
            <td className="muted-cell">{device.lastSeen}</td><td><RiskScore value={device.risk} /></td>
            <td><ChevronRight size={16} className="row-chevron" /></td>
          </tr>)}</tbody>
        </table>{filtered.length === 0 && <div className="table-empty">No devices match your search and filters.</div>}</div>
        <div className="table-footer"><span>Showing <strong>{filtered.length}</strong> of <strong>{devices.length}</strong> devices</span><span>Live data <i className="online-indicator" /></span></div>
      </Panel>
      {selected && <Modal title={selected.name} subtitle={`${selected.id} · ${selected.type}`} onClose={() => setSelectedId(null)}>
        <div className="device-modal-top"><DeviceAvatar type={selected.type} size={52} /><StatusBadge>{selected.status}</StatusBadge></div>
        <div className="detail-grid">
          <DetailItem label="IP address" value={selected.ip} mono />
          <DetailItem label="Location" value={selected.location} />
          <DetailItem label="Last seen" value={selected.lastSeen} />
          <DetailItem label="Risk score" value={`${selected.risk} / 100`} />
        </div>
        <div className="modal-section-label">RESOURCE USAGE</div>
        <div className="resource-card"><div><Cpu size={15} /> CPU usage <strong>{selected.cpu}%</strong></div><UsageMeter value={selected.cpu} color={selected.cpu > 75 ? 'red' : 'cyan'} large /></div>
        <div className="resource-card"><div><MemoryStick size={15} /> Memory usage <strong>{selected.memory}%</strong></div><UsageMeter value={selected.memory} color={selected.memory > 80 ? 'orange' : 'blue'} large /></div>
        <div className="modal-note"><span className="online-indicator" /> Metrics are simulated and update every 5 seconds.</div>
      </Modal>}
    </div>
  )
}

function UsageMeter({ value, color, large = false }) {
  return <div className={`usage-meter ${large ? 'usage-meter-large' : ''}`}><span className="usage-track"><i className={`usage-${color}`} style={{ width: `${value}%` }} /></span><strong>{value}%</strong></div>
}

function RiskScore({ value }) {
  const tone = value >= 70 ? 'risk-high' : value >= 40 ? 'risk-medium' : 'risk-low'
  return <span className={`risk-score ${tone}`}><i />{value}</span>
}

function DetailItem({ label, value, mono }) {
  return <div className="detail-item"><span>{label}</span><strong className={mono ? 'mono-cell' : ''}>{value}</strong></div>
}
