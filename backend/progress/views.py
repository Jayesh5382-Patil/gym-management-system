from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import ProgressRecord
from .serializers import ProgressSerializer
from accounts.permissions import IsAdmin


class ProgressViewSet(viewsets.ModelViewSet):
    serializer_class = ProgressSerializer

    def get_permissions(self):
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            qs = ProgressRecord.objects.select_related('user').all()
            user_id = self.request.query_params.get('user_id')
            if user_id:
                qs = qs.filter(user_id=user_id)
            return qs
        if user.role == 'trainer':
            from trainers.models import TrainerAssignment
            member_ids = TrainerAssignment.objects.filter(
                trainer=user, is_active=True
            ).values_list('member_id', flat=True)
            return ProgressRecord.objects.filter(user_id__in=member_ids)
        return ProgressRecord.objects.filter(user=user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
