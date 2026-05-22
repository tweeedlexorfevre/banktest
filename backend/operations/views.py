from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from django.db import transaction as db_transaction
from django.utils import timezone
import uuid
from .models import Transaction, Transfer, Payment, LoanApplication
from .serializers import (
    TransactionSerializer, TransferSerializer,
    PaymentSerializer, LoanApplicationSerializer
)
from banking.models import BankAccount

class TransactionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Transaction.objects.filter(account__user=self.request.user).order_by('-timestamp')

class TransferViewSet(viewsets.ModelViewSet):
    serializer_class = TransferSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Transfer.objects.filter(sender_account__user=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        sender_acc = serializer.validated_data['sender_account']
        receiver_acc = serializer.validated_data['receiver_account']
        amount = serializer.validated_data['amount']

        if sender_acc.user != request.user:
            return Response({"error": "Unauthorized"}, status=status.HTTP_403_FORBIDDEN)

        if not sender_acc.is_active or not receiver_acc.is_active:
            return Response({"error": "One of the accounts is inactive"}, status=status.HTTP_400_BAD_REQUEST)

        if sender_acc.balance < amount:
            return Response({"error": "Insufficient funds"}, status=status.HTTP_400_BAD_REQUEST)

        with db_transaction.atomic():
            # Update balances
            sender_acc.balance -= amount
            receiver_acc.balance += amount
            sender_acc.save()
            receiver_acc.save()

            # Create Transaction records
            ref = str(uuid.uuid4())
            t1 = Transaction.objects.create(
                account=sender_acc,
                amount=-amount,
                transaction_type=Transaction.TransactionType.TRANSFER,
                description=f"Transfer to {receiver_acc.account_number}",
                reference=f"TR-{ref}-OUT"
            )
            t2 = Transaction.objects.create(
                account=receiver_acc,
                amount=amount,
                transaction_type=Transaction.TransactionType.TRANSFER,
                description=f"Transfer from {sender_acc.account_number}",
                reference=f"TR-{ref}-IN",
                related_transaction=t1
            )
            t1.related_transaction = t2
            t1.save()

            transfer = serializer.save(status='COMPLETED')

        return Response(serializer.data, status=status.HTTP_201_CREATED)

class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Payment.objects.filter(account__user=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        acc = serializer.validated_data['account']
        amount = serializer.validated_data['amount']

        if acc.user != request.user:
            return Response({"error": "Unauthorized"}, status=status.HTTP_403_FORBIDDEN)

        if acc.balance < amount:
            return Response({"error": "Insufficient funds"}, status=status.HTTP_400_BAD_REQUEST)

        with db_transaction.atomic():
            acc.balance -= amount
            acc.save()

            Transaction.objects.create(
                account=acc,
                amount=-amount,
                transaction_type=Transaction.TransactionType.PAYMENT,
                description=f"Payment to {serializer.validated_data['merchant_name']}",
                reference=f"PAY-{uuid.uuid4()}"
            )

            payment = serializer.save(status='COMPLETED')

        return Response(serializer.data, status=status.HTTP_201_CREATED)

class LoanApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = LoanApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role in ['ADMIN', 'EMPLOYEE']:
            return LoanApplication.objects.all()
        return LoanApplication.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Default interest rate for demo
        serializer.save(user=self.request.user, interest_rate=5.5)
