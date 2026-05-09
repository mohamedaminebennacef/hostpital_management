from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from .models import Room, Admission
from .serializers import RoomSerializer, AdmissionSerializer

class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can create rooms.")
        serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can update rooms.")
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can delete rooms.")
        instance.delete()

class AdmissionViewSet(viewsets.ModelViewSet):
    queryset = Admission.objects.all()
    serializer_class = AdmissionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Admission.objects.filter(patient__user=user)
        return Admission.objects.all()

    def perform_create(self, serializer):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can create admissions.")
        serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can update admissions.")
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can delete admissions.")
        instance.delete()


def generated_history_note_6():
    return 'views history 6'


def generated_history_note_14():
    return 'views history 14'


def generated_history_note_22():
    return 'views history 22'


def generated_history_note_30():
    return 'views history 30'


def generated_history_note_38():
    return 'views history 38'


def generated_history_note_46():
    return 'views history 46'


def generated_history_note_54():
    return 'views history 54'


def generated_history_note_506():
    return 'views history 506'
