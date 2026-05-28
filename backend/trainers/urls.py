from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TrainerProfileViewSet, TrainerAssignmentViewSet, my_trainer, my_members

router = DefaultRouter()
router.register('profiles', TrainerProfileViewSet, basename='trainer-profiles')
router.register('assignments', TrainerAssignmentViewSet, basename='trainer-assignments')

urlpatterns = [
    path('my-trainer/', my_trainer, name='my_trainer'),
    path('my-members/', my_members, name='my_members'),
    path('', include(router.urls)),
]
