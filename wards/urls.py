from django.urls import path, include
from rest_framework.routers import SimpleRouter
from .views import RoomViewSet, AdmissionViewSet

router = SimpleRouter()
router.register(r'rooms', RoomViewSet)
router.register(r'admissions', AdmissionViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
