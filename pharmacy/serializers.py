from rest_framework import serializers
from .models import Medication, Dispense

class MedicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Medication
        fields = '__all__'

class DispenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dispense
        fields = '__all__'
