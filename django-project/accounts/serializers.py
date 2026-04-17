from django.db import transaction
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Organization, PasswordResetToken, RoleDefinition

User = get_user_model()


class RoleDefinitionSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoleDefinition
        fields = ("id", "name", "display_name")


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ("id", "name")


class UserSerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)
    role = RoleDefinitionSerializer(read_only=True)

    class Meta:
        model = User
        fields = ("id", "name", "email", "organization", "role", "is_active", "date_joined")


class RegisterSerializer(serializers.Serializer):
    organization_name = serializers.CharField(max_length=255)
    name = serializers.CharField(max_length=255)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)

    def validate_organization_name(self, value):
        cleaned_value = value.strip()
        if not cleaned_value:
            raise serializers.ValidationError("Organization name is required.")
        if Organization.objects.filter(name__iexact=cleaned_value).exists():
            raise serializers.ValidationError("An organization with this name already exists.")
        return cleaned_value

    def validate_name(self, value):
        cleaned_value = value.strip()
        if not cleaned_value:
            raise serializers.ValidationError("Full name is required.")
        return cleaned_value

    def validate_email(self, value):
        normalized_email = User.objects.normalize_email(value)
        if User.objects.filter(email__iexact=normalized_email).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return normalized_email

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError("Passwords don't match.")
        return attrs

    def create(self, validated_data):
        organization_name = validated_data.pop("organization_name")
        validated_data.pop("confirm_password")
        password = validated_data.pop("password")

        admin_role, _ = RoleDefinition.objects.get_or_create(
            name=RoleDefinition.RoleName.ADMIN,
            defaults={
                "display_name": "Admin",
                "can_create_teams": True,
                "can_create_users": True,
                "can_manage_permissions": True,
                "can_create_projects": True,
                "can_create_tasks": True,
                "can_assign_tasks": True,
                "can_update_task_status": True,
            },
        )

        with transaction.atomic():
            user = User.objects.create_user(
                email=validated_data["email"],
                password=password,
                name=validated_data["name"],
                role=admin_role,
                is_staff=True,
            )
            organization = Organization.objects.create(name=organization_name, admin=user)
            user.organization = organization
            user.save(update_fields=["organization"])
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        try:
            user = User.objects.get(email__iexact=value)
        except User.DoesNotExist:
            raise serializers.ValidationError("No account found with this email address.")
        return value


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class ResetPasswordSerializer(serializers.Serializer):
    token = serializers.UUIDField()
    new_password = serializers.CharField(min_length=6, write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError("Passwords don't match.")

        try:
            reset_token = PasswordResetToken.objects.select_related("user").get(token=attrs["token"])
            if not reset_token.is_valid():
                raise serializers.ValidationError("Token is invalid or expired.")
        except PasswordResetToken.DoesNotExist:
            raise serializers.ValidationError("Invalid token.")

        return attrs
