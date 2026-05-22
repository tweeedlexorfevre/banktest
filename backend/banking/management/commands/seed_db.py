from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from users.models import CustomerProfile
from banking.models import BankAccount, Card, SavingGoal, CashbackRule, Subscription
from operations.models import Transaction, Transfer, LoanApplication
from security.models import AuditLog, FraudAlert, Notification
from django.utils import timezone
from datetime import timedelta
import random
import decimal
import uuid

User = get_user_model()

class Command(BaseCommand):
    help = 'Seed database with demo data'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding data...')

        # 1. Roles
        admin, _ = User.objects.get_or_create(username='admin', defaults={'email':'admin@neobank.com', 'role': 'ADMIN'})
        admin.set_password('admin123')
        admin.save()

        security, _ = User.objects.get_or_create(username='security', defaults={'email':'security@neobank.com', 'role': 'SECURITY'})
        security.set_password('security123')
        security.save()

        employee, _ = User.objects.get_or_create(username='employee', defaults={'email':'employee@neobank.com', 'role': 'EMPLOYEE'})
        employee.set_password('employee123')
        employee.save()

        # 2. Clients
        clients = []
        names = [('John', 'Doe'), ('Alice', 'Smith'), ('Bob', 'Johnson'), ('Emma', 'Wilson'), ('Michael', 'Brown')]
        for first, last in names:
            username = first.lower()
            user, created = User.objects.get_or_create(
                username=username,
                defaults={'email': f'{username}@example.com', 'first_name': first, 'last_name': last, 'role': 'CLIENT'}
            )
            if created:
                user.set_password('client123')
                user.save()
                CustomerProfile.objects.create(user=user, address=f'Street {random.randint(1,100)}', financial_health_score=random.randint(60, 95))
            clients.append(user)

        # 3. Accounts & Cards
        categories = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Utilities', 'Health']
        for client in clients:
            acc = BankAccount.objects.create(
                user=client,
                account_number=''.join(random.choices('0123456789', k=12)),
                iban=f'US{random.randint(10,99)}NEO{random.randint(1000,9999)}',
                balance=decimal.Decimal(random.randint(1000, 5000)),
                account_type='CURRENT'
            )
            Card.objects.create(
                account=acc,
                card_number=''.join(random.choices('0123456789', k=16)),
                expiry_date=timezone.now().date() + timedelta(days=365*3),
                cvv=''.join(random.choices('0123456789', k=3))
            )

            # 4. Transactions (last 3 months)
            for i in range(20):
                days_ago = random.randint(0, 90)
                amount = decimal.Decimal(random.uniform(5, 200)).quantize(decimal.Decimal('0.00'))
                Transaction.objects.create(
                    account=acc,
                    amount=-amount,
                    transaction_type='PAYMENT',
                    category=random.choice(categories),
                    description=f'Purchase at {random.choice(["Amazon", "Starbucks", "Uber", "Grocery Store"])}',
                    timestamp=timezone.now() - timedelta(days=days_ago),
                    reference=f"REF-{uuid.uuid4()}"
                )

            # Salary
            Transaction.objects.create(
                account=acc,
                amount=decimal.Decimal('2500.00'),
                transaction_type='DEPOSIT',
                category='Salary',
                description='Monthly Salary',
                timestamp=timezone.now() - timedelta(days=5),
                reference=f"SAL-{uuid.uuid4()}"
            )

            # 5. Saving Goals
            SavingGoal.objects.create(
                user=client,
                name=random.choice(['New Car', 'Vacation', 'Emergency Fund']),
                target_amount=decimal.Decimal('5000.00'),
                current_amount=decimal.Decimal(random.randint(500, 2000))
            )

        # 6. Loan Applications
        LoanApplication.objects.create(
            user=clients[0],
            amount=decimal.Decimal('10000.00'),
            term_months=24,
            purpose='Home Renovation',
            interest_rate=decimal.Decimal('4.5')
        )

        # 7. Cashback Rules
        CashbackRule.objects.get_or_create(category='Food', defaults={'percentage': decimal.Decimal('3.0')})
        CashbackRule.objects.get_or_create(category='Transport', defaults={'percentage': decimal.Decimal('5.0')})

        self.stdout.write(self.style.SUCCESS('Successfully seeded database'))
