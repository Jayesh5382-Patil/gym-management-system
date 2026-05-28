from django.contrib import admin
from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['user', 'amount', 'payment_method', 'status', 'payment_date']
    list_filter = ['payment_method', 'status']
    search_fields = ['user__username', 'transaction_id']
