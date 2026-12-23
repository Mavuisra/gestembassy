import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { boDelete, boGet, boPatch, boPost, boPut } from "../../shared/api/backofficeClient";
import { useStaffAuth } from "../../shared/auth/StaffAuthContext";
import { djangoAdminUrl } from "../../shared/backoffice/djangoAdminUrl";
import { defaultEditorialPayload } from "../../shared/content/editorialDefaults";
import { PageHeader, Panel, StatusBadge, fieldClass } from "./ui";

type NewsItem = {
  id: number;
  slug: string;
  category: string;
  title_fr: string;
  title_en: string;
  title_ko: string;
  summary_fr: string;
  summary_en: string;
  summary_ko: string;
  body_fr: string;
  body_en: string;
  body_ko: string;
  is_published: boolean;
  is_provisional: boolean;
};

type FaqItem = {
  id: number;
  category: string;
  question_fr: string;
  question_en: string;
  question_ko: string;
  answer_fr: string;
  answer_en: string;
  answer_ko: string;
  is_published: boolean;
  is_provisional: boolean;
  sort_order: number;
};

type ServiceItem = {
  id: number;
  slug: string;
  title_fr: string;
  title_en: string;
  title_ko: string;
  summary_fr: string;
  summary_en: string;
  summary_ko: string;
  conditions_fr: string;
  documents_fr: string;
  is_published: boolean;
  is_provisional: boolean;
  requires_account: boolean;
  sort_order: number;
};

type PageItem = {
  slug: string;
  title_fr: string;
  title_en: string;
  title_ko: string;
  intro_fr: string;
  intro_en: string;
  intro_ko: string;
  payload: Record<string, unknown>;
  is_published: boolean;
  is_provisional: boolean;
};

const emptyNews: Omit<NewsItem, "id"> = {
  slug: "",
  category: "news",
  title_fr: "",
  title_en: "",
  title_ko: "",
  summary_fr: "",
  summary_en: "",
  summary_ko: "",
  body_fr: "",
  body_en: "",
  body_ko: "",
  is_published: false,
  is_provisional: true,
};

function LocaleFields({
  values,
  onChange,
  prefix,
  textarea = false,
}: {
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  prefix: string;
  textarea?: boolean;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {(["fr", "en", "ko"] as const).map((lng) => {
        const key = `${prefix}_${lng}`;
        return (
          <label key={key} className="text-sm font-semibold text-navy">
            {prefix} ({lng.toUpperCase()})
            {textarea ? (
              <textarea
                className={fieldClass}
                rows={5}
                value={values[key] ?? ""}
                onChange={(e) => onChange(key, e.target.value)}
              />
            ) : (
              <input className={fieldClass} value={values[key] ?? ""} onChange={(e) => onChange(key, e.target.value)} />
            )}
          </label>
        );
      })}
    </div>
  );
}

export function BackofficeNewsPage() {
  const { t } = useTranslation();
  const { token, user } = useStaffAuth();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Partial<NewsItem> | null>(null);

  function reload() {
    if (!token) return;
    boGet<NewsItem[]>("/news/", token)
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token || !editing) return;
    try {
      const body = { ...editing };
      if (!String(body.slug || "").trim()) delete body.slug;
      if (editing.id) {
        await boPatch(`/news/${editing.id}/`, token, body);
      } else {
        await boPost("/news/", body, token);
      }
      setEditing(null);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("bo.error"));
    }
  }

  async function remove(id: number) {
    if (!token) return;
    await boDelete(`/news/${id}/`, token);
    reload();
  }

  return (
    <div>
      <PageHeader
        title={t("bo.news.title")}
        subtitle={t("bo.news.subtitle")}
        actions={
          <>
            {user?.role === "admin" ? (
              <a
                href={djangoAdminUrl()}
                className="border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy"
                target="_blank"
                rel="noreferrer"
              >
                {t("bo.djangoAdmin")}
              </a>
            ) : null}
            <button type="button" className="btn-navy" onClick={() => setEditing({ ...emptyNews })}>
              {t("bo.news.new")}
            </button>
          </>
        }
      />
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      {editing ? (
        <Panel title={editing.id ? t("bo.edit") : t("bo.create")} className="mb-4">
          <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
            <LocaleFields
              prefix="title"
              values={editing as Record<string, string>}
              onChange={(key, value) => setEditing((prev) => ({ ...prev, [key]: value }))}
            />
            <LocaleFields
              prefix="summary"
              values={editing as Record<string, string>}
              onChange={(key, value) => setEditing((prev) => ({ ...prev, [key]: value }))}
              textarea
            />
            <LocaleFields
              prefix="body"
              values={editing as Record<string, string>}
              onChange={(key, value) => setEditing((prev) => ({ ...prev, [key]: value }))}
              textarea
            />
            <label className="text-sm font-semibold text-navy">
              {t("bo.col.category")}
              <select
                className={fieldClass}
                value={editing.category ?? "news"}
                onChange={(e) => setEditing((prev) => ({ ...prev, category: e.target.value }))}
              >
                {(["news", "communique", "notice", "event"] as const).map((c) => (
                  <option key={c} value={c}>
                    {t(`bo.newsCat.${c}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-navy">
              <input
                type="checkbox"
                checked={Boolean(editing.is_published)}
                onChange={(e) => setEditing((prev) => ({ ...prev, is_published: e.target.checked }))}
              />
              {t("bo.published")}
            </label>
            <div className="flex gap-2">
              <button type="submit" className="btn-navy">
                {t("bo.save")}
              </button>
              <button type="button" className="border border-line px-4 py-2 text-sm font-semibold" onClick={() => setEditing(null)}>
                {t("bo.cancel")}
              </button>
            </div>
          </form>
        </Panel>
      ) : null}
      <Panel title={t("bo.news.count", { count: items.length })}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
                <th className="pb-2 font-bold">{t("bo.col.title")}</th>
                <th className="pb-2 font-bold">{t("bo.col.slug")}</th>
                <th className="pb-2 font-bold">{t("bo.col.state")}</th>
                <th className="pb-2 font-bold" />
              </tr>
            </thead>
            <tbody>
              {items.map((n) => (
                <tr key={n.id} className="border-b border-line/70 last:border-0">
                  <td className="py-3 font-semibold text-navy">{n.title_fr}</td>
                  <td className="py-3 text-muted">{n.slug}</td>
                  <td className="py-3">
                    <StatusBadge status={n.is_published ? "accepted" : "draft"} />
                  </td>
                  <td className="py-3 text-right">
                    <button type="button" className="mr-3 text-xs font-bold uppercase text-navy underline" onClick={() => setEditing(n)}>
                      {t("bo.edit")}
                    </button>
                    <button type="button" className="text-xs font-bold uppercase text-rdc-red underline" onClick={() => void remove(n.id)}>
                      {t("bo.delete")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

export function BackofficeFaqPage() {
  const { t } = useTranslation();
  const { token } = useStaffAuth();
  const [items, setItems] = useState<FaqItem[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Partial<FaqItem> | null>(null);

  function reload() {
    if (!token) return;
    boGet<FaqItem[]>("/faq/", token)
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token || !editing) return;
    try {
      if (editing.id) await boPatch(`/faq/${editing.id}/`, token, editing);
      else await boPost("/faq/", editing, token);
      setEditing(null);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("bo.error"));
    }
  }

  return (
    <div>
      <PageHeader
        title={t("bo.faq.title")}
        subtitle={t("bo.faq.subtitle")}
        actions={
          <button
            type="button"
            className="btn-navy"
            onClick={() =>
              setEditing({
                category: "visa",
                question_fr: "",
                question_en: "",
                question_ko: "",
                answer_fr: "",
                answer_en: "",
                answer_ko: "",
                is_published: true,
                is_provisional: true,
                sort_order: 0,
              })
            }
          >
            {t("bo.faq.new")}
          </button>
        }
      />
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      {editing ? (
        <Panel title={editing.id ? t("bo.edit") : t("bo.create")} className="mb-4">
          <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
            <label className="text-sm font-semibold text-navy">
              {t("bo.col.category")}
              <select
                className={fieldClass}
                value={editing.category}
                onChange={(e) => setEditing((prev) => ({ ...prev, category: e.target.value }))}
              >
                {["visa", "passport", "consular_card", "civil", "appointment", "assistance", "investment", "university"].map(
                  (c) => (
                    <option key={c} value={c}>
                      {t(`bo.faqCat.${c}`)}
                    </option>
                  ),
                )}
              </select>
            </label>
            <LocaleFields
              prefix="question"
              values={editing as Record<string, string>}
              onChange={(key, value) => setEditing((prev) => ({ ...prev, [key]: value }))}
            />
            <LocaleFields
              prefix="answer"
              values={editing as Record<string, string>}
              onChange={(key, value) => setEditing((prev) => ({ ...prev, [key]: value }))}
              textarea
            />
            <label className="flex items-center gap-2 text-sm font-semibold text-navy">
              <input
                type="checkbox"
                checked={Boolean(editing.is_published)}
                onChange={(e) => setEditing((prev) => ({ ...prev, is_published: e.target.checked }))}
              />
              {t("bo.published")}
            </label>
            <div className="flex gap-2">
              <button type="submit" className="btn-navy">
                {t("bo.save")}
              </button>
              <button type="button" className="border border-line px-4 py-2 text-sm font-semibold" onClick={() => setEditing(null)}>
                {t("bo.cancel")}
              </button>
            </div>
          </form>
        </Panel>
      ) : null}
      <Panel title={`${items.length}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
                <th className="pb-2 font-bold">{t("bo.col.question")}</th>
                <th className="pb-2 font-bold">{t("bo.col.category")}</th>
                <th className="pb-2 font-bold">{t("bo.col.state")}</th>
                <th className="pb-2 font-bold" />
              </tr>
            </thead>
            <tbody>
              {items.map((f) => (
                <tr key={f.id} className="border-b border-line/70 last:border-0">
                  <td className="py-3 font-semibold text-navy">{f.question_fr}</td>
                  <td className="py-3 text-muted">{t(`bo.faqCat.${f.category}`, { defaultValue: f.category })}</td>
                  <td className="py-3">
                    <StatusBadge status={f.is_published ? "accepted" : "draft"} />
                  </td>
                  <td className="py-3 text-right">
                    <button type="button" className="mr-3 text-xs font-bold uppercase text-navy underline" onClick={() => setEditing(f)}>
                      {t("bo.edit")}
                    </button>
                    <button
                      type="button"
                      className="text-xs font-bold uppercase text-rdc-red underline"
                      onClick={() => token && void boDelete(`/faq/${f.id}/`, token).then(reload)}
                    >
                      {t("bo.delete")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

export function BackofficeServicesPage() {
  const { t } = useTranslation();
  const { token } = useStaffAuth();
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Partial<ServiceItem> | null>(null);

  function reload() {
    if (!token) return;
    boGet<ServiceItem[]>("/services/", token)
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token || !editing) return;
    try {
      const body = { ...editing };
      if (!String(body.slug || "").trim()) delete body.slug;
      if (editing.id) await boPatch(`/services/${editing.id}/`, token, body);
      else await boPost("/services/", body, token);
      setEditing(null);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("bo.error"));
    }
  }

  return (
    <div>
      <PageHeader
        title={t("bo.services.title")}
        subtitle={t("bo.services.subtitle")}
        actions={
          <button
            type="button"
            className="btn-navy"
            onClick={() =>
              setEditing({
                slug: "",
                title_fr: "",
                title_en: "",
                title_ko: "",
                summary_fr: "",
                summary_en: "",
                summary_ko: "",
                conditions_fr: "",
                documents_fr: "",
                is_published: true,
                is_provisional: true,
                requires_account: true,
                sort_order: 0,
              })
            }
          >
            {t("bo.services.new")}
          </button>
        }
      />
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      {editing ? (
        <Panel title={editing.id ? t("bo.edit") : t("bo.create")} className="mb-4">
          <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
            <LocaleFields
              prefix="title"
              values={editing as Record<string, string>}
              onChange={(key, value) => setEditing((prev) => ({ ...prev, [key]: value }))}
            />
            <LocaleFields
              prefix="summary"
              values={editing as Record<string, string>}
              onChange={(key, value) => setEditing((prev) => ({ ...prev, [key]: value }))}
              textarea
            />
            <label className="block text-sm font-semibold text-navy">
              {t("bo.services.conditions")}
              <textarea
                className={fieldClass}
                rows={3}
                value={editing.conditions_fr ?? ""}
                onChange={(e) => setEditing((prev) => ({ ...prev, conditions_fr: e.target.value }))}
              />
            </label>
            <label className="block text-sm font-semibold text-navy">
              {t("bo.services.documents")}
              <textarea
                className={fieldClass}
                rows={3}
                value={editing.documents_fr ?? ""}
                onChange={(e) => setEditing((prev) => ({ ...prev, documents_fr: e.target.value }))}
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-navy">
              <input
                type="checkbox"
                checked={Boolean(editing.is_published)}
                onChange={(e) => setEditing((prev) => ({ ...prev, is_published: e.target.checked }))}
              />
              {t("bo.published")}
            </label>
            <div className="flex gap-2">
              <button type="submit" className="btn-navy">
                {t("bo.save")}
              </button>
              <button type="button" className="border border-line px-4 py-2 text-sm font-semibold" onClick={() => setEditing(null)}>
                {t("bo.cancel")}
              </button>
            </div>
          </form>
        </Panel>
      ) : null}
      <Panel>
        <ul className="divide-y divide-line">
          {items.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-semibold text-navy">{s.title_fr}</p>
                <p className="text-xs text-muted">{s.slug}</p>
              </div>
              <div className="flex gap-3">
                <button type="button" className="text-xs font-bold uppercase text-navy underline" onClick={() => setEditing(s)}>
                  {t("bo.edit")}
                </button>
                <button
                  type="button"
                  className="text-xs font-bold uppercase text-rdc-red underline"
                  onClick={() => token && void boDelete(`/services/${s.id}/`, token).then(reload)}
                >
                  {t("bo.delete")}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function BackofficePagesAdmin() {
  const { t } = useTranslation();
  const { token } = useStaffAuth();
  const [items, setItems] = useState<PageItem[]>([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<PageItem | null>(null);
  const [payloadText, setPayloadText] = useState("{}");

  function reload() {
    if (!token) return;
    boGet<PageItem[]>("/pages/", token)
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token || !editing) return;
    try {
      const payload = JSON.parse(payloadText) as Record<string, unknown>;
      await boPut(`/pages/${editing.slug}/`, token, { ...editing, payload });
      setEditing(null);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("bo.pages.invalidJson"));
    }
  }

  return (
    <div>
      <PageHeader title={t("bo.pages.title")} subtitle={t("bo.pages.subtitle")} />
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      {editing ? (
        <Panel title={editing.slug} className="mb-4">
          <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
            <LocaleFields
              prefix="title"
              values={editing as unknown as Record<string, string>}
              onChange={(key, value) => setEditing((prev) => (prev ? { ...prev, [key]: value } : prev))}
            />
            <LocaleFields
              prefix="intro"
              values={editing as unknown as Record<string, string>}
              onChange={(key, value) => setEditing((prev) => (prev ? { ...prev, [key]: value } : prev))}
              textarea
            />
            <label className="block text-sm font-semibold text-navy">
              {t("bo.pages.payload")}
              <textarea className={fieldClass} rows={12} value={payloadText} onChange={(e) => setPayloadText(e.target.value)} />
            </label>
            <p className="text-xs text-muted">{t("bo.pages.payloadHint")}</p>
            <label className="flex items-center gap-2 text-sm font-semibold text-navy">
              <input
                type="checkbox"
                checked={Boolean(editing.is_published)}
                onChange={(e) => setEditing((prev) => (prev ? { ...prev, is_published: e.target.checked } : prev))}
              />
              {t("bo.published")}
            </label>
            <div className="flex gap-2">
              <button type="submit" className="btn-navy">
                {t("bo.save")}
              </button>
              <button type="button" className="border border-line px-4 py-2 text-sm font-semibold" onClick={() => setEditing(null)}>
                {t("bo.cancel")}
              </button>
            </div>
          </form>
        </Panel>
      ) : null}
      <Panel>
        <ul className="divide-y divide-line">
          {items.map((page) => (
            <li key={page.slug} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-semibold text-navy">{page.title_fr || page.slug}</p>
                <p className="text-xs text-muted">{page.slug}</p>
              </div>
              <button
                type="button"
                className="text-xs font-bold uppercase text-navy underline"
                onClick={() => {
                  const payload =
                    page.payload && Object.keys(page.payload).length > 0
                      ? page.payload
                      : defaultEditorialPayload(page.slug);
                  setEditing({ ...page, payload });
                  setPayloadText(JSON.stringify(payload, null, 2));
                }}
              >
                {t("bo.edit")}
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
