from django.urls import path, include
from rest_framework.routers import SimpleRouter
from .views import UserViewSet, PatientProfileViewSet, DoctorProfileViewSet, StaffProfileViewSet

router = SimpleRouter()
router.register(r'users', UserViewSet)
router.register(r'patients', PatientProfileViewSet)
router.register(r'doctors', DoctorProfileViewSet)
router.register(r'staff', StaffProfileViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
