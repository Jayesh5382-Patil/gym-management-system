import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, Search } from 'lucide-react'
import { getUsers, createUser, updateUser, deleteUser, getTrainerProfiles, createTrainerProfile, updateTrainerProfile, getAssignments, createAssignment, deleteAssignment } from '../../api/services'
import Modal from '../../components/Modal'
import toast from 'react-hot-toast'

const EMPTY_USER = { username: '', email: '', first_name: '', last_name: '', phone: '', role: 'trainer', password: '' }
const EMPTY_PROFILE = { specialization: 'general', experience_years: 0, bio: '', certification: '' }

export default function TrainersPage() {
  const [trainers, setTrainers] = useState([])
  const [profiles, setProfiles] = useState([])
  const [assignments, setAssignments] = useState([])
  const [members, setMembers] = useState([])
  const [modal, setModal] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ ...EMPTY_USER, ...EMPTY_PROFILE })
  const [assignForm, setAssignForm] = useState({ trainer: '', member: '' })
  const [search, setSearch] = useState('')

  const load = async () => {
    const [t, p, a, m] = await Promise.all([
      getUsers({ role: 'trainer' }),
      getTrainerProfiles(),
      getAssignments(),
      getUsers({ role: 'member' }),
    ])
    setTrainers(t.data.results || t.data)
    setProfiles(p.data.results || p.data)
    setAssignments(a.data.results || a.data)
    setMembers(m.data.results || m.data)
  }
  useEffect(() => { load() }, [])

  const save = async (e) => {
    e.preventDefault()
    try {
      const userPayload = { username: form.username, email: form.email, first_name: form.first_name, last_name: form.last_name, phone: form.phone, role: 'trainer', password: form.password || undefined }
      if (editing) {
        await updateUser(editing.id, userPayload)
        const profile = profiles.find(p => p.user === editing.id)
        if (profile) await updateTrainerProfile(profile.id, { specialization: form.specialization, experience_years: form.experience_years, bio: form.bio, certification: form.certification })
      } else {
        const { data: newUser } = await createUser(userPayload)
        await createTrainerProfile({ user: newUser.id, specialization: form.specialization, experience_years: form.experience_years, bio: form.bio, certification: form.certification })
      }
      toast.success(editing ? 'Trainer updated!' : 'Trainer created!')
      setModal(null); setEditing(null); load()
    } catch (err) {
      toast.error(Object.values(err.response?.data || { e: 'Error' }).flat().join(' '))
    }
  }

  const saveAssign = async (e) => {
    e.preventDefault()
    try {
      await createAssignment(assignForm)
      toast.success('Trainer assigned!'); setModal(null); load()
    } catch (err) {
      toast.error('Assignment failed or already exists')
    }
  }

  const removeTrainer = async (id) => {
    if (!confirm('Delete this trainer?')) return
    await deleteUser(id); toast.success('Deleted'); load()
  }

  const removeAssign = async (id) => {
    await deleteAssignment(id); toast.success('Assignment removed'); load()
  }

  const filtered = trainers.filter(t => `${t.username} ${t.full_name} ${t.email}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Trainers</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={() => { setAssignForm({ trainer: '', member: '' }); setModal('assign') }}>Assign Trainer</button>
          <button className="btn btn-primary" onClick={() => { setForm({ ...EMPTY_USER, ...EMPTY_PROFILE }); setEditing(null); setModal('form') }}><Plus size={16} />Add Trainer</button>
        </div>
      </div>

      <div className="table-wrapper" style={{ marginBottom: 24 }}>
        <div className="table-header">
          <span className="table-title">{filtered.length} Trainers</span>
          <div className="search-box"><Search size={15} /><input className="form-control" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        </div>
        <table>
          <thead><tr><th>Name</th><th>Specialization</th><th>Experience</th><th>Email</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(t => {
              const profile = profiles.find(p => p.user === t.id)
              return (
                <tr key={t.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.full_name || t.username}</td>
                  <td><span className="badge badge-info">{profile?.specialization || '—'}</span></td>
                  <td>{profile?.experience_years ? `${profile.experience_years} yrs` : '—'}</td>
                  <td>{t.email}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-icon" onClick={() => { setForm({ ...t, ...profile }); setEditing(t); setModal('form') }}><Edit2 size={14} /></button>
                      <button className="btn-icon" onClick={() => removeTrainer(t.id)} style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="table-wrapper">
        <div className="table-header"><span className="table-title">Current Assignments</span></div>
        <table>
          <thead><tr><th>Trainer</th><th>Member</th><th>Date</th><th>Action</th></tr></thead>
          <tbody>
            {assignments.map(a => (
              <tr key={a.id}>
                <td>{a.trainer_detail?.full_name || '—'}</td>
                <td>{a.member_detail?.full_name || '—'}</td>
                <td>{a.assigned_date}</td>
                <td><button className="btn-icon" onClick={() => removeAssign(a.id)} style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === 'form' && (
        <Modal title={editing ? 'Edit Trainer' : 'Add Trainer'} onClose={() => setModal(null)}>
          <form onSubmit={save}>
            <div className="form-row">
              <div className="form-group"><label className="form-label">First Name</label><input className="form-control" value={form.first_name || ''} onChange={e => setForm(p => ({ ...p, first_name: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Last Name</label><input className="form-control" value={form.last_name || ''} onChange={e => setForm(p => ({ ...p, last_name: e.target.value }))} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Username *</label><input className="form-control" value={form.username || ''} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} required /></div>
              <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={form.phone || ''} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-control" value={form.email || ''} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">{editing ? 'New Password (leave blank to keep)' : 'Password *'}</label><input type="password" className="form-control" value={form.password || ''} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required={!editing} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Specialization</label>
                <select className="form-control" value={form.specialization || 'general'} onChange={e => setForm(p => ({ ...p, specialization: e.target.value }))}>
                  {['strength', 'cardio', 'yoga', 'crossfit', 'nutrition', 'general'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Experience (years)</label><input type="number" className="form-control" value={form.experience_years || 0} onChange={e => setForm(p => ({ ...p, experience_years: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Bio</label><textarea className="form-control" rows={2} value={form.bio || ''} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} /></div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'assign' && (
        <Modal title="Assign Trainer to Member" onClose={() => setModal(null)}>
          <form onSubmit={saveAssign}>
            <div className="form-group"><label className="form-label">Trainer *</label>
              <select className="form-control" value={assignForm.trainer} onChange={e => setAssignForm(p => ({ ...p, trainer: e.target.value }))} required>
                <option value="">Select Trainer</option>
                {trainers.map(t => <option key={t.id} value={t.id}>{t.full_name || t.username}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Member *</label>
              <select className="form-control" value={assignForm.member} onChange={e => setAssignForm(p => ({ ...p, member: e.target.value }))} required>
                <option value="">Select Member</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.full_name || m.username}</option>)}
              </select>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Assign</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
