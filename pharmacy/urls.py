from django.urls import path, include
from rest_framework.routers import SimpleRouter
from .views import MedicationViewSet, DispenseViewSet

router = SimpleRouter()
router.register(r'medications', MedicationViewSet)
router.register(r'dispenses', DispenseViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
