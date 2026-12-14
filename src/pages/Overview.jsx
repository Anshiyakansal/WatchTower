import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Activity, Cpu, ShieldAlert, ShieldCheck, Wifi, Zap } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link } from 'react-router-dom'
import { initialNetworkActivity, trafficForRange } from '../data/networkData'
import { DeviceAvatar, PageHeading, Panel, SeverityDot, StatCard, StatusBadge } from '../components/common'

const chartTooltip = {
  contentStyle: { background: '#121c29', border: '1px solid #263547', borderRadius: 9, color: '#eaf2fa', fontSize: 12 },
  labelStyle: { color: '#91a4b9', marginBottom: 5 },
  itemStyle: { padding: 1 },
}

export default function Overview({ devices, threats, activeThreats, alerts, traffic, metrics, onViewThreat }) {
  const [period, setPeriod] = useState('Last hour')
  const chartTraffic = useMemo(() => trafficForRange(traffic, period), [traffic, period])
  const distribution = useMemo(() => [
    { name: 'Online', value: devices.filter((device) => device.status === 'Online').length, color: '#39d4ae' },
    { name: 'At risk', value: devices.filter((device) => device.status === 'At risk').length, color: '#f4a54d' },
    { name: 'Offline', value: devices.filter((device) => device.status === 'Offline').length, color: '#64748b' },
  ], [devices])
  const threatDistribution = [
    { name: 'Critical', value: activeThreats.filter((threat) => threat.severity === 'Critical').length, color: '#ff5e68' },
    { name: 'High', value: activeThreats.filter((threat) => threat.severity === 'High').length, color: '#ff9e54' },
    { name: 'Medium', value: activeThreats.filter((threat) => threat.severity === 'Medium').length, color: '#f1c15a' },
    { name: 'Low', value: activeThreats.filter((threat) => threat.severity === 'Low').length, color: '#53c9ad' },
  ]
  const recentThreats = threats.slice(0, 4)
  const lastActivity = initialNetworkActivity.slice(0, 4)
  const onlineCount = devices.filter((device) => device.status === 'Online').length
  const criticalCount = activeThreats.filter((threat) => threat.severity === 'Critical').length

  return (
    <div className="page-content">
      <PageHeading eyebrow={`${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: '2-digit', year: 'numeric' }).toUpperCase()}  ·  LIVE MONITORING`} title="Security overview" description="Your IoT network at a glance. Stay ahead of threats as they happen." action={<span className="live-chip"><span /> LIVE MONITORING</span>} />
      <div className="stats-grid">
        <StatCard label="Total IoT devices" value="24" note="Across 4 device categories" icon={Wifi} tone="cyan" trend="+2 this month" />
        <StatCard label="Online devices" value={onlineCount} note="87.5% network availability" icon={Activity} tone="green" trend="All systems active" />
        <StatCard label="Active threats" value={activeThreats.length} note={`${criticalCount} require immediate attention`} icon={ShieldAlert} tone="orange" trend={`${activeThreats.filter((item) => item.severity === 'High').length} high priority`} />
        <StatCard label="Critical alerts" value={criticalCount} note="Review and resolve promptly" icon={Zap} tone="red" trend="Action required" />
      </div>

      <div className="overview-primary-grid">
        <Panel title="Network traffic" subtitle="Incoming and outgoing packets per second" className="traffic-panel" action={<div className="chart-period">{['Last hour', '24 hours'].map((option) => <button key={option} className={period === option ? 'period-active' : ''} onClick={() => setPeriod(option)}>{option}</button>)}</div>}>
          <div className="traffic-summary">
            <div className="traffic-metric"><span className="legend-dot legend-cyan" />Inbound <strong>{metrics.incomingPps.toLocaleString()} <small>pps</small></strong><span className="metric-change"><ArrowUpRight size={13} /> 8.2%</span></div>
            <div className="traffic-metric"><span className="legend-dot legend-blue" />Outbound <strong>{metrics.outgoingPps.toLocaleString()} <small>pps</small></strong><span className="metric-change metric-neutral"><ArrowRight size={13} /> 1.4%</span></div>
          </div>
          <div className="chart-container traffic-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartTraffic} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3bd3e6" stopOpacity={0.19} /><stop offset="95%" stopColor="#3bd3e6" stopOpacity={0} /></linearGradient>
                  <linearGradient id="outgoingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6487ff" stopOpacity={0.16} /><stop offset="95%" stopColor="#6487ff" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke="#202d3b" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: '#77889a', fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={32} />
                <YAxis tick={{ fill: '#77889a', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip {...chartTooltip} />
                <Area type="monotone" dataKey="incoming" name="Incoming" stroke="#41d9ee" strokeWidth={2} fill="url(#incomingFill)" />
                <Area type="monotone" dataKey="outgoing" name="Outgoing" stroke="#6b8cff" strokeWidth={2} fill="url(#outgoingFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-x-labels"><span>Network throughput</span><span>Updates every 5 seconds</span></div>
        </Panel>

        <Panel title="Threat distribution" subtitle="Active incidents by severity" className="distribution-panel" action={<Link className="text-link" to="/threats">View all <ArrowRight size={13} /></Link>}>
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height={190}>
              <PieChart>
                <Pie data={threatDistribution} dataKey="value" nameKey="name" innerRadius={61} outerRadius={83} paddingAngle={4} stroke="none" cornerRadius={4}>
                  {threatDistribution.map((item) => <Cell key={item.name} fill={item.color} />)}
                </Pie>
                <Tooltip {...chartTooltip} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center"><strong>{activeThreats.length}</strong><span>ACTIVE</span></div>
          </div>
          <div className="distribution-legend">{threatDistribution.map((item) => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><strong>{item.value}</strong></div>)}</div>
        </Panel>
      </div>

      <div className="overview-secondary-grid">
        <Panel title="Device health" subtitle="Current status across your connected devices" action={<Link className="text-link" to="/devices">Manage devices <ArrowRight size={13} /></Link>}>
          <div className="health-content">
            <div className="health-chart">
              <ResponsiveContainer width="100%" height={156}>
                <PieChart><Pie data={distribution} dataKey="value" innerRadius={45} outerRadius={65} paddingAngle={3} stroke="none">{distribution.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie></PieChart>
              </ResponsiveContainer>
              <div className="health-center"><strong>{devices.length}</strong><span>DEVICES</span></div>
            </div>
            <div className="health-legend">
              {distribution.map((item) => <div key={item.name}><span className={`health-dot health-${item.name.toLowerCase().replace(' ', '-')}`} /> <span>{item.name}</span><strong>{item.value}</strong></div>)}
              <div className="health-uptime"><ShieldCheck size={14} /> 99.8% network uptime</div>
            </div>
          </div>
        </Panel>
        <Panel title="Recent security alerts" subtitle="Latest events requiring your attention" action={<Link className="text-link" to="/threats">All alerts <ArrowRight size={13} /></Link>}>
          <div className="alert-list">
            {recentThreats.map((threat) => <button className="alert-row" key={threat.id} onClick={() => onViewThreat(threat.id)}>
              <span className={`alert-severity-icon severity-${threat.severity.toLowerCase()}`}><ShieldAlert size={16} /></span>
              <span className="alert-row-copy"><strong>{threat.type}</strong><small>{threat.device} <i>·</i> {threat.sourceIp}</small></span>
              <span className="alert-row-time">{timeAgo(threat.timestamp)}</span>
            </button>)}
          </div>
        </Panel>
      </div>

      <Panel title="Recent network activity" subtitle="Latest connections observed across your network" action={<Link className="text-link" to="/network">Network details <ArrowRight size={13} /></Link>}>
        <div className="table-scroll"><table className="data-table activity-table">
          <thead><tr><th>TIME</th><th>SOURCE</th><th>DESTINATION</th><th>PROTOCOL</th><th>DATA</th><th>STATUS</th></tr></thead>
          <tbody>{lastActivity.map((item, index) => <tr key={`${item.time}-${index}`}><td className="muted-cell">{item.time}</td><td className="mono-cell">{item.source}</td><td className="mono-cell">{item.destination}</td><td><span className="protocol-tag">{item.protocol}</span></td><td>{item.bytes}</td><td><StatusBadge>{item.status}</StatusBadge></td></tr>)}</tbody>
        </table></div>
      </Panel>
    </div>
  )
}

function timeAgo(timestamp) {
  const minutes = Math.max(1, Math.floor((Date.now() - new Date(timestamp).getTime()) / 60_000))
  if (minutes < 60) return `${minutes} min ago`
  return `${Math.floor(minutes / 60)} hr ago`
}
