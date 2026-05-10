from django.urls import path, include
from rest_framework.routers import SimpleRouter
from .views import MedicalRecordViewSet, PrescriptionViewSet, RecordDocumentViewSet

router = SimpleRouter()
router.register(r'medical-records', MedicalRecordViewSet, basename='medicalrecord')
router.register(r'prescriptions', PrescriptionViewSet, basename='prescription')
router.register(r'record-documents', RecordDocumentViewSet, basename='recorddocument')

urlpatterns = [
    path('', include(router.urls)),
]
