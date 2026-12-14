import { useMemo } from 'react'
import { Activity, ArrowRight, CheckCircle2, ShieldAlert, Timer } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link } from 'react-router-dom'
import { PageHeading, Panel, SeverityDot, StatCard, StatusBadge } from '../components/common'

const colors = { Critical: '#ff5e68', High: '#ff9e54', Medium: '#f1c15a', Low: '#53c9ad' }

export default function History({ threats }) {
  const resolved = threats.filter((item) => item.status === 'Resolved')
  const active = threats.filter((item) => item.status !== 'Resolved')
  const severityData = ['Critical', 'High', 'Medium', 'Low'].map((severity) => ({ severity, count: threats.filter((item) => item.severity === severity).length }))
  const attackTypes = useMemo(() => {
    const counts = threats.reduce((result, threat) => { result[threat.type] = (result[threat.type] || 0) + 1; return result }, {})
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4)
  }, [threats])
  const timeline = [
    { time: '00:00', count: 1 }, { time: '04:00', count: 0 }, { time: '08:00', count: 2 },
    { time: '12:00', count: Math.max(2, threats.length - 3) }, { time: '16:00', count: 1 }, { time: '20:00', count: 0 },
  ]
  return (
    <div className="page-content">
      <PageHeading eyebrow="INCIDENT ARCHIVE" title="Attack history" description="Understand incident patterns and track response outcomes over time." action={<span className="date-range-pill"><Activity size={14} /> Last 24 hours <span>⌄</span></span>} />
      <div className="stats-grid history-stats-grid">
        <StatCard label="Total attacks detected" value={threats.length} note="Across all severity levels" icon={ShieldAlert} tone="orange" trend="+3 today" />
        <StatCard label="Resolved incidents" value={resolved.length} note={`${threats.length ? Math.round((resolved.length / threats.length) * 100) : 0}% resolution rate`} icon={CheckCircle2} tone="green" trend="Contained" />
        <StatCard label="Ongoing incidents" value={active.length} note="Currently under investigation" icon={Timer} tone="red" trend="Needs review" />
        <StatCard label="Avg. time to resolve" value="18m" note="Across last 30 days" icon={Activity} tone="blue" trend="-12% vs last month" />
      </div>
      <div className="history-charts-grid">
        <Panel title="Attack frequency" subtitle="Incident volume throughout the day" action={<span className="chart-caption-dot"><i /> Attacks detected</span>}>
          <div className="chart-container history-frequency-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={timeline} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
            <CartesianGrid stroke="#202d3b" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="time" tick={{ fill: '#77889a', fontSize: 10 }} tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tick={{ fill: '#77889a', fontSize: 10 }} tickLine={false} axisLine={false} /><Tooltip contentStyle={{ background: '#121c29', border: '1px solid #263547', borderRadius: 9, color: '#eaf2fa', fontSize: 12 }} /><Bar dataKey="count" name="Attacks" fill="#42cee0" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Severity distribution" subtitle="All recorded incidents">
          <div className="severity-bars">{severityData.map((item) => <div className="severity-bar-row" key={item.severity}><span>{item.severity}</span><span className="severity-bar-track"><i style={{ width: `${Math.max(4, item.count / Math.max(1, threats.length) * 100)}%`, background: colors[item.severity] }} /></span><strong>{item.count}</strong></div>)}</div>
          <div className="history-common"><h3>Most common attack types</h3>{attackTypes.map(([type, count], index) => <div key={type}><span className="common-number">0{index + 1}</span><span>{type}</span><strong>{count}</strong></div>)}</div>
        </Panel>
      </div>
      <Panel title="Historical incidents" subtitle="A complete record of detected and investigated events" action={<Link className="text-link" to="/threats">Open threat center <ArrowRight size={13} /></Link>}>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>INCIDENT</th><th>AFFECTED DEVICE</th><th>SOURCE IP</th><th>TIME DETECTED</th><th>SEVERITY</th><th>STATUS</th></tr></thead><tbody>
          {threats.map((threat) => <tr key={threat.id}><td><div className="history-incident"><span className={`history-severity-mark severity-${threat.severity.toLowerCase()}`} /><span><strong>{threat.type}</strong><small>{threat.id}</small></span></div></td><td>{threat.device}</td><td className="mono-cell">{threat.sourceIp}</td><td className="muted-cell">{new Date(threat.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td><SeverityDot severity={threat.severity} /></td><td><StatusBadge>{threat.status}</StatusBadge></td></tr>)}
        </tbody></table></div>
      </Panel>
    </div>
  )
}
