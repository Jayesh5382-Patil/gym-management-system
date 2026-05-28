from django.contrib import admin
from .models import Subscription


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ['user', 'plan', 'start_date', 'expiry_date', 'status']
    list_filter = ['status']
    search_fields = ['user__username']
