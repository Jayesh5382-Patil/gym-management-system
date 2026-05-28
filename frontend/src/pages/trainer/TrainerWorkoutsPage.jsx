import { useEffect, useState } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { getWorkoutPlans, createWorkoutPlan, deleteWorkoutPlan, getMyMembers, createExercise, deleteExercise } from '../../api/services'
import Modal from '../../components/Modal'
import toast from 'react-hot-toast'

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const EMPTY_PLAN = { member: '', title: '', difficulty: 'beginner', duration_weeks: 4, description: '' }
const EMPTY_EX = { name: '', sets: 3, reps: 10, rest_seconds: 60, day_of_week: 'monday', notes: '' }

export default function TrainerWorkoutsPage() {
  const [plans, setPlans] = useState([])
  const [members, setMembers] = useState([])
  const [modal, setModal] = useState(null)
  const [expanded, setExpanded] = useState(null)
  const [planForm, setPlanForm] = useState(EMPTY_PLAN)
  const [exForm, setExForm] = useState({ ...EMPTY_EX, workout_plan: '' })

  const load = async () => {
    const [p, m] = await Promise.all([getWorkoutPlans(), getMyMembers()])
    setPlans(p.data.results || p.data)
    setMembers(Array.isArray(m.data) ? m.data : [])
  }
  useEffect(() => { load() }, [])

  const savePlan = async (e) => {
    e.preventDefault()
    try { await createWorkoutPlan(planForm); toast.success('Plan created!'); setModal(null); load() }
    catch (err) { toast.error('Failed to create plan') }
  }

  const saveEx = async (e) => {
    e.preventDefault()
    try { await createExercise(exForm); toast.success('Exercise added!'); setModal(null); load() }
    catch (err) { toast.error('Failed to add exercise') }
  }

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Workout Plans</h1>
        <button className="btn btn-primary" onClick={() => { setPlanForm(EMPTY_PLAN); setModal('plan') }}><Plus size={16} />New Plan</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {plans.map(p => (
          <div key={p.id} className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => setExpanded(expanded === p.id ? null : p.id)}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>{p.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                  Member: {p.member_detail?.full_name || p.member_detail?.username} &nbsp;|&nbsp;
                  <span className={`badge badge-${p.difficulty === 'beginner' ? 'success' : p.difficulty === 'intermediate' ? 'warning' : 'danger'}`}>{p.difficulty}</span>
                  &nbsp;|&nbsp; {p.duration_weeks} weeks
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button className="btn btn-sm btn-secondary" onClick={e => { e.stopPropagation(); setExForm({ ...EMPTY_EX, workout_plan: p.id }); setModal('exercise') }}>
                  <Plus size={13} /> Add Exercise
                </button>
                <button className="btn-icon" onClick={e => { e.stopPropagation(); deleteWorkoutPlan(p.id).then(load) }} style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button>
                {expanded === p.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>
            </div>

            {expanded === p.id && (
              <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                {DAYS.map(day => {
                  const dayExs = (p.exercises || []).filter(e => e.day_of_week === day)
                  if (!dayExs.length) return null
                  return (
                    <div key={day} style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-light)', textTransform: 'uppercase', marginBottom: 8 }}>{day}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {dayExs.map(ex => (
                          <div key={ex.id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 13, display: 'flex', gap: 8, alignItems: 'center' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{ex.name}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{ex.sets}×{ex.reps}</span>
                            <button onClick={() => deleteExercise(ex.id).then(load)} style={{ background: 'none', color: 'var(--danger)', fontSize: 16, padding: 0 }}>×</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
                {!(p.exercises || []).length && <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No exercises yet. Add some!</div>}
              </div>
            )}
          </div>
        ))}
        {plans.length === 0 && <div className="empty-state"><p>No workout plans created yet</p></div>}
      </div>

      {modal === 'plan' && (
        <Modal title="New Workout Plan" onClose={() => setModal(null)}>
          <form onSubmit={savePlan}>
            <div className="form-group"><label className="form-label">Member *</label>
              <select className="form-control" value={planForm.member} onChange={e => setPlanForm(p => ({ ...p, member: e.target.value }))} required>
                <option value="">Select Member</option>
                {members.map(a => <option key={a.id} value={a.member_detail?.id}>{a.member_detail?.full_name || a.member_detail?.username}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Title *</label><input className="form-control" value={planForm.title} onChange={e => setPlanForm(p => ({ ...p, title: e.target.value }))} required /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Difficulty</label>
                <select className="form-control" value={planForm.difficulty} onChange={e => setPlanForm(p => ({ ...p, difficulty: e.target.value }))}>
                  <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Duration (weeks)</label><input type="number" className="form-control" value={planForm.duration_weeks} onChange={e => setPlanForm(p => ({ ...p, duration_weeks: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" rows={2} value={planForm.description} onChange={e => setPlanForm(p => ({ ...p, description: e.target.value }))} /></div>
            <div className="form-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button><button type="submit" className="btn btn-primary">Create</button></div>
          </form>
        </Modal>
      )}

      {modal === 'exercise' && (
        <Modal title="Add Exercise" onClose={() => setModal(null)}>
          <form onSubmit={saveEx}>
            <div className="form-group"><label className="form-label">Exercise Name *</label><input className="form-control" value={exForm.name} onChange={e => setExForm(p => ({ ...p, name: e.target.value }))} required /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Sets</label><input type="number" className="form-control" value={exForm.sets} onChange={e => setExForm(p => ({ ...p, sets: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Reps</label><input type="number" className="form-control" value={exForm.reps} onChange={e => setExForm(p => ({ ...p, reps: e.target.value }))} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Day</label>
                <select className="form-control" value={exForm.day_of_week} onChange={e => setExForm(p => ({ ...p, day_of_week: e.target.value }))}>
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Rest (seconds)</label><input type="number" className="form-control" value={exForm.rest_seconds} onChange={e => setExForm(p => ({ ...p, rest_seconds: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Notes</label><input className="form-control" value={exForm.notes} onChange={e => setExForm(p => ({ ...p, notes: e.target.value }))} /></div>
            <div className="form-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button><button type="submit" className="btn btn-primary">Add</button></div>
          </form>
        </Modal>
      )}
    </div>
  )
}
