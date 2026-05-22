from django.db import models
from django.conf import settings
import uuid

class BankAccount(models.Model):
    class AccountType(models.TextChoices):
        CURRENT = 'CURRENT', 'Current Account'
        SAVINGS = 'SAVINGS', 'Savings Account'
        BUSINESS = 'BUSINESS', 'Business Account'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='accounts')
    account_number = models.CharField(max_length=20, unique=True)
    iban = models.CharField(max_length=34, unique=True)
    account_type = models.CharField(max_length=20, choices=AccountType.choices, default=AccountType.CURRENT)
    balance = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    currency = models.CharField(max_length=3, default='USD')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.account_number} - {self.user.username}"

class Card(models.Model):
    class CardType(models.TextChoices):
        DEBIT = 'DEBIT', 'Debit Card'
        CREDIT = 'CREDIT', 'Credit Card'
        VIRTUAL = 'VIRTUAL', 'Virtual Card'

    account = models.ForeignKey(BankAccount, on_delete=models.CASCADE, related_name='cards')
    card_number = models.CharField(max_length=16, unique=True)
    expiry_date = models.DateField()
    cvv = models.CharField(max_length=3)
    card_type = models.CharField(max_length=20, choices=CardType.choices, default=CardType.DEBIT)
    is_active = models.BooleanField(default=True)
    is_frozen = models.BooleanField(default=False)
    daily_limit = models.DecimalField(max_digits=12, decimal_places=2, default=1000.00)
    monthly_limit = models.DecimalField(max_digits=12, decimal_places=2, default=5000.00)

    def __str__(self):
        return f"**** **** **** {self.card_number[-4:]}"

class SavingGoal(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='saving_goals')
    name = models.CharField(max_length=100)
    target_amount = models.DecimalField(max_digits=15, decimal_places=2)
    current_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    deadline = models.DateField(null=True, blank=True)
    is_completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} for {self.user.username}"

class Subscription(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='subscriptions')
    service_name = models.CharField(max_length=100)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    frequency = models.CharField(max_length=20, choices=[('MONTHLY', 'Monthly'), ('YEARLY', 'Yearly')])
    next_billing_date = models.DateField()
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.service_name} - {self.user.username}"

class CashbackRule(models.Model):
    category = models.CharField(max_length=50)
    percentage = models.DecimalField(max_digits=4, decimal_places=2)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.category}: {self.percentage}%"
