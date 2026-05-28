# 🏋️ GymPro – Gym Management System

A full-stack gym management system built with **Django REST Framework** (backend) and **React.js** (frontend) featuring role-based dashboards for Admin, Trainer, and Member users.

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+

### Option 1: One-Click Start (Windows)
```bash
# Double-click start.bat in the root directory
start.bat
```

### Option 2: Manual Start

**Backend:**
```bash
cd backend
venv\Scripts\activate
python manage.py runserver 8000
```

**Frontend:**
```bash
cd frontend
npm run dev
```

### Access
| Service   | URL                          |
|-----------|------------------------------|
| Frontend  | http://localhost:5173         |
| Backend   | http://localhost:8000         |
| Django Admin | http://localhost:8000/admin/ |

---

## 🔐 Demo Credentials

| Role    | Username       | Password     |
|---------|----------------|--------------|
| Admin   | admin          | admin123     |
| Trainer | trainer_raj    | trainer123   |
| Trainer | trainer_priya  | trainer123   |
| Member  | member_amit    | member123    |
| Member  | member_neha    | member123    |
| Member  | member_rohit   | member123    |
| Member  | member_ananya  | member123    |

---

## 📋 Features

### Admin Dashboard
- View total members, active members, trainers, revenue stats
- CRUD plans (Monthly / Yearly / Premium)
- Manage members and trainers
- Create subscriptions with auto-expiry tracking
- Payment tracking (UPI / Card / Cash)
- Revenue analytics with Chart.js charts
- Assign trainers to members

### Trainer Dashboard
- View assigned member list
- Create & manage workout plans with exercises per day
- Create diet plans with macro targets and meals
- Track member progress (weight, body fat charts)

### Member Dashboard
- View active plan with renewal reminders
- View workout schedule (day-by-day exercises)
- View diet plan with macro breakdown and meals
- Self check-in attendance tracking
- Log progress (weight, body fat, muscle mass, photos)
- Payment gateway UI (UPI, Card, Cash)

---

## 🏗️ Architecture

```
Gym_management/
├── backend/                 # Django REST Framework
│   ├── gym_management/      # Project config
│   ├── accounts/            # User model, auth, JWT
│   ├── plans/               # Membership plans CRUD
│   ├── subscriptions/       # User-Plan linking
│   ├── trainers/            # Profiles & assignments
│   ├── workouts/            # Workout & diet plans
│   ├── payments/            # Payment records
│   ├── attendance/          # Check-in tracking
│   ├── progress/            # Weight/body fat logs
│   └── seed.py              # Demo data seeder
├── frontend/                # React + Vite
│   └── src/
│       ├── api/             # Axios client & services
│       ├── context/         # Auth context (JWT)
│       ├── components/      # Sidebar, Modal, StatCard
│       └── pages/
│           ├── admin/       # 7 admin pages
│           ├── trainer/     # 5 trainer pages
│           └── member/      # 7 member pages
└── start.bat                # One-click launcher
```

### Backend Models
- **User** – Custom model with role (admin/trainer/member)
- **Plan** – Monthly/Yearly/Premium with features
- **Subscription** – FK to User + Plan, with expiry & status
- **TrainerProfile** – Specialization, experience, rating
- **TrainerAssignment** – Trainer ↔ Member mapping
- **WorkoutPlan / WorkoutExercise** – Plans with day-wise exercises
- **DietPlan** – Macros, meals, dietary goals
- **Payment** – UPI/Card/Cash with transaction tracking
- **AttendanceRecord** – Daily check-in/out
- **ProgressRecord** – Weight, body fat, photos

### Tech Stack
- **Backend:** Django 4.2, DRF, SimpleJWT, django-cors-headers
- **Frontend:** React 19, Vite, Axios, Chart.js, react-router-dom, lucide-react
- **Database:** SQLite (dev) / PostgreSQL (prod-ready)
- **Auth:** JWT with auto-refresh

---

## 🔧 Re-seed Database
```bash
cd backend
$env:PYTHONIOENCODING='utf-8'; venv\Scripts\python seed.py
```
