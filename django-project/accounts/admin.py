from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Organization, PasswordResetToken, RoleDefinition, User


@admin.register(RoleDefinition)
class RoleDefinitionAdmin(admin.ModelAdmin):
    list_display = (
        "display_name",
        "name",
        "can_create_users",
        "can_create_teams",
        "can_create_projects",
        "can_create_tasks",
    )
    search_fields = ("display_name", "name")
    ordering = ("id",)


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ("name", "admin", "created_at")
    search_fields = ("name", "admin__email", "admin__name")
    readonly_fields = ("created_at", "updated_at")


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering = ("email",)
    list_display = ("email", "name", "organization", "role", "is_staff", "is_active")
    search_fields = ("email", "name", "organization__name", "role__display_name")
    list_filter = ("is_staff", "is_active", "organization", "role")
    readonly_fields = ("date_joined", "updated_at", "last_login")

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Workspace", {"fields": ("name", "organization", "role")}),
        (
            "Permissions",
            {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")},
        ),
        ("Important dates", {"fields": ("last_login", "date_joined", "updated_at")}),
    )

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "email",
                    "name",
                    "organization",
                    "role",
                    "password1",
                    "password2",
                    "is_staff",
                    "is_superuser",
                ),
            },
        ),
    )

    filter_horizontal = ("groups", "user_permissions")


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    list_display = ("user", "organization", "used", "created_at")
    search_fields = ("user__email", "organization__name")
    readonly_fields = ("created_at",)
