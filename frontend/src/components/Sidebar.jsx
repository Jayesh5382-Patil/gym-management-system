import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, LayoutDashboard, Users, CreditCard, Dumbbell, UserCheck, BarChart2, Calendar, TrendingUp, Salad, ClipboardList } from 'lucide-react'

const NAV = {
  admin: [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/admin' },
    { label: 'Members', icon: Users, to: '/admin/members' },
    { label: 'Trainers', icon: UserCheck, to: '/admin/trainers' },
    { label: 'Plans', icon: ClipboardList, to: '/admin/plans' },
    { label: 'Subscriptions', icon: CreditCard, to: '/admin/subscriptions' },
    { label: 'Payments', icon: BarChart2, to: '/admin/payments' },
    { label: 'Analytics', icon: TrendingUp, to: '/admin/analytics' },
  ],
  trainer: [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/trainer' },
    { label: 'My Members', icon: Users, to: '/trainer/members' },
    { label: 'Workout Plans', icon: Dumbbell, to: '/trainer/workouts' },
    { label: 'Diet Plans', icon: Salad, to: '/trainer/diet' },
    { label: 'Progress Tracking', icon: TrendingUp, to: '/trainer/progress' },
  ],
  member: [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/member' },
    { label: 'My Plan', icon: CreditCard, to: '/member/plan' },
    { label: 'Workout Schedule', icon: Dumbbell, to: '/member/workout' },
    { label: 'Diet Plan', icon: Salad, to: '/member/diet' },
    { label: 'Attendance', icon: Calendar, to: '/member/attendance' },
    { label: 'My Progress', icon: TrendingUp, to: '/member/progress' },
    { label: 'Payment', icon: BarChart2, to: '/member/payment' },
  ],
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const items = NAV[user?.role] || []

  const initials = (user?.full_name || user?.username || 'U')
    .split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🏋️</div>
        <div className="sidebar-logo-text">
          <h2>GymPro</h2>
          <span>Management System</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {items.map(({ label, icon: Icon, to }) => {
          const isActive = to === `/${user?.role}`
            ? location.pathname === to
            : location.pathname.startsWith(to)
          return (
            <NavLink key={to} to={to} className={`nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={18} />
              {label}
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="name">{user?.full_name || user?.username}</div>
            <div className="role">{user?.role}</div>
          </div>
          <button className="logout-btn" onClick={logout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
