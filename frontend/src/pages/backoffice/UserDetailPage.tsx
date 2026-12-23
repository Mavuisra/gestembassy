import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { boGet, boPatch } from "../../shared/api/backofficeClient";
import { useStaffAuth } from "../../shared/auth/StaffAuthContext";
import { PageHeader, Panel, StatusBadge, typeLabel } from "./ui";

type CaseRow = { case_type: string; reference: string; status: string; title: string };

type CitizenDetail = {
  id: number;
  email: string;
  nom: string;
  post_nom: string;
  prenom: string;
  telephone: string;
  locale: string;
  is_active: boolean;
  cases: CaseRow[];
};

export function BackofficeUserDetailPage() {
  const { t } = useTranslation();
  const { id = "" } = useParams();
  const { token } = useStaffAuth();
  const [item, setItem] = useState<CitizenDetail | null>(null);
  const [error, setError] = useState("");

  function reload() {
    if (!token) return;
    boGet<CitizenDetail>(`/users/${id}/`, token)
      .then(setItem)
      .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, id]);

  async function toggleActive() {
    if (!token || !item) return;
    const updated = await boPatch<CitizenDetail>(`/users/${item.id}/`, token, { is_active: !item.is_active });
    setItem(updated);
  }

  return (
    <div>
      <p className="text-sm">
        <Link to="/backoffice/usagers" className="font-semibold text-navy underline">
          ← {t("bo.users.title")}
        </Link>
      </p>
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      {item ? (
        <>
          <PageHeader
            title={`${item.nom} ${item.post_nom} ${item.prenom}`}
            subtitle={item.email}
            actions={
              <button type="button" className="btn-navy" onClick={() => void toggleActive()}>
                {item.is_active ? t("bo.users.deactivate") : t("bo.users.reactivate")}
              </button>
            }
          />
          <Panel title={t("bo.users.profile")}>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-bold uppercase text-muted">{t("bo.col.phone")}</dt>
                <dd>{item.telephone || "…"}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase text-muted">{t("bo.col.locale")}</dt>
                <dd className="uppercase">{item.locale}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase text-muted">{t("bo.col.state")}</dt>
                <dd>{item.is_active ? t("bo.users.active") : t("bo.users.inactive")}</dd>
              </div>
            </dl>
          </Panel>
          <Panel className="mt-4" title={t("bo.users.cases")}>
            <ul className="divide-y divide-line">
              {item.cases.map((row) => (
                <li key={`${row.case_type}-${row.reference}`} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-navy">{row.reference}</p>
                    <p className="text-xs text-muted">
                      {typeLabel(row.case_type)} · {row.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={row.status} />
                    {row.case_type !== "appointment" ? (
                      <Link
                        to={`/backoffice/demandes/${row.case_type}/${row.reference}`}
                        className="text-xs font-bold uppercase text-navy underline"
                      >
                        {t("bo.open")}
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
              {item.cases.length === 0 ? <li className="py-4 text-sm text-muted">{t("bo.users.noCases")}</li> : null}
            </ul>
          </Panel>
        </>
      ) : (
        <p className="text-sm text-muted">{t("bo.loading")}</p>
      )}
    </div>
  );
}
