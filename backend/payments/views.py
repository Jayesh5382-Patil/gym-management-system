from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Sum
from django.utils import timezone
from .models import Payment
from .serializers import PaymentSerializer
from accounts.permissions import IsAdmin


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            qs = Payment.objects.select_related('user').all()
            method = self.request.query_params.get('payment_method')
            pay_status = self.request.query_params.get('status')
            if method:
                qs = qs.filter(payment_method=method)
            if pay_status:
                qs = qs.filter(status=pay_status)
            return qs
        return Payment.objects.filter(user=user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@api_view(['GET'])
@permission_classes([IsAdmin])
def revenue_report(request):
    """Monthly revenue breakdown for the past 12 months"""
    from django.db.models.functions import TruncMonth
    data = (
        Payment.objects
        .filter(status='completed')
        .annotate(month=TruncMonth('payment_date'))
        .values('month')
        .annotate(revenue=Sum('amount'))
        .order_by('month')
    )
    return Response([
        {
            'month': item['month'].strftime('%Y-%m'),
            'revenue': float(item['revenue'])
        }
        for item in data
    ])


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def purchase_plan(request):
    """Member purchases a plan: creates subscription + payment in one go"""
    from plans.models import Plan
    from subscriptions.models import Subscription
    from subscriptions.serializers import SubscriptionSerializer
    from datetime import timedelta

    plan_id = request.data.get('plan_id')
    payment_method = request.data.get('payment_method')
    transaction_id = request.data.get('transaction_id', '')
    upi_id = request.data.get('upi_id', '')
    card_last4 = request.data.get('card_last4', '')

    if not plan_id or not payment_method:
        return Response({'detail': 'plan_id and payment_method are required.'}, status=400)

    try:
        plan = Plan.objects.get(id=plan_id, is_active=True)
    except Plan.DoesNotExist:
        return Response({'detail': 'Plan not found or inactive.'}, status=404)

    # Expire any current active subscription
    today = timezone.now().date()
    Subscription.objects.filter(
        user=request.user, status='active'
    ).update(status='expired')

    # Create new subscription
    start_date = today
    expiry_date = today + timedelta(days=plan.duration_days)
    subscription = Subscription.objects.create(
        user=request.user,
        plan=plan,
        start_date=start_date,
        expiry_date=expiry_date,
        status='active'
    )

    # Create payment record
    Payment.objects.create(
        user=request.user,
        subscription=subscription,
        amount=plan.price,
        payment_method=payment_method,
        status='completed',
        transaction_id=transaction_id,
        upi_id=upi_id,
        card_last4=card_last4,
    )

    return Response({
        'detail': 'Plan purchased successfully!',
        'subscription': SubscriptionSerializer(subscription).data,
    }, status=201)

