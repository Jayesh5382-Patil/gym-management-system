import { useEffect, useState } from 'react'
import { getWorkoutPlans } from '../../api/services'

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()

export default function MemberWorkoutPage() {
  const [plans, setPlans] = useState([])
  const [activeDay, setActiveDay] = useState(today)

  useEffect(() => { getWorkoutPlans().then(r => setPlans(r.data.results || r.data)).catch(() => {}) }, [])

  const activePlan = plans.find(p => p.is_active) || plans[0]
  const exercises = activePlan?.exercises?.filter(e => e.day_of_week === activeDay) || []

  return (
    <div className="page-content">
      <h1 className="section-title" style={{ marginBottom: 24 }}>Workout Schedule</h1>
      {activePlan ? (
        <>
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--text-primary)' }}>{activePlan.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                  {activePlan.duration_weeks} weeks &nbsp;·&nbsp;
                  <span className={`badge badge-${activePlan.difficulty === 'beginner' ? 'success' : activePlan.difficulty === 'intermediate' ? 'warning' : 'danger'}`}>{activePlan.difficulty}</span>
                </div>
              </div>
              <span className="badge badge-success">Active</span>
            </div>
          </div>

          <div className="tabs" style={{ marginBottom: 24 }}>
            {DAYS.map(d => (
              <button key={d} className={`tab ${activeDay === d ? 'active' : ''}`} onClick={() => setActiveDay(d)}>
                {d.slice(0, 3).toUpperCase()}
                {d === today && <span style={{ display: 'block', width: 4, height: 4, borderRadius: '50%', background: 'var(--accent3)', margin: '2px auto 0' }} />}
              </button>
            ))}
          </div>

          {exercises.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
              {exercises.map((ex, i) => (
                <div key={ex.id} className="card" style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 16, right: 16, width: 28, height: 28, borderRadius: '50%', background: 'rgba(108,99,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--accent-light)' }}>{i + 1}</div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)', marginBottom: 12 }}>{ex.name}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    {[['Sets', ex.sets], ['Reps', ex.reps], ['Rest', `${ex.rest_seconds}s`]].map(([l, v]) => (
                      <div key={l} style={{ textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: 8, padding: '8px 4px' }}>
                        <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent-light)' }}>{v}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{l}</div>
                      </div>
                    ))}
                  </div>
                  {ex.notes && <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>{ex.notes}</div>}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state"><p>Rest day! No exercises for {activeDay}</p></div>
          )}
        </>
      ) : (
        <div className="empty-state"><p>No workout plan assigned yet. Ask your trainer!</p></div>
      )}
    </div>
  )
}
