from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from .models import AttendanceRecord
from .serializers import AttendanceSerializer
from accounts.permissions import IsAdmin, IsAdminOrTrainer


class AttendanceViewSet(viewsets.ModelViewSet):
    serializer_class = AttendanceSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrTrainer()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role in ['admin', 'trainer']:
            qs = AttendanceRecord.objects.select_related('user').all()
            user_id = self.request.query_params.get('user_id')
            if user_id:
                qs = qs.filter(user_id=user_id)
            return qs
        return AttendanceRecord.objects.filter(user=user)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_attendance(request):
    records = AttendanceRecord.objects.filter(user=request.user).order_by('-date')[:30]
    return Response(AttendanceSerializer(records, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_attendance(request):
    """Self check-in"""
    today = timezone.now().date()
    record, created = AttendanceRecord.objects.get_or_create(
        user=request.user,
        date=today,
        defaults={'check_in_time': timezone.now().time(), 'is_present': True}
    )
    if not created:
        return Response({'detail': 'Already checked in today.'}, status=400)
    return Response(AttendanceSerializer(record).data, status=201)
