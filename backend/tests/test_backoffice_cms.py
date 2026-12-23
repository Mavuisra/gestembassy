"""Tests d'intégration — CMS, contacts, équipe, usagers, documents, alertes, pages."""

from __future__ import annotations

import pytest
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.authtoken.models import Token
from rest_framework.test import APIClient

from apps.accounts.models import CitizenProfile, Incident, StaffProfile, VisaPreApplication, VisaSupportingDocument
from apps.public_content.models import ContactMessage, FaqItem, NewsArticle


def _staff(email: str, role: str, password: str = "StaffPass123!") -> tuple[User, str]:
    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        is_staff=True,
        is_active=True,
    )
    StaffProfile.objects.create(user=user, role=role, display_name=email.split("@")[0])
    token = Token.objects.create(user=user)
    return user, token.key


def _auth(token: str) -> APIClient:
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
    return client


@pytest.mark.django_db
def test_comms_can_create_and_update_news():
    _, token = _staff("comms@ambadrcor.local", "comms")
    client = _auth(token)
    created = client.post(
        "/api/v1/backoffice/news/",
        {
            "title_fr": "Communiqué test",
            "body_fr": "Corps du communiqué.",
            "summary_fr": "Résumé",
            "category": "communique",
            "is_published": True,
        },
        format="json",
    )
    assert created.status_code == 201
    news_id = created.json()["data"]["id"]
    assert created.json()["data"]["slug"]
    assert NewsArticle.objects.filter(pk=news_id, title_fr="Communiqué test").exists()

    patched = client.patch(
        f"/api/v1/backoffice/news/{news_id}/",
        {"title_fr": "Communiqué modifié", "title_en": "Updated release"},
        format="json",
    )
    assert patched.status_code == 200
    assert patched.json()["data"]["title_fr"] == "Communiqué modifié"
    detail = client.get(f"/api/v1/backoffice/news/{news_id}/")
    assert detail.status_code == 200
    assert detail.json()["data"]["title_en"] == "Updated release"


@pytest.mark.django_db
def test_assistance_cannot_create_news():
    _, token = _staff("assist@ambadrcor.local", "assistance")
    client = _auth(token)
    response = client.post(
        "/api/v1/backoffice/news/",
        {"title_fr": "Interdit", "body_fr": "Non"},
        format="json",
    )
    assert response.status_code == 403


@pytest.mark.django_db
def test_faq_and_service_crud():
    _, token = _staff("comms2@ambadrcor.local", "comms")
    client = _auth(token)
    faq = client.post(
        "/api/v1/backoffice/faq/",
        {
            "category": "visa",
            "question_fr": "Comment déposer un visa ?",
            "answer_fr": "Via le portail.",
            "is_published": True,
        },
        format="json",
    )
    assert faq.status_code == 201
    faq_id = faq.json()["data"]["id"]
    upd = client.patch(
        f"/api/v1/backoffice/faq/{faq_id}/",
        {"answer_fr": "Via l'espace usager."},
        format="json",
    )
    assert upd.status_code == 200
    assert FaqItem.objects.get(pk=faq_id).answer_fr == "Via l'espace usager."

    svc = client.post(
        "/api/v1/backoffice/services/",
        {
            "slug": "legalisation-test",
            "title_fr": "Légalisation",
            "summary_fr": "Faire légaliser un acte.",
            "is_published": True,
        },
        format="json",
    )
    assert svc.status_code == 201
    svc_id = svc.json()["data"]["id"]
    listed = client.get("/api/v1/backoffice/services/")
    assert listed.status_code == 200
    assert any(row["id"] == svc_id for row in listed.json()["data"])
    patched = client.patch(
        f"/api/v1/backoffice/services/{svc_id}/",
        {"title_en": "Legalisation"},
        format="json",
    )
    assert patched.status_code == 200
    assert patched.json()["data"]["title_en"] == "Legalisation"


@pytest.mark.django_db
def test_contact_messages_list_and_handle():
    ContactMessage.objects.create(
        category="visa",
        full_name="Amina Test",
        email="amina@example.com",
        subject="Question visa",
        message="Bonjour, délai visa ?",
    )
    _, token = _staff("consul@ambadrcor.local", "consular")
    client = _auth(token)
    listed = client.get("/api/v1/backoffice/contacts/")
    assert listed.status_code == 200
    rows = listed.json()["data"]
    assert len(rows) == 1
    contact_id = rows[0]["id"]
    detail = client.get(f"/api/v1/backoffice/contacts/{contact_id}/")
    assert detail.status_code == 200
    assert detail.json()["data"]["message"] == "Bonjour, délai visa ?"
    handled = client.patch(
        f"/api/v1/backoffice/contacts/{contact_id}/",
        {"is_handled": True},
        format="json",
    )
    assert handled.status_code == 200
    assert ContactMessage.objects.get(pk=contact_id).is_handled is True


@pytest.mark.django_db
def test_admin_can_create_deactivate_and_reset_agent():
    admin, token = _staff("admin-bo@ambadrcor.local", "admin")
    client = _auth(token)
    created = client.post(
        "/api/v1/backoffice/staff/",
        {
            "email": "nouveau.agent@ambadrcor.local",
            "display_name": "Nouvel Agent",
            "role": "consular",
            "password": "AgentPass123!",
        },
        format="json",
    )
    assert created.status_code == 201
    user_id = created.json()["data"]["user_id"]
    agent = User.objects.get(pk=user_id)
    assert agent.is_staff is True
    assert agent.check_password("AgentPass123!")

    deactivated = client.patch(
        "/api/v1/backoffice/staff/",
        {"user_id": user_id, "is_active": False},
        format="json",
    )
    assert deactivated.status_code == 200
    agent.refresh_from_db()
    assert agent.is_active is False

    reset = client.post(
        f"/api/v1/backoffice/staff/{user_id}/reset-password/",
        {"password": "ResetPass123!"},
        format="json",
    )
    assert reset.status_code == 200
    agent.refresh_from_db()
    assert agent.check_password("ResetPass123!")

    self_block = client.patch(
        "/api/v1/backoffice/staff/",
        {"user_id": admin.id, "is_active": False},
        format="json",
    )
    assert self_block.status_code == 400


@pytest.mark.django_db
def test_consular_cannot_manage_staff():
    _, token = _staff("consul2@ambadrcor.local", "consular")
    client = _auth(token)
    response = client.post(
        "/api/v1/backoffice/staff/",
        {
            "email": "x@ambadrcor.local",
            "display_name": "X",
            "role": "comms",
            "password": "AgentPass123!",
        },
        format="json",
    )
    assert response.status_code == 403


@pytest.mark.django_db
def test_citizen_detail_deactivate_and_related_cases():
    citizen = User.objects.create_user(
        username="citoyen@example.com",
        email="citoyen@example.com",
        password="CitizenPass123!",
        is_staff=False,
    )
    CitizenProfile.objects.create(
        user=citizen,
        nom="Kabasele",
        post_nom="Mbuyi",
        prenom="Amina",
        telephone="010",
    )
    VisaPreApplication.objects.create(
        user=citizen,
        reference="VISA-TEST-1",
        status="submitted",
        visa_type="touristique",
        nom="Kabasele",
        post_nom="Mbuyi",
        prenom="Amina",
        date_naissance="1990-01-01",
        nationalite="RDC",
        sexe="F",
        email="citoyen@example.com",
        telephone="010",
        passeport_numero="P1",
        passeport_delivre_le="2020-01-01",
        passeport_expire_le="2030-01-01",
        passeport_delivre_par="Kinshasa",
        date_entree_prevue="2026-12-01",
        date_sortie_prevue="2026-12-20",
        motif_voyage="Tourisme",
        lieu_destination="Séoul",
        hebergement_type="hotel",
        hebergement_adresse="Séoul",
        hebergement_contact="Hotel",
        accept_conditions=True,
    )
    _, token = _staff("consul3@ambadrcor.local", "consular")
    client = _auth(token)
    detail = client.get(f"/api/v1/backoffice/users/{citizen.id}/")
    assert detail.status_code == 200
    payload = detail.json()["data"]
    assert payload["email"] == "citoyen@example.com"
    assert payload["is_active"] is True
    assert any(c["reference"] == "VISA-TEST-1" for c in payload["cases"])

    patched = client.patch(
        f"/api/v1/backoffice/users/{citizen.id}/",
        {"is_active": False},
        format="json",
    )
    assert patched.status_code == 200
    citizen.refresh_from_db()
    assert citizen.is_active is False


@pytest.mark.django_db
def test_documents_library_lists_visa_files():
    citizen = User.objects.create_user(
        username="docuser@example.com",
        email="docuser@example.com",
        password="CitizenPass123!",
    )
    app = VisaPreApplication.objects.create(
        user=citizen,
        reference="VISA-DOC-1",
        status="submitted",
        visa_type="affaires",
        nom="Doc",
        post_nom="User",
        prenom="Jean",
        date_naissance="1991-01-01",
        nationalite="RDC",
        sexe="M",
        email="docuser@example.com",
        telephone="010",
        passeport_numero="P2",
        passeport_delivre_le="2020-01-01",
        passeport_expire_le="2030-01-01",
        passeport_delivre_par="Kinshasa",
        date_entree_prevue="2026-12-01",
        date_sortie_prevue="2026-12-20",
        motif_voyage="Affaires",
        lieu_destination="Séoul",
        hebergement_type="hotel",
        hebergement_adresse="Séoul",
        hebergement_contact="Hotel",
        accept_conditions=True,
    )
    VisaSupportingDocument.objects.create(
        application=app,
        doc_type="passport",
        original_name="passeport.pdf",
        content_type="application/pdf",
        size_bytes=12,
        file=SimpleUploadedFile("passeport.pdf", b"%PDF-fake", content_type="application/pdf"),
    )
    _, token = _staff("consul4@ambadrcor.local", "consular")
    client = _auth(token)
    listed = client.get("/api/v1/backoffice/documents/")
    assert listed.status_code == 200
    rows = listed.json()["data"]
    assert len(rows) == 1
    assert rows[0]["original_name"] == "passeport.pdf"
    assert rows[0]["case_reference"] == "VISA-DOC-1"
    assert rows[0]["applicant"]


@pytest.mark.django_db
def test_alerts_counter_counts_open_work():
    ContactMessage.objects.create(
        category="other",
        full_name="Bob",
        email="bob@example.com",
        subject="Info",
        message="Message",
        is_handled=False,
    )
    Incident.objects.create(
        reference="INC-TEST-1",
        category="other",
        priority="high",
        status="open",
        full_name="Urgence",
        description="Aide",
    )
    _, token = _staff("admin-alerts@ambadrcor.local", "admin")
    client = _auth(token)
    response = client.get("/api/v1/backoffice/alerts/")
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["unhandled_contacts"] == 1
    assert data["open_incidents"] == 1
    assert data["total"] >= 2


@pytest.mark.django_db
def test_editorial_pages_admin_and_public():
    _, token = _staff("comms-pages@ambadrcor.local", "comms")
    client = _auth(token)
    saved = client.put(
        "/api/v1/backoffice/pages/tourism/",
        {
            "title_fr": "Visiter la RDC",
            "title_en": "Visit the DRC",
            "intro_fr": "Intro tourisme éditée.",
            "intro_en": "Edited tourism intro.",
            "payload": {"places": [{"key": "virunga", "titleFr": "Virunga"}]},
            "is_published": True,
            "is_provisional": False,
        },
        format="json",
    )
    assert saved.status_code == 200
    assert saved.json()["data"]["intro_fr"] == "Intro tourisme éditée."

    public = APIClient()
    page = public.get("/api/v1/pages/tourism/?locale=en")
    assert page.status_code == 200
    body = page.json()["data"]
    assert body["title"] == "Visit the DRC"
    assert body["intro"] == "Edited tourism intro."
    assert body["payload"]["places"][0]["key"] == "virunga"

    missing = public.get("/api/v1/pages/unknown/")
    assert missing.status_code == 404


@pytest.mark.django_db
def test_create_news_and_service_with_empty_slug_generates_unique_slug():
    _, token = _staff("comms-slug@ambadrcor.local", "comms")
    client = _auth(token)
    first = client.post(
        "/api/v1/backoffice/news/",
        {"title_fr": "Premier article vide", "body_fr": "Corps du premier article.", "slug": ""},
        format="json",
    )
    assert first.status_code == 201
    assert first.json()["data"]["slug"]
    second = client.post(
        "/api/v1/backoffice/news/",
        {"title_fr": "Second article vide", "body_fr": "Corps du second article.", "slug": ""},
        format="json",
    )
    assert second.status_code == 201
    assert second.json()["data"]["slug"]
    assert second.json()["data"]["slug"] != first.json()["data"]["slug"]

    svc_a = client.post(
        "/api/v1/backoffice/services/",
        {"title_fr": "Service alpha", "summary_fr": "Résumé du service alpha.", "slug": ""},
        format="json",
    )
    assert svc_a.status_code == 201
    assert svc_a.json()["data"]["slug"]
    svc_b = client.post(
        "/api/v1/backoffice/services/",
        {"title_fr": "Service beta", "summary_fr": "Résumé du service beta.", "slug": ""},
        format="json",
    )
    assert svc_b.status_code == 201
    assert svc_b.json()["data"]["slug"] != svc_a.json()["data"]["slug"]


@pytest.mark.django_db
def test_seed_does_not_overwrite_edited_cms_content():
    from django.core.management import call_command

    from apps.public_content.models import EditorialPage, NewsArticle

    call_command("seed_public_content", verbosity=0)
    article = NewsArticle.objects.order_by("id").first()
    assert article is not None
    article.title_fr = "Titre CMS conservé"
    article.save(update_fields=["title_fr"])
    page = EditorialPage.objects.get(slug="tourism")
    page.title_fr = "Tourisme édité"
    page.payload = {"places": [{"key": "virunga"}]}
    page.is_published = False
    page.save()

    call_command("seed_public_content", verbosity=0)

    article.refresh_from_db()
    page.refresh_from_db()
    assert article.title_fr == "Titre CMS conservé"
    assert page.title_fr == "Tourisme édité"
    assert page.payload["places"][0]["key"] == "virunga"
    assert page.is_published is False

    from apps.public_content.models import FaqItem, VisaCategory

    faq = FaqItem.objects.order_by("id").first()
    assert faq is not None
    faq_count = FaqItem.objects.count()
    faq.question_fr = "Question CMS conservée ?"
    faq.save(update_fields=["question_fr"])
    visa = VisaCategory.objects.order_by("id").first()
    if visa is not None:
        visa.title_fr = "Visa CMS conservé"
        visa.is_published = False
        visa.save(update_fields=["title_fr", "is_published"])

    call_command("seed_public_content", verbosity=0)

    faq.refresh_from_db()
    assert faq.question_fr == "Question CMS conservée ?"
    assert FaqItem.objects.count() == faq_count
    if visa is not None:
        visa.refresh_from_db()
        assert visa.title_fr == "Visa CMS conservé"
        assert visa.is_published is False


@pytest.mark.django_db
def test_comms_dashboard_hides_applicant_pii():
    citizen = User.objects.create_user(
        username="dash-citoyen@example.com",
        email="dash-citoyen@example.com",
        password="CitizenPass123!",
        is_staff=False,
    )
    CitizenProfile.objects.create(user=citizen, nom="Ilunga", post_nom="K", prenom="Jean", telephone="011")
    VisaPreApplication.objects.create(
        user=citizen,
        reference="VISA-DASH-1",
        status="submitted",
        visa_type="touristique",
        nom="Ilunga",
        post_nom="K",
        prenom="Jean",
        date_naissance="1991-02-02",
        nationalite="RDC",
        sexe="M",
        email="dash-citoyen@example.com",
        telephone="011",
        passeport_numero="P2",
        passeport_delivre_le="2020-01-01",
        passeport_expire_le="2030-01-01",
        passeport_delivre_par="Kinshasa",
        date_entree_prevue="2026-12-01",
        date_sortie_prevue="2026-12-20",
        motif_voyage="Tourisme",
        lieu_destination="Séoul",
        hebergement_type="hotel",
        hebergement_adresse="Séoul",
        hebergement_contact="Hotel",
        accept_conditions=True,
    )
    _, token = _staff("comms-dash@ambadrcor.local", "comms")
    client = _auth(token)
    response = client.get("/api/v1/backoffice/dashboard/")
    assert response.status_code == 200
    data = response.json()["data"]
    recent = data.get("recent_requests") or []
    for item in recent:
        assert "applicant" not in item
        assert "email" not in item
    dumped = str(data)
    assert "Ilunga" not in dumped
    assert "dash-citoyen@example.com" not in dumped


@pytest.mark.django_db
def test_staff_citizen_profile_is_excluded_from_user_list():
    staff, _token = _staff("staff-citizen@ambadrcor.local", "consular")
    CitizenProfile.objects.create(user=staff, nom="Staff", post_nom="X", prenom="Agent", telephone="012")
    citizen = User.objects.create_user(
        username="real-citoyen@example.com",
        email="real-citoyen@example.com",
        password="CitizenPass123!",
        is_staff=False,
    )
    CitizenProfile.objects.create(user=citizen, nom="Mwamba", post_nom="T", prenom="Lea", telephone="013")
    _, token = _staff("consul-users@ambadrcor.local", "consular")
    client = _auth(token)
    response = client.get("/api/v1/backoffice/users/")
    assert response.status_code == 200
    ids = [row["id"] for row in response.json()["data"]]
    assert citizen.id in ids
    assert staff.id not in ids
