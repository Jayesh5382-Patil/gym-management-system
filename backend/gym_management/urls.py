from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/plans/', include('plans.urls')),
    path('api/subscriptions/', include('subscriptions.urls')),
    path('api/trainers/', include('trainers.urls')),
    path('api/workouts/', include('workouts.urls')),
    path('api/payments/', include('payments.urls')),
    path('api/attendance/', include('attendance.urls')),
    path('api/progress/', include('progress.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
