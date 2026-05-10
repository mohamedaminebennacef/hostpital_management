from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError as DRFValidationError
from django.contrib.auth.hashers import make_password
from django.core.exceptions import ValidationError
from django.utils import timezone
from django.conf import settings
from datetime import timedelta
from django.db import transaction
import random
import logging

from .models import User, PatientProfile, DoctorProfile, StaffProfile
from .services import send_otp_via_twilio
from .serializers import UserSerializer, PatientProfileSerializer, DoctorProfileSerializer, StaffProfileSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer

logger = logging.getLogger(__name__)

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        if self.action in ['create', 'verify_otp']:
            return [permissions.AllowAny()]
        return super().get_permissions()

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role == 'admin':
            return User.objects.all()
        if self.request.user.is_authenticated:
            return User.objects.filter(id=self.request.user.id)
        return User.objects.none()

    def create(self, request, *args, **kwargs):
        role = request.data.get('role', 'patient')

        # RBAC logic
        if role in ['admin', 'staff', 'doctor']:
            if not request.user.is_authenticated or request.user.role != 'admin':
                return Response({"detail": "Only admins can manage clinic user accounts."}, status=status.HTTP_403_FORBIDDEN)
        
        # Phone and CIN validation for patient self-registration
        if role == 'patient':
            if not request.data.get('cin'):
                return Response({"cin": "This field is required for registration."}, status=status.HTTP_400_BAD_REQUEST)
            if not request.data.get('phone_number'):
                return Response({"phone_number": "This field is required for registration."}, status=status.HTTP_400_BAD_REQUEST)

        data = request.data.copy()
        
        # Use CIN as username if not provided
        if not data.get('username') and data.get('cin'):
            data['username'] = data.get('cin')
            
        if data.get('password'):
            data['password'] = make_password(data.get('password'))

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)

        created_role = data.get('role', 'patient')
        
        # Patients require OTP, others are directly active since they are created by admins/staff
        if created_role == 'patient':
            try:
                with transaction.atomic():
                    user = serializer.save(is_active=False)
                    otp = str(random.randint(100000, 999999))
                    user.otp_code = otp
                    user.otp_created_at = timezone.now()
                    user.save()

                    if settings.OTP_LOG_ENABLED:
                        logger.info("OTP generated for phone_number=%s otp=%s", user.phone_number, otp)

                    message_sid = None
                    if settings.TWILIO_ENABLED:
                        # Send OTP via Twilio before committing registration
                        message_sid = send_otp_via_twilio(user.phone_number, otp)
                        logger.info("Twilio OTP sent for phone_number=%s sid=%s", user.phone_number, message_sid)
                    else:
                        logger.info("TWILIO_ENABLED is False; skipping SMS send for %s", user.phone_number)

                    PatientProfile.objects.create(user=user)
            except RuntimeError as exc:
                return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)
            except Exception:
                return Response({"detail": "Unable to send OTP at the moment. Please try again."}, status=status.HTTP_502_BAD_GATEWAY)
            
            headers = self.get_success_headers(serializer.data)
            res_data = serializer.data
            res_data['detail'] = "Patient registration successful. Please verify OTP."
            if settings.DEBUG and not settings.TWILIO_ENABLED:
                res_data['mock_otp'] = otp
            return Response(res_data, status=status.HTTP_201_CREATED, headers=headers)
        else:
            user = serializer.save(is_active=True)
            if created_role == 'doctor':
                DoctorProfile.objects.create(user=user, specialization=request.data.get('specialization', 'General'))
            elif created_role == 'staff':
                StaffProfile.objects.create(user=user, department=request.data.get('department', 'General'), position=request.data.get('position', 'Staff'))
            
            headers = self.get_success_headers(serializer.data)
            res_data = serializer.data
            res_data['detail'] = f"{created_role.capitalize()} account successfully created by administration."
            return Response(res_data, status=status.HTTP_201_CREATED, headers=headers)

    def update(self, request, *args, **kwargs):
        if request.user.role != 'admin':
            return Response({"detail": "Only admins can update users."}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        if request.user.role != 'admin':
            return Response({"detail": "Only admins can update users."}, status=status.HTTP_403_FORBIDDEN)
        return super().partial_update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        if request.user.role != 'admin':
            return Response({"detail": "Only admins can delete users."}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)

    @action(detail=False, methods=['post'], permission_classes=[permissions.AllowAny])
    def verify_otp(self, request):
        phone_number = request.data.get('phone_number')
        otp = request.data.get('otp')

        if not phone_number or not otp:
            return Response({"detail": "Phone number and OTP are required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(phone_number=phone_number)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        if user.is_active:
            return Response({"detail": "User is already active."}, status=status.HTTP_400_BAD_REQUEST)

        if user.otp_created_at and timezone.now() > user.otp_created_at + timedelta(minutes=settings.OTP_EXPIRY_MINUTES):
            return Response({"detail": "OTP expired. Please register again."}, status=status.HTTP_400_BAD_REQUEST)

        if user.otp_code == str(otp):
            user.is_active = True
            user.otp_code = None
            user.otp_created_at = None
            user.save()
            return Response({"detail": "OTP verified successfully. Account is now active."}, status=status.HTTP_200_OK)
        else:
            return Response({"detail": "Invalid OTP."}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        data = serializer.data
        if request.user.role == 'patient' and hasattr(request.user, 'patient_profile'):
            data['profile_id'] = request.user.patient_profile.id
        elif request.user.role == 'doctor' and hasattr(request.user, 'doctor_profile'):
            data['profile_id'] = request.user.doctor_profile.id
        elif request.user.role == 'staff' and hasattr(request.user, 'staff_profile'):
            data['profile_id'] = request.user.staff_profile.id
        return Response(data)

class PatientProfileViewSet(viewsets.ModelViewSet):
    queryset = PatientProfile.objects.all()
    serializer_class = PatientProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role in ['admin', 'staff', 'doctor']:
            return PatientProfile.objects.all()
        return PatientProfile.objects.filter(user=user)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        if request.user.role != 'admin' and request.user != instance.user:
            return Response({"detail": "You can only update your own profile."}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        if request.user.role != 'admin' and request.user != instance.user:
            return Response({"detail": "You can only update your own profile."}, status=status.HTTP_403_FORBIDDEN)
        return super().partial_update(request, *args, **kwargs)

    @action(detail=False, methods=['get', 'patch'])
    def me(self, request):
        try:
            profile = PatientProfile.objects.get(user=request.user)
        except PatientProfile.DoesNotExist:
            return Response({"detail": "Patient profile not found."}, status=status.HTTP_404_NOT_FOUND)
        
        if request.method == 'PATCH':
            serializer = self.get_serializer(profile, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)
        
        serializer = self.get_serializer(profile)
        return Response(serializer.data)

class DoctorProfileViewSet(viewsets.ModelViewSet):
    queryset = DoctorProfile.objects.all()
    serializer_class = DoctorProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role in ['admin', 'staff']:
            return DoctorProfile.objects.all()
        if user.role == 'doctor':
            return DoctorProfile.objects.filter(user=user)
        return DoctorProfile.objects.none()

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        if request.user.role != 'admin' and request.user != instance.user:
            return Response({"detail": "You can only update your own profile."}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        if request.user.role != 'admin' and request.user != instance.user:
            return Response({"detail": "You can only update your own profile."}, status=status.HTTP_403_FORBIDDEN)
        return super().partial_update(request, *args, **kwargs)

    @action(detail=False, methods=['get', 'patch'])
    def me(self, request):
        try:
            profile = DoctorProfile.objects.get(user=request.user)
        except DoctorProfile.DoesNotExist:
            return Response({"detail": "Doctor profile not found."}, status=status.HTTP_404_NOT_FOUND)
        
        if request.method == 'PATCH':
            serializer = self.get_serializer(profile, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)
        
        serializer = self.get_serializer(profile)
        return Response(serializer.data)
    
class StaffProfileViewSet(viewsets.ModelViewSet):
    queryset = StaffProfile.objects.all()
    serializer_class = StaffProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return StaffProfile.objects.all()
        if user.role == 'staff':
            return StaffProfile.objects.filter(user=user)
        return StaffProfile.objects.none()

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
