export const createTrafficHistory = () => {
  const now = new Date()
  return Array.from({ length: 60 }, (_, index) => {
    const time = new Date(now.getTime() - (59 - index) * 60_000)
    const baseline = 38 + Math.round(Math.sin(index / 2.2) * 10)
    return {
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      incoming: Math.max(12, baseline + Math.round(Math.random() * 18)),
      outgoing: Math.max(8, 24 + Math.round(Math.cos(index / 2.5) * 7) + Math.round(Math.random() * 11)),
    }
  })
}

export const trafficForRange = (traffic, range) => {
  if (range === 'Live') return traffic.slice(-12)
  if (range === 'Last hour' || range === '1 hour') return traffic
  if (traffic.length === 0) return []
  return Array.from({ length: 24 }, (_, index) => ({
    ...traffic[Math.floor(index * traffic.length / 24)],
    time: `${String(index).padStart(2, '0')}:00`,
  }))
}

export const initialNetworkMetrics = {
  incomingPps: 1248,
  outgoingPps: 864,
  incomingBps: 2.4,
  outgoingBps: 1.7,
  connections: 142,
  failedLogins: 18,
}

export const initialNetworkActivity = [
  { time: '14:32:18', source: '185.220.101.14', destination: '192.168.1.23', protocol: 'HTTPS', bytes: '2.4 KB', status: 'Blocked' },
  { time: '14:31:52', source: '192.168.1.12', destination: '34.117.59.81', protocol: 'TLS', bytes: '18.2 KB', status: 'Allowed' },
  { time: '14:30:07', source: '45.83.12.201', destination: '192.168.1.1', protocol: 'TCP', bytes: '64.8 KB', status: 'Flagged' },
  { time: '14:28:43', source: '192.168.1.18', destination: '192.168.1.1', protocol: 'UDP', bytes: '1.1 KB', status: 'Allowed' },
  { time: '14:26:10', source: '91.240.118.172', destination: '192.168.1.34', protocol: 'TCP', bytes: '840 B', status: 'Flagged' },
  { time: '14:23:36', source: '192.168.1.42', destination: '34.117.59.81', protocol: 'TLS', bytes: '7.6 KB', status: 'Allowed' },
  { time: '14:20:14', source: '103.212.88.61', destination: '192.168.1.1', protocol: 'HTTPS', bytes: '640 B', status: 'Blocked' },
]
