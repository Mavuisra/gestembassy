"""Couverture complémentaire des vues CMS / contacts / documents / pages."""

from __future__ import annotations

import pytest
from django.contrib.auth.models import User
from rest_framework.test import APIClient

from apps.accounts.models import CitizenProfile, VisaSupportingDocument
from apps.public_content.models import ContactMessage, EditorialPage, FaqItem, NewsArticle
from tests.test_backoffice_cms import _auth, _staff


@pytest.mark.django_db
def test_cms_lists_deletes_and_validation_errors():
    _, token = _staff("comms-cov@ambadrcor.local", "comms")
    client = _auth(token)

    bad_news = client.post("/api/v1/backoffice/news/", {"title_fr": "x", "body_fr": "ok"}, format="json")
    assert bad_news.status_code == 400

    first = client.post(
        "/api/v1/backoffice/news/",
        {"title_fr": "Titre unique slug", "body_fr": "Corps assez long.", "slug": "slug-fixe"},
        format="json",
    )
    assert first.status_code == 201
    news_id = first.json()["data"]["id"]
    clash = client.post(
        "/api/v1/backoffice/news/",
        {"title_fr": "Autre titre", "body_fr": "Corps assez long.", "slug": "slug-fixe"},
        format="json",
    )
    assert clash.status_code == 400
    listed = client.get("/api/v1/backoffice/news/")
    assert listed.status_code == 200
    missing = client.get("/api/v1/backoffice/news/99999/")
    assert missing.status_code == 404
    deleted = client.delete(f"/api/v1/backoffice/news/{news_id}/")
    assert deleted.status_code == 200
    assert not NewsArticle.objects.filter(pk=news_id).exists()

    faq = client.post(
        "/api/v1/backoffice/faq/",
        {"category": "visa", "question_fr": "Question couverture ?", "answer_fr": "Réponse."},
        format="json",
    )
    faq_id = faq.json()["data"]["id"]
    assert client.get("/api/v1/backoffice/faq/").status_code == 200
    assert client.get(f"/api/v1/backoffice/faq/{faq_id}/").status_code == 200
    assert client.delete(f"/api/v1/backoffice/faq/{faq_id}/").status_code == 200
    assert not FaqItem.objects.filter(pk=faq_id).exists()
    assert client.get("/api/v1/backoffice/faq/99999/").status_code == 404

    svc = client.post(
        "/api/v1/backoffice/services/",
        {"title_fr": "Service couverture", "summary_fr": "Résumé du service."},
        format="json",
    )
    svc_id = svc.json()["data"]["id"]
    assert client.get(f"/api/v1/backoffice/services/{svc_id}/").status_code == 200
    assert client.delete(f"/api/v1/backoffice/services/{svc_id}/").status_code == 200
    assert client.delete("/api/v1/backoffice/services/99999/").status_code == 404


@pytest.mark.django_db
def test_pages_contacts_documents_and_staff_errors():
    _, token = _staff("admin-cov@ambadrcor.local", "admin")
    client = _auth(token)

    pages = client.get("/api/v1/backoffice/pages/")
    assert pages.status_code == 200
    assert {row["slug"] for row in pages.json()["data"]} >= {"tourism", "invest", "scholarships"}
    missing_page = client.get("/api/v1/backoffice/pages/unknown/")
    assert missing_page.status_code == 404
    bad_put = client.put("/api/v1/backoffice/pages/unknown/", {"title_fr": "X"}, format="json")
    assert bad_put.status_code == 404

    EditorialPage.objects.create(slug="tourism", title_fr="Tourisme", is_published=False)
    public = APIClient()
    unpublished = public.get("/api/v1/pages/tourism/")
    assert unpublished.status_code == 404

    ContactMessage.objects.create(
        category="other",
        full_name="Filtre Nom",
        email="filtre@example.com",
        subject="Sujet filtre",
        message="Texte",
        is_handled=False,
    )
    filtered = client.get("/api/v1/backoffice/contacts/?handled=0&q=filtre")
    assert filtered.status_code == 200
    assert len(filtered.json()["data"]) == 1
    handled = client.get("/api/v1/backoffice/contacts/?handled=1")
    assert handled.json()["data"] == []
    assert client.get("/api/v1/backoffice/contacts/99999/").status_code == 404

    docs = client.get("/api/v1/backoffice/documents/?q=introuvable&type=passport")
    assert docs.status_code == 200
    assert docs.json()["data"] == []

    users = client.get("/api/v1/backoffice/users/")
    assert users.status_code == 200

    weak = client.post(
        "/api/v1/backoffice/staff/",
        {"email": "faible@ambadrcor.local", "display_name": "Faible", "role": "comms", "password": "123"},
        format="json",
    )
    assert weak.status_code == 400
    missing_staff = client.post(
        "/api/v1/backoffice/staff/99999/reset-password/",
        {"password": "ResetPass123!"},
        format="json",
    )
    assert missing_staff.status_code == 404

    staff_user = User.objects.create_user(
        username="pas-usager@ambadrcor.local",
        email="pas-usager@ambadrcor.local",
        password="StaffPass123!",
        is_staff=True,
    )
    CitizenProfile.objects.create(user=staff_user, nom="Staff", post_nom="", prenom="X", telephone="010")
    hidden = client.get(f"/api/v1/backoffice/users/{staff_user.id}/")
    assert hidden.status_code == 404
    bad_patch = client.patch("/api/v1/backoffice/users/99999/", {"is_active": False}, format="json")
    assert bad_patch.status_code == 404
    no_flag = client.patch("/api/v1/backoffice/users/1/", {}, format="json")
    assert no_flag.status_code == 400
