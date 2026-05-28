import { useEffect, useState } from 'react'
import { Users, UserCheck, DollarSign, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import { getAdminStats, getSubscriptions, getPayments } from '../../api/services'
import StatCard from '../../components/StatCard'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

const chartOpts = { responsive: true, plugins: { legend: { labels: { color: '#9090b0' } } }, scales: { x: { ticks: { color: '#9090b0' }, grid: { color: '#2a2a40' } }, y: { ticks: { color: '#9090b0' }, grid: { color: '#2a2a40' } } } }

export default function AdminHome() {
  const [stats, setStats] = useState(null)
  const [recentSubs, setRecentSubs] = useState([])
  const [recentPayments, setRecentPayments] = useState([])

  useEffect(() => {
    getAdminStats().then(r => setStats(r.data)).catch(() => {})
    getSubscriptions().then(r => setRecentSubs(r.data.results || r.data)).catch(() => {})
    getPayments().then(r => setRecentPayments(r.data.results || r.data)).catch(() => {})
  }, [])

  const paymentMethodData = {
    labels: ['UPI', 'Card'],
    datasets: [{
      data: [
        recentPayments.filter(p => p.payment_method === 'upi').length,
        recentPayments.filter(p => p.payment_method === 'card').length,
      ],
      backgroundColor: ['rgba(108,99,255,0.8)', 'rgba(246,79,89,0.8)'],
      borderWidth: 0,
    }]
  }

  return (
    <div className="page-content">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>Overview of your gym operations</p>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Members" value={stats?.total_members ?? '—'} icon={Users} color="purple" />
        <StatCard label="Active Members" value={stats?.active_members ?? '—'} icon={CheckCircle} color="green" />
        <StatCard label="Total Trainers" value={stats?.total_trainers ?? '—'} icon={UserCheck} color="info" change="" />
        <StatCard label="Monthly Revenue" value={stats ? `₹${Number(stats.monthly_revenue).toLocaleString()}` : '—'} icon={DollarSign} color="orange" />
        <StatCard label="Expired Members" value={stats?.expired_memberships ?? '—'} icon={AlertCircle} color="red" />
        <StatCard label="Total Revenue" value={stats ? `₹${Number(stats.total_revenue).toLocaleString()}` : '—'} icon={TrendingUp} color="purple" />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-title">Recent Subscriptions</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Member', 'Plan', 'Expiry', 'Status'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentSubs.slice(0, 6).map(s => (
                <tr key={s.id}>
                  <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--text-primary)' }}>{s.user_detail?.full_name || s.user_detail?.username}</td>
                  <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{s.plan_detail?.name}</td>
                  <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{s.expiry_date}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span className={`badge badge-${s.status === 'active' ? 'success' : s.status === 'expired' ? 'danger' : 'warning'}`}>{s.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="chart-card">
          <div className="chart-title">Payment Methods</div>
          {recentPayments.length > 0 ? (
            <Doughnut data={paymentMethodData} options={{ responsive: true, plugins: { legend: { labels: { color: '#9090b0' } } } }} />
          ) : <div className="loading"><div className="spinner" /></div>}
        </div>
      </div>
    </div>
  )
}
