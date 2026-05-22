from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _

class User(AbstractUser):
    class Role(models.TextChoices):
        CLIENT = 'CLIENT', _('Client')
        EMPLOYEE = 'EMPLOYEE', _('Employee')
        ADMIN = 'ADMIN', _('Admin')
        SECURITY = 'SECURITY', _('Security')

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.CLIENT
    )
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.role})"

class CustomerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    address = models.TextField(blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    kyc_status = models.CharField(
        max_length=20,
        choices=[
            ('PENDING', 'Pending'),
            ('VERIFIED', 'Verified'),
            ('REJECTED', 'Rejected'),
            ('NOT_SUBMITTED', 'Not Submitted'),
        ],
        default='NOT_SUBMITTED'
    )
    financial_health_score = models.IntegerField(default=0) # 0-100

    def __str__(self):
        return f"Profile of {self.user.username}"

class KYCRequest(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='kyc_requests')
    document_type = models.CharField(max_length=50)
    document_number = models.CharField(max_length=50)
    document_front = models.ImageField(upload_to='kyc_docs/')
    document_back = models.ImageField(upload_to='kyc_docs/', blank=True, null=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('PENDING', 'Pending'),
            ('APPROVED', 'Approved'),
            ('REJECTED', 'Rejected'),
        ],
        default='PENDING'
    )
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    reviewer = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_kyc'
    )
    rejection_reason = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"KYC Request for {self.user.username} - {self.status}"

class LoginHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='login_history')
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_suspicious = models.BooleanField(default=False)

    def __str__(self):
        return f"Login for {self.user.username} at {self.timestamp}"
