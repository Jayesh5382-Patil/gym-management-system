import { Routes, Route } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import MemberHome from './MemberHome'
import MemberPlanPage from './MemberPlanPage'
import MemberWorkoutPage from './MemberWorkoutPage'
import MemberDietPage from './MemberDietPage'
import MemberAttendancePage from './MemberAttendancePage'
import MemberProgressPage from './MemberProgressPage'
import MemberPaymentPage from './MemberPaymentPage'

export default function MemberDashboard() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route index element={<MemberHome />} />
          <Route path="plan" element={<MemberPlanPage />} />
          <Route path="workout" element={<MemberWorkoutPage />} />
          <Route path="diet" element={<MemberDietPage />} />
          <Route path="attendance" element={<MemberAttendancePage />} />
          <Route path="progress" element={<MemberProgressPage />} />
          <Route path="payment" element={<MemberPaymentPage />} />
        </Routes>
      </div>
    </div>
  )
}
