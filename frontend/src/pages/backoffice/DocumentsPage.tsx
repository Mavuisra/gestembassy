import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download, FileText, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { boDocumentUrl, boGet } from "../../shared/api/backofficeClient";
import { useStaffAuth } from "../../shared/auth/StaffAuthContext";
import { PageHeader, Panel, fieldClass, formatDate } from "./ui";

type DocItem = {
  id: number;
  doc_type: string;
  original_name: string;
  size_bytes: number;
  uploaded_at: string | null;
  case_type: string;
  case_reference: string;
  applicant: string;
  email: string;
};

export function BackofficeDocumentsPage() {
  const { t } = useTranslation();
  const { token } = useStaffAuth();
  const [items, setItems] = useState<DocItem[]>([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    boGet<DocItem[]>(`/documents/${qs}`, token, { signal: controller.signal })
      .then(setItems)
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : t("bo.error"));
      });
    return () => controller.abort();
  }, [token, q, t]);

  function downloadDoc(doc: DocItem) {
    if (!token) return;
    fetch(boDocumentUrl(doc.id), { headers: { Authorization: `Token ${token}` } })
      .then((r) => {
        if (!r.ok) throw new Error(t("bo.documents.downloadError"));
        return r.blob();
      })
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = doc.original_name;
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => setError(t("bo.documents.downloadError")));
  }

  return (
    <div>
      <PageHeader title={t("bo.documents.title")} subtitle={t("bo.documents.subtitle")} />
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      <Panel>
        <div className="relative max-w-md">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("bo.search")}
            className={fieldClass + " mt-0 pl-9"}
          />
        </div>
      </Panel>
      <Panel className="mt-4" title={`${items.length}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
                <th className="pb-2 font-bold">{t("bo.col.file")}</th>
                <th className="pb-2 font-bold">{t("bo.col.type")}</th>
                <th className="pb-2 font-bold">{t("bo.col.case")}</th>
                <th className="pb-2 font-bold">{t("bo.col.applicant")}</th>
                <th className="pb-2 font-bold">{t("bo.col.date")}</th>
                <th className="pb-2 font-bold" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-line/70 last:border-0">
                  <td className="py-3 font-semibold text-navy">
                    <span className="inline-flex items-center gap-2">
                      <FileText size={14} />
                      {item.original_name}
                    </span>
                  </td>
                  <td className="py-3 text-muted">{item.doc_type}</td>
                  <td className="py-3">{item.case_reference}</td>
                  <td className="py-3">
                    {item.applicant}
                    <div className="text-xs text-muted">{item.email}</div>
                  </td>
                  <td className="py-3 text-xs text-muted">{formatDate(item.uploaded_at)}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => downloadDoc(item)}
                      className="mr-3 inline-flex items-center gap-1 text-xs font-bold uppercase text-navy underline"
                    >
                      <Download size={12} />
                      {t("bo.documents.download")}
                    </button>
                    <Link
                      to={`/backoffice/demandes/${item.case_type}/${item.case_reference}`}
                      className="text-xs font-bold uppercase text-navy underline"
                    >
                      {t("bo.documents.openCase")}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 ? <p className="py-6 text-center text-sm text-muted">{t("bo.documents.empty")}</p> : null}
        </div>
      </Panel>
    </div>
  );
}
