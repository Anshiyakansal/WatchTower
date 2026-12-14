import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { initialDevices } from './data/devices'
import { initialThreats } from './data/threats'
import { initialAlerts } from './data/alerts'
import { createTrafficHistory, initialNetworkMetrics } from './data/networkData'
import Layout from './components/Layout'

const Overview = lazy(() => import('./pages/Overview.jsx'))
const Devices = lazy(() => import('./pages/Devices.jsx'))
const Network = lazy(() => import('./pages/Network.jsx'))
const Threats = lazy(() => import('./pages/Threats.jsx'))
const History = lazy(() => import('./pages/History.jsx'))
const Intelligence = lazy(() => import('./pages/Intelligence.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))

const readStored = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.warn(`Could not read WatchTower ${key} from local storage.`, error)
    return fallback
  }
}

export default function App() {
  const [devices, setDevices] = useState(initialDevices)
  const [threats, setThreats] = useState(() => readStored('watchtower-threats', initialThreats))
  const [alerts, setAlerts] = useState(initialAlerts)
  const [traffic, setTraffic] = useState(createTrafficHistory)
  const [metrics, setMetrics] = useState(initialNetworkMetrics)
  const [settings, setSettings] = useState(() => readStored('watchtower-settings', {
    monitoring: true,
    emailAlerts: true,
    pushAlerts: true,
    criticalOnly: false,
    threshold: 75,
    refreshRate: '5 seconds',
  }))

  useEffect(() => {
    localStorage.setItem('watchtower-threats', JSON.stringify(threats))
  }, [threats])

  useEffect(() => {
    localStorage.setItem('watchtower-settings', JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    if (!settings.monitoring) return undefined
    const refreshIntervals = { '5 seconds': 5000, '15 seconds': 15000, '30 seconds': 30000, '1 minute': 60000 }
    const interval = window.setInterval(() => {
      setDevices((current) => current.map((device) => ({
        ...device,
        cpu: device.status === 'Offline' ? 0 : Math.max(8, Math.min(96, device.cpu + Math.round(Math.random() * 8 - 4))),
        memory: device.status === 'Offline' ? device.memory : Math.max(24, Math.min(92, device.memory + Math.round(Math.random() * 4 - 2))),
      })))
      setTraffic((current) => {
        const now = new Date()
        return [...current.slice(1), {
          time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          incoming: Math.max(12, 38 + Math.round(Math.random() * 30)),
          outgoing: Math.max(8, 24 + Math.round(Math.random() * 20)),
        }]
      })
      setMetrics((current) => ({
        incomingPps: Math.max(720, current.incomingPps + Math.round(Math.random() * 150 - 75)),
        outgoingPps: Math.max(440, current.outgoingPps + Math.round(Math.random() * 120 - 60)),
        incomingBps: Math.max(0.7, +(current.incomingBps + (Math.random() * 0.3 - 0.15)).toFixed(1)),
        outgoingBps: Math.max(0.5, +(current.outgoingBps + (Math.random() * 0.25 - 0.12)).toFixed(1)),
        connections: Math.max(90, current.connections + Math.round(Math.random() * 10 - 5)),
        failedLogins: Math.max(12, current.failedLogins + Math.round(Math.random() * 3 - 1)),
      }))
    }, refreshIntervals[settings.refreshRate] || 5000)
    return () => window.clearInterval(interval)
  }, [settings.monitoring, settings.refreshRate])

  const activeThreats = useMemo(() => threats.filter((threat) => threat.status !== 'Resolved'), [threats])
  const navigate = useNavigate()

  const resolveThreat = (id) => {
    setThreats((current) => current.map((threat) => threat.id === id ? { ...threat, status: 'Resolved' } : threat))
  }

  const refresh = () => {
    setTraffic(createTrafficHistory())
    setDevices((current) => current.map((device) => ({
      ...device,
      cpu: device.status === 'Offline' ? 0 : Math.max(8, Math.min(96, device.cpu + Math.round(Math.random() * 12 - 6))),
    })))
  }

  return (
    <Layout alerts={alerts} setAlerts={setAlerts} onRefresh={refresh}>
      <Suspense fallback={<div className="route-loading"><span className="online-indicator" /> Loading security view...</div>}>
        <Routes>
          <Route path="/" element={<Overview devices={devices} threats={threats} activeThreats={activeThreats} alerts={alerts} traffic={traffic} metrics={metrics} onViewThreat={(id) => navigate(`/threats?selected=${id}`)} />} />
          <Route path="/devices" element={<Devices devices={devices} />} />
          <Route path="/network" element={<Network traffic={traffic} metrics={metrics} />} />
          <Route path="/threats" element={<Threats threats={threats} onResolve={resolveThreat} />} />
          <Route path="/history" element={<History threats={threats} />} />
          <Route path="/intelligence" element={<Intelligence threats={threats} />} />
          <Route path="/settings" element={<Settings settings={settings} setSettings={setSettings} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  )
}
