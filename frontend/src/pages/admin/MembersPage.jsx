import { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, UserPlus } from 'lucide-react'
import { getUsers, createUser, updateUser, deleteUser } from '../../api/services'
import Modal from '../../components/Modal'
import toast from 'react-hot-toast'

const EMPTY = { username: '', email: '', first_name: '', last_name: '', phone: '', role: 'member', password: '', is_active: true }

export default function MembersPage() {
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null) // null | 'add' | 'edit'
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(false)

  const load = () => getUsers({ role: 'member' }).then(r => setMembers(r.data.results || r.data))

  useEffect(() => { load() }, [])

  const openAdd = () => { setForm(EMPTY); setEditing(null); setModal('form') }
  const openEdit = (m) => { setForm({ ...m, password: '' }); setEditing(m); setModal('form') }
  const close = () => { setModal(null); setEditing(null) }

  const save = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      const payload = { ...form }
      if (!payload.password) delete payload.password
      if (editing) await updateUser(editing.id, payload)
      else await createUser(payload)
      toast.success(editing ? 'Member updated!' : 'Member created!')
      close(); load()
    } catch (err) {
      toast.error(Object.values(err.response?.data || { e: 'Error' }).flat().join(' '))
    } finally { setLoading(false) }
  }

  const remove = async (id) => {
    if (!confirm('Delete this member?')) return
    await deleteUser(id); toast.success('Deleted'); load()
  }

  const filtered = members.filter(m =>
    `${m.username} ${m.email} ${m.full_name}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Members</h1>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} />Add Member</button>
      </div>

      <div className="table-wrapper">
        <div className="table-header">
          <span className="table-title">{filtered.length} Members</span>
          <div className="search-box">
            <Search size={15} />
            <input className="form-control" placeholder="Search members..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <table>
          <thead>
            <tr><th>Name</th><th>Username</th><th>Email</th><th>Phone</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id}>
                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{m.full_name || m.username}</td>
                <td>@{m.username}</td>
                <td>{m.email}</td>
                <td>{m.phone || '—'}</td>
                <td><span className={`badge badge-${m.is_active ? 'success' : 'danger'}`}>{m.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-icon" onClick={() => openEdit(m)}><Edit2 size={14} /></button>
                    <button className="btn-icon" onClick={() => remove(m.id)} style={{ color: 'var(--danger)' }}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="empty-state"><UserPlus size={40} /><p>No members found</p></div>}
      </div>

      {modal === 'form' && (
        <Modal title={editing ? 'Edit Member' : 'Add Member'} onClose={close}>
          <form onSubmit={save}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input className="form-control" value={form.first_name} onChange={e => setForm(p => ({ ...p, first_name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input className="form-control" value={form.last_name} onChange={e => setForm(p => ({ ...p, last_name: e.target.value }))} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Username *</label>
                <input className="form-control" value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-control" value={form.phone || ''} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">{editing ? 'New Password (leave blank to keep)' : 'Password *'}</label>
              <input type="password" className="form-control" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required={!editing} />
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
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
