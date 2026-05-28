from rest_framework import serializers
from .models import WorkoutPlan, WorkoutExercise, DietPlan
from accounts.serializers import UserMiniSerializer


class WorkoutExerciseSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkoutExercise
        fields = '__all__'


class WorkoutPlanSerializer(serializers.ModelSerializer):
    exercises = WorkoutExerciseSerializer(many=True, read_only=True)
    trainer_detail = UserMiniSerializer(source='trainer', read_only=True)
    member_detail = UserMiniSerializer(source='member', read_only=True)

    class Meta:
        model = WorkoutPlan
        fields = '__all__'


class DietPlanSerializer(serializers.ModelSerializer):
    trainer_detail = UserMiniSerializer(source='trainer', read_only=True)
    member_detail = UserMiniSerializer(source='member', read_only=True)

    class Meta:
        model = DietPlan
        fields = '__all__'
