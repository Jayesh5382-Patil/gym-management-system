import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getMySubscription, getMyAttendance, getProgress, getMyTrainer } from '../../api/services'
import { CreditCard, Calendar, TrendingUp, UserCheck, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function MemberHome() {
  const { user } = useAuth()
  const [sub, setSub] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [progress, setProgress] = useState([])
  const [trainer, setTrainer] = useState(null)

  useEffect(() => {
    getMySubscription().then(r => setSub(r.data)).catch(() => {})
    getMyAttendance().then(r => setAttendance(r.data)).catch(() => {})
    getProgress().then(r => setProgress(r.data.results || r.data)).catch(() => {})
    getMyTrainer().then(r => setTrainer(r.data)).catch(() => {})
  }, [])

  const presentDays = attendance.filter(a => a.is_present).length
  const latestProgress = progress[0]

  return (
    <div className="page-content">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Welcome back, {user?.full_name || user?.username}! 💪</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>Here's your fitness overview</p>
      </div>

      {sub && sub.days_remaining <= 7 && (
        <div style={{ background: 'rgba(247,151,30,0.1)', border: '1px solid rgba(247,151,30,0.3)', borderRadius: 'var(--radius)', padding: '14px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
          <AlertTriangle size={20} color="var(--warning)" />
          <span style={{ color: 'var(--warning)', fontWeight: 600 }}>
            ⚠️ Your membership expires in {sub.days_remaining} day{sub.days_remaining !== 1 ? 's' : ''}! <Link to="/member/payment" style={{ color: 'var(--accent-light)', textDecoration: 'underline' }}>Renew now</Link>
          </span>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card purple">
          <div className="stat-icon purple"><CreditCard size={22} /></div>
          <div className="stat-value">{sub ? sub.plan_detail?.name : 'No Plan'}</div>
          <div className="stat-label">Active Plan</div>
          {sub && <div className="stat-change">{sub.days_remaining} days remaining</div>}
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"><Calendar size={22} /></div>
          <div className="stat-value">{presentDays}</div>
          <div className="stat-label">Days Attended (Last 30)</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon orange"><TrendingUp size={22} /></div>
          <div className="stat-value">{latestProgress ? `${latestProgress.weight_kg} kg` : '—'}</div>
          <div className="stat-label">Current Weight</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon red"><UserCheck size={22} /></div>
          <div className="stat-value">{trainer ? (trainer.trainer_detail?.full_name || trainer.trainer_detail?.username) : 'Not assigned'}</div>
          <div className="stat-label">Your Trainer</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div className="chart-title">Quick Links</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
            {[
              { label: 'View Workout Schedule', to: '/member/workout', color: 'var(--accent-light)' },
              { label: 'Check Diet Plan', to: '/member/diet', color: 'var(--accent3)' },
              { label: 'Track Attendance', to: '/member/attendance', color: 'var(--accent4)' },
              { label: 'Log Progress', to: '/member/progress', color: 'var(--info)' },
            ].map(({ label, to, color }) => (
              <Link key={to} to={to} style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border)', fontSize: 14, fontWeight: 600, color, transition: 'var(--transition)', display: 'block' }}
                onMouseEnter={e => e.target.style.borderColor = color}
                onMouseLeave={e => e.target.style.borderColor = 'var(--border)'}>
                → {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="chart-title">Membership Details</div>
          {sub ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8 }}>
              {[
                ['Plan', sub.plan_detail?.name],
                ['Type', sub.plan_detail?.plan_type?.toUpperCase()],
                ['Start Date', sub.start_date],
                ['Expiry Date', sub.expiry_date],
                ['Status', sub.status],
                ['Days Remaining', `${sub.days_remaining} days`],
              ].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{l}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{v}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 30 }}>
              <p>No active subscription. <Link to="/member/payment" style={{ color: 'var(--accent-light)' }}>Get a plan!</Link></p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
