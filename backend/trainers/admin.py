from django.contrib import admin
from .models import TrainerProfile, TrainerAssignment


@admin.register(TrainerProfile)
class TrainerProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'specialization', 'experience_years', 'rating']


@admin.register(TrainerAssignment)
class TrainerAssignmentAdmin(admin.ModelAdmin):
    list_display = ['trainer', 'member', 'assigned_date', 'is_active']
    list_filter = ['is_active']
