import { Routes, Route } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import TrainerHome from './TrainerHome'
import TrainerMembersPage from './TrainerMembersPage'
import TrainerWorkoutsPage from './TrainerWorkoutsPage'
import TrainerDietPage from './TrainerDietPage'
import TrainerProgressPage from './TrainerProgressPage'

export default function TrainerDashboard() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route index element={<TrainerHome />} />
          <Route path="members" element={<TrainerMembersPage />} />
          <Route path="workouts" element={<TrainerWorkoutsPage />} />
          <Route path="diet" element={<TrainerDietPage />} />
          <Route path="progress" element={<TrainerProgressPage />} />
        </Routes>
      </div>
    </div>
  )
}
