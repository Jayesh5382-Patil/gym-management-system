from rest_framework import serializers
from .models import AttendanceRecord
from accounts.serializers import UserMiniSerializer


class AttendanceSerializer(serializers.ModelSerializer):
    user_detail = UserMiniSerializer(source='user', read_only=True)

    class Meta:
        model = AttendanceRecord
        fields = '__all__'
