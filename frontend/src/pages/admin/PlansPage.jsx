import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, Search } from 'lucide-react'
import { getPlans, createPlan, updatePlan, deletePlan } from '../../api/services'
import Modal from '../../components/Modal'
import toast from 'react-hot-toast'

const EMPTY = { name: '', plan_type: 'monthly', price: '', duration_days: 30, description: '', features: [], is_active: true }

export default function PlansPage() {
  const [plans, setPlans] = useState([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [featureInput, setFeatureInput] = useState('')
  const [loading, setLoading] = useState(false)

  const load = () => getPlans().then(r => setPlans(r.data.results || r.data))
  useEffect(() => { load() }, [])

  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal(true) }
  const openEdit = (p) => { setForm(p); setEditing(p); setModal(true) }
  const close = () => { setModal(false); setEditing(null) }

  const addFeature = () => {
    if (featureInput.trim()) {
      setForm(p => ({ ...p, features: [...(p.features || []), featureInput.trim()] }))
      setFeatureInput('')
    }
  }
  const removeFeature = (i) => setForm(p => ({ ...p, features: p.features.filter((_, idx) => idx !== i) }))

  const save = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      if (editing) await updatePlan(editing.id, form)
      else await createPlan(form)
      toast.success(editing ? 'Plan updated!' : 'Plan created!')
      close(); load()
    } catch (err) {
      toast.error(Object.values(err.response?.data || { e: 'Error' }).flat().join(' '))
    } finally { setLoading(false) }
  }

  const remove = async (id) => {
    if (!confirm('Delete this plan?')) return
    await deletePlan(id); toast.success('Plan deleted'); load()
  }

  const typeColor = { monthly: 'purple', yearly: 'green', premium: 'orange' }

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Membership Plans</h1>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} />Add Plan</button>
      </div>

      <div className="plans-grid">
        {plans.map(p => (
          <div key={p.id} className={`plan-card ${p.plan_type}`}>
            <span className={`plan-type-badge badge-${typeColor[p.plan_type] || 'purple'}`} style={{ background: 'rgba(108,99,255,0.15)', color: 'var(--accent-light)' }}>{p.plan_type}</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{p.name}</div>
                <div className="plan-price">₹{Number(p.price).toLocaleString()} <span>/{p.duration_days}d</span></div>
              </div>
              <span className={`badge badge-${p.is_active ? 'success' : 'danger'}`}>{p.is_active ? 'Active' : 'Off'}</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '12px 0' }}>{p.description}</p>
            <ul className="plan-features">
              {(p.features || []).map((f, i) => <li key={i}>{f}</li>)}
            </ul>
            <div className="plan-actions">
              <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}><Edit2 size={13} /> Edit</button>
              <button className="btn btn-danger btn-sm" onClick={() => remove(p.id)}><Trash2 size={13} /> Delete</button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Plan' : 'New Plan'} onClose={close}>
          <form onSubmit={save}>
            <div className="form-group">
              <label className="form-label">Plan Name *</label>
              <input className="form-control" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Type *</label>
                <select className="form-control" value={form.plan_type} onChange={e => setForm(p => ({ ...p, plan_type: e.target.value }))}>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input type="number" className="form-control" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Duration (days) *</label>
              <input type="number" className="form-control" value={form.duration_days} onChange={e => setForm(p => ({ ...p, duration_days: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Features</label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <input className="form-control" placeholder="Add a feature..." value={featureInput} onChange={e => setFeatureInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addFeature())} />
                <button type="button" className="btn btn-secondary btn-sm" onClick={addFeature}><Plus size={14} /></button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(form.features || []).map((f, i) => (
                  <span key={i} style={{ background: 'rgba(108,99,255,0.15)', color: 'var(--accent-light)', padding: '4px 10px', borderRadius: 20, fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {f} <button type="button" onClick={() => removeFeature(i)} style={{ background: 'none', color: 'inherit', fontSize: 14, lineHeight: 1, padding: 0 }}>×</button>
                  </span>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={form.is_active} onChange={e => setForm(p => ({ ...p, is_active: e.target.value === 'true' }))}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Plan'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
