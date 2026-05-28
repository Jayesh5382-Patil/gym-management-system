import { useEffect, useState } from 'react'
import { Bar, Line, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js'
import { getRevenueReport, getAdminStats, getSubscriptions } from '../../api/services'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler)

const opts = (title) => ({
  responsive: true,
  plugins: { legend: { labels: { color: '#9090b0', font: { size: 12 } } }, title: { display: !!title, text: title, color: '#f0f0ff', font: { size: 14 } } },
  scales: { x: { ticks: { color: '#9090b0' }, grid: { color: '#2a2a40' } }, y: { ticks: { color: '#9090b0' }, grid: { color: '#2a2a40' } } }
})

export default function AnalyticsPage() {
  const [revenue, setRevenue] = useState([])
  const [stats, setStats] = useState(null)
  const [subs, setSubs] = useState([])

  useEffect(() => {
    getRevenueReport().then(r => setRevenue(r.data))
    getAdminStats().then(r => setStats(r.data))
    getSubscriptions().then(r => setSubs(r.data.results || r.data))
  }, [])

  const revenueChart = {
    labels: revenue.map(r => r.month),
    datasets: [{
      label: 'Revenue (₹)',
      data: revenue.map(r => r.revenue),
      backgroundColor: 'rgba(108,99,255,0.5)',
      borderColor: '#6c63ff',
      borderWidth: 2,
      fill: true,
    }]
  }

  const planCounts = subs.reduce((acc, s) => {
    const name = s.plan_detail?.name || 'Unknown'
    acc[name] = (acc[name] || 0) + 1
    return acc
  }, {})

  const planChart = {
    labels: Object.keys(planCounts),
    datasets: [{
      data: Object.values(planCounts),
      backgroundColor: ['rgba(108,99,255,0.8)', 'rgba(67,233,123,0.8)', 'rgba(247,151,30,0.8)', 'rgba(246,79,89,0.8)'],
      borderWidth: 0,
    }]
  }

  const memberStatusChart = {
    labels: ['Active', 'Expired'],
    datasets: [{
      data: [stats?.active_members || 0, stats?.expired_memberships || 0],
      backgroundColor: ['rgba(67,233,123,0.8)', 'rgba(246,79,89,0.8)'],
      borderWidth: 0,
    }]
  }

  return (
    <div className="page-content">
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Analytics Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>Revenue trends and membership insights</p>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 28 }}>
        {[
          { label: 'Total Revenue', val: `₹${Number(stats?.total_revenue || 0).toLocaleString()}`, color: 'var(--accent3)' },
          { label: 'Active Members', val: stats?.active_members || 0, color: 'var(--accent-light)' },
          { label: 'Expired Members', val: stats?.expired_memberships || 0, color: 'var(--accent2)' },
          { label: 'Total Trainers', val: stats?.total_trainers || 0, color: 'var(--info)' },
        ].map(({ label, val, color }) => (
          <div key={label} className="stat-card">
            <div style={{ fontSize: 28, fontWeight: 800, color }}>{val}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="chart-card">
          <div className="chart-title">Monthly Revenue Trend</div>
          {revenue.length > 0 ? <Bar data={revenueChart} options={opts()} /> : <div className="loading"><div className="spinner" /></div>}
        </div>
        <div className="chart-card">
          <div className="chart-title">Most Popular Plans</div>
          {Object.keys(planCounts).length > 0 ? <Doughnut data={planChart} options={{ responsive: true, plugins: { legend: { labels: { color: '#9090b0' } } } }} /> : <div className="loading"><div className="spinner" /></div>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
        <div className="chart-card">
          <div className="chart-title">Membership Status</div>
          {stats && <Doughnut data={memberStatusChart} options={{ responsive: true, plugins: { legend: { labels: { color: '#9090b0' } } } }} />}
        </div>
        <div className="chart-card">
          <div className="chart-title">Growth Summary</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 8 }}>
            {[
              { label: 'Monthly Revenue', val: `₹${Number(stats?.monthly_revenue || 0).toLocaleString()}` },
              { label: 'Active Rate', val: stats ? `${Math.round((stats.active_members / Math.max(stats.total_members, 1)) * 100)}%` : '—' },
              { label: 'Total Members', val: stats?.total_members || '—' },
              { label: 'Total Trainers', val: stats?.total_trainers || '—' },
            ].map(({ label, val }) => (
              <div key={label} style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', padding: 16, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>{val}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
