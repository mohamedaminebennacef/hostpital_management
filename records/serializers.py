from rest_framework import serializers
from .models import MedicalRecord, Prescription, RecordDocument


class RecordDocumentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = RecordDocument
        fields = '__all__'
        read_only_fields = ['uploaded_by', 'uploaded_at']

    def get_file_url(self, obj):
        request = self.context.get('request')
        if not obj.file:
            return None
        if request is not None:
            return request.build_absolute_uri(obj.file.url)
        return obj.file.url

    def validate_file(self, uploaded_file):
        max_size = 15 * 1024 * 1024
        if uploaded_file.size > max_size:
            raise serializers.ValidationError("File too large. Maximum size is 15MB.")
        return uploaded_file

class PrescriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prescription
        fields = '__all__'
        read_only_fields = ['is_dispensed']


class MedicalRecordSerializer(serializers.ModelSerializer):
    prescriptions = PrescriptionSerializer(many=True, read_only=True)
    documents = RecordDocumentSerializer(many=True, read_only=True)

    class Meta:
        model = MedicalRecord
        fields = '__all__'
