import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Activity, ArrowRight, CheckCircle2, ChevronDown, ChevronUp, ClipboardCheck, Lightbulb, LockKeyhole, ShieldAlert, Sparkles, Target, TriangleAlert } from 'lucide-react'
import { PageHeading, Panel, SeverityDot, StatusBadge } from '../components/common'

export default function Intelligence({ threats }) {
  const [params, setParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState(threats[0]?.id || '')
  const [expanded, setExpanded] = useState('suspicious')
  const threat = useMemo(() => threats.find((item) => item.id === selectedId) || threats[0], [threats, selectedId])

  useEffect(() => {
    const id = params.get('threat')
    if (id && threats.some((item) => item.id === id)) {
      setSelectedId(id)
      setParams((current) => { const next = new URLSearchParams(current); next.delete('threat'); return next }, { replace: true })
    }
  }, [params, setParams, threats])

  if (!threat) return <div className="page-content"><PageHeading title="AI threat intelligence" description="Simulated analysis for security incidents." /><Panel><p className="no-results">No threat data is available to analyze.</p></Panel></div>

  const suspicious = [
    `The source ${threat.sourceIp} is not recognized as a trusted device in this network.`,
    threat.type.toLowerCase().includes('brute') ? 'The number and frequency of failed authentication attempts differs significantly from normal behavior.' : 'The observed activity deviates from the device’s normal traffic or telemetry pattern.',
    'The affected device is part of the monitored IoT environment and may expose sensitive services or data.',
  ]

  return (
    <div className="page-content">
      <PageHeading eyebrow="SIMULATED ANALYSIS ENGINE" title="AI threat intelligence" description="Contextual analysis and response guidance for detected incidents." action={<span className="simulation-pill"><Sparkles size={14} /> SIMULATED AI</span>} />
      <div className="ai-disclaimer"><span className="disclaimer-icon"><Lightbulb size={17} /></span><span><strong>Demonstration mode</strong><small>This interface uses predefined simulated analysis. It is not connected to a real AI model or external intelligence service.</small></span><span className="disclaimer-tag">DEMO DATA</span></div>
      <div className="intelligence-layout">
        <Panel title="Select a threat" subtitle="Choose an incident to analyze." className="threat-selector-panel">
          <div className="threat-selector-list">{threats.map((item) => <button key={item.id} className={`threat-selector-item ${item.id === threat.id ? 'threat-selector-active' : ''}`} onClick={() => setSelectedId(item.id)}>
            <span className={`selector-mark severity-${item.severity.toLowerCase()}`}><ShieldAlert size={15} /></span>
            <span className="selector-copy"><strong>{item.type}</strong><small>{item.id} · {item.device}</small></span><SeverityDot severity={item.severity} />
          </button>)}</div>
        </Panel>
        <div className="analysis-main">
          <Panel className="analysis-hero">
            <div className="analysis-title-row"><span className="analysis-sparkle"><Sparkles size={19} /></span><div><span className="analysis-kicker">THREAT ANALYSIS</span><h2>{threat.type}</h2><p>{threat.id} <i>·</i> {threat.device} <i>·</i> {threat.sourceIp}</p></div><StatusBadge>{threat.status}</StatusBadge></div>
            <div className="analysis-score-row">
              <div className="risk-score-visual"><span className="score-gauge" style={{ '--score': `${threat.confidence}%` }}><strong>{threat.confidence}</strong><small>/ 100</small></span><span className="score-label">RISK SCORE</span></div>
              <div className="analysis-risk-copy"><div><span>Severity assessment</span><SeverityDot severity={threat.severity} /></div><p>{riskMessage(threat.severity)}</p><div className="confidence-line"><span>Analysis confidence</span><strong>{threat.confidence}%</strong></div><span className="confidence-track"><i style={{ width: `${threat.confidence}%` }} /></span></div>
            </div>
          </Panel>
          <AnalysisSection id="summary" title="Threat summary" icon={ClipboardCheck} expanded={expanded} setExpanded={setExpanded}>
            <p className="analysis-prose">{threat.summary} WatchTower recorded this event from <strong>{threat.sourceIp}</strong> targeting <strong>{threat.device}</strong>.</p>
            <div className="classification-row"><span>ATTACK CLASSIFICATION</span><strong><Target size={14} /> {classify(threat.type)}</strong></div>
          </AnalysisSection>
          <AnalysisSection id="suspicious" title="Why this activity is suspicious" icon={TriangleAlert} expanded={expanded} setExpanded={setExpanded}>
            <ul className="suspicious-list">{suspicious.map((item) => <li key={item}><span><CheckCircle2 size={13} /></span>{item}</li>)}</ul>
          </AnalysisSection>
          <AnalysisSection id="impact" title="Potential impact" icon={Activity} expanded={expanded} setExpanded={setExpanded}>
            <div className="impact-analysis"><span className="impact-alert-icon"><TriangleAlert size={16} /></span><p>{threat.impact}</p></div>
          </AnalysisSection>
          <AnalysisSection id="actions" title="Recommended preventive actions" icon={LockKeyhole} expanded={expanded} setExpanded={setExpanded}>
            <ol className="recommendation-list">{threat.actions.map((action, index) => <li key={action}><span>{String(index + 1).padStart(2, '0')}</span>{action}<ArrowRight size={13} /></li>)}</ol>
          </AnalysisSection>
          <div className="analysis-footnote"><Sparkles size={13} /> All insights are static demonstration content and do not represent production threat analysis.</div>
        </div>
      </div>
    </div>
  )
}

function AnalysisSection({ id, title, icon: Icon, expanded, setExpanded, children }) {
  const isExpanded = expanded === id
  return <section className={`analysis-section ${isExpanded ? 'analysis-section-open' : ''}`}><button className="analysis-section-heading" onClick={() => setExpanded(isExpanded ? '' : id)}><span className="analysis-section-icon"><Icon size={16} /></span><strong>{title}</strong>{isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button>{isExpanded && <div className="analysis-section-body">{children}</div>}</section>
}

function riskMessage(severity) {
  if (severity === 'Critical') return 'Immediate response is recommended to protect your network.'
  if (severity === 'High') return 'Prompt investigation is recommended to reduce exposure.'
  if (severity === 'Medium') return 'Review the activity and monitor for further indicators.'
  return 'Low immediate risk. Continue standard monitoring.'
}

function classify(type) {
  if (type.toLowerCase().includes('ddos')) return 'Denial of service'
  if (type.toLowerCase().includes('brute')) return 'Credential attack'
  if (type.toLowerCase().includes('port')) return 'Reconnaissance'
  if (type.toLowerCase().includes('sensor')) return 'Anomalous telemetry'
  return 'Unauthorized access'
}
