from django.db import models
from django.conf import settings


class TrainerProfile(models.Model):
    SPECIALIZATION_CHOICES = [
        ('strength', 'Strength Training'),
        ('cardio', 'Cardio & Endurance'),
        ('yoga', 'Yoga & Flexibility'),
        ('crossfit', 'CrossFit'),
        ('nutrition', 'Nutrition & Diet'),
        ('general', 'General Fitness'),
    ]
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='trainer_profile'
    )
    specialization = models.CharField(max_length=50, choices=SPECIALIZATION_CHOICES, default='general')
    experience_years = models.IntegerField(default=0)
    bio = models.TextField(blank=True)
    certification = models.CharField(max_length=200, blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=5.0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Trainer: {self.user.username}"


class TrainerAssignment(models.Model):
    trainer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='assigned_members'
    )
    member = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='assigned_trainer'
    )
    assigned_date = models.DateField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)

    class Meta:
        unique_together = ['trainer', 'member']

    def __str__(self):
        return f"{self.trainer.username} -> {self.member.username}"
