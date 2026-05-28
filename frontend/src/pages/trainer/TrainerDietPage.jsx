import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { getDietPlans, createDietPlan, getMyMembers } from '../../api/services'
import Modal from '../../components/Modal'
import toast from 'react-hot-toast'

const EMPTY = {
  member: '', title: '', goal: 'maintenance',
  daily_calories: 2000, protein_grams: 150,
  carbs_grams: 200, fat_grams: 65, notes: '', meals: []
}

export default function TrainerDietPage() {
  const [diets, setDiets] = useState([])
  const [members, setMembers] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [mealInput, setMealInput] = useState({ meal: '', items: '', calories: '' })

  const load = async () => {
    const [d, m] = await Promise.all([getDietPlans(), getMyMembers()])
    setDiets(d.data.results || d.data)
    setMembers(Array.isArray(m.data) ? m.data : [])
  }
  useEffect(() => { load() }, [])

  const addMeal = () => {
    if (mealInput.meal && mealInput.items) {
      setForm(p => ({
        ...p,
        meals: [...p.meals, {
          meal: mealInput.meal,
          items: mealInput.items.split(',').map(s => s.trim()),
          calories: parseInt(mealInput.calories) || 0
        }]
      }))
      setMealInput({ meal: '', items: '', calories: '' })
    }
  }

  const removeMeal = (i) => setForm(p => ({ ...p, meals: p.meals.filter((_, idx) => idx !== i) }))

  const save = async (e) => {
    e.preventDefault()
    try {
      await createDietPlan(form)
      toast.success('Diet plan created!')
      setModal(false)
      load()
    } catch {
      toast.error('Failed to create diet plan')
    }
  }

  const goalColor = { weight_loss: 'danger', muscle_gain: 'success', maintenance: 'info' }

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Diet Plans</h1>
        <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setModal(true) }}>
          <Plus size={16} /> New Diet Plan
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {diets.map(d => (
          <div key={d.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 16 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>{d.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                  For: {d.member_detail?.full_name || d.member_detail?.username}
                </div>
              </div>
              <span className={`badge badge-${goalColor[d.goal] || 'info'}`}>
                {d.goal?.replace('_', ' ')}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
              {[
                ['Calories', `${d.daily_calories}`, 'kcal', 'var(--accent4)'],
                ['Protein', `${d.protein_grams}`, 'g', 'var(--accent3)'],
                ['Carbs', `${d.carbs_grams}`, 'g', 'var(--info)'],
                ['Fat', `${d.fat_grams}`, 'g', 'var(--accent2)']
              ].map(([label, val, unit, color]) => (
                <div key={label} style={{ textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color }}>{val}<span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{unit}</span></div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>

            {(d.meals || []).length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {d.meals.map((m, i) => (
                  <div key={i} style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '8px 14px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', minWidth: 80 }}>{m.meal}</span>
                    <span style={{ color: 'var(--text-secondary)', flex: 1 }}>
                      {Array.isArray(m.items) ? m.items.join(', ') : m.items}
                    </span>
                    {m.calories > 0 && <span style={{ color: 'var(--accent4)', fontWeight: 600, flexShrink: 0 }}>{m.calories} kcal</span>}
                  </div>
                ))}
              </div>
            )}

            {d.notes && (
              <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic', padding: '8px 12px', background: 'rgba(108,99,255,0.08)', borderRadius: 6 }}>
                💡 {d.notes}
              </div>
            )}
          </div>
        ))}

        {diets.length === 0 && (
          <div className="empty-state">
            <p>No diet plans created yet. Create one for your members!</p>
          </div>
        )}
      </div>

      {modal && (
        <Modal title="New Diet Plan" onClose={() => setModal(false)} size="modal-lg">
          <form onSubmit={save}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Member *</label>
                <select className="form-control" value={form.member} onChange={e => setForm(p => ({ ...p, member: e.target.value }))} required>
                  <option value="">Select Member</option>
                  {members.map(a => (
                    <option key={a.id} value={a.member_detail?.id}>
                      {a.member_detail?.full_name || a.member_detail?.username}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Goal</label>
                <select className="form-control" value={form.goal} onChange={e => setForm(p => ({ ...p, goal: e.target.value }))}>
                  <option value="weight_loss">Weight Loss</option>
                  <option value="muscle_gain">Muscle Gain</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Plan Title *</label>
              <input className="form-control" placeholder="e.g. High Protein Muscle Gain Plan" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Daily Calories</label>
                <input type="number" className="form-control" value={form.daily_calories} onChange={e => setForm(p => ({ ...p, daily_calories: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Protein (g)</label>
                <input type="number" className="form-control" value={form.protein_grams} onChange={e => setForm(p => ({ ...p, protein_grams: e.target.value }))} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Carbohydrates (g)</label>
                <input type="number" className="form-control" value={form.carbs_grams} onChange={e => setForm(p => ({ ...p, carbs_grams: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Fat (g)</label>
                <input type="number" className="form-control" value={form.fat_grams} onChange={e => setForm(p => ({ ...p, fat_grams: e.target.value }))} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Add Meals</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr auto', gap: 8, marginBottom: 10 }}>
                <input className="form-control" placeholder="Meal name" value={mealInput.meal} onChange={e => setMealInput(p => ({ ...p, meal: e.target.value }))} />
                <input className="form-control" placeholder="Items (comma separated)" value={mealInput.items} onChange={e => setMealInput(p => ({ ...p, items: e.target.value }))} />
                <input type="number" className="form-control" placeholder="kcal" value={mealInput.calories} onChange={e => setMealInput(p => ({ ...p, calories: e.target.value }))} />
                <button type="button" className="btn btn-secondary" onClick={addMeal}><Plus size={14} /></button>
              </div>
              {form.meals.map((m, i) => (
                <div key={i} style={{ background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: 6, fontSize: 13, marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>{m.meal}</strong>: {Array.isArray(m.items) ? m.items.join(', ') : m.items} — {m.calories} kcal</span>
                  <button type="button" onClick={() => removeMeal(i)} style={{ background: 'none', color: 'var(--danger)', fontSize: 18, lineHeight: 1, padding: '0 4px' }}>×</button>
                </div>
              ))}
            </div>

            <div className="form-group">
              <label className="form-label">Notes / Special Instructions</label>
              <textarea className="form-control" rows={3} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Any dietary restrictions, supplements, timing notes..." />
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Diet Plan</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
