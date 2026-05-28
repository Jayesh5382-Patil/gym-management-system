from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import WorkoutPlanViewSet, WorkoutExerciseViewSet, DietPlanViewSet

router = DefaultRouter()
router.register('plans', WorkoutPlanViewSet, basename='workout-plans')
router.register('exercises', WorkoutExerciseViewSet, basename='exercises')
router.register('diet', DietPlanViewSet, basename='diet-plans')

urlpatterns = [
    path('', include(router.urls)),
]
