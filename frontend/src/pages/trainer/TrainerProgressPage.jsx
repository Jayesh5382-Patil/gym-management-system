import { useEffect, useState } from 'react'
import { getProgress, getMyMembers } from '../../api/services'
import { Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend)

export default function TrainerProgressPage() {
  const [members, setMembers] = useState([])
  const [selected, setSelected] = useState('')
  const [records, setRecords] = useState([])

  useEffect(() => {
    getMyMembers().then(r => {
      const m = Array.isArray(r.data) ? r.data : []
      setMembers(m)
      if (m.length > 0) setSelected(m[0].member_detail?.id)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (selected) getProgress({ user_id: selected }).then(r => setRecords(r.data.results || r.data)).catch(() => {})
  }, [selected])

  const sorted = [...records].sort((a, b) => new Date(a.date) - new Date(b.date))
  const chartData = {
    labels: sorted.map(r => r.date),
    datasets: [
      { label: 'Weight (kg)', data: sorted.map(r => r.weight_kg), borderColor: '#6c63ff', backgroundColor: 'rgba(108,99,255,0.1)', tension: 0.4, fill: true },
      { label: 'Body Fat (%)', data: sorted.map(r => r.body_fat_percentage), borderColor: '#f64f59', backgroundColor: 'rgba(246,79,89,0.1)', tension: 0.4, fill: true },
    ]
  }
  const opts = { responsive: true, plugins: { legend: { labels: { color: '#9090b0' } } }, scales: { x: { ticks: { color: '#9090b0' }, grid: { color: '#2a2a40' } }, y: { ticks: { color: '#9090b0' }, grid: { color: '#2a2a40' } } } }

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Member Progress</h1>
        <select className="form-control" style={{ width: 200 }} value={selected} onChange={e => setSelected(e.target.value)}>
          {members.map(a => <option key={a.id} value={a.member_detail?.id}>{a.member_detail?.full_name || a.member_detail?.username}</option>)}
        </select>
      </div>
      {records.length > 0 ? (
        <>
          <div className="chart-card" style={{ marginBottom: 20 }}>
            <div className="chart-title">Progress Chart</div>
            <Line data={chartData} options={opts} />
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Date</th><th>Weight</th><th>Body Fat</th><th>Notes</th></tr></thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-light)' }}>{r.weight_kg ? `${r.weight_kg} kg` : '—'}</td>
                    <td style={{ color: 'var(--accent2)' }}>{r.body_fat_percentage ? `${r.body_fat_percentage}%` : '—'}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{r.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : <div className="empty-state"><p>No progress records found for this member</p></div>}
    </div>
  )
}
