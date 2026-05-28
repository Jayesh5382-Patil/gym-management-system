import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const DEMO = [
  { label: 'Admin', username: 'admin', password: 'admin123' },
  { label: 'Trainer (Raj)', username: 'trainer_raj', password: 'trainer123' },
  { label: 'Member (Amit)', username: 'member_amit', password: 'member123' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(form)
      toast.success(`Welcome back, ${user.full_name || user.username}!`)
      navigate(`/${user.role}`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (cred) => setForm({ username: cred.username, password: cred.password })

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">🏋️</div>
          <h1>GymPro</h1>
          <p>Gym Management System</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className="form-control"
              placeholder="Enter username"
              value={form.username}
              onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter password"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              required
            />
          </div>
          <button className="login-btn" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="login-demo">
          <h4>Quick Demo Access</h4>
          {DEMO.map(d => (
            <div key={d.label} className="demo-cred" onClick={() => fillDemo(d)}>
              {d.label}: <span>{d.username} / {d.password}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
