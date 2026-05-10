from django.db import models
from users.models import PatientProfile, DoctorProfile
from appointments.models import Appointment

class MedicalRecord(models.Model):
    patient = models.ForeignKey(PatientProfile, on_delete=models.CASCADE, related_name='medical_records')
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.SET_NULL, null=True, related_name='authored_records')
    appointment = models.OneToOneField(Appointment, on_delete=models.SET_NULL, null=True, blank=True)
    diagnosis = models.TextField()
    symptoms = models.TextField()
    treatment_plan = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Record for {self.patient.user.username} on {self.created_at.date()}"


class RecordDocument(models.Model):
    DOCUMENT_TYPE_CHOICES = (
        ('analysis', 'Analysis'),
        ('diagnosis', 'Diagnosis'),
        ('imaging', 'Imaging'),
        ('prescription', 'Prescription'),
        ('other', 'Other'),
    )

    record = models.ForeignKey(MedicalRecord, on_delete=models.CASCADE, related_name='documents')
    uploaded_by = models.ForeignKey(DoctorProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name='uploaded_documents')
    title = models.CharField(max_length=255, blank=True)
    document_type = models.CharField(max_length=30, choices=DOCUMENT_TYPE_CHOICES, default='other')
    category = models.CharField(max_length=100, blank=True)
    is_signed_report = models.BooleanField(default=False)
    file = models.FileField(upload_to='medical-records/%Y/%m/%d/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title or f"Document for record #{self.record_id}"

class Prescription(models.Model):
    record = models.ForeignKey(MedicalRecord, on_delete=models.CASCADE, related_name='prescriptions')
    medication_name = models.CharField(max_length=200)
    dosage = models.CharField(max_length=100)
    frequency = models.CharField(max_length=100)
    duration = models.CharField(max_length=100)
    notes = models.TextField(blank=True, null=True)
    is_dispensed = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.medication_name} for {self.record.patient.user.username}"
