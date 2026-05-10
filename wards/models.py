from django.db import models
from users.models import PatientProfile

class Room(models.Model):
    number = models.CharField(max_length=10, unique=True)
    capacity = models.IntegerField(default=1)
    
    def __str__(self):
        return f"Room {self.number}"

class Admission(models.Model):
    patient = models.ForeignKey(PatientProfile, on_delete=models.CASCADE, related_name='admissions')
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='admissions')
    admitted_at = models.DateTimeField(auto_now_add=True)
    discharged_at = models.DateTimeField(null=True, blank=True)
    reason = models.TextField()
    
    def __str__(self):
        return f"{self.patient.user.username} in {self.room.number}"
