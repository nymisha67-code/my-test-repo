from django.apps import apps
from django.db.models.signals import post_migrate
from django.dispatch import receiver


ROLE_DEFINITIONS = (
    {
        "name": "admin",
        "defaults": {
            "display_name": "Admin",
            "can_create_teams": True,
            "can_create_users": True,
            "can_manage_permissions": True,
            "can_create_projects": True,
            "can_create_tasks": True,
            "can_assign_tasks": True,
            "can_update_task_status": True,
        },
    },
    {
        "name": "project_manager",
        "defaults": {
            "display_name": "Project Manager",
            "can_create_teams": True,
            "can_create_users": False,
            "can_manage_permissions": False,
            "can_create_projects": True,
            "can_create_tasks": True,
            "can_assign_tasks": True,
            "can_update_task_status": True,
        },
    },
    {
        "name": "team_member",
        "defaults": {
            "display_name": "Team Member",
            "can_create_teams": False,
            "can_create_users": False,
            "can_manage_permissions": False,
            "can_create_projects": False,
            "can_create_tasks": False,
            "can_assign_tasks": False,
            "can_update_task_status": True,
        },
    },
)


@receiver(post_migrate)
def seed_role_definitions(sender, **kwargs):
    if sender.label != "accounts":
        return

    RoleDefinition = apps.get_model("accounts", "RoleDefinition")

    for role in ROLE_DEFINITIONS:
        RoleDefinition.objects.update_or_create(
            name=role["name"],
            defaults=role["defaults"],
        )
