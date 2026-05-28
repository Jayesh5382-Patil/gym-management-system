import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import TrainerDashboard from './pages/trainer/TrainerDashboard'
import MemberDashboard from './pages/member/MemberDashboard'
import './index.css'

function RoleRoute({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading"><div className="spinner" /><span>Loading...</span></div>
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to={`/${user.role}`} replace />
  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading"><div className="spinner" /><span>Loading...</span></div>
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <LoginPage />} />
      <Route path="/admin/*" element={<RoleRoute role="admin"><AdminDashboard /></RoleRoute>} />
      <Route path="/trainer/*" element={<RoleRoute role="trainer"><TrainerDashboard /></RoleRoute>} />
      <Route path="/member/*" element={<RoleRoute role="member"><MemberDashboard /></RoleRoute>} />
      <Route path="*" element={<Navigate to={user ? `/${user.role}` : '/login'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1a1a2e', color: '#f0f0ff', border: '1px solid #2a2a40' },
          success: { iconTheme: { primary: '#43e97b', secondary: '#0a0a0f' } },
          error: { iconTheme: { primary: '#f64f59', secondary: '#0a0a0f' } },
        }} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
