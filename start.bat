@echo off
echo Starting GymPro Backend (Django)...
cd /d d:\Gym_management\backend
start cmd /k "venv\Scripts\python manage.py runserver 8000"

echo Starting GymPro Frontend (React)...
cd /d d:\Gym_management\frontend
start cmd /k "npm run dev"

echo.
echo ============================================
echo  GymPro is starting...
echo  Backend:  http://localhost:8000
echo  Frontend: http://localhost:5173
echo  Admin:    http://localhost:8000/admin/
echo ============================================
echo.
timeout /t 4
start http://localhost:5173
