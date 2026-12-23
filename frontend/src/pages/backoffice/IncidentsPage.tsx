import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { boGet, boPost } from "../../shared/api/backofficeClient";
import { useStaffAuth } from "../../shared/auth/StaffAuthContext";
import { PageHeader, Panel, StatusBadge, fieldClass, formatDate, statusTone } from "./ui";

type Incident = {
 reference: string;
 category: string;
 priority: string;
 status: string;
 full_name: string;
 email?: string;
 created_at: string | null;
};

export function BackofficeIncidentsPage() {
 const { t } = useTranslation();
 const { token } = useStaffAuth();
 const [items, setItems] = useState<Incident[]>([]);
 const [error, setError] = useState("");
 const [openForm, setOpenForm] = useState(false);

 function reload() {
 if (!token) return;
 boGet<Incident[]>("/incidents/", token)
 .then(setItems)
 .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
 }

 useEffect(() => {
 reload();
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [token]);

 async function onCreate(event: FormEvent<HTMLFormElement>) {
 event.preventDefault();
 if (!token) return;
 const form = new FormData(event.currentTarget);
 try {
 await boPost(
 "/incidents/",
 {
 category: form.get("category"),
 priority: form.get("priority"),
 full_name: form.get("full_name"),
 email: form.get("email") || "",
 phone: form.get("phone") || "",
 description: form.get("description"),
 },
 token,
 );
 event.currentTarget.reset();
 setOpenForm(false);
 reload();
 } catch (err) {
 setError(err instanceof Error ? err.message : t("bo.error"));
 }
 }

 return (
 <div>
 <PageHeader
 title={t("bo.incidents.title")}
 subtitle={t("bo.incidents.subtitle")}
 actions={
 <button
 type="button"
 className="btn-navy"
 onClick={() => setOpenForm((v) => !v)}
 >
 {openForm ? t("bo.close") : t("bo.incidents.new")}
 </button>
 }
 />
 {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}

 {openForm ? (
 <Panel title={t("bo.incidents.new")} className="mb-4">
 <form onSubmit={onCreate} noValidate>
 <div className="grid gap-3 sm:grid-cols-2">
 <label className="text-sm font-semibold text-navy">
 {t("bo.col.category")}
 <select name="category" required className={fieldClass} defaultValue="other">
 <option value="arrest">{t("bo.incidentCat.arrest")}</option>
 <option value="passport_loss">{t("bo.incidentCat.passport_loss")}</option>
 <option value="hospital">{t("bo.incidentCat.hospital")}</option>
 <option value="death">{t("bo.incidentCat.death")}</option>
 <option value="legal">{t("bo.incidentCat.legal")}</option>
 <option value="social">{t("bo.incidentCat.social")}</option>
 <option value="other">{t("bo.incidentCat.other")}</option>
 </select>
 </label>
 <label className="text-sm font-semibold text-navy">
 {t("bo.col.priority")}
 <select name="priority" required className={fieldClass} defaultValue="medium">
 <option value="low">{t("bo.priority.low")}</option>
 <option value="medium">{t("bo.priority.medium")}</option>
 <option value="high">{t("bo.priority.high")}</option>
 <option value="critical">{t("bo.priority.critical")}</option>
 </select>
 </label>
 <label className="text-sm font-semibold text-navy">
 {t("bo.col.name")}
 <input name="full_name" required className={fieldClass} />
 </label>
 <label className="text-sm font-semibold text-navy">
 {t("bo.email")}
 <input name="email" type="email" className={fieldClass} />
 </label>
 <label className="text-sm font-semibold text-navy sm:col-span-2">
 {t("bo.incidents.description")}
 <textarea name="description" required rows={3} className={fieldClass} />
 </label>
 </div>
 <button type="submit" className="btn-navy mt-4">
 {t("bo.save")}
 </button>
 </form>
 </Panel>
 ) : null}

 <Panel title={t("bo.incidents.count", { count: items.length })}>
 <div className="overflow-x-auto">
 <table className="w-full min-w-[720px] text-left text-sm">
 <thead>
 <tr className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
 <th className="pb-2 font-bold">{t("bo.col.reference")}</th>
 <th className="pb-2 font-bold">{t("bo.col.person")}</th>
 <th className="pb-2 font-bold">{t("bo.col.category")}</th>
 <th className="pb-2 font-bold">{t("bo.col.priority")}</th>
 <th className="pb-2 font-bold">{t("bo.col.status")}</th>
 <th className="pb-2 font-bold">{t("bo.col.created")}</th>
 <th className="pb-2 font-bold" />
 </tr>
 </thead>
 <tbody>
 {items.map((i) => (
 <tr key={i.reference} className="border-b border-line/70 last:border-0">
 <td className="py-3 font-semibold text-navy">{i.reference}</td>
 <td className="py-3">
 <div>{i.full_name}</div>
 <div className="text-xs text-muted">{i.email || "…"}</div>
 </td>
 <td className="py-3 text-muted">{t(`bo.incidentCat.${i.category}`, { defaultValue: i.category })}</td>
 <td className="py-3">
 <span className={`inline-flex border px-2 py-0.5 text-[11px] font-bold uppercase ${statusTone(i.priority)}`}>
 {t(`bo.priority.${i.priority}`, { defaultValue: i.priority })}
 </span>
 </td>
 <td className="py-3">
 <StatusBadge status={i.status} />
 </td>
 <td className="py-3 text-xs text-muted">{formatDate(i.created_at)}</td>
 <td className="py-3 text-right">
 <Link
 to={`/backoffice/incidents/${i.reference}`}
 className="text-xs font-bold uppercase text-navy underline"
 >
 {t("bo.open")}
 </Link>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 {items.length === 0 ? <p className="py-6 text-center text-sm text-muted">{t("bo.incidents.empty")}</p> : null}
 </div>
 </Panel>
 </div>
 );
}
