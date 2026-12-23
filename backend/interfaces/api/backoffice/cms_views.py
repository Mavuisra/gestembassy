"""Vues CMS / contacts / documents / alertes / usagers."""

from __future__ import annotations

from rest_framework.views import APIView

from apps.accounts.models import CitizenProfile
from apps.public_content.models import ConsularService, ContactMessage, EditorialPage, FaqItem, NewsArticle
from interfaces.api.backoffice import cms
from interfaces.api.backoffice.permissions import (
    ALL_STAFF,
    ASSISTANCE_ROLES,
    CONTENT_ROLES,
    HasStaffRole,
    IsBackofficeUser,
)
from interfaces.api.backoffice.views import _ip, fail, ok


class NewsStaffView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = CONTENT_ROLES

    def get(self, request):
        items = [cms.serialize_news(n) for n in NewsArticle.objects.order_by("-published_at", "-id")[:100]]
        return ok(items, meta={"count": len(items)})

    def post(self, request):
        try:
            obj = cms.create_news(request.data, actor=request.user, ip=_ip(request))
        except ValueError as exc:
            return fail(str(exc), code="validation_error")
        except Exception as exc:
            from django.db import IntegrityError

            if isinstance(exc, IntegrityError):
                return fail("Ce slug existe déjà.", code="validation_error")
            raise
        return ok(cms.serialize_news(obj), status_code=201)


class NewsItemView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = CONTENT_ROLES

    def get(self, request, news_id: int):
        try:
            obj = NewsArticle.objects.get(pk=news_id)
        except NewsArticle.DoesNotExist:
            return fail("Actualité introuvable.", status_code=404)
        return ok(cms.serialize_news(obj))

    def patch(self, request, news_id: int):
        try:
            obj = NewsArticle.objects.get(pk=news_id)
        except NewsArticle.DoesNotExist:
            return fail("Actualité introuvable.", status_code=404)
        try:
            obj = cms.update_news(obj, request.data, actor=request.user, ip=_ip(request))
        except ValueError as exc:
            return fail(str(exc), code="validation_error")
        return ok(cms.serialize_news(obj))

    def delete(self, request, news_id: int):
        try:
            obj = NewsArticle.objects.get(pk=news_id)
        except NewsArticle.DoesNotExist:
            return fail("Actualité introuvable.", status_code=404)
        slug = obj.slug
        obj.delete()
        from interfaces.api.backoffice.services import record_audit

        record_audit(actor=request.user, action="news_delete", entity_type="news", entity_ref=slug, ip=_ip(request))
        return ok({"deleted": True, "id": news_id})


class FaqStaffView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = CONTENT_ROLES

    def get(self, request):
        items = [cms.serialize_faq(f) for f in FaqItem.objects.order_by("category", "sort_order", "id")[:200]]
        return ok(items)

    def post(self, request):
        try:
            obj = cms.create_faq(request.data, actor=request.user, ip=_ip(request))
        except ValueError as exc:
            return fail(str(exc), code="validation_error")
        return ok(cms.serialize_faq(obj), status_code=201)


class FaqItemView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = CONTENT_ROLES

    def get(self, request, faq_id: int):
        try:
            obj = FaqItem.objects.get(pk=faq_id)
        except FaqItem.DoesNotExist:
            return fail("FAQ introuvable.", status_code=404)
        return ok(cms.serialize_faq(obj))

    def patch(self, request, faq_id: int):
        try:
            obj = FaqItem.objects.get(pk=faq_id)
        except FaqItem.DoesNotExist:
            return fail("FAQ introuvable.", status_code=404)
        try:
            obj = cms.update_faq(obj, request.data, actor=request.user, ip=_ip(request))
        except ValueError as exc:
            return fail(str(exc), code="validation_error")
        return ok(cms.serialize_faq(obj))

    def delete(self, request, faq_id: int):
        deleted, _ = FaqItem.objects.filter(pk=faq_id).delete()
        if not deleted:
            return fail("FAQ introuvable.", status_code=404)
        from interfaces.api.backoffice.services import record_audit

        record_audit(actor=request.user, action="faq_delete", entity_type="faq", entity_ref=str(faq_id), ip=_ip(request))
        return ok({"deleted": True, "id": faq_id})


class ServicesStaffView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = CONTENT_ROLES

    def get(self, request):
        items = [cms.serialize_service(s) for s in ConsularService.objects.order_by("sort_order", "id")[:200]]
        return ok(items)

    def post(self, request):
        try:
            obj = cms.create_service(request.data, actor=request.user, ip=_ip(request))
        except ValueError as exc:
            return fail(str(exc), code="validation_error")
        except Exception as exc:
            from django.db import IntegrityError

            if isinstance(exc, IntegrityError):
                return fail("Ce slug existe déjà.", code="validation_error")
            raise
        return ok(cms.serialize_service(obj), status_code=201)


class ServiceItemView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = CONTENT_ROLES

    def get(self, request, service_id: int):
        try:
            obj = ConsularService.objects.get(pk=service_id)
        except ConsularService.DoesNotExist:
            return fail("Service introuvable.", status_code=404)
        return ok(cms.serialize_service(obj))

    def patch(self, request, service_id: int):
        try:
            obj = ConsularService.objects.get(pk=service_id)
        except ConsularService.DoesNotExist:
            return fail("Service introuvable.", status_code=404)
        try:
            obj = cms.update_service(obj, request.data, actor=request.user, ip=_ip(request))
        except ValueError as exc:
            return fail(str(exc), code="validation_error")
        return ok(cms.serialize_service(obj))

    def delete(self, request, service_id: int):
        deleted, _ = ConsularService.objects.filter(pk=service_id).delete()
        if not deleted:
            return fail("Service introuvable.", status_code=404)
        from interfaces.api.backoffice.services import record_audit

        record_audit(
            actor=request.user, action="service_delete", entity_type="service", entity_ref=str(service_id), ip=_ip(request)
        )
        return ok({"deleted": True, "id": service_id})


class PagesStaffView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = CONTENT_ROLES

    def get(self, request):
        existing = {p.slug: p for p in EditorialPage.objects.all()}
        rows = []
        for slug, _label in EditorialPage.Slug.choices:
            page = existing.get(slug)
            if page:
                rows.append(cms.serialize_page(page))
            else:
                rows.append(
                    {
                        "id": None,
                        "slug": slug,
                        "title_fr": "",
                        "title_en": "",
                        "title_ko": "",
                        "intro_fr": "",
                        "intro_en": "",
                        "intro_ko": "",
                        "payload": {},
                        "is_published": False,
                        "is_provisional": True,
                        "updated_at": None,
                    }
                )
        return ok(rows)


class PageItemView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = CONTENT_ROLES

    def get(self, request, slug: str):
        try:
            obj = EditorialPage.objects.get(slug=slug)
        except EditorialPage.DoesNotExist:
            if slug not in cms.EDITORIAL_SLUGS:
                return fail("Page introuvable.", status_code=404)
            return ok(
                {
                    "id": None,
                    "slug": slug,
                    "title_fr": "",
                    "title_en": "",
                    "title_ko": "",
                    "intro_fr": "",
                    "intro_en": "",
                    "intro_ko": "",
                    "payload": {},
                    "is_published": False,
                    "is_provisional": True,
                    "updated_at": None,
                }
            )
        return ok(cms.serialize_page(obj))

    def put(self, request, slug: str):
        try:
            obj = cms.upsert_page(slug, request.data, actor=request.user, ip=_ip(request))
        except LookupError:
            return fail("Page introuvable.", status_code=404)
        except ValueError as exc:
            return fail(str(exc), code="validation_error")
        return ok(cms.serialize_page(obj))

    def patch(self, request, slug: str):
        return self.put(request, slug)


class ContactsStaffView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = ALL_STAFF

    def get(self, request):
        items = cms.list_contacts(handled=request.query_params.get("handled"), q=request.query_params.get("q", ""))
        return ok(items, meta={"count": len(items)})


class ContactDetailView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = ALL_STAFF

    def get(self, request, contact_id: int):
        try:
            obj = ContactMessage.objects.get(pk=contact_id)
        except ContactMessage.DoesNotExist:
            return fail("Message introuvable.", status_code=404)
        return ok(cms.serialize_contact(obj, detail=True))

    def patch(self, request, contact_id: int):
        try:
            obj = ContactMessage.objects.get(pk=contact_id)
        except ContactMessage.DoesNotExist:
            return fail("Message introuvable.", status_code=404)
        if "is_handled" in request.data:
            obj.is_handled = bool(request.data["is_handled"])
            obj.save(update_fields=["is_handled", "updated_at"])
        from interfaces.api.backoffice.services import record_audit

        record_audit(
            actor=request.user,
            action="contact_update",
            entity_type="contact",
            entity_ref=str(contact_id),
            after={"is_handled": obj.is_handled},
            ip=_ip(request),
        )
        return ok(cms.serialize_contact(obj, detail=True))


class DocumentsLibraryView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = ASSISTANCE_ROLES

    def get(self, request):
        items = cms.list_documents(q=request.query_params.get("q", ""), doc_type=request.query_params.get("type", ""))
        return ok(items, meta={"count": len(items)})


class AlertsView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = ALL_STAFF

    def get(self, request):
        return ok(cms.alerts_for(request.user))


class CitizenDetailView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = ASSISTANCE_ROLES

    def get(self, request, user_id: int):
        try:
            return ok(cms.citizen_detail(user_id))
        except LookupError:
            return fail("Usager introuvable.", status_code=404)

    def patch(self, request, user_id: int):
        if "is_active" not in request.data:
            return fail("Champ is_active requis.")
        try:
            return ok(
                cms.set_citizen_active(
                    user_id=user_id,
                    is_active=bool(request.data["is_active"]),
                    actor=request.user,
                    ip=_ip(request),
                )
            )
        except LookupError:
            return fail("Usager introuvable.", status_code=404)


class CitizensStaffView(APIView):
    permission_classes = [IsBackofficeUser, HasStaffRole]
    allowed_roles = ASSISTANCE_ROLES

    def get(self, request):
        qs = CitizenProfile.objects.select_related("user").filter(user__is_staff=False).order_by("-created_at")[:200]
        return ok([cms.serialize_citizen(p) for p in qs])
