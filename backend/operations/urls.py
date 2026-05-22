from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TransactionViewSet, TransferViewSet, PaymentViewSet, LoanApplicationViewSet

router = DefaultRouter()
router.register(r'transactions', TransactionViewSet, basename='transaction')
router.register(r'transfers', TransferViewSet, basename='transfer')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'loans', LoanApplicationViewSet, basename='loan')

urlpatterns = [
    path('', include(router.urls)),
]
