from django.db import models
from django.conf import settings
from banking.models import BankAccount

class Transaction(models.Model):
    class TransactionType(models.TextChoices):
        DEPOSIT = 'DEPOSIT', 'Deposit'
        WITHDRAWAL = 'WITHDRAWAL', 'Withdrawal'
        TRANSFER = 'TRANSFER', 'Transfer'
        PAYMENT = 'PAYMENT', 'Payment'
        CASHBACK = 'CASHBACK', 'Cashback'

    account = models.ForeignKey(BankAccount, on_delete=models.CASCADE, related_name='transactions')
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    transaction_type = models.CharField(max_length=20, choices=TransactionType.choices)
    category = models.CharField(max_length=50, default='General')
    description = models.CharField(max_length=255, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    reference = models.CharField(max_length=100, unique=True, blank=True)

    # For transfers
    related_transaction = models.OneToOneField('self', on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.transaction_type} of {self.amount} on {self.account.account_number}"

class Transfer(models.Model):
    sender_account = models.ForeignKey(BankAccount, on_delete=models.CASCADE, related_name='sent_transfers')
    receiver_account = models.ForeignKey(BankAccount, on_delete=models.CASCADE, related_name='received_transfers')
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    description = models.CharField(max_length=255, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=20,
        choices=[('COMPLETED', 'Completed'), ('FAILED', 'Failed'), ('PENDING', 'Pending')],
        default='COMPLETED'
    )

    def __str__(self):
        return f"Transfer {self.amount} from {self.sender_account} to {self.receiver_account}"

class Payment(models.Model):
    account = models.ForeignKey(BankAccount, on_delete=models.CASCADE, related_name='payments')
    merchant_name = models.CharField(max_length=100)
    category = models.CharField(max_length=50)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    timestamp = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default='COMPLETED')

    def __str__(self):
        return f"Payment of {self.amount} to {self.merchant_name}"

class LoanApplication(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='loan_applications')
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    term_months = models.IntegerField()
    purpose = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=[
            ('PENDING', 'Pending'),
            ('APPROVED', 'Approved'),
            ('REJECTED', 'Rejected'),
            ('DISBURSED', 'Disbursed')
        ],
        default='PENDING'
    )
    interest_rate = models.DecimalField(max_digits=5, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_loans'
    )

    def __str__(self):
        return f"Loan Request {self.amount} by {self.user.username}"
