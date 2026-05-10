from rest_framework import serializers
from .models import Appointment
from django.utils import timezone

class AppointmentSerializer(serializers.ModelSerializer):
    patient = serializers.PrimaryKeyRelatedField(read_only=True)
    doctor = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Appointment
        fields = '__all__'

    def validate(self, attrs):
        date_time = attrs.get('date_time')
        if date_time and date_time <= timezone.now():
            raise serializers.ValidationError({"date_time": "Appointment must be scheduled in the future."})

        reason = attrs.get('reason')
        if reason is not None and len(reason.strip()) < 5:
            raise serializers.ValidationError({"reason": "Reason is too short."})

        return attrs
