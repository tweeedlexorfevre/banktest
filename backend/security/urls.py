from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AuditLogViewSet, FraudAlertViewSet, NotificationViewSet, AnalyticsViewSet

router = DefaultRouter()
router.register(r'audit', AuditLogViewSet, basename='audit')
router.register(r'fraud', FraudAlertViewSet, basename='fraud')
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    path('analytics/spending/', AnalyticsViewSet.as_view({'get': 'spending_by_category'})),
    path('analytics/trends/', AnalyticsViewSet.as_view({'get': 'monthly_trends'})),
    path('', include(router.urls)),
]
