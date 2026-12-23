import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Mail, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { boGet } from "../../shared/api/backofficeClient";
import { useStaffAuth } from "../../shared/auth/StaffAuthContext";
import {
 PageHeader,
 Panel,
 StatusBadge,
 StatusOptions,
 fieldClass,
 formatDate,
 typeLabel,
} from "./ui";

type CaseItem = {
 case_type: string;
 reference: string;
 status: string;
 title: string;
 applicant?: string;
 email?: string;
 created_at: string | null;
};

export function BackofficeRequestsPage() {
 const { t } = useTranslation();
 const { token } = useStaffAuth();
 const [searchParams, setSearchParams] = useSearchParams();
 const [items, setItems] = useState<CaseItem[]>([]);
 const [type, setType] = useState(searchParams.get("type") || "");
 const [status, setStatus] = useState(searchParams.get("status") || "");
 const [q, setQ] = useState(searchParams.get("q") || "");
 const [error, setError] = useState("");
 const [loading, setLoading] = useState(true);

 useEffect(() => {
 setType(searchParams.get("type") || "");
 }, [searchParams]);

 useEffect(() => {
 if (!token) return;
 setLoading(true);
 const params = new URLSearchParams();
 if (type) params.set("type", type);
 if (status) params.set("status", status);
 if (q) params.set("q", q);
 const qs = params.toString();
 const next = new URLSearchParams();
 if (type) next.set("type", type);
 if (status) next.set("status", status);
 if (q) next.set("q", q);
 setSearchParams(next, { replace: true });
 boGet<CaseItem[]>(`/requests/${qs ? `?${qs}` : ""}`, token)
 .then(setItems)
 .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")))
 .finally(() => setLoading(false));
 }, [token, type, status, q, setSearchParams]);

 return (
 <div>
 <PageHeader
 title={t("bo.requests.title")}
 subtitle={t("bo.requests.subtitle")}
 />

 <Panel>
 <div className="flex flex-wrap gap-2">
 <select value={type} onChange={(e) => setType(e.target.value)} className={fieldClass + " mt-0 w-auto"}>
 <option value="">{t("bo.allTypes")}</option>
 <option value="visa">{t("bo.type.visa")}</option>
 <option value="passport">{t("bo.type.passport")}</option>
 <option value="civil">{t("bo.type.civil")}</option>
 <option value="consular">{t("bo.type.consular")}</option>
 </select>
 <select value={status} onChange={(e) => setStatus(e.target.value)} className={fieldClass + " mt-0 w-auto"}>
 <option value="">{t("bo.allStatuses")}</option>
 <StatusOptions statuses={["submitted", "under_review", "needs_info", "accepted", "rejected", "draft"]} />
 </select>
 <div className="relative min-w-[220px] flex-1">
 <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
 <input
 value={q}
 onChange={(e) => setQ(e.target.value)}
 placeholder={t("bo.requests.search")}
 className={fieldClass + " mt-0 pl-9"}
 />
 </div>
 </div>
 </Panel>

 {error ? <p className="mt-3 text-sm text-rdc-red">{error}</p> : null}

 <Panel className="mt-4" title={t("bo.requests.count", { count: items.length })}>
 <div className="overflow-x-auto">
 <table className="w-full min-w-[760px] text-left text-sm">
 <thead>
 <tr className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
 <th className="pb-2 font-bold">{t("bo.col.reference")}</th>
 <th className="pb-2 font-bold">{t("bo.col.type")}</th>
 <th className="pb-2 font-bold">{t("bo.col.subject")}</th>
 <th className="pb-2 font-bold">{t("bo.col.applicant")}</th>
 <th className="pb-2 font-bold">{t("bo.col.status")}</th>
 <th className="pb-2 font-bold">{t("bo.col.received")}</th>
 <th className="pb-2 font-bold" />
 </tr>
 </thead>
 <tbody>
 {items.map((item) => (
 <tr
 key={`${item.case_type}-${item.reference}`}
 className="border-b border-line/70 transition hover:bg-blue-soft/40 last:border-0"
 >
 <td className="py-3 font-semibold text-navy">{item.reference}</td>
 <td className="py-3 text-muted">{typeLabel(item.case_type)}</td>
 <td className="py-3 text-ink">{item.title}</td>
 <td className="py-3">
 <div className="font-medium">{item.applicant || "…"}</div>
 <div className="flex items-center gap-1 text-xs text-muted">
 <Mail size={11} />
 {item.email || "…"}
 </div>
 </td>
 <td className="py-3">
 <StatusBadge status={item.status} />
 </td>
 <td className="py-3 text-xs text-muted">{formatDate(item.created_at)}</td>
 <td className="py-3 text-right">
 <Link
 to={`/backoffice/demandes/${item.case_type}/${item.reference}`}
 className="inline-flex border border-navy px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-navy hover:bg-navy hover:text-white"
 >
 {t("bo.viewReply")}
 </Link>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 {loading ? <p className="py-8 text-center text-sm text-muted">{t("bo.loading")}</p> : null}
 {!loading && items.length === 0 ? (
 <p className="py-8 text-center text-sm text-muted">{t("bo.requests.empty")}</p>
 ) : null}
 </div>
 </Panel>
 </div>
 );
}
