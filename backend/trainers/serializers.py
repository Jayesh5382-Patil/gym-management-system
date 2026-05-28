from rest_framework import serializers
from .models import TrainerProfile, TrainerAssignment
from accounts.serializers import UserMiniSerializer


class TrainerProfileSerializer(serializers.ModelSerializer):
    user_detail = UserMiniSerializer(source='user', read_only=True)

    class Meta:
        model = TrainerProfile
        fields = '__all__'


class TrainerAssignmentSerializer(serializers.ModelSerializer):
    trainer_detail = UserMiniSerializer(source='trainer', read_only=True)
    member_detail = UserMiniSerializer(source='member', read_only=True)

    class Meta:
        model = TrainerAssignment
        fields = '__all__'
