import { useEffect, useState } from 'react'
import { getMyAttendance, markAttendance } from '../../api/services'
import { CheckCircle, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MemberAttendancePage() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)

  const load = () => getMyAttendance().then(r => setRecords(r.data)).catch(() => {})
  useEffect(() => { load() }, [])

  const today = new Date().toISOString().split('T')[0]
  const checkedIn = records.some(r => r.date === today && r.is_present)
  const presentCount = records.filter(r => r.is_present).length

  const handleCheckin = async () => {
    setLoading(true)
    try {
      await markAttendance()
      toast.success('Checked in successfully! 💪')
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Already checked in today')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-content">
      <div className="section-header">
        <h1 className="section-title">Attendance</h1>
        <button className="btn btn-success" onClick={handleCheckin} disabled={checkedIn || loading}>
          <CheckCircle size={16} /> {checkedIn ? 'Checked In Today ✓' : loading ? 'Checking in...' : 'Check In Now'}
        </button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 28 }}>
        <div className="stat-card green"><div className="stat-value">{presentCount}</div><div className="stat-label">Days Present</div></div>
        <div className="stat-card red"><div className="stat-value">{records.length - presentCount}</div><div className="stat-label">Days Absent</div></div>
        <div className="stat-card purple"><div className="stat-value">{records.length ? Math.round((presentCount / records.length) * 100) : 0}%</div><div className="stat-label">Attendance Rate</div></div>
      </div>

      <div className="table-wrapper">
        <div className="table-header"><span className="table-title">Last 30 Days</span></div>
        <table>
          <thead><tr><th>Date</th><th>Status</th><th>Check-in Time</th><th>Notes</th></tr></thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 600 }}>{r.date} {r.date === today && <span className="badge badge-info" style={{ marginLeft: 8 }}>Today</span>}</td>
                <td><span className={`badge badge-${r.is_present ? 'success' : 'danger'}`}>{r.is_present ? 'Present' : 'Absent'}</span></td>
                <td>{r.check_in_time || '—'}</td>
                <td style={{ color: 'var(--text-muted)' }}>{r.notes || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {records.length === 0 && <div className="empty-state"><Calendar size={40} /><p>No attendance records yet</p></div>}
      </div>
    </div>
  )
}
