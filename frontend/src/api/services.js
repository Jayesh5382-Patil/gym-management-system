import api from './axios'

// Auth
export const login = (data) => api.post('/auth/login/', data)
export const register = (data) => api.post('/auth/register/', data)
export const getMe = () => api.get('/auth/me/')
export const updateMe = (data) => api.patch('/auth/me/', data)
export const getAdminStats = () => api.get('/auth/admin/stats/')

// Users (Admin)
export const getUsers = (params) => api.get('/auth/users/', { params })
export const getUser = (id) => api.get(`/auth/users/${id}/`)
export const createUser = (data) => api.post('/auth/users/', data)
export const updateUser = (id, data) => api.patch(`/auth/users/${id}/`, data)
export const deleteUser = (id) => api.delete(`/auth/users/${id}/`)

// Plans
export const getPlans = () => api.get('/plans/')
export const getPlan = (id) => api.get(`/plans/${id}/`)
export const createPlan = (data) => api.post('/plans/', data)
export const updatePlan = (id, data) => api.patch(`/plans/${id}/`, data)
export const deletePlan = (id) => api.delete(`/plans/${id}/`)

// Subscriptions
export const getSubscriptions = (params) => api.get('/subscriptions/', { params })
export const getMySubscription = () => api.get('/subscriptions/my/')
export const createSubscription = (data) => api.post('/subscriptions/', data)
export const updateSubscription = (id, data) => api.patch(`/subscriptions/${id}/`, data)

// Trainers
export const getTrainerProfiles = () => api.get('/trainers/profiles/')
export const createTrainerProfile = (data) => api.post('/trainers/profiles/', data)
export const updateTrainerProfile = (id, data) => api.patch(`/trainers/profiles/${id}/`, data)
export const getAssignments = () => api.get('/trainers/assignments/')
export const createAssignment = (data) => api.post('/trainers/assignments/', data)
export const deleteAssignment = (id) => api.delete(`/trainers/assignments/${id}/`)
export const getMyTrainer = () => api.get('/trainers/my-trainer/')
export const getMyMembers = () => api.get('/trainers/my-members/')

// Workouts
export const getWorkoutPlans = () => api.get('/workouts/plans/')
export const createWorkoutPlan = (data) => api.post('/workouts/plans/', data)
export const updateWorkoutPlan = (id, data) => api.patch(`/workouts/plans/${id}/`, data)
export const deleteWorkoutPlan = (id) => api.delete(`/workouts/plans/${id}/`)
export const createExercise = (data) => api.post('/workouts/exercises/', data)
export const deleteExercise = (id) => api.delete(`/workouts/exercises/${id}/`)
export const getDietPlans = () => api.get('/workouts/diet/')
export const createDietPlan = (data) => api.post('/workouts/diet/', data)
export const updateDietPlan = (id, data) => api.patch(`/workouts/diet/${id}/`, data)

// Payments
export const getPayments = (params) => api.get('/payments/', { params })
export const createPayment = (data) => api.post('/payments/', data)
export const getRevenueReport = () => api.get('/payments/revenue-report/')

// Attendance
export const getAttendance = (params) => api.get('/attendance/', { params })
export const getMyAttendance = () => api.get('/attendance/my/')
export const markAttendance = () => api.post('/attendance/checkin/')

// Progress
export const getProgress = (params) => api.get('/progress/', { params })
export const createProgress = (data) => {
  const formData = new FormData()
  Object.entries(data).forEach(([k, v]) => { if (v !== null && v !== undefined) formData.append(k, v) })
  return api.post('/progress/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
}
