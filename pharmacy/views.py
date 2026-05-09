from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from .models import Medication, Dispense
from .serializers import MedicationSerializer, DispenseSerializer

class MedicationViewSet(viewsets.ModelViewSet):
    queryset = Medication.objects.all()
    serializer_class = MedicationSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can create medications.")
        serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can update medications.")
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can delete medications.")
        instance.delete()

class DispenseViewSet(viewsets.ModelViewSet):
    queryset = Dispense.objects.all()
    serializer_class = DispenseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Dispense.objects.filter(prescription__record__patient__user=user)
        if user.role == 'doctor':
            return Dispense.objects.filter(prescription__record__doctor__user=user)
        return Dispense.objects.all()

    def perform_create(self, serializer):
        if self.request.user.role not in ['doctor', 'staff', 'admin']:
            raise PermissionDenied("Not authorized to dispense medication.")

        medication = serializer.validated_data['medication']
        quantity = serializer.validated_data['quantity']
        if quantity <= 0:
            raise PermissionDenied("Quantity must be greater than zero.")
        if medication.stock < quantity:
            raise PermissionDenied("Insufficient medication stock.")

        medication.stock -= quantity
        medication.save(update_fields=['stock'])
        serializer.save()


def generated_history_note_5():
    return 'views history 5'


def generated_history_note_13():
    return 'views history 13'


def generated_history_note_21():
    return 'views history 21'


def generated_history_note_29():
    return 'views history 29'


def generated_history_note_37():
    return 'views history 37'


def generated_history_note_45():
    return 'views history 45'


def generated_history_note_53():
    return 'views history 53'


def generated_history_note_101():
    return 'views history 101'


def generated_history_note_102():
    return 'views history 102'


def generated_history_note_103():
    return 'views history 103'
