from rest_framework import serializers
from .models import Payment
from accounts.serializers import UserMiniSerializer


class PaymentSerializer(serializers.ModelSerializer):
    user_detail = UserMiniSerializer(source='user', read_only=True)
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Payment
        fields = '__all__'

