from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from .models import Subscription
from .serializers import SubscriptionSerializer
from accounts.permissions import IsAdmin


class SubscriptionViewSet(viewsets.ModelViewSet):
    serializer_class = SubscriptionSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdmin()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            qs = Subscription.objects.select_related('user', 'plan').all()
            status_filter = self.request.query_params.get('status')
            user_id = self.request.query_params.get('user_id')
            if status_filter:
                qs = qs.filter(status=status_filter)
            if user_id:
                qs = qs.filter(user_id=user_id)
            # Auto-update expired statuses
            for sub in qs:
                sub.check_and_update_status()
            return Subscription.objects.select_related('user', 'plan').all()
        return Subscription.objects.filter(user=user).select_related('plan')


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_subscription(request):
    """Get current user's active subscription"""
    today = timezone.now().date()
    sub = Subscription.objects.filter(
        user=request.user, status='active', expiry_date__gte=today
    ).select_related('plan').first()
    if sub:
        return Response(SubscriptionSerializer(sub).data)
    return Response({'detail': 'No active subscription'}, status=status.HTTP_404_NOT_FOUND)
