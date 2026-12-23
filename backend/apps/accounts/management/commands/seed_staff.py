"""Crée les comptes admin et agent de démo s'ils n'existent pas encore."""

from __future__ import annotations

import os

from django.conf import settings
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from apps.accounts.models import StaffProfile

DEMO_ADMIN_USERNAME = "admin"
DEMO_ADMIN_EMAIL = "admin@ambadrcor.local"
DEMO_AGENT_EMAIL = "agent@ambadrcor.local"


def _password(env_key: str, demo_fallback: str) -> str:
    configured = os.getenv(env_key, "").strip()
    if configured:
        return configured
    if getattr(settings, "DEBUG", False):
        return demo_fallback
    return demo_fallback


def ensure_demo_staff_accounts() -> dict[str, bool]:
    """
    Idempotent : crée admin Django + agent back-office s'ils manquent.
    Ne réécrit jamais le mot de passe d'un compte déjà existant.
    """
    admin_password = _password("DJANGO_ADMIN_PASSWORD", "AdminChangeMe!2026")
    agent_password = _password("BACKOFFICE_AGENT_PASSWORD", "AgentChangeMe!2026")

    admin, admin_created = User.objects.get_or_create(
        username=DEMO_ADMIN_USERNAME,
        defaults={
            "email": DEMO_ADMIN_EMAIL,
            "is_staff": True,
            "is_superuser": True,
            "is_active": True,
        },
    )
    admin.email = DEMO_ADMIN_EMAIL
    admin.is_staff = True
    admin.is_superuser = True
    admin.is_active = True
    if admin_created or not admin.has_usable_password():
        admin.set_password(admin_password)
    admin.save()
    StaffProfile.objects.update_or_create(
        user=admin,
        defaults={
            "role": StaffProfile.Role.ADMIN,
            "display_name": "Administrateur",
        },
    )

    agent, agent_created = User.objects.get_or_create(
        username=DEMO_AGENT_EMAIL,
        defaults={
            "email": DEMO_AGENT_EMAIL,
            "is_staff": True,
            "is_superuser": False,
            "is_active": True,
        },
    )
    agent.email = DEMO_AGENT_EMAIL
    agent.is_staff = True
    agent.is_active = True
    if agent_created or not agent.has_usable_password():
        agent.set_password(agent_password)
    agent.save()
    StaffProfile.objects.update_or_create(
        user=agent,
        defaults={
            "role": StaffProfile.Role.ADMIN,
            "display_name": "Agent Ambassade",
        },
    )

    for other in User.objects.filter(is_superuser=True).exclude(pk=admin.pk):
        other.is_staff = True
        other.save(update_fields=["is_staff"])
        StaffProfile.objects.update_or_create(
            user=other,
            defaults={
                "role": StaffProfile.Role.ADMIN,
                "display_name": other.get_full_name() or other.username or "Administrateur",
            },
        )

    return {"admin_created": admin_created, "agent_created": agent_created}


class Command(BaseCommand):
    help = "Crée admin Django + agent back-office s'ils n'existent pas."

    def handle(self, *args, **options):
        result = ensure_demo_staff_accounts()
        admin_action = "créé" if result["admin_created"] else "conservé"
        agent_action = "créé" if result["agent_created"] else "conservé"
        self.stdout.write(self.style.SUCCESS(f"Admin {admin_action} : {DEMO_ADMIN_USERNAME}"))
        self.stdout.write(self.style.SUCCESS(f"Agent {agent_action} : {DEMO_AGENT_EMAIL} (rôle admin)"))
