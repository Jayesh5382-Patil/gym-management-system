from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SubscriptionViewSet, my_subscription

router = DefaultRouter()
router.register('', SubscriptionViewSet, basename='subscriptions')

urlpatterns = [
    path('my/', my_subscription, name='my_subscription'),
    path('', include(router.urls)),
]
