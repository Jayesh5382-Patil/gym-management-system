"""
Seed script to populate the database with demo data.
Run: python manage.py shell < seed.py
"""
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gym_management.settings')
django.setup()

from django.utils import timezone
from datetime import date, timedelta
from decimal import Decimal
import random

from accounts.models import User
from plans.models import Plan
from subscriptions.models import Subscription
from trainers.models import TrainerProfile, TrainerAssignment
from workouts.models import WorkoutPlan, WorkoutExercise, DietPlan
from payments.models import Payment
from attendance.models import AttendanceRecord
from progress.models import ProgressRecord

print("🌱 Seeding database...")

# --- Plans ---
plans_data = [
    {'name': 'Basic Monthly', 'plan_type': 'monthly', 'price': 999, 'duration_days': 30,
     'description': 'Access to gym equipment and basic facilities.',
     'features': ['Gym Equipment Access', 'Locker Room', 'Basic Fitness Assessment']},
    {'name': 'Standard Yearly', 'plan_type': 'yearly', 'price': 8999, 'duration_days': 365,
     'description': 'Full year access with discounted pricing.',
     'features': ['Gym Equipment Access', 'Locker Room', 'Fitness Assessment', 'Group Classes', '2 Personal Training Sessions']},
    {'name': 'Premium Elite', 'plan_type': 'premium', 'price': 2499, 'duration_days': 30,
     'description': 'All-inclusive premium membership with personal trainer.',
     'features': ['All Basic Features', 'Personal Trainer', 'Diet Consultation', 'Sauna Access', 'Priority Booking', 'Nutrition Plan']},
]
plans = []
for p in plans_data:
    plan, _ = Plan.objects.get_or_create(name=p['name'], defaults=p)
    plans.append(plan)
print(f"  ✅ {len(plans)} Plans created")

# --- Admin User ---
admin_user, _ = User.objects.get_or_create(
    username='admin',
    defaults={
        'email': 'admin@gym.com', 'first_name': 'Super', 'last_name': 'Admin',
        'role': 'admin', 'phone': '9000000000', 'is_staff': True, 'is_superuser': True
    }
)
admin_user.set_password('admin123')
admin_user.save()
print(f"  ✅ Admin created: admin / admin123")

# --- Trainers ---
trainer_data = [
    {'username': 'trainer_raj', 'first_name': 'Raj', 'last_name': 'Kumar', 'email': 'raj@gym.com',
     'phone': '9111111111', 'specialization': 'strength', 'experience_years': 7, 'bio': 'Certified strength coach.'},
    {'username': 'trainer_priya', 'first_name': 'Priya', 'last_name': 'Sharma', 'email': 'priya@gym.com',
     'phone': '9222222222', 'specialization': 'yoga', 'experience_years': 5, 'bio': 'Yoga and flexibility expert.'},
]
trainers = []
for t in trainer_data:
    spec = t.pop('specialization')
    exp = t.pop('experience_years')
    bio = t.pop('bio')
    user, _ = User.objects.get_or_create(username=t['username'], defaults={**t, 'role': 'trainer'})
    user.set_password('trainer123')
    user.save()
    profile, _ = TrainerProfile.objects.get_or_create(user=user, defaults={'specialization': spec, 'experience_years': exp, 'bio': bio})
    trainers.append(user)
print(f"  ✅ {len(trainers)} Trainers created (password: trainer123)")

# --- Members ---
member_data = [
    {'username': 'member_amit', 'first_name': 'Amit', 'last_name': 'Singh', 'email': 'amit@gym.com', 'phone': '9333333333'},
    {'username': 'member_neha', 'first_name': 'Neha', 'last_name': 'Patel', 'email': 'neha@gym.com', 'phone': '9444444444'},
    {'username': 'member_rohit', 'first_name': 'Rohit', 'last_name': 'Verma', 'email': 'rohit@gym.com', 'phone': '9555555555'},
    {'username': 'member_ananya', 'first_name': 'Ananya', 'last_name': 'Gupta', 'email': 'ananya@gym.com', 'phone': '9666666666'},
]
members = []
for m in member_data:
    user, _ = User.objects.get_or_create(username=m['username'], defaults={**m, 'role': 'member'})
    user.set_password('member123')
    user.save()
    members.append(user)
print(f"  ✅ {len(members)} Members created (password: member123)")

# --- Subscriptions ---
today = date.today()
sub_plan_map = [plans[2], plans[0], plans[1], plans[0]]
for i, member in enumerate(members):
    plan = sub_plan_map[i]
    start = today - timedelta(days=random.randint(5, 20))
    end = start + timedelta(days=plan.duration_days)
    status = 'active' if end >= today else 'expired'
    sub, _ = Subscription.objects.get_or_create(
        user=member, plan=plan,
        defaults={'start_date': start, 'expiry_date': end, 'status': status}
    )
    # Create payment
    method = random.choice(['upi', 'card'])
    Payment.objects.get_or_create(
        user=member, subscription=sub,
        defaults={
            'amount': plan.price,
            'payment_method': method,
            'status': 'completed',
            'transaction_id': f'TXN{1000 + i}'
        }
    )
print(f"  ✅ Subscriptions & Payments created")

# --- Trainer Assignments ---
TrainerAssignment.objects.get_or_create(trainer=trainers[0], member=members[0], defaults={'notes': 'Strength focus'})
TrainerAssignment.objects.get_or_create(trainer=trainers[0], member=members[1], defaults={'notes': 'Weight loss goal'})
TrainerAssignment.objects.get_or_create(trainer=trainers[1], member=members[2], defaults={'notes': 'Yoga & flexibility'})
TrainerAssignment.objects.get_or_create(trainer=trainers[1], member=members[3], defaults={'notes': 'Maintenance'})
print(f"  ✅ Trainer assignments created")

# --- Workout Plans ---
wp, _ = WorkoutPlan.objects.get_or_create(
    trainer=trainers[0], member=members[0],
    defaults={'title': 'Strength Building 4-Week', 'difficulty': 'intermediate', 'duration_weeks': 4, 'is_active': True}
)
exercises = [
    ('Bench Press', 4, 8, 'monday'), ('Squats', 4, 10, 'monday'), ('Deadlift', 3, 6, 'wednesday'),
    ('Pull-ups', 3, 12, 'wednesday'), ('Shoulder Press', 3, 10, 'friday'), ('Rows', 4, 8, 'friday'),
]
for i, (name, sets, reps, day) in enumerate(exercises):
    WorkoutExercise.objects.get_or_create(
        workout_plan=wp, name=name, day_of_week=day,
        defaults={'sets': sets, 'reps': reps, 'rest_seconds': 90, 'order': i}
    )

# --- Diet Plan ---
DietPlan.objects.get_or_create(
    trainer=trainers[0], member=members[0],
    defaults={
        'title': 'High Protein Muscle Gain', 'goal': 'muscle_gain',
        'daily_calories': 2800, 'protein_grams': 200, 'carbs_grams': 300, 'fat_grams': 80,
        'notes': 'High protein diet for muscle building.',
        'meals': [
            {'meal': 'Breakfast', 'items': ['Oats', 'Eggs x4', 'Milk 300ml'], 'calories': 600},
            {'meal': 'Lunch', 'items': ['Rice 200g', 'Chicken 200g', 'Salad'], 'calories': 800},
            {'meal': 'Snack', 'items': ['Banana', 'Peanut Butter', 'Protein Shake'], 'calories': 500},
            {'meal': 'Dinner', 'items': ['Roti x3', 'Paneer 150g', 'Dal', 'Vegetables'], 'calories': 700},
        ]
    }
)
print(f"  ✅ Workout & Diet plans created")

# --- Attendance (last 7 days) ---
for member in members[:2]:
    for i in range(7):
        att_date = today - timedelta(days=i)
        is_present = random.random() > 0.2
        AttendanceRecord.objects.get_or_create(
            user=member, date=att_date,
            defaults={'is_present': is_present, 'check_in_time': '06:30:00' if is_present else None}
        )
print(f"  ✅ Attendance records created")

# --- Progress ---
for member in members[:2]:
    weights = [82, 81.5, 81, 80.5, 80, 79.5, 79]
    for i, w in enumerate(weights):
        prog_date = today - timedelta(days=i * 7)
        ProgressRecord.objects.get_or_create(
            user=member, date=prog_date,
            defaults={'weight_kg': Decimal(str(w)), 'body_fat_percentage': Decimal(str(round(18 - i * 0.3, 1)))}
        )
print(f"  ✅ Progress records created")

# --- Extra historical payments for revenue charts ---
methods = ['upi', 'card']
amounts = [999, 2499, 8999, 999, 2499]
for i in range(12):
    past_date = today - timedelta(days=30 * i)
    Payment.objects.create(
        user=members[i % len(members)],
        amount=Decimal(str(amounts[i % len(amounts)])),
        payment_method=methods[i % 3],
        status='completed',
        transaction_id=f'HIST{2000 + i}',
        payment_date=timezone.make_aware(timezone.datetime(past_date.year, past_date.month, past_date.day))
    )
print(f"  ✅ Historical payment data created")

print("\n🎉 Database seeded successfully!")
print("\n📋 Login Credentials:")
print("   Admin:   admin / admin123")
print("   Trainer: trainer_raj / trainer123")
print("   Trainer: trainer_priya / trainer123")
print("   Member:  member_amit / member123")
print("   Member:  member_neha / member123")
