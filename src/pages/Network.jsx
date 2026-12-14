import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Radio, ShieldAlert, Waypoints } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { initialNetworkActivity, trafficForRange } from '../data/networkData'
import { PageHeading, Panel, StatCard, StatusBadge } from '../components/common'

const tooltipStyle = { contentStyle: { background: '#121c29', border: '1px solid #263547', borderRadius: 9, color: '#eaf2fa', fontSize: 12 }, labelStyle: { color: '#91a4b9' } }

export default function Network({ traffic, metrics }) {
  const [period, setPeriod] = useState('Live')
  const chartTraffic = useMemo(() => trafficForRange(traffic, period), [traffic, period])
  const activity = useMemo(() => [...initialNetworkActivity, ...initialNetworkActivity.slice(0, 3)], [])
  return (
    <div className="page-content">
      <PageHeading eyebrow="NETWORK TELEMETRY" title="Network traffic" description="Real-time visibility into traffic flows and connection health." action={<span className="live-chip"><span /> SIMULATED LIVE FEED</span>} />
      <div className="stats-grid network-stats-grid">
        <StatCard label="Incoming packets" value={`${metrics.incomingPps.toLocaleString()} pps`} note="Inbound traffic rate" icon={ArrowDownLeft} tone="cyan" trend="+8.2%" />
        <StatCard label="Outgoing packets" value={`${metrics.outgoingPps.toLocaleString()} pps`} note="Outbound traffic rate" icon={ArrowUpRight} tone="blue" trend="+1.4%" />
        <StatCard label="Active connections" value={metrics.connections} note="Across all monitored devices" icon={Waypoints} tone="green" trend="Stable" />
        <StatCard label="Failed logins" value={metrics.failedLogins} note="Last 60 minutes" icon={ShieldAlert} tone="orange" trend="+3 new" />
      </div>
      <div className="traffic-kpis">
        <div><span className="traffic-kpi-icon incoming-icon"><ArrowDownLeft size={17} /></span><span><small>INCOMING BANDWIDTH</small><strong>{metrics.incomingBps.toFixed(1)} <i>MB/s</i></strong></span><span className="mini-change">↑ 4.8%</span></div>
        <div><span className="traffic-kpi-icon outgoing-icon"><ArrowUpRight size={17} /></span><span><small>OUTGOING BANDWIDTH</small><strong>{metrics.outgoingBps.toFixed(1)} <i>MB/s</i></strong></span><span className="mini-change mini-neutral">→ 0.6%</span></div>
        <div><span className="traffic-kpi-icon connection-icon"><Radio size={17} /></span><span><small>CONNECTION SUCCESS</small><strong>98.6 <i>%</i></strong></span><span className="mini-change">↑ 0.2%</span></div>
      </div>
      <Panel title="Traffic throughput" subtitle="Incoming vs outgoing packet activity" className="network-chart-panel" action={<div className="chart-period">{['Live', '1 hour', '24 hours'].map((item) => <button key={item} className={period === item ? 'period-active' : ''} onClick={() => setPeriod(item)}>{item}</button>)}</div>}>
        <div className="network-chart-legend"><span><i className="legend-dot legend-cyan" /> Incoming <strong>{metrics.incomingPps.toLocaleString()} pps</strong></span><span><i className="legend-dot legend-blue" /> Outgoing <strong>{metrics.outgoingPps.toLocaleString()} pps</strong></span></div>
        <div className="chart-container network-main-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartTraffic} margin={{ top: 12, right: 12, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="#202d3b" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="time" tick={{ fill: '#77889a', fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={35} /><YAxis tick={{ fill: '#77889a', fontSize: 10 }} tickLine={false} axisLine={false} /><Tooltip {...tooltipStyle} />
          <Line type="monotone" dataKey="incoming" name="Incoming packets" stroke="#41d9ee" strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} /><Line type="monotone" dataKey="outgoing" name="Outgoing packets" stroke="#6b8cff" strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
        </LineChart></ResponsiveContainer></div>
      </Panel>
      <div className="network-lower-grid">
        <Panel title="Bandwidth comparison" subtitle="Data transfer over time">
          <div className="bandwidth-legend"><span><i className="legend-dot legend-cyan" /> Inbound MB/s</span><span><i className="legend-dot legend-blue" /> Outbound MB/s</span></div>
          <div className="chart-container bandwidth-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartTraffic} margin={{ top: 10, right: 4, bottom: 0, left: -20 }}>
            <defs><linearGradient id="bandwidthIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#41d9ee" stopOpacity={0.16} /><stop offset="100%" stopColor="#41d9ee" stopOpacity={0} /></linearGradient><linearGradient id="bandwidthOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6b8cff" stopOpacity={0.15} /><stop offset="100%" stopColor="#6b8cff" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="#202d3b" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="time" tick={{ fill: '#77889a', fontSize: 9 }} tickLine={false} axisLine={false} minTickGap={45} /><YAxis tick={{ fill: '#77889a', fontSize: 10 }} tickLine={false} axisLine={false} /><Tooltip {...tooltipStyle} /><Area type="monotone" dataKey="incoming" name="Inbound MB/s" stroke="#41d9ee" fill="url(#bandwidthIn)" /><Area type="monotone" dataKey="outgoing" name="Outbound MB/s" stroke="#6b8cff" fill="url(#bandwidthOut)" />
          </AreaChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Traffic insights" subtitle="Current network observations">
          <div className="insight-list">
            <div><span className="insight-icon insight-green"><Radio size={15} /></span><span><strong>Connection health</strong><small>Within normal operating range</small></span><b className="insight-value-green">Healthy</b></div>
            <div><span className="insight-icon insight-orange"><ShieldAlert size={15} /></span><span><strong>Failed logins</strong><small>18 attempts in the last hour</small></span><b className="insight-value-orange">Elevated</b></div>
            <div><span className="insight-icon insight-blue"><Waypoints size={15} /></span><span><strong>Active connections</strong><small>Devices communicating normally</small></span><b>{metrics.connections}</b></div>
          </div>
        </Panel>
      </div>
      <Panel title="Recent network activity" subtitle="Observed network flows across connected devices">
        <div className="table-scroll"><table className="data-table activity-table"><thead><tr><th>TIME</th><th>SOURCE IP</th><th>DESTINATION IP</th><th>PROTOCOL</th><th>TRANSFERRED</th><th>DISPOSITION</th></tr></thead><tbody>
          {activity.map((item, index) => <tr key={`${index}-${item.time}`}><td className="muted-cell">{index < 7 ? item.time : '14:' + String(19 - index).padStart(2, '0') + ':04'}</td><td className="mono-cell">{item.source}</td><td className="mono-cell">{item.destination}</td><td><span className="protocol-tag">{item.protocol}</span></td><td>{item.bytes}</td><td><StatusBadge>{item.status}</StatusBadge></td></tr>)}
        </tbody></table></div>
      </Panel>
    </div>
  )
}
