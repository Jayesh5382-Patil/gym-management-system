from django.contrib import admin
from .models import User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'role', 'is_active', 'joining_date']
    list_filter = ['role', 'is_active', 'gender']
    search_fields = ['username', 'email', 'first_name', 'last_name']
