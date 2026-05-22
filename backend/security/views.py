from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Sum, Count, Avg
from django.utils import timezone
from datetime import timedelta
from .models import AuditLog, FraudAlert, Notification
from .serializers import AuditLogSerializer, FraudAlertSerializer, NotificationSerializer
from operations.models import Transaction
from banking.models import Subscription
import random

class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role in ['ADMIN', 'SECURITY']:
            return AuditLog.objects.all().order_by('-timestamp')
        return AuditLog.objects.filter(user=self.request.user).order_by('-timestamp')

class FraudAlertViewSet(viewsets.ModelViewSet):
    serializer_class = FraudAlertSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role in ['ADMIN', 'SECURITY']:
            return FraudAlert.objects.all().order_by('-created_at')
        return FraudAlert.objects.none()

class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by('-created_at')

class AnalyticsViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def dashboard_summary(self, request):
        user = request.user
        # Financial Health Score (mock logic based on balance and spending)
        profile = getattr(user, 'profile', None)
        health_score = profile.financial_health_score if profile else 75

        # Spending by category
        spending = Transaction.objects.filter(
            account__user=user,
            amount__lt=0
        ).values('category').annotate(total=Sum('amount')).order_by('total')

        # Top Category
        top_category = spending[0]['category'] if spending else "None"

        # Prediction (mock)
        avg_monthly = Transaction.objects.filter(account__user=user, amount__lt=0).aggregate(Avg('amount'))['amount__avg'] or 0
        predicted_next_month = abs(avg_monthly) * 30 # very rough

        # Advice
        advice = "Your spending in Entertainment is 20% higher than last month. Try to save $50 more."

        return Response({
            "health_score": health_score,
            "top_category": top_category,
            "predicted_next_month": round(float(predicted_next_month), 2),
            "advice": advice,
            "spending_by_category": spending
        })

    @action(detail=False, methods=['get'])
    def subscriptions(self, request):
        subs = Subscription.objects.filter(user=request.user, is_active=True)
        return Response([{
            "service": s.service_name,
            "amount": s.amount,
            "next_billing": s.next_billing_date
        } for s in subs])
