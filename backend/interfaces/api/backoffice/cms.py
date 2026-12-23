"""Sérialisation et écriture CMS back-office."""

from __future__ import annotations

from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.db.models import Q
from django.utils import timezone
from django.utils.text import slugify
from rest_framework.authtoken.models import Token

from apps.accounts.models import (
    Appointment,
    CitizenProfile,
    Incident,
    PassportRequest,
    StaffProfile,
    VisaPreApplication,
    VisaSupportingDocument,
)
from apps.public_content.models import (
    CivilStatusRequest,
    ConsularRegistrationRequest,
    ConsularService,
    ContactMessage,
    EditorialPage,
    FaqItem,
    NewsArticle,
)
from interfaces.api.backoffice.permissions import (
    ASSISTANCE_ROLES,
    CONTENT_ROLES,
    OPS_ROLES,
    ROLE_ADMIN,
    staff_role,
)
from interfaces.api.backoffice.services import record_audit

NEWS_FIELDS = (
    "slug",
    "category",
    "is_published",
    "is_provisional",
    "title_fr",
    "title_en",
    "title_ko",
    "summary_fr",
    "summary_en",
    "summary_ko",
    "body_fr",
    "body_en",
    "body_ko",
)
FAQ_FIELDS = (
    "category",
    "sort_order",
    "is_published",
    "is_provisional",
    "question_fr",
    "question_en",
    "question_ko",
    "answer_fr",
    "answer_en",
    "answer_ko",
)
SERVICE_FIELDS = (
    "slug",
    "sort_order",
    "is_published",
    "is_provisional",
    "requires_account",
    "title_fr",
    "title_en",
    "title_ko",
    "summary_fr",
    "summary_en",
    "summary_ko",
    "conditions_fr",
    "conditions_en",
    "conditions_ko",
    "documents_fr",
    "documents_en",
    "documents_ko",
    "tariff_note_fr",
    "delay_note_fr",
)
PAGE_FIELDS = (
    "title_fr",
    "title_en",
    "title_ko",
    "intro_fr",
    "intro_en",
    "intro_ko",
    "is_published",
    "is_provisional",
)
EDITORIAL_SLUGS = {choice[0] for choice in EditorialPage.Slug.choices}


def _unique_slug(model, base: str, *, exclude_id: int | None = None) -> str:
    root = slugify(base)[:110] or "contenu"
    candidate = root
    index = 2
    qs = model.objects.all()
    if exclude_id is not None:
        qs = qs.exclude(pk=exclude_id)
    while qs.filter(slug=candidate).exists():
        candidate = f"{root}-{index}"
        index += 1
    return candidate


def serialize_news(obj: NewsArticle) -> dict:
    return {
        "id": obj.id,
        "slug": obj.slug,
        "category": obj.category,
        "is_published": obj.is_published,
        "is_provisional": obj.is_provisional,
        "published_at": obj.published_at.isoformat() if obj.published_at else None,
        "title_fr": obj.title_fr,
        "title_en": obj.title_en,
        "title_ko": obj.title_ko,
        "summary_fr": obj.summary_fr,
        "summary_en": obj.summary_en,
        "summary_ko": obj.summary_ko,
        "body_fr": obj.body_fr,
        "body_en": obj.body_en,
        "body_ko": obj.body_ko,
    }


def serialize_faq(obj: FaqItem) -> dict:
    return {
        "id": obj.id,
        "category": obj.category,
        "sort_order": obj.sort_order,
        "is_published": obj.is_published,
        "is_provisional": obj.is_provisional,
        "question_fr": obj.question_fr,
        "question_en": obj.question_en,
        "question_ko": obj.question_ko,
        "answer_fr": obj.answer_fr,
        "answer_en": obj.answer_en,
        "answer_ko": obj.answer_ko,
    }


def serialize_service(obj: ConsularService) -> dict:
    return {
        "id": obj.id,
        "slug": obj.slug,
        "sort_order": obj.sort_order,
        "is_published": obj.is_published,
        "is_provisional": obj.is_provisional,
        "requires_account": obj.requires_account,
        "title_fr": obj.title_fr,
        "title_en": obj.title_en,
        "title_ko": obj.title_ko,
        "summary_fr": obj.summary_fr,
        "summary_en": obj.summary_en,
        "summary_ko": obj.summary_ko,
        "conditions_fr": obj.conditions_fr,
        "conditions_en": obj.conditions_en,
        "conditions_ko": obj.conditions_ko,
        "documents_fr": obj.documents_fr,
        "documents_en": obj.documents_en,
        "documents_ko": obj.documents_ko,
        "tariff_note_fr": obj.tariff_note_fr,
        "delay_note_fr": obj.delay_note_fr,
    }


def serialize_page(obj: EditorialPage) -> dict:
    return {
        "id": obj.id,
        "slug": obj.slug,
        "title_fr": obj.title_fr,
        "title_en": obj.title_en,
        "title_ko": obj.title_ko,
        "intro_fr": obj.intro_fr,
        "intro_en": obj.intro_en,
        "intro_ko": obj.intro_ko,
        "payload": obj.payload or {},
        "is_published": obj.is_published,
        "is_provisional": obj.is_provisional,
        "updated_at": obj.updated_at.isoformat() if obj.updated_at else None,
    }


def serialize_contact(obj: ContactMessage, *, detail: bool = False) -> dict:
    row = {
        "id": obj.id,
        "category": obj.category,
        "full_name": obj.full_name,
        "email": obj.email,
        "phone": obj.phone,
        "subject": obj.subject,
        "locale": obj.locale,
        "is_handled": obj.is_handled,
        "created_at": obj.created_at.isoformat() if obj.created_at else None,
    }
    if detail:
        row["message"] = obj.message
        row["ip_address"] = obj.ip_address
    return row


def _as_bool(value) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)):
        return value != 0
    text = str(value or "").strip().lower()
    if text in {"1", "true", "yes", "on"}:
        return True
    if text in {"0", "false", "no", "off", ""}:
        return False
    return False


def apply_fields(instance, data: dict, fields: tuple[str, ...]) -> list[str]:
    changed: list[str] = []
    for field in fields:
        if field not in data:
            continue
        value = data[field]
        if field in {"is_published", "is_provisional", "requires_account"}:
            value = _as_bool(value)
        if field == "sort_order":
            value = int(value or 0)
        if field == "slug":
            value = str(value or "").strip()
            if not value:
                continue
        setattr(instance, field, value)
        changed.append(field)
    return changed


def create_news(data: dict, *, actor, ip=None) -> NewsArticle:
    title = str(data.get("title_fr", "")).strip()
    body = str(data.get("body_fr", "")).strip()
    if len(title) < 3:
        raise ValueError("Le titre français est requis.")
    if len(body) < 3:
        raise ValueError("Le corps français est requis.")
    slug = str(data.get("slug") or "").strip() or _unique_slug(NewsArticle, title)
    if NewsArticle.objects.filter(slug=slug).exists():
        raise ValueError("Ce slug existe déjà.")
    published = _as_bool(data.get("is_published", False))
    obj = NewsArticle(
        slug=slug,
        title_fr=title,
        body_fr=body,
        is_published=published,
        published_at=timezone.now() if published else None,
    )
    apply_fields(obj, data, NEWS_FIELDS)
    obj.save()
    record_audit(actor=actor, action="news_create", entity_type="news", entity_ref=obj.slug, ip=ip)
    return obj


def update_news(obj: NewsArticle, data: dict, *, actor, ip=None) -> NewsArticle:
    before = {"title_fr": obj.title_fr, "is_published": obj.is_published}
    if "title_fr" in data and len(str(data.get("title_fr") or "").strip()) < 3:
        raise ValueError("Le titre français est requis.")
    if "body_fr" in data and len(str(data.get("body_fr") or "").strip()) < 3:
        raise ValueError("Le corps français est requis.")
    if "slug" in data and str(data["slug"]).strip():
        slug = str(data["slug"]).strip()
        if NewsArticle.objects.exclude(pk=obj.pk).filter(slug=slug).exists():
            raise ValueError("Ce slug existe déjà.")
    apply_fields(obj, data, NEWS_FIELDS)
    if obj.is_published and obj.published_at is None:
        obj.published_at = timezone.now()
    obj.save()
    record_audit(
        actor=actor,
        action="news_update",
        entity_type="news",
        entity_ref=obj.slug,
        before=before,
        after={"title_fr": obj.title_fr, "is_published": obj.is_published},
        ip=ip,
    )
    return obj


def create_faq(data: dict, *, actor, ip=None) -> FaqItem:
    question = str(data.get("question_fr", "")).strip()
    answer = str(data.get("answer_fr", "")).strip()
    category = str(data.get("category", "")).strip()
    if not category:
        raise ValueError("La catégorie est requise.")
    if len(question) < 3 or len(answer) < 3:
        raise ValueError("Question et réponse françaises requises.")
    obj = FaqItem(category=category, question_fr=question, answer_fr=answer)
    apply_fields(obj, data, FAQ_FIELDS)
    obj.save()
    record_audit(actor=actor, action="faq_create", entity_type="faq", entity_ref=str(obj.id), ip=ip)
    return obj


def update_faq(obj: FaqItem, data: dict, *, actor, ip=None) -> FaqItem:
    if "question_fr" in data and len(str(data.get("question_fr") or "").strip()) < 3:
        raise ValueError("Question et réponse françaises requises.")
    if "answer_fr" in data and len(str(data.get("answer_fr") or "").strip()) < 3:
        raise ValueError("Question et réponse françaises requises.")
    apply_fields(obj, data, FAQ_FIELDS)
    obj.save()
    record_audit(actor=actor, action="faq_update", entity_type="faq", entity_ref=str(obj.id), ip=ip)
    return obj


def create_service(data: dict, *, actor, ip=None) -> ConsularService:
    title = str(data.get("title_fr", "")).strip()
    summary = str(data.get("summary_fr", "")).strip()
    if len(title) < 3 or len(summary) < 3:
        raise ValueError("Titre et résumé français requis.")
    slug = str(data.get("slug") or "").strip() or _unique_slug(ConsularService, title)
    if ConsularService.objects.filter(slug=slug).exists():
        raise ValueError("Ce slug existe déjà.")
    obj = ConsularService(slug=slug, title_fr=title, summary_fr=summary)
    apply_fields(obj, data, SERVICE_FIELDS)
    obj.save()
    record_audit(actor=actor, action="service_create", entity_type="service", entity_ref=obj.slug, ip=ip)
    return obj


def update_service(obj: ConsularService, data: dict, *, actor, ip=None) -> ConsularService:
    if "slug" in data and str(data["slug"]).strip():
        slug = str(data["slug"]).strip()
        if ConsularService.objects.exclude(pk=obj.pk).filter(slug=slug).exists():
            raise ValueError("Ce slug existe déjà.")
    apply_fields(obj, data, SERVICE_FIELDS)
    obj.save()
    record_audit(actor=actor, action="service_update", entity_type="service", entity_ref=obj.slug, ip=ip)
    return obj


def upsert_page(slug: str, data: dict, *, actor, ip=None) -> EditorialPage:
    if slug not in EDITORIAL_SLUGS:
        raise LookupError("Page inconnue.")
    title = str(data.get("title_fr") or slug).strip()
    obj, _created = EditorialPage.objects.get_or_create(
        slug=slug,
        defaults={"title_fr": title, "payload": {}},
    )
    apply_fields(obj, data, PAGE_FIELDS)
    if "payload" in data:
        payload = data.get("payload") or {}
        if not isinstance(payload, dict):
            raise ValueError("Le contenu structuré doit être un objet JSON.")
        obj.payload = payload
    obj.save()
    record_audit(actor=actor, action="page_update", entity_type="page", entity_ref=slug, ip=ip)
    return obj


def localized_page(obj: EditorialPage, locale: str) -> dict:
    lang = locale if locale in {"fr", "en", "ko"} else "fr"
    title = getattr(obj, f"title_{lang}") or obj.title_fr
    intro = getattr(obj, f"intro_{lang}") or obj.intro_fr
    return {
        "slug": obj.slug,
        "title": title,
        "intro": intro,
        "payload": obj.payload or {},
        "is_provisional": obj.is_provisional,
        "updated_at": obj.updated_at.isoformat() if obj.updated_at else None,
    }


def list_contacts(*, handled: str | None = None, q: str = "") -> list[dict]:
    qs = ContactMessage.objects.all()
    if handled in {"0", "false", "False"}:
        qs = qs.filter(is_handled=False)
    elif handled in {"1", "true", "True"}:
        qs = qs.filter(is_handled=True)
    needle = (q or "").strip()
    if needle:
        qs = qs.filter(
            Q(full_name__icontains=needle)
            | Q(email__icontains=needle)
            | Q(subject__icontains=needle)
        )
    return [serialize_contact(item) for item in qs[:200]]


def serialize_staff(profile: StaffProfile) -> dict:
    return {
        "user_id": profile.user_id,
        "email": profile.user.email or profile.user.username,
        "display_name": profile.display_name,
        "role": profile.role,
        "is_active": profile.user.is_active,
    }


def _validate_password(password: str, user: User | None = None) -> None:
    try:
        validate_password(password, user=user)
    except ValidationError as exc:
        raise ValueError(" ".join(exc.messages)) from exc


def create_staff(*, email: str, display_name: str, role: str, password: str, actor, ip=None) -> StaffProfile:
    email = email.strip().lower()
    if role not in dict(StaffProfile.Role.choices):
        raise ValueError("Rôle invalide.")
    if not email or "@" not in email:
        raise ValueError("E-mail invalide.")
    if User.objects.filter(username=email).exists() or User.objects.filter(email=email).exists():
        raise ValueError("Un compte existe déjà avec cet e-mail.")
    _validate_password(password)
    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        is_staff=True,
        is_active=True,
    )
    profile = StaffProfile.objects.create(
        user=user,
        role=role,
        display_name=display_name.strip() or email,
    )
    record_audit(
        actor=actor,
        action="staff_create",
        entity_type="staff",
        entity_ref=str(user.id),
        after={"email": email, "role": role},
        ip=ip,
    )
    return profile


def update_staff(*, user_id, role=None, is_active=None, actor, ip=None) -> StaffProfile:
    try:
        profile = StaffProfile.objects.select_related("user").get(user_id=user_id)
    except StaffProfile.DoesNotExist as exc:
        raise LookupError("Agent introuvable.") from exc
    before = {"role": profile.role, "is_active": profile.user.is_active}
    if role is not None:
        if role not in dict(StaffProfile.Role.choices):
            raise ValueError("Rôle invalide.")
        profile.role = role
        profile.save(update_fields=["role", "updated_at"])
    if is_active is not None:
        if int(user_id) == actor.id and not bool(is_active):
            raise ValueError("Vous ne pouvez pas désactiver votre propre compte.")
        profile.user.is_active = bool(is_active)
        profile.user.save(update_fields=["is_active"])
        if not profile.user.is_active:
            Token.objects.filter(user=profile.user).delete()
    record_audit(
        actor=actor,
        action="staff_update",
        entity_type="staff",
        entity_ref=str(user_id),
        before=before,
        after={"role": profile.role, "is_active": profile.user.is_active},
        ip=ip,
    )
    return profile


def reset_staff_password(*, user_id, password: str, actor, ip=None) -> None:
    try:
        profile = StaffProfile.objects.select_related("user").get(user_id=user_id)
    except StaffProfile.DoesNotExist as exc:
        raise LookupError("Agent introuvable.") from exc
    _validate_password(password, user=profile.user)
    profile.user.set_password(password)
    profile.user.save(update_fields=["password"])
    Token.objects.filter(user=profile.user).delete()
    record_audit(
        actor=actor,
        action="staff_reset_password",
        entity_type="staff",
        entity_ref=str(user_id),
        ip=ip,
    )


def serialize_citizen(profile: CitizenProfile) -> dict:
    return {
        "id": profile.user_id,
        "email": profile.user.email,
        "nom": profile.nom,
        "post_nom": profile.post_nom,
        "prenom": profile.prenom,
        "telephone": profile.telephone,
        "locale": profile.locale,
        "is_active": profile.user.is_active,
        "created_at": profile.created_at.isoformat() if profile.created_at else None,
    }


def citizen_detail(user_id: int) -> dict:
    try:
        profile = CitizenProfile.objects.select_related("user").get(user_id=user_id)
    except CitizenProfile.DoesNotExist as exc:
        raise LookupError("Usager introuvable.") from exc
    if profile.user.is_staff:
        raise LookupError("Usager introuvable.")
    cases: list[dict] = []
    for item in VisaPreApplication.objects.filter(user_id=user_id):
        cases.append({"case_type": "visa", "reference": item.reference, "status": item.status, "title": item.visa_type})
    for item in PassportRequest.objects.filter(user_id=user_id):
        cases.append(
            {"case_type": "passport", "reference": item.reference, "status": item.status, "title": item.request_kind}
        )
    for item in CivilStatusRequest.objects.filter(user_id=user_id):
        cases.append(
            {
                "case_type": "civil",
                "reference": item.reference or str(item.id),
                "status": item.status,
                "title": item.document_type,
            }
        )
    for item in ConsularRegistrationRequest.objects.filter(user_id=user_id):
        cases.append(
            {
                "case_type": "consular",
                "reference": item.reference or str(item.id),
                "status": item.status,
                "title": "enregistrement",
            }
        )
    for item in Appointment.objects.filter(user_id=user_id):
        cases.append(
            {
                "case_type": "appointment",
                "reference": item.reference,
                "status": item.status,
                "title": item.service_type,
            }
        )
    payload = serialize_citizen(profile)
    payload["cases"] = cases
    return payload


def set_citizen_active(*, user_id: int, is_active: bool, actor, ip=None) -> dict:
    detail = citizen_detail(user_id)
    user = User.objects.get(pk=user_id)
    before = user.is_active
    user.is_active = bool(is_active)
    user.save(update_fields=["is_active"])
    if not user.is_active:
        Token.objects.filter(user=user).delete()
    record_audit(
        actor=actor,
        action="citizen_active",
        entity_type="citizen",
        entity_ref=str(user_id),
        before={"is_active": before},
        after={"is_active": user.is_active},
        ip=ip,
    )
    detail["is_active"] = user.is_active
    return detail


def list_documents(*, q: str = "", doc_type: str = "") -> list[dict]:
    qs = VisaSupportingDocument.objects.select_related("application").order_by("-uploaded_at")
    if doc_type:
        qs = qs.filter(doc_type=doc_type)
    needle = (q or "").strip()
    if needle:
        qs = qs.filter(
            Q(original_name__icontains=needle)
            | Q(application__reference__icontains=needle)
            | Q(application__nom__icontains=needle)
            | Q(application__prenom__icontains=needle)
            | Q(application__email__icontains=needle)
        )
    rows = []
    for doc in qs[:300]:
        app = doc.application
        rows.append(
            {
                "id": doc.id,
                "doc_type": doc.doc_type,
                "original_name": doc.original_name,
                "content_type": doc.content_type,
                "size_bytes": doc.size_bytes,
                "uploaded_at": doc.uploaded_at.isoformat() if doc.uploaded_at else None,
                "case_type": "visa",
                "case_reference": app.reference,
                "applicant": f"{app.nom} {app.prenom}".strip(),
                "email": app.email,
            }
        )
    return rows


def alerts_for(user) -> dict:
    role = staff_role(user) or ROLE_ADMIN
    open_incidents = 0
    unhandled_contacts = 0
    pending_requests = 0
    pending_appointments = 0
    if role in ASSISTANCE_ROLES or user.is_superuser:
        open_incidents = Incident.objects.exclude(status="closed").count()
        unhandled_contacts = ContactMessage.objects.filter(is_handled=False).count()
        pending_requests = (
            VisaPreApplication.objects.exclude(status__in=["accepted", "rejected", "draft"]).count()
            + PassportRequest.objects.exclude(status__in=["accepted", "rejected"]).count()
            + CivilStatusRequest.objects.exclude(status__in=["accepted", "rejected"]).count()
            + ConsularRegistrationRequest.objects.exclude(status__in=["accepted", "rejected"]).count()
        )
    if role in OPS_ROLES or user.is_superuser:
        pending_appointments = Appointment.objects.filter(status="requested").count()
    if role in CONTENT_ROLES or user.is_superuser:
        unhandled_contacts = ContactMessage.objects.filter(is_handled=False).count()
    total = open_incidents + unhandled_contacts + pending_requests + pending_appointments
    return {
        "open_incidents": open_incidents,
        "unhandled_contacts": unhandled_contacts,
        "pending_requests": pending_requests,
        "pending_appointments": pending_appointments,
        "total": total,
    }
