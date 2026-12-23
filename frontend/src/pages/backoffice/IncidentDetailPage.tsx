import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Mail, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { boGet, boPatch } from "../../shared/api/backofficeClient";
import { useStaffAuth } from "../../shared/auth/StaffAuthContext";
import { PageHeader, Panel, StatusBadge, StatusOptions, fieldClass, statusTone } from "./ui";

type Incident = {
  reference: string;
  category: string;
  priority: string;
  status: string;
  full_name: string;
  email: string;
  phone: string;
  description: string;
};

export function BackofficeIncidentDetailPage() {
  const { t } = useTranslation();
  const { reference = "" } = useParams();
  const { token } = useStaffAuth();
  const [item, setItem] = useState<Incident | null>(null);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    boGet<Incident>(`/incidents/${reference}/`, token)
      .then((data) => {
        setItem(data);
        setStatus(data.status);
        setPriority(data.priority);
        setSubject(t("bo.incidents.subject", { reference: data.reference }));
      })
      .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
  }, [token, reference, t]);

  async function onSave() {
    if (!token) return;
    try {
      const updated = await boPatch<Incident>(`/incidents/${reference}/`, token, { status, priority });
      setItem({ ...item!, ...updated });
      setMessage(t("bo.incidents.updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("bo.error"));
    }
  }

  function onMailto(event: FormEvent) {
    event.preventDefault();
    if (!item?.email) {
      setError(t("bo.incidents.noEmail"));
      return;
    }
    const href = `mailto:${item.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setMessage(t("bo.incidents.mailOpened"));
  }

  return (
    <div>
      <p className="text-sm">
        <Link to="/backoffice/incidents" className="font-semibold text-navy underline">
          ← {t("bo.incidents.title")}
        </Link>
      </p>
      <PageHeader
        title={reference}
        subtitle={
          item
            ? `${t(`bo.incidentCat.${item.category}`, { defaultValue: item.category })} · ${item.full_name}`
            : t("bo.loading")
        }
        actions={item ? <StatusBadge status={item.status} /> : null}
      />
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      {message ? <p className="mb-3 text-sm font-semibold text-emerald-700">{message}</p> : null}

      {item ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title={t("bo.incidents.detail")}>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-[11px] font-bold uppercase text-muted">{t("bo.col.person")}</dt>
                <dd className="font-semibold text-navy">{item.full_name}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase text-muted">{t("bo.col.contact")}</dt>
                <dd>
                  {item.email ? (
                    <a href={`mailto:${item.email}`} className="text-navy underline">
                      {item.email}
                    </a>
                  ) : (
                    " "
                  )}
                  <span className="text-muted"> · {item.phone || "…"}</span>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase text-muted">{t("bo.col.priority")}</dt>
                <dd>
                  <span
                    className={`inline-flex border px-2 py-0.5 text-[11px] font-bold uppercase ${statusTone(item.priority)}`}
                  >
                    {t(`bo.priority.${item.priority}`, { defaultValue: item.priority })}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase text-muted">{t("bo.incidents.description")}</dt>
                <dd className="mt-1 whitespace-pre-wrap text-ink">{item.description}</dd>
              </div>
            </dl>
          </Panel>

          <div className="space-y-4">
            <Panel title={t("bo.incidents.treatment")}>
              <label className="block text-sm font-semibold text-navy">
                {t("bo.col.status")}
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={fieldClass}>
                  <StatusOptions statuses={["open", "in_progress", "waiting", "closed"]} />
                </select>
              </label>
              <label className="mt-3 block text-sm font-semibold text-navy">
                {t("bo.col.priority")}
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className={fieldClass}>
                  <option value="low">{t("bo.priority.low")}</option>
                  <option value="medium">{t("bo.priority.medium")}</option>
                  <option value="high">{t("bo.priority.high")}</option>
                  <option value="critical">{t("bo.priority.critical")}</option>
                </select>
              </label>
              <button type="button" onClick={() => void onSave()} className="btn-navy mt-4 w-full">
                {t("bo.save")}
              </button>
            </Panel>

            <Panel title={t("bo.incidents.followEmail")} action={<Mail size={16} className="text-navy" />}>
              <form onSubmit={onMailto} className="space-y-3">
                <label className="block text-sm font-semibold text-navy">
                  {t("bo.col.subject")}
                  <input value={subject} onChange={(e) => setSubject(e.target.value)} className={fieldClass} />
                </label>
                <label className="block text-sm font-semibold text-navy">
                  {t("bo.requests.message")}
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={5}
                    className={fieldClass}
                    placeholder={t("bo.incidents.followPlaceholder")}
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 bg-navy px-4 py-2.5 text-sm font-bold text-white"
                >
                  <Send size={15} />
                  {t("bo.incidents.openMail")}
                </button>
              </form>
            </Panel>
          </div>
        </div>
      ) : null}
    </div>
  );
}
