from django.contrib.auth import authenticate
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Skill, User

class RegisterSerializer(serializers.ModelSerializer):
    password         = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model  = User
        fields = ['id', 'full_name', 'email', 'password', 'confirm_password', 'role', 'skills']
        extra_kwargs = {
            'full_name': {'required': False},
            'role':      {'required': False},
        }

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        if data.get('role') == 'staff' and not data.get('skills'):
            raise serializers.ValidationError({"skills": "Staff must have at least one skill."})
        return data

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        skills = validated_data.pop('skills', [])

        # Use email as username since you don't have a separate username field
        user = User.objects.create_user(
            username  = validated_data['email'],  # ← AbstractUser requires username
            email     = validated_data['email'],
            password  = validated_data['password'],
            role      = validated_data.get('role', 'student'),  # ← .get() only takes 2 args
            full_name = validated_data.get('full_name', ''),
        )
        user.skills.set(skills)
        return user
    

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(username=data['username'], password=data['password'])
        if not user:
            raise serializers.ValidationError({"detail": "Invalid credentials."})
        if not user.is_active:
            raise serializers.ValidationError({"detail": "This account is inactive."})
        data['user'] = user
        return data

class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name']    

class UserSerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)
    class Meta:
        model = User
        fields = ['id', 'full_name', 'email', 'role', 'skills']


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        return token                   