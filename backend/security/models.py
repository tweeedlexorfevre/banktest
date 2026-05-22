from django.db import models
from django.conf import settings

class AuditLog(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=255)
    resource = models.CharField(max_length=100)
    resource_id = models.CharField(max_length=100, blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    details = models.JSONField(default=dict)

    def __str__(self):
        return f"{self.timestamp}: {self.user} - {self.action}"

class FraudAlert(models.Model):
    class RiskLevel(models.TextChoices):
        LOW = 'LOW', 'Low'
        MEDIUM = 'MEDIUM', 'Medium'
        HIGH = 'HIGH', 'High'
        CRITICAL = 'CRITICAL', 'Critical'

    transaction = models.ForeignKey('operations.Transaction', on_delete=models.CASCADE, related_name='fraud_alerts', null=True, blank=True)
    risk_score = models.IntegerField() # 0-100
    risk_level = models.CharField(max_length=10, choices=RiskLevel.choices)
    reason = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=[('PENDING', 'Pending'), ('RESOLVED', 'Resolved'), ('CONFIRMED_FRAUD', 'Confirmed Fraud')],
        default='PENDING'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Fraud Alert {self.risk_level} - Score: {self.risk_score}"

class Notification(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=100)
    message = models.TextField()
    notification_type = models.CharField(max_length=50, default='INFO')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification for {self.user.username}: {self.title}"
