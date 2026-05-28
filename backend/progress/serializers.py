from rest_framework import serializers
from .models import ProgressRecord
from accounts.serializers import UserMiniSerializer


class ProgressSerializer(serializers.ModelSerializer):
    user_detail = UserMiniSerializer(source='user', read_only=True)

    class Meta:
        model = ProgressRecord
        fields = '__all__'
