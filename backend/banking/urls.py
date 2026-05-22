from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BankAccountViewSet, CardViewSet, SavingGoalViewSet, SubscriptionViewSet

router = DefaultRouter()
router.register(r'accounts', BankAccountViewSet, basename='account')
router.register(r'cards', CardViewSet, basename='card')
router.register(r'savings', SavingGoalViewSet, basename='saving')
router.register(r'subscriptions', SubscriptionViewSet, basename='subscription')

urlpatterns = [
    path('', include(router.urls)),
]
