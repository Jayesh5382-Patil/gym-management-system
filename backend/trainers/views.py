from rest_framework import viewsets, generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import TrainerProfile, TrainerAssignment
from .serializers import TrainerProfileSerializer, TrainerAssignmentSerializer
from accounts.permissions import IsAdmin, IsAdminOrTrainer


class TrainerProfileViewSet(viewsets.ModelViewSet):
    queryset = TrainerProfile.objects.select_related('user').all()
    serializer_class = TrainerProfileSerializer

    def get_permissions(self):
        if self.action in ['create', 'destroy']:
            return [IsAdmin()]
        return [IsAuthenticated()]


class TrainerAssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = TrainerAssignmentSerializer

    def get_permissions(self):
        if self.action in ['create', 'destroy']:
            return [IsAdmin()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return TrainerAssignment.objects.select_related('trainer', 'member').all()
        if user.role == 'trainer':
            return TrainerAssignment.objects.filter(trainer=user).select_related('member')
        return TrainerAssignment.objects.filter(member=user).select_related('trainer')


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_trainer(request):
    """Get current member's assigned trainer"""
    assignment = TrainerAssignment.objects.filter(member=request.user, is_active=True).select_related('trainer').first()
    if assignment:
        return Response(TrainerAssignmentSerializer(assignment).data)
    return Response({'detail': 'No trainer assigned'}, status=404)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_members(request):
    """Get trainer's assigned members"""
    if request.user.role != 'trainer':
        return Response({'detail': 'Only trainers can access this.'}, status=403)
    assignments = TrainerAssignment.objects.filter(trainer=request.user, is_active=True).select_related('member')
    return Response(TrainerAssignmentSerializer(assignments, many=True).data)
