import { Routes, Route } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import AdminHome from './AdminHome'
import MembersPage from './MembersPage'
import TrainersPage from './TrainersPage'
import PlansPage from './PlansPage'
import SubscriptionsPage from './SubscriptionsPage'
import PaymentsPage from './PaymentsPage'
import AnalyticsPage from './AnalyticsPage'

export default function AdminDashboard() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route index element={<AdminHome />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="trainers" element={<TrainersPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="subscriptions" element={<SubscriptionsPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
        </Routes>
      </div>
    </div>
  )
}
