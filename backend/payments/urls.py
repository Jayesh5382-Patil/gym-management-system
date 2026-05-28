from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PaymentViewSet, revenue_report, purchase_plan

router = DefaultRouter()
router.register('', PaymentViewSet, basename='payments')

urlpatterns = [
    path('revenue-report/', revenue_report, name='revenue_report'),
    path('purchase/', purchase_plan, name='purchase_plan'),
    path('', include(router.urls)),
]
