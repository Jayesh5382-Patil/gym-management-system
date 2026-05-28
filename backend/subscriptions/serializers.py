from rest_framework import serializers
from .models import Subscription
from accounts.serializers import UserMiniSerializer
from plans.serializers import PlanSerializer


class SubscriptionSerializer(serializers.ModelSerializer):
    user_detail = UserMiniSerializer(source='user', read_only=True)
    plan_detail = PlanSerializer(source='plan', read_only=True)
    days_remaining = serializers.ReadOnlyField()

    class Meta:
        model = Subscription
        fields = [
            'id', 'user', 'user_detail', 'plan', 'plan_detail',
            'start_date', 'expiry_date', 'status', 'days_remaining',
            'created_at', 'updated_at'
        ]

    def validate(self, attrs):
        if attrs.get('start_date') and attrs.get('expiry_date'):
            if attrs['expiry_date'] <= attrs['start_date']:
                raise serializers.ValidationError("Expiry date must be after start date.")
        return attrs
