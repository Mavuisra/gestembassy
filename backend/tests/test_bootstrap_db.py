"""Bootstrap SQLite fichier quand les tables publiques manquent."""

from __future__ import annotations

import pytest
from django.contrib.auth.models import User
from django.core.management import call_command
from django.db import connections

from apps.accounts.models import StaffProfile
from apps.public_content.models import NewsArticle
from infrastructure.bootstrap_db import ensure_database_ready


@pytest.fixture
def file_sqlite(tmp_path, settings):
    db_path = tmp_path / "bootstrap.sqlite3"
    settings.DATABASES["default"] = {
        **settings.DATABASES["default"],
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": str(db_path),
        "ATOMIC_REQUESTS": False,
    }
    connections.close_all()
    call_command("migrate", interactive=False, verbosity=0)
    call_command("seed_public_content", verbosity=0)
    yield db_path
    connections.close_all()


@pytest.mark.django_db(transaction=True)
def test_ensure_database_ready_recreates_missing_news_table(file_sqlite):
    connections.close_all()
    # Simule drift prod : fichier SQLite présent mais table news absente
    import sqlite3

    conn = sqlite3.connect(str(file_sqlite))
    conn.execute("DROP TABLE IF EXISTS public_content_newsarticle")
    conn.commit()
    conn.close()

    connections.close_all()
    ensure_database_ready()

    assert NewsArticle.objects.filter(is_published=True).exists()
    assert NewsArticle.objects.filter(is_published=True).count() >= 1
    assert User.objects.filter(username="admin", is_superuser=True).exists()
    assert User.objects.filter(username="agent@ambadrcor.local", is_staff=True).exists()


@pytest.mark.django_db(transaction=True)
def test_ensure_database_ready_reaffirms_admin_when_schema_ok(file_sqlite):
    User.objects.filter(username="admin").delete()
    User.objects.filter(username="agent@ambadrcor.local").delete()
    assert not User.objects.filter(username="admin").exists()

    ensure_database_ready()

    admin = User.objects.get(username="admin")
    assert admin.is_superuser and admin.is_staff
    assert admin.check_password("AdminChangeMe!2026")
    agent = User.objects.get(username="agent@ambadrcor.local")
    assert agent.is_staff and agent.check_password("AgentChangeMe!2026")
    assert StaffProfile.objects.filter(user=admin, role=StaffProfile.Role.ADMIN).exists()
    assert StaffProfile.objects.filter(user=agent, role=StaffProfile.Role.ADMIN).exists()


@pytest.mark.django_db
def test_seed_staff_does_not_reset_existing_password():
    from django.core.management import call_command

    call_command("seed_staff", verbosity=0)
    admin = User.objects.get(username="admin")
    admin.set_password("NouveauMotDePasse!2026")
    admin.save(update_fields=["password"])

    call_command("seed_staff", verbosity=0)

    admin.refresh_from_db()
    assert admin.check_password("NouveauMotDePasse!2026")
    assert not admin.check_password("AdminChangeMe!2026")
