from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import WorkoutPlan, WorkoutExercise, DietPlan
from .serializers import WorkoutPlanSerializer, WorkoutExerciseSerializer, DietPlanSerializer
from accounts.permissions import IsAdmin, IsAdminOrTrainer


class WorkoutPlanViewSet(viewsets.ModelViewSet):
    serializer_class = WorkoutPlanSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrTrainer()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return WorkoutPlan.objects.select_related('trainer', 'member').prefetch_related('exercises').all()
        if user.role == 'trainer':
            return WorkoutPlan.objects.filter(trainer=user).select_related('member').prefetch_related('exercises')
        return WorkoutPlan.objects.filter(member=user).prefetch_related('exercises')

    def perform_create(self, serializer):
        serializer.save(trainer=self.request.user)


class WorkoutExerciseViewSet(viewsets.ModelViewSet):
    serializer_class = WorkoutExerciseSerializer
    permission_classes = [IsAdminOrTrainer]
    queryset = WorkoutExercise.objects.all()


class DietPlanViewSet(viewsets.ModelViewSet):
    serializer_class = DietPlanSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminOrTrainer()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return DietPlan.objects.select_related('trainer', 'member').all()
        if user.role == 'trainer':
            return DietPlan.objects.filter(trainer=user).select_related('member')
        return DietPlan.objects.filter(member=user)

    def perform_create(self, serializer):
        serializer.save(trainer=self.request.user)
