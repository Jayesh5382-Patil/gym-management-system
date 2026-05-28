import { useEffect, useState } from 'react'
import { getDietPlans } from '../../api/services'

export default function MemberDietPage() {
  const [diets, setDiets] = useState([])
  useEffect(() => { getDietPlans().then(r => setDiets(r.data.results || r.data)).catch(() => {}) }, [])
  const plan = diets.find(d => d.is_active) || diets[0]
  const goalColor = { weight_loss: 'danger', muscle_gain: 'success', maintenance: 'info' }

  return (
    <div className="page-content">
      <h1 className="section-title" style={{ marginBottom: 24 }}>My Diet Plan</h1>
      {plan ? (
        <>
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 20 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 20, color: 'var(--text-primary)' }}>{plan.title}</div>
                <div style={{ marginTop: 6 }}><span className={`badge badge-${goalColor[plan.goal]}`}>{plan.goal?.replace('_', ' ')}</span></div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
              {[['Daily Calories', `${plan.daily_calories}`, 'kcal', 'var(--accent4)'], ['Protein', `${plan.protein_grams}`, 'g', 'var(--accent3)'], ['Carbs', `${plan.carbs_grams}`, 'g', 'var(--info)'], ['Fat', `${plan.fat_grams}`, 'g', 'var(--accent2)']].map(([l, v, unit, c]) => (
                <div key={l} style={{ textAlign: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: c }}>{v}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>{unit}</span></div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{l}</div>
                </div>
              ))}
            </div>
            {plan.notes && <div style={{ padding: '12px 16px', background: 'rgba(108,99,255,0.1)', borderRadius: 8, fontSize: 13, color: 'var(--text-secondary)', fontStyle: 'italic' }}>💡 {plan.notes}</div>}
          </div>

          {(plan.meals || []).length > 0 && (
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Daily Meal Schedule</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {plan.meals.map((m, i) => (
                  <div key={i} className="card" style={{ display: 'flex', alignItems: 'start', gap: 16 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(108,99,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 20 }}>
                      {['🌅', '☀️', '🥪', '🌙'][i] || '🍽️'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>{m.meal}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {(Array.isArray(m.items) ? m.items : [m.items]).map((item, j) => (
                          <span key={j} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 20, padding: '3px 10px', fontSize: 12, color: 'var(--text-secondary)' }}>{item}</span>
                        ))}
                      </div>
                    </div>
                    {m.calories && <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent4)', flexShrink: 0 }}>{m.calories} kcal</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : <div className="empty-state"><p>No diet plan assigned yet. Ask your trainer!</p></div>}
    </div>
  )
}
