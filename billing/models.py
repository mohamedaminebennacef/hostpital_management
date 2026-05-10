from django.db import models
from users.models import PatientProfile
from appointments.models import Appointment

class Invoice(models.Model):
    STATUS_CHOICES = (
        ('unpaid', 'Unpaid'),
        ('paid', 'Paid'),
        ('cancelled', 'Cancelled'),
    )
    patient = models.ForeignKey(PatientProfile, on_delete=models.CASCADE, related_name='invoices')
    appointment = models.ForeignKey(Appointment, on_delete=models.SET_NULL, null=True, blank=True, related_name='invoices')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    due_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='unpaid')
    issued_date = models.DateField(auto_now_add=True)
    description = models.TextField()

    def __str__(self):
        return f"Invoice {self.id} for {self.patient.user.username} - {self.amount}"

class Payment(models.Model):
    METHOD_CHOICES = (
        ('credit_card', 'Credit Card'),
        ('cash', 'Cash'),
        ('insurance', 'Insurance'),
        ('bank_transfer', 'Bank Transfer'),
    )
    invoice = models.ForeignKey(Invoice, on_delete=models.CASCADE, related_name='payments')
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2)
    payment_date = models.DateTimeField(auto_now_add=True)
    payment_method = models.CharField(max_length=20, choices=METHOD_CHOICES)
    transaction_id = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return f"Payment of {self.amount_paid} for Invoice {self.invoice.id}"
