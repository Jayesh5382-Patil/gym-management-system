import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { getSubscriptions, createSubscription, updateSubscription, getUsers, getPlans } from '../../api/services'
import Modal from '../../components/Modal'
import toast from 'react-hot-toast'

export default function SubscriptionsPage() {
  const [subs, setSubs] = useState([])
  const [members, setMembers] = useState([])
  const [plans, setPlans] = useState([])
  const [modal, setModal] = useState(false)
  const [filter, setFilter] = useState('')
  const [form, setForm] = useState({ user: '', plan: '', start_date: '', expiry_date: '', status: 'active' })

  const load = async () => {
    const [s, m, p] = await Promise.all([getSubscriptions(), getUsers({ role: 'member' }), getPlans()])
    setSubs(s.data.results || s.data)
    setMembers(m.data.results || m.data)
    setPlans(p.data.results || p.data)
  }
  useEffect(() => { load() }, [])

  const save = async (e) => {
    e.preventDefault()
    try {
      await createSubscription(form)
      toast.success('Subscription created!'); setModal(false); load()
    } catch (err) {
      toast.error(Object.values(err.response?.data || { e: 'Error' }).flat().join(' '))
    }
  }

  const filtered = subs.filter(s => !filter || s.status === filter)

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Subscriptions</h1>
        <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={16} />New Subscription</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['', 'active', 'expired', 'cancelled'].map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(s)}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="table-wrapper">
        <table>
          <thead><tr><th>Member</th><th>Plan</th><th>Start</th><th>Expiry</th><th>Days Left</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id}>
                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.user_detail?.full_name || s.user_detail?.username}</td>
                <td>{s.plan_detail?.name}</td>
                <td>{s.start_date}</td>
                <td>{s.expiry_date}</td>
                <td>
                  <span style={{ color: s.days_remaining > 7 ? 'var(--accent3)' : s.days_remaining > 0 ? 'var(--warning)' : 'var(--danger)', fontWeight: 700 }}>
                    {s.days_remaining}d
                  </span>
                </td>
                <td><span className={`badge badge-${s.status === 'active' ? 'success' : s.status === 'expired' ? 'danger' : 'warning'}`}>{s.status}</span></td>
                <td>
                  {s.status === 'expired' && (
                    <button className="btn btn-sm btn-primary" onClick={async () => {
                      const plan = plans.find(p => p.id === s.plan)
                      if (!plan) return
                      const today = new Date().toISOString().split('T')[0]
                      const exp = new Date(Date.now() + plan.duration_days * 86400000).toISOString().split('T')[0]
                      await updateSubscription(s.id, { status: 'active', start_date: today, expiry_date: exp })
                      toast.success('Renewed!'); load()
                    }}>Renew</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="empty-state"><p>No subscriptions found</p></div>}
      </div>

      {modal && (
        <Modal title="New Subscription" onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <div className="form-group"><label className="form-label">Member *</label>
              <select className="form-control" value={form.user} onChange={e => setForm(p => ({ ...p, user: e.target.value }))} required>
                <option value="">Select Member</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.full_name || m.username}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Plan *</label>
              <select className="form-control" value={form.plan} onChange={e => {
                const plan = plans.find(p => p.id === parseInt(e.target.value))
                const today = new Date().toISOString().split('T')[0]
                const exp = plan ? new Date(Date.now() + plan.duration_days * 86400000).toISOString().split('T')[0] : ''
                setForm(p => ({ ...p, plan: e.target.value, start_date: today, expiry_date: exp }))
              }} required>
                <option value="">Select Plan</option>
                {plans.map(p => <option key={p.id} value={p.id}>{p.name} - ₹{p.price}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Start Date *</label><input type="date" className="form-control" value={form.start_date} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))} required /></div>
              <div className="form-group"><label className="form-label">Expiry Date *</label><input type="date" className="form-control" value={form.expiry_date} onChange={e => setForm(p => ({ ...p, expiry_date: e.target.value }))} required /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
