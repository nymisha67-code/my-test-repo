from django.conf import settings
from django.db import models
from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin,
)
from django.utils import timezone
import uuid


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Users must have an email address")
        email = self.normalize_email(email)
        extra_fields.setdefault("is_active", True)
        user = self.model(email=email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        extra_fields.setdefault("name", "Superuser")
        return self.create_user(email, password, **extra_fields)


class RoleDefinition(models.Model):
    class RoleName(models.TextChoices):
        ADMIN = "admin", "Admin"
        PROJECT_MANAGER = "project_manager", "Project Manager"
        TEAM_MEMBER = "team_member", "Team Member"

    name = models.CharField(max_length=32, unique=True, choices=RoleName.choices)
    display_name = models.CharField(max_length=64, unique=True)
    can_create_teams = models.BooleanField(default=False)
    can_create_users = models.BooleanField(default=False)
    can_manage_permissions = models.BooleanField(default=False)
    can_create_projects = models.BooleanField(default=False)
    can_create_tasks = models.BooleanField(default=False)
    can_assign_tasks = models.BooleanField(default=False)
    can_update_task_status = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ("id",)

    def __str__(self):
        return self.display_name


class Organization(models.Model):
    name = models.CharField(max_length=255, unique=True)
    admin = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="administered_organization",
        null=True,
        blank=True,
    )
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("name",)

    def __str__(self):
        return self.name


class User(AbstractBaseUser, PermissionsMixin):
    organization = models.ForeignKey(
        Organization,
        on_delete=models.PROTECT,
        related_name="users",
        null=True,
        blank=True,
    )
    role = models.ForeignKey(
        RoleDefinition,
        on_delete=models.PROTECT,
        related_name="users",
        null=True,
        blank=True,
    )
    name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    def __str__(self):
        return self.email


class PasswordResetToken(models.Model):
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="password_reset_tokens",
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="password_reset_tokens")
    token = models.UUIDField(default=uuid.uuid4, unique=True)
    created_at = models.DateTimeField(default=timezone.now)
    used = models.BooleanField(default=False)

    class Meta:
        ordering = ("-created_at",)

    def save(self, *args, **kwargs):
        if self.user_id and not self.organization_id:
            self.organization = self.user.organization
        super().save(*args, **kwargs)

    def is_valid(self):
        return not self.used and (timezone.now() - self.created_at).total_seconds() < 3600

    def __str__(self):
        return f"Password reset token for {self.user.email}"
