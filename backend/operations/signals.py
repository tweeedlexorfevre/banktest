from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Transaction
from security.models import FraudAlert
from django.utils import timezone
import decimal

@receiver(post_save, sender=Transaction)
def analyze_transaction_for_fraud(sender, instance, created, **kwargs):
    if not created:
        return

    score = 0
    reasons = []
    abs_amount = abs(instance.amount)

    # Rule 1: High Amount
    if abs_amount > 5000:
        score += 40
        reasons.append("High amount transaction")
    if abs_amount > 10000:
        score += 30
        reasons.append("Very high amount transaction")

    # Rule 2: Rapid successive transactions
    recent_count = Transaction.objects.filter(
        account=instance.account,
        timestamp__gte=instance.timestamp - timezone.timedelta(minutes=5)
    ).count()
    if recent_count > 3:
        score += 30
        reasons.append("Multiple transactions in short period")

    # Rule 3: Night transaction (00:00 - 05:00)
    current_hour = instance.timestamp.hour
    if 0 <= current_hour <= 5:
        score += 20
        reasons.append("Night-time transaction")

    # Rule 4: Unusual Category for large amounts
    unusual_categories = ['Gambling', 'High-Risk Services']
    if instance.category in unusual_categories:
        score += 25
        reasons.append(f"Transaction in high-risk category: {instance.category}")

    if score > 0:
        risk_level = FraudAlert.RiskLevel.LOW
        if score >= 70:
            risk_level = FraudAlert.RiskLevel.CRITICAL
        elif score >= 50:
            risk_level = FraudAlert.RiskLevel.HIGH
        elif score >= 30:
            risk_level = FraudAlert.RiskLevel.MEDIUM

        FraudAlert.objects.create(
            transaction=instance,
            risk_score=min(score, 100),
            risk_level=risk_level,
            reason=", ".join(reasons)
        )
