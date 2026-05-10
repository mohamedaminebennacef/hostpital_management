from django.urls import path, include
from rest_framework.routers import SimpleRouter
from .views import InvoiceViewSet, PaymentViewSet

router = SimpleRouter()
router.register(r'invoices', InvoiceViewSet)
router.register(r'payments', PaymentViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
