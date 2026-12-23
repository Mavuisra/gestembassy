import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { boGet, boPatch } from "../../shared/api/backofficeClient";
import { useStaffAuth } from "../../shared/auth/StaffAuthContext";
import { PageHeader, Panel, formatDate } from "./ui";

type Contact = {
  id: number;
  category: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message?: string;
  is_handled: boolean;
  created_at: string | null;
};

export function BackofficeContactsPage() {
  const { t } = useTranslation();
  const { token } = useStaffAuth();
  const [items, setItems] = useState<Contact[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    boGet<Contact[]>("/contacts/", token)
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
  }, [token, t]);

  return (
    <div>
      <PageHeader title={t("bo.contacts.title")} subtitle={t("bo.contacts.subtitle")} />
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      <Panel title={`${items.length}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
                <th className="pb-2 font-bold">{t("bo.col.subject")}</th>
                <th className="pb-2 font-bold">{t("bo.col.name")}</th>
                <th className="pb-2 font-bold">{t("bo.col.state")}</th>
                <th className="pb-2 font-bold">{t("bo.col.date")}</th>
                <th className="pb-2 font-bold" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-line/70 last:border-0">
                  <td className="py-3 font-semibold text-navy">{item.subject}</td>
                  <td className="py-3">
                    {item.full_name}
                    <div className="text-xs text-muted">{item.email}</div>
                  </td>
                  <td className="py-3">{item.is_handled ? t("bo.contacts.handled") : t("bo.contacts.pending")}</td>
                  <td className="py-3 text-xs text-muted">{formatDate(item.created_at)}</td>
                  <td className="py-3 text-right">
                    <Link to={`/backoffice/contacts/${item.id}`} className="text-xs font-bold uppercase text-navy underline">
                      {t("bo.edit")}
                    </Link>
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

export function BackofficeContactDetailPage() {
  const { t } = useTranslation();
  const { id = "" } = useParams();
  const { token } = useStaffAuth();
  const [item, setItem] = useState<Contact | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    boGet<Contact>(`/contacts/${id}/`, token)
      .then(setItem)
      .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
  }, [token, id, t]);

  async function toggle() {
    if (!token || !item) return;
    const updated = await boPatch<Contact>(`/contacts/${item.id}/`, token, { is_handled: !item.is_handled });
    setItem(updated);
  }

  return (
    <div>
      <p className="text-sm">
        <Link to="/backoffice/contacts" className="font-semibold text-navy underline">
          ← {t("bo.contacts.title")}
        </Link>
      </p>
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      {item ? (
        <>
          <PageHeader title={item.subject} subtitle={`${item.full_name} · ${item.email}`} />
          <Panel>
            <p className="whitespace-pre-wrap text-sm text-ink">{item.message}</p>
            <button type="button" className="btn-navy mt-4" onClick={() => void toggle()}>
              {item.is_handled ? t("bo.contacts.markPending") : t("bo.contacts.markHandled")}
            </button>
          </Panel>
        </>
      ) : (
        <p className="text-sm text-muted">{t("bo.loading")}</p>
      )}
    </div>
  );
}
