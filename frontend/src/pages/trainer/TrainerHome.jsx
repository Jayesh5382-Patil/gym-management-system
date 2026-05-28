import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getMyMembers, getWorkoutPlans, getDietPlans } from '../../api/services'
import { Users, Dumbbell, Salad, Star } from 'lucide-react'
import StatCard from '../../components/StatCard'

export default function TrainerHome() {
  const { user } = useAuth()
  const [members, setMembers] = useState([])
  const [workouts, setWorkouts] = useState([])
  const [diets, setDiets] = useState([])

  useEffect(() => {
    getMyMembers().then(r => setMembers(Array.isArray(r.data) ? r.data : [])).catch(() => {})
    getWorkoutPlans().then(r => setWorkouts(r.data.results || r.data)).catch(() => {})
    getDietPlans().then(r => setDiets(r.data.results || r.data)).catch(() => {})
  }, [])

  return (
    <div className="page-content">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Trainer Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>Welcome back, {user?.full_name || user?.username}!</p>
      </div>

      <div className="stats-grid">
        <StatCard label="Assigned Members" value={members.length} icon={Users} color="purple" />
        <StatCard label="Workout Plans" value={workouts.length} icon={Dumbbell} color="green" />
        <StatCard label="Diet Plans" value={diets.length} icon={Salad} color="orange" />
        <StatCard label="Your Rating" value="5.0 ★" icon={Star} color="red" />
      </div>

      <div className="chart-card" style={{ marginBottom: 20 }}>
        <div className="chart-title">Assigned Members</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>{['Member', 'Email', 'Phone'].map(h => <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>{h}</th>)}</tr></thead>
          <tbody>
            {members.map(a => (
              <tr key={a.id}>
                <td style={{ padding: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>{a.member_detail?.full_name || a.member_detail?.username}</td>
                <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>{a.member_detail?.email}</td>
                <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>{a.member_detail?.phone || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {members.length === 0 && <div className="empty-state"><p>No members assigned yet</p></div>}
      </div>
    </div>
  )
}
