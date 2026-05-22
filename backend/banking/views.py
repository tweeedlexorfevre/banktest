from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
import random
import string
from datetime import date, timedelta
from .models import BankAccount, Card, SavingGoal, Subscription, CashbackRule
from .serializers import (
    BankAccountSerializer, CardSerializer, SavingGoalSerializer,
    SubscriptionSerializer, CashbackRuleSerializer
)

class BankAccountViewSet(viewsets.ModelViewSet):
    serializer_class = BankAccountSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return BankAccount.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Generate random account number and IBAN
        acc_num = ''.join(random.choices(string.digits, k=12))
        iban = f"US{random.randint(10,99)}NEO{acc_num}"
        serializer.save(user=self.request.user, account_number=acc_num, iban=iban)

class CardViewSet(viewsets.ModelViewSet):
    serializer_class = CardSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Card.objects.filter(account__user=self.request.user)

    def perform_create(self, serializer):
        # Generate card details
        card_num = ''.join(random.choices(string.digits, k=16))
        cvv = ''.join(random.choices(string.digits, k=3))
        expiry = date.today() + timedelta(days=365*4)
        serializer.save(card_number=card_num, cvv=cvv, expiry_date=expiry)

    @action(detail=True, methods=['post'])
    def toggle_freeze(self, request, pk=None):
        card = self.get_object()
        card.is_frozen = not card.is_frozen
        card.save()
        return Response({'status': 'frozen' if card.is_frozen else 'unfrozen'})

class SavingGoalViewSet(viewsets.ModelViewSet):
    serializer_class = SavingGoalSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SavingGoal.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class SubscriptionViewSet(viewsets.ModelViewSet):
    serializer_class = SubscriptionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Subscription.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
