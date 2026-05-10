from django.db import models
from users.models import PatientProfile
from records.models import Prescription

class Medication(models.Model):
    name = models.CharField(max_length=100)
    stock = models.IntegerField(default=0)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    
    def __str__(self):
        return self.name

class Dispense(models.Model):
    prescription = models.ForeignKey(Prescription, on_delete=models.CASCADE, related_name='dispenses')
    medication = models.ForeignKey(Medication, on_delete=models.CASCADE)
    quantity = models.IntegerField()
    dispensed_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.medication.name} - {self.quantity} for {self.prescription.patient.user.username}"
