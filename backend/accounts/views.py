from rest_framework import generics, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from django.db.models import Count, Q, Sum
from django.utils import timezone
from .serializers import UserSerializer, RegisterSerializer, UserMiniSerializer
from .permissions import IsAdmin

User = get_user_model()


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['role'] = user.role
        token['username'] = user.username
        token['email'] = user.email
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'role': self.user.role,
            'full_name': self.user.full_name,
        }
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]
    queryset = User.objects.all()

    def get_queryset(self):
        qs = User.objects.all()
        role = self.request.query_params.get('role')
        is_active = self.request.query_params.get('is_active')
        if role:
            qs = qs.filter(role=role)
        if is_active is not None:
            qs = qs.filter(is_active=is_active.lower() == 'true')
        return qs


@api_view(['GET'])
@permission_classes([IsAdmin])
def admin_stats(request):
    from subscriptions.models import Subscription
    from payments.models import Payment

    today = timezone.now().date()
    total_members = User.objects.filter(role='member').count()
    active_members = Subscription.objects.filter(
        status='active', expiry_date__gte=today
    ).values('user').distinct().count()
    expired_memberships = Subscription.objects.filter(status='expired').count()
    total_trainers = User.objects.filter(role='trainer').count()

    # Monthly revenue
    current_month = timezone.now().month
    current_year = timezone.now().year
    monthly_revenue = Payment.objects.filter(
        status='completed',
        payment_date__month=current_month,
        payment_date__year=current_year
    ).aggregate(total=Sum('amount'))['total'] or 0

    total_revenue = Payment.objects.filter(status='completed').aggregate(
        total=Sum('amount')
    )['total'] or 0

    return Response({
        'total_members': total_members,
        'active_members': active_members,
        'expired_memberships': expired_memberships,
        'total_trainers': total_trainers,
        'monthly_revenue': float(monthly_revenue),
        'total_revenue': float(total_revenue),
    })
