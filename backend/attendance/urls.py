from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AttendanceViewSet, my_attendance, mark_attendance

router = DefaultRouter()
router.register('', AttendanceViewSet, basename='attendance')

urlpatterns = [
    path('my/', my_attendance, name='my_attendance'),
    path('checkin/', mark_attendance, name='checkin'),
    path('', include(router.urls)),
]
