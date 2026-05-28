from django.db import models
from django.conf import settings
from plans.models import Plan
from django.utils import timezone


class Subscription(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('expired', 'Expired'),
        ('cancelled', 'Cancelled'),
        ('pending', 'Pending'),
    ]
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='subscriptions'
    )
    plan = models.ForeignKey(Plan, on_delete=models.SET_NULL, null=True, related_name='subscriptions')
    start_date = models.DateField()
    expiry_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - {self.plan.name if self.plan else 'N/A'} ({self.status})"

    def check_and_update_status(self):
        today = timezone.now().date()
        if self.expiry_date < today and self.status == 'active':
            self.status = 'expired'
            self.save()

    @property
    def days_remaining(self):
        today = timezone.now().date()
        delta = self.expiry_date - today
        return max(delta.days, 0)

    class Meta:
        ordering = ['-created_at']
