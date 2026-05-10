from rest_framework import serializers
from .models import User, PatientProfile, DoctorProfile, StaffProfile

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'phone_number', 'cin', 'address', 'password', 'first_name', 'last_name']

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance

class PatientProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_email = serializers.CharField(source='user.email', required=False)
    user_phone = serializers.CharField(source='user.phone_number', required=False)
    user_address = serializers.CharField(source='user.address', required=False)
    username = serializers.CharField(source='user.username', read_only=True)
    first_name = serializers.CharField(source='user.first_name', required=False)
    last_name = serializers.CharField(source='user.last_name', required=False)

    class Meta:
        model = PatientProfile
        fields = ['id', 'user', 'username', 'user_email', 'user_phone', 'user_address', 'first_name', 'last_name', 'date_of_birth', 'medical_history', 'blood_group']

    def update(self, instance, validated_data):
        user_data = {}
        if 'user' in validated_data:
            user_nested = validated_data.pop('user')
            if 'email' in user_nested:
                user_data['email'] = user_nested['email']
            if 'phone_number' in user_nested:
                user_data['phone_number'] = user_nested['phone_number']
            if 'address' in user_nested:
                user_data['address'] = user_nested['address']
        
        if 'first_name' in validated_data:
            user_data['first_name'] = validated_data.pop('first_name')
        if 'last_name' in validated_data:
            user_data['last_name'] = validated_data.pop('last_name')
        
        if user_data:
            for attr, value in user_data.items():
                setattr(instance.user, attr, value)
            instance.user.save()
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class DoctorProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_email = serializers.CharField(source='user.email', required=False)
    user_phone = serializers.CharField(source='user.phone_number', required=False)
    user_address = serializers.CharField(source='user.address', required=False)
    username = serializers.CharField(source='user.username', read_only=True)
    first_name = serializers.CharField(source='user.first_name', required=False)
    last_name = serializers.CharField(source='user.last_name', required=False)

    class Meta:
        model = DoctorProfile
        fields = ['id', 'user', 'username', 'user_email', 'user_phone', 'user_address', 'first_name', 'last_name', 'specialization', 'experience_years', 'available']

    def update(self, instance, validated_data):
        user_data = {}
        if 'user' in validated_data:
            user_nested = validated_data.pop('user')
            if 'email' in user_nested:
                user_data['email'] = user_nested['email']
            if 'phone_number' in user_nested:
                user_data['phone_number'] = user_nested['phone_number']
            if 'address' in user_nested:
                user_data['address'] = user_nested['address']
        
        if 'first_name' in validated_data:
            user_data['first_name'] = validated_data.pop('first_name')
        if 'last_name' in validated_data:
            user_data['last_name'] = validated_data.pop('last_name')
        
        if user_data:
            for attr, value in user_data.items():
                setattr(instance.user, attr, value)
            instance.user.save()
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class StaffProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = StaffProfile
        fields = '__all__'

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.db.models import Q

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['username'].required = False
        self.fields['identifier'] = serializers.CharField(required=True)

    def validate(self, attrs):
        identifier = attrs.get('identifier')
        password = attrs.get('password')

        user = User.objects.filter(
            Q(username=identifier) | Q(cin=identifier) | Q(phone_number=identifier)
        ).first()

        if user and user.check_password(password):
            if not user.is_active:
                raise serializers.ValidationError("Account is disabled or pending OTP verification.")
            attrs['username'] = user.username
        else:
            raise serializers.ValidationError("No active account found with the given credentials.")

        return super().validate(attrs)

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['role'] = user.role
        return token
