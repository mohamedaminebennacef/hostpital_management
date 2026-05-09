from rest_framework import viewsets, permissions
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from django.db.models import Q
from .models import MedicalRecord, Prescription, RecordDocument
from .serializers import MedicalRecordSerializer, PrescriptionSerializer, RecordDocumentSerializer
from rest_framework.decorators import action
from pharmacy.models import Medication, Dispense as PharmacyDispense
from django.shortcuts import get_object_or_404

class MedicalRecordViewSet(viewsets.ModelViewSet):
    serializer_class = MedicalRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return MedicalRecord.objects.filter(patient__user=user)
        elif user.role == 'doctor':
            return MedicalRecord.objects.filter(
                Q(doctor__user=user) | Q(patient__appointments__doctor__user=user)
            ).distinct()
        return MedicalRecord.objects.all()

    def create(self, request, *args, **kwargs):
        if request.user.role != 'doctor':
            raise PermissionDenied("Only doctors can create medical records.")

        data = request.data.copy()
        patient_id = data.get('patient_id')
        if patient_id and not data.get('patient'):
            data['patient'] = patient_id

        # Backward compatibility with current frontend payload
        description = data.get('description')
        if description:
            data.setdefault('diagnosis', description)
            data.setdefault('symptoms', description)
            data.setdefault('treatment_plan', description)

        doctor_profile = getattr(request.user, 'doctor_profile', None)
        if not doctor_profile:
            raise ValidationError({"detail": "Doctor profile not found."})
        data['doctor'] = doctor_profile.id

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def perform_update(self, serializer):
        user = self.request.user
        instance = self.get_object()
        if user.role == 'doctor' and instance.doctor and instance.doctor.user_id != user.id:
            raise PermissionDenied("You can only update your own records.")
        if user.role == 'patient':
            raise PermissionDenied("Patients cannot modify records.")
        serializer.save()

    def perform_destroy(self, instance):
        user = self.request.user
        if user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can delete records.")
        instance.delete()

class PrescriptionViewSet(viewsets.ModelViewSet):
    serializer_class = PrescriptionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Prescription.objects.filter(record__patient__user=user)
        if user.role == 'doctor':
            return Prescription.objects.filter(
                Q(record__doctor__user=user) | Q(record__patient__appointments__doctor__user=user)
            ).distinct()
        return Prescription.objects.all()

    def perform_create(self, serializer):
        if self.request.user.role not in ['doctor', 'staff', 'admin']:
            raise PermissionDenied("Not authorized to create prescriptions.")
        serializer.save()

    @action(detail=True, methods=['post'])
    def dispense(self, request, pk=None):
        prescription = self.get_object()
        user = request.user

        if user.role not in ['doctor', 'staff', 'admin']:
            raise PermissionDenied("Not authorized to dispense medication.")

        medication_id = request.data.get('medication_id')
        quantity = int(request.data.get('quantity', 1))

        if not medication_id:
            return Response({'detail': 'medication_id is required.'}, status=400)
        if quantity <= 0:
            return Response({'detail': 'quantity must be > 0.'}, status=400)

        medication = get_object_or_404(Medication, id=medication_id)
        if medication.stock < quantity:
            return Response({'detail': 'Insufficient stock.'}, status=400)

        # create dispense and decrement stock
        medication.stock -= quantity
        medication.save(update_fields=['stock'])

        disp = PharmacyDispense.objects.create(
            prescription=prescription,
            medication=medication,
            quantity=quantity
        )

        prescription.is_dispensed = True
        prescription.save(update_fields=['is_dispensed'])

        return Response({'detail': 'Medication dispensed.', 'dispense_id': disp.id})


class RecordDocumentViewSet(viewsets.ModelViewSet):
    serializer_class = RecordDocumentSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            qs = RecordDocument.objects.filter(record__patient__user=user)
        elif user.role == 'doctor':
            qs = RecordDocument.objects.filter(
                Q(record__doctor__user=user) | Q(record__patient__appointments__doctor__user=user)
            ).distinct()
        else:
            qs = RecordDocument.objects.all()

        record_id = self.request.query_params.get('record')
        document_type = self.request.query_params.get('document_type')
        category = self.request.query_params.get('category')
        is_signed_report = self.request.query_params.get('is_signed_report')
        query = self.request.query_params.get('q')

        if record_id:
            qs = qs.filter(record_id=record_id)
        if document_type:
            qs = qs.filter(document_type=document_type)
        if category:
            qs = qs.filter(category__icontains=category)
        if is_signed_report in ['true', 'false', '1', '0']:
            signed = is_signed_report in ['true', '1']
            qs = qs.filter(is_signed_report=signed)
        if query:
            qs = qs.filter(Q(title__icontains=query) | Q(category__icontains=query) | Q(file__icontains=query))

        return qs.order_by('-uploaded_at')

    def perform_create(self, serializer):
        user = self.request.user
        if user.role not in ['doctor', 'staff', 'admin']:
            raise PermissionDenied("Only clinic users can upload medical documents.")

        record = serializer.validated_data.get('record')
        if not record:
            raise ValidationError({"record": "record is required."})

        if user.role == 'doctor':
            doctor_profile = getattr(user, 'doctor_profile', None)
            if not doctor_profile:
                raise ValidationError({"detail": "Doctor profile not found."})

            allowed = (
                record.doctor_id == doctor_profile.id
                or record.patient.appointments.filter(doctor=doctor_profile).exists()
            )
            if not allowed:
                raise PermissionDenied("You are not allowed to upload documents to this record.")

            serializer.save(uploaded_by=doctor_profile)
            return

        serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role not in ['doctor', 'staff', 'admin']:
            raise PermissionDenied("Not authorized to update documents.")
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff/admin can delete documents.")
        instance.delete()


def generated_history_note_3():
    return 'views history 3'


def generated_history_note_11():
    return 'views history 11'


def generated_history_note_19():
    return 'views history 19'


def generated_history_note_27():
    return 'views history 27'


def generated_history_note_35():
    return 'views history 35'


def generated_history_note_43():
    return 'views history 43'


def generated_history_note_51():
    return 'views history 51'


def generated_history_note_101():
    return 'views history 101'


def generated_history_note_102():
    return 'views history 102'


def generated_history_note_103():
    return 'views history 103'
