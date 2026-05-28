import { useEffect, useState } from 'react'
import { getProgress, createProgress } from '../../api/services'
import { Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend, Filler } from 'chart.js'
import { Plus, TrendingDown } from 'lucide-react'
import Modal from '../../components/Modal'
import toast from 'react-hot-toast'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend, Filler)

const EMPTY = { date: new Date().toISOString().split('T')[0], weight_kg: '', body_fat_percentage: '', muscle_mass_kg: '', notes: '', photo: null }

export default function MemberProgressPage() {
  const [records, setRecords] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(false)

  const load = () => getProgress().then(r => setRecords(r.data.results || r.data)).catch(() => {})
  useEffect(() => { load() }, [])

  const save = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      const payload = { ...form }
      if (!payload.weight_kg) delete payload.weight_kg
      if (!payload.body_fat_percentage) delete payload.body_fat_percentage
      if (!payload.muscle_mass_kg) delete payload.muscle_mass_kg
      await createProgress(payload)
      toast.success('Progress logged!'); setModal(false); load()
    } catch (err) {
      toast.error(Object.values(err.response?.data || { e: 'Error' }).flat().join(' '))
    } finally { setLoading(false) }
  }

  const sorted = [...records].sort((a, b) => new Date(a.date) - new Date(b.date))
  const chartData = {
    labels: sorted.map(r => r.date),
    datasets: [
      { label: 'Weight (kg)', data: sorted.map(r => r.weight_kg), borderColor: '#6c63ff', backgroundColor: 'rgba(108,99,255,0.1)', tension: 0.4, fill: true, pointRadius: 5 },
      { label: 'Body Fat (%)', data: sorted.map(r => r.body_fat_percentage), borderColor: '#f64f59', backgroundColor: 'rgba(246,79,89,0.05)', tension: 0.4, fill: true, pointRadius: 5 },
    ]
  }
  const opts = { responsive: true, plugins: { legend: { labels: { color: '#9090b0' } } }, scales: { x: { ticks: { color: '#9090b0' }, grid: { color: '#2a2a40' } }, y: { ticks: { color: '#9090b0' }, grid: { color: '#2a2a40' } } } }

  const latest = records[0]
  const prev = records[1]
  const weightChange = latest && prev ? (parseFloat(latest.weight_kg) - parseFloat(prev.weight_kg)).toFixed(1) : null

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">My Progress</h1>
        <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setModal(true) }}><Plus size={16} />Log Progress</button>
      </div>

      {latest && (
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
          <div className="stat-card purple"><div className="stat-value">{latest.weight_kg || '—'}<span style={{ fontSize: 14 }}>kg</span></div><div className="stat-label">Current Weight</div>
            {weightChange && <div style={{ fontSize: 12, marginTop: 6, color: weightChange < 0 ? 'var(--accent3)' : 'var(--accent2)' }}>{weightChange > 0 ? '+' : ''}{weightChange} kg</div>}
          </div>
          <div className="stat-card red"><div className="stat-value">{latest.body_fat_percentage || '—'}<span style={{ fontSize: 14 }}>%</span></div><div className="stat-label">Body Fat</div></div>
          <div className="stat-card green"><div className="stat-value">{latest.muscle_mass_kg || '—'}<span style={{ fontSize: 14 }}>kg</span></div><div className="stat-label">Muscle Mass</div></div>
          <div className="stat-card orange"><div className="stat-value">{records.length}</div><div className="stat-label">Total Logs</div></div>
        </div>
      )}

      {sorted.length > 1 && (
        <div className="chart-card" style={{ marginBottom: 24 }}>
          <div className="chart-title">Progress Chart</div>
          <Line data={chartData} options={opts} />
        </div>
      )}

      <div className="table-wrapper">
        <div className="table-header"><span className="table-title">Progress History</span></div>
        <table>
          <thead><tr><th>Date</th><th>Weight (kg)</th><th>Body Fat (%)</th><th>Muscle (kg)</th><th>Notes</th></tr></thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 600 }}>{r.date}</td>
                <td style={{ color: 'var(--accent-light)', fontWeight: 700 }}>{r.weight_kg || '—'}</td>
                <td style={{ color: 'var(--accent2)' }}>{r.body_fat_percentage ? `${r.body_fat_percentage}%` : '—'}</td>
                <td style={{ color: 'var(--accent3)' }}>{r.muscle_mass_kg || '—'}</td>
                <td style={{ color: 'var(--text-muted)' }}>{r.notes || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {records.length === 0 && <div className="empty-state"><TrendingDown size={40} /><p>No progress logged yet. Start tracking!</p></div>}
      </div>

      {modal && (
        <Modal title="Log Progress" onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <div className="form-group"><label className="form-label">Date *</label><input type="date" className="form-control" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Weight (kg)</label><input type="number" step="0.1" className="form-control" value={form.weight_kg} onChange={e => setForm(p => ({ ...p, weight_kg: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">Body Fat (%)</label><input type="number" step="0.1" className="form-control" value={form.body_fat_percentage} onChange={e => setForm(p => ({ ...p, body_fat_percentage: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Muscle Mass (kg)</label><input type="number" step="0.1" className="form-control" value={form.muscle_mass_kg} onChange={e => setForm(p => ({ ...p, muscle_mass_kg: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Progress Photo</label><input type="file" accept="image/*" className="form-control" onChange={e => setForm(p => ({ ...p, photo: e.target.files[0] }))} /></div>
            <div className="form-group"><label className="form-label">Notes</label><textarea className="form-control" rows={3} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} /></div>
            <div className="form-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Log Progress'}</button></div>
          </form>
        </Modal>
      )}
    </div>
  )
}
