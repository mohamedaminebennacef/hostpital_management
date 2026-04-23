from rest_framework import viewsets, permissions, serializers, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Appointment
from users.models import DoctorProfile
from .serializers import AppointmentSerializer
from django.utils import timezone

class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Appointment.objects.filter(patient__user=user)
        elif user.role == 'doctor':
            return Appointment.objects.filter(doctor__user=user).exclude(status='pending')
        return Appointment.objects.all()

    def _doctor_has_conflict(self, doctor, date_time, exclude_id=None):
        qs = Appointment.objects.filter(doctor=doctor, date_time=date_time, status='scheduled')
        if exclude_id:
            qs = qs.exclude(id=exclude_id)
        return qs.exists()

    def _get_previous_doctor(self, patient_profile):
        previous = (
            Appointment.objects
            .filter(patient=patient_profile, doctor__isnull=False, status__in=['scheduled', 'completed'])
            .order_by('-date_time')
            .first()
        )
        return previous.doctor if previous else None

    def perform_create(self, serializer):
        user = self.request.user
        if user.role != 'patient':
            raise serializers.ValidationError({"detail": "Only patients can book appointments."})

        patient_profile = getattr(user, 'patient_profile', None)
        if not patient_profile:
            raise serializers.ValidationError({"detail": "Patient profile is missing."})

        date_time = serializer.validated_data.get('date_time')
        if Appointment.objects.filter(patient=patient_profile, date_time=date_time).exists():
            raise serializers.ValidationError({"detail": "You already have an appointment at this time."})

        serializer.save(patient=patient_profile, status='pending')

    def perform_update(self, serializer):
        user = self.request.user
        instance = self.get_object()

        if user.role == 'patient':
            if instance.patient.user_id != user.id:
                raise serializers.ValidationError({"detail": "You cannot update this appointment."})
            status = serializer.validated_data.get('status')
            if status and status != 'cancelled':
                raise serializers.ValidationError({"detail": "Patients can only cancel appointments."})
            if status == 'cancelled':
                if instance.status not in ['pending', 'scheduled']:
                    raise serializers.ValidationError({"detail": "Only pending or scheduled appointments can be cancelled."})
                if instance.date_time <= timezone.now():
                    raise serializers.ValidationError({"detail": "You can only cancel appointments that are still in the future."})

        elif user.role == 'doctor':
            if instance.doctor.user_id != user.id:
                raise serializers.ValidationError({"detail": "You cannot update this appointment."})
            status = serializer.validated_data.get('status')
            if status and status not in ['completed', 'cancelled']:
                raise serializers.ValidationError({"detail": "Doctors can only mark appointments as completed or cancelled."})
            if instance.status != 'scheduled':
                raise serializers.ValidationError({"detail": "Doctors can only update appointments confirmed by staff."})

        elif user.role in ['staff', 'admin']:
            status = serializer.validated_data.get('status')
            if instance.status == 'pending' and status == 'scheduled':
                raise serializers.ValidationError({"detail": "Use the confirm endpoint to schedule pending appointments with doctor assignment."})
            if instance.status == 'pending' and status not in [None, 'scheduled', 'cancelled']:
                raise serializers.ValidationError({"detail": "Pending appointments can only be confirmed (scheduled) or cancelled."})
        else:
            raise serializers.ValidationError({"detail": "Not authorized."})

        serializer.save()

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def confirm(self, request, pk=None):
        if request.user.role not in ['staff', 'admin']:
            return Response({"detail": "Only staff/admin can confirm appointments."}, status=status.HTTP_403_FORBIDDEN)

        appointment = self.get_object()
        if appointment.status != 'pending':
            return Response({"detail": "Only pending appointments can be confirmed."}, status=status.HTTP_400_BAD_REQUEST)

        previous_doctor = self._get_previous_doctor(appointment.patient)
        selected_doctor = None

        doctor_id = request.data.get('doctor_id')

        if previous_doctor:
            selected_doctor = previous_doctor
            if doctor_id and str(doctor_id) != str(previous_doctor.id):
                return Response(
                    {"detail": "Comeback patient must be assigned to the same previous doctor."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        else:
            if not doctor_id:
                return Response({"detail": "doctor_id is required for first-time patients."}, status=status.HTTP_400_BAD_REQUEST)
            try:
                selected_doctor = DoctorProfile.objects.get(id=doctor_id)
            except DoctorProfile.DoesNotExist:
                return Response({"detail": "Selected doctor not found."}, status=status.HTTP_404_NOT_FOUND)

            if appointment.requested_specialty:
                req = appointment.requested_specialty.strip().lower()
                doc_spec = (selected_doctor.specialization or '').strip().lower()
                if req and req not in doc_spec and doc_spec not in req:
                    return Response(
                        {"detail": "Selected doctor specialization does not match requested specialty."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

        if not selected_doctor.available:
            return Response({"detail": "Selected doctor is not available."}, status=status.HTTP_400_BAD_REQUEST)

        if self._doctor_has_conflict(selected_doctor, appointment.date_time, exclude_id=appointment.id):
            return Response({"detail": "Selected doctor already has a scheduled appointment at that time."}, status=status.HTTP_400_BAD_REQUEST)

        appointment.doctor = selected_doctor
        appointment.status = 'scheduled'
        appointment.save(update_fields=['doctor', 'status', 'updated_at'])

        return Response(
            {
                "detail": "Appointment confirmed successfully.",
                "appointment_id": appointment.id,
                "doctor_id": selected_doctor.id,
                "doctor_specialization": selected_doctor.specialization,
                "comeback_patient": bool(previous_doctor),
            },
            status=status.HTTP_200_OK,
        )


def generated_history_note_1():
    return 'views history 1'


def generated_history_note_9():
    return 'views history 9'


def generated_history_note_17():
    return 'views history 17'


def generated_history_note_25():
    return 'views history 25'


def generated_history_note_33():
    return 'views history 33'


def generated_history_note_41():
    return 'views history 41'


def generated_history_note_49():
    return 'views history 49'


def generated_history_note_57():
    return 'views history 57'


def generated_history_note_101():
    return 'views history 101'


def generated_history_note_102():
    return 'views history 102'


def generated_history_note_501():
    return 'views history 501'
