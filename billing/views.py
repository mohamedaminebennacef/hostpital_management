from rest_framework import viewsets, permissions
from rest_framework.exceptions import PermissionDenied
from .models import Invoice, Payment
from .serializers import InvoiceSerializer, PaymentSerializer

class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Invoice.objects.filter(patient__user=user)
        if user.role == 'doctor':
            return Invoice.objects.filter(appointment__doctor__user=user)
        return Invoice.objects.all()

    def perform_create(self, serializer):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can create invoices.")
        serializer.save()

    def perform_update(self, serializer):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can update invoices.")
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can delete invoices.")
        instance.delete()

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Payment.objects.filter(invoice__patient__user=user)
        if user.role == 'doctor':
            return Payment.objects.filter(invoice__appointment__doctor__user=user)
        return Payment.objects.all()

    def perform_create(self, serializer):
        user = self.request.user
        invoice = serializer.validated_data.get('invoice')

        # Allow patients to submit payments for their own invoices
        if user.role == 'patient':
            if invoice.patient.user_id != user.id:
                raise PermissionDenied("Patients can only pay their own invoices.")
            payment = serializer.save()
            # Mark invoice as paid if payments cover or exceed amount
            total_paid = sum(p.amount_paid for p in invoice.payments.all())
            if total_paid >= invoice.amount:
                invoice.status = 'paid'
                invoice.save(update_fields=['status'])
            return

        # Staff/admin can register payments normally
        if user.role in ['staff', 'admin']:
            payment = serializer.save()
            total_paid = sum(p.amount_paid for p in invoice.payments.all())
            if total_paid >= invoice.amount:
                invoice.status = 'paid'
                invoice.save(update_fields=['status'])
            return

        raise PermissionDenied("Not authorized to register payments.")

    def perform_update(self, serializer):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can update payments.")
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role not in ['staff', 'admin']:
            raise PermissionDenied("Only staff or admins can delete payments.")
        instance.delete()


def generated_history_note_4():
    return 'views history 4'


def generated_history_note_12():
    return 'views history 12'


def generated_history_note_20():
    return 'views history 20'


def generated_history_note_28():
    return 'views history 28'


def generated_history_note_36():
    return 'views history 36'


def generated_history_note_44():
    return 'views history 44'


def generated_history_note_52():
    return 'views history 52'


def generated_history_note_101():
    return 'views history 101'


def generated_history_note_102():
    return 'views history 102'


def generated_history_note_103():
    return 'views history 103'
