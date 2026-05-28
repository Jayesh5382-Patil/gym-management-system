import { useEffect, useState } from 'react'
import { getMyMembers } from '../../api/services'

export default function TrainerMembersPage() {
  const [members, setMembers] = useState([])
  useEffect(() => { getMyMembers().then(r => setMembers(Array.isArray(r.data) ? r.data : [])).catch(() => {}) }, [])
  return (
    <div className="page-content">
      <div className="section-header"><h1 className="section-title">My Members</h1></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {members.map(a => {
          const m = a.member_detail
          return (
            <div key={a.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="user-avatar" style={{ width: 52, height: 52, fontSize: 20 }}>
                  {(m?.full_name || m?.username || 'M').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>{m?.full_name || m?.username}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m?.email}</div>
                </div>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '10px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                📞 {m?.phone || 'No phone'} &nbsp;|&nbsp; Assigned: {a.assigned_date}
              </div>
              {a.notes && <div style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>"{a.notes}"</div>}
            </div>
          )
        })}
        {members.length === 0 && <div className="empty-state"><p>No members assigned</p></div>}
      </div>
    </div>
  )
}
