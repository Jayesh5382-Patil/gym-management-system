import { useEffect, useState } from 'react'
import { getPayments } from '../../api/services'

export default function PaymentsPage() {
  const [payments, setPayments] = useState([])
  const [filter, setFilter] = useState('')

  useEffect(() => { getPayments().then(r => setPayments(r.data.results || r.data)) }, [])

  const filtered = payments.filter(p => !filter || p.payment_method === filter)
  const total = filtered.filter(p => p.status === 'completed').reduce((s, p) => s + parseFloat(p.amount), 0)

  const methodColor = { upi: 'purple', card: 'info' }

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Payments</h1>
        <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent3)' }}>₹{total.toLocaleString()} collected</div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[{ v: '', l: 'All' }, { v: 'upi', l: 'UPI' }, { v: 'card', l: 'Card' }].map(({ v, l }) => (
          <button key={v} className={`btn btn-sm ${filter === v ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>

      <div className="table-wrapper">
        <table>
          <thead><tr><th>Member</th><th>Amount</th><th>Method</th><th>Status</th><th>Transaction ID</th><th>Date</th></tr></thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id}>
                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.user_detail?.full_name || p.user_detail?.username}</td>
                <td style={{ fontWeight: 700, color: 'var(--accent3)' }}>₹{Number(p.amount).toLocaleString()}</td>
                <td><span className={`badge badge-${methodColor[p.payment_method] || 'muted'}`}>{p.payment_method?.toUpperCase()}</span></td>
                <td><span className={`badge badge-${p.status === 'completed' ? 'success' : p.status === 'failed' ? 'danger' : 'warning'}`}>{p.status}</span></td>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{p.transaction_id || '—'}</td>
                <td>{new Date(p.payment_date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="empty-state"><p>No payments found</p></div>}
      </div>
    </div>
  )
}
