import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
 Bar,
 BarChart,
 CartesianGrid,
 Legend,
 Line,
 LineChart,
 ResponsiveContainer,
 Tooltip,
 XAxis,
 YAxis,
} from "recharts";
import { useTranslation } from "react-i18next";
import { boGet, boPatch, boPost } from "../../shared/api/backofficeClient";
import { useStaffAuth } from "../../shared/auth/StaffAuthContext";
import {
 CHART_COLORS,
 PageHeader,
 Panel,
 statusLabel,
 fieldClass,
 formatDate,
 formatDay,
} from "./ui";

type StatsData = {
 by_day: { day: string; visa: number; passport: number; civil: number; consular: number; count: number }[];
 visa_by_status: { status: string; count: number }[];
 passport_by_status: { status: string; count: number }[];
 civil_by_status?: { status: string; count: number }[];
 appointments_by_status?: { status: string; count: number }[];
 incidents_by_priority?: { priority: string; count: number }[];
};

export function BackofficeStatsPage() {
 const { t } = useTranslation();
 const { token } = useStaffAuth();
 const [data, setData] = useState<StatsData | null>(null);
 const [error, setError] = useState("");

 useEffect(() => {
 if (!token) return;
 boGet<StatsData>("/stats/?days=14", token)
 .then(setData)
 .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
 }, [token, t]);

 const dayRows =
 data?.by_day.map((d) => ({
 ...d,
 label: formatDay(d.day),
 })) ?? [];

 return (
 <div>
 <PageHeader title={t("bo.stats.title")} subtitle={t("bo.stats.subtitle")} />
 {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
 {data ? (
 <div className="grid gap-4">
 <Panel title={t("bo.stats.daily")}>
 <div className="h-72">
 <ResponsiveContainer width="100%" height="100%">
 <LineChart data={dayRows}>
 <CartesianGrid strokeDasharray="3 3" stroke="#e6ebf0" />
 <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b7685" }} />
 <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6b7685" }} width={28} />
 <Tooltip contentStyle={{ border: "1px solid #e6ebf0", fontSize: 12 }} />
 <Legend />
 <Line type="monotone" dataKey="visa" name={t("bo.type.visa")} stroke={CHART_COLORS.navy} strokeWidth={2} dot={false} />
 <Line type="monotone" dataKey="passport" name={t("bo.type.passport")} stroke={CHART_COLORS.blue} strokeWidth={2} dot={false} />
 <Line type="monotone" dataKey="civil" name={t("bo.type.civil")} stroke={CHART_COLORS.gold} strokeWidth={2} dot={false} />
 <Line type="monotone" dataKey="consular" name={t("bo.type.consular")} stroke={CHART_COLORS.red} strokeWidth={2} dot={false} />
 </LineChart>
 </ResponsiveContainer>
 </div>
 </Panel>

 <div className="grid gap-4 lg:grid-cols-2">
 <Panel title={t("bo.stats.visaStatus")}>
 <div className="h-64">
 <ResponsiveContainer width="100%" height="100%">
 <BarChart
 data={data.visa_by_status.map((r) => ({
 ...r,
 label: statusLabel(r.status),
 }))}
 >
 <CartesianGrid strokeDasharray="3 3" stroke="#e6ebf0" />
 <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#6b7685" }} />
 <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11 }} />
 <Tooltip contentStyle={{ border: "1px solid #e6ebf0", fontSize: 12 }} />
 <Bar dataKey="count" name={t("bo.stats.cases")} fill={CHART_COLORS.navy} />
 </BarChart>
 </ResponsiveContainer>
 </div>
 </Panel>
 <Panel title={t("bo.stats.passportStatus")}>
 <div className="h-64">
 <ResponsiveContainer width="100%" height="100%">
 <BarChart
 data={data.passport_by_status.map((r) => ({
 ...r,
 label: statusLabel(r.status),
 }))}
 >
 <CartesianGrid strokeDasharray="3 3" stroke="#e6ebf0" />
 <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#6b7685" }} />
 <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11 }} />
 <Tooltip contentStyle={{ border: "1px solid #e6ebf0", fontSize: 12 }} />
 <Bar dataKey="count" name={t("bo.stats.cases")} fill={CHART_COLORS.blue} />
 </BarChart>
 </ResponsiveContainer>
 </div>
 </Panel>
 </div>
 </div>
 ) : !error ? (
 <p className="text-sm text-muted">{t("bo.loading")}</p>
 ) : null}
 </div>
 );
}

export function BackofficeAuditPage() {
 const { t } = useTranslation();
 const { token } = useStaffAuth();
 const [items, setItems] = useState<
 {
 id: number;
 action: string;
 entity_type: string;
 entity_ref: string;
 actor: string | null;
 created_at: string | null;
 after?: Record<string, unknown>;
 }[]
 >([]);
 const [error, setError] = useState("");

 useEffect(() => {
 if (!token) return;
 boGet<typeof items>("/audit/", token)
 .then(setItems)
 .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
 }, [token, t]);

 return (
 <div>
 <PageHeader title={t("bo.audit.title")} subtitle={t("bo.audit.subtitle")} />
 {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
 <Panel>
 <div className="overflow-x-auto">
 <table className="w-full min-w-[700px] text-left text-sm">
 <thead>
 <tr className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
 <th className="pb-2 font-bold">{t("bo.col.date")}</th>
 <th className="pb-2 font-bold">{t("bo.col.action")}</th>
 <th className="pb-2 font-bold">{t("bo.col.entity")}</th>
 <th className="pb-2 font-bold">{t("bo.col.agent")}</th>
 <th className="pb-2 font-bold">{t("bo.col.detail")}</th>
 </tr>
 </thead>
 <tbody>
 {items.map((a) => (
 <tr key={a.id} className="border-b border-line/70 last:border-0">
 <td className="py-3 text-xs text-muted">{formatDate(a.created_at)}</td>
 <td className="py-3 font-semibold text-navy">{a.action}</td>
 <td className="py-3">
 {a.entity_type}:{a.entity_ref}
 </td>
 <td className="py-3 text-muted">{a.actor || "…"}</td>
 <td className="py-3 text-xs text-muted">
 {a.after ? JSON.stringify(a.after).slice(0, 80) : " "}
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 {items.length === 0 ? <p className="py-6 text-center text-sm text-muted">{t("bo.audit.empty")}</p> : null}
 </div>
 </Panel>
 </div>
 );
}

export function BackofficeTeamPage() {
  const { t } = useTranslation();
  const { token, user } = useStaffAuth();
  const [items, setItems] = useState<
    { user_id: number; email: string; display_name: string; role: string; is_active: boolean }[]
  >([]);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [resetId, setResetId] = useState<number | null>(null);
  const [resetPassword, setResetPassword] = useState("");

  function reload() {
    if (!token) return;
    boGet<typeof items>("/staff/", token)
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : t("bo.error")));
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function changeRole(userId: number, role: string) {
    if (!token) return;
    try {
      await boPatch("/staff/", token, { user_id: userId, role });
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("bo.error"));
    }
  }

  async function toggleActive(userId: number, isActive: boolean) {
    if (!token) return;
    try {
      await boPatch("/staff/", token, { user_id: userId, is_active: !isActive });
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("bo.error"));
    }
  }

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    const form = new FormData(event.currentTarget);
    try {
      await boPost(
        "/staff/",
        {
          email: form.get("email"),
          display_name: form.get("display_name"),
          role: form.get("role"),
          password: form.get("password"),
        },
        token,
      );
      setCreating(false);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("bo.error"));
    }
  }

  async function onReset(event: FormEvent) {
    event.preventDefault();
    if (!token || resetId === null) return;
    try {
      await boPost(`/staff/${resetId}/reset-password/`, { password: resetPassword }, token);
      setResetId(null);
      setResetPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("bo.error"));
    }
  }

  if (user?.role !== "admin") {
    return <p className="text-sm text-rdc-red">{t("bo.team.adminOnly")}</p>;
  }

  return (
    <div>
      <PageHeader
        title={t("bo.team.title")}
        subtitle={t("bo.team.subtitle")}
        actions={
          <button type="button" className="btn-navy" onClick={() => setCreating((v) => !v)}>
            {t("bo.team.new")}
          </button>
        }
      />
      {error ? <p className="mb-3 text-sm text-rdc-red">{error}</p> : null}
      {creating ? (
        <Panel title={t("bo.team.new")} className="mb-4">
          <form onSubmit={(e) => void onCreate(e)} className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-navy">
              {t("bo.team.name")}
              <input name="display_name" required className={fieldClass} />
            </label>
            <label className="text-sm font-semibold text-navy">
              {t("bo.email")}
              <input name="email" type="email" required className={fieldClass} />
            </label>
            <label className="text-sm font-semibold text-navy">
              {t("bo.col.role")}
              <select name="role" className={fieldClass} defaultValue="consular">
                <option value="admin">{t("bo.role.admin")}</option>
                <option value="consular">{t("bo.role.consular")}</option>
                <option value="comms">{t("bo.role.comms")}</option>
                <option value="assistance">{t("bo.role.assistance")}</option>
              </select>
            </label>
            <label className="text-sm font-semibold text-navy">
              {t("bo.password")}
              <input name="password" type="password" required minLength={8} className={fieldClass} />
            </label>
            <button type="submit" className="btn-navy sm:col-span-2">
              {t("bo.create")}
            </button>
          </form>
        </Panel>
      ) : null}
      {resetId !== null ? (
        <Panel title={t("bo.team.reset")} className="mb-4">
          <form onSubmit={(e) => void onReset(e)} className="flex flex-wrap items-end gap-3">
            <label className="text-sm font-semibold text-navy">
              {t("bo.team.newPassword")}
              <input
                type="password"
                required
                minLength={8}
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                className={fieldClass}
              />
            </label>
            <button type="submit" className="btn-navy">
              {t("bo.save")}
            </button>
          </form>
        </Panel>
      ) : null}
      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
                <th className="pb-2 font-bold">{t("bo.col.agent")}</th>
                <th className="pb-2 font-bold">{t("bo.email")}</th>
                <th className="pb-2 font-bold">{t("bo.col.role")}</th>
                <th className="pb-2 font-bold">{t("bo.col.active")}</th>
                <th className="pb-2 font-bold" />
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.user_id} className="border-b border-line/70 last:border-0">
                  <td className="py-3 font-semibold text-navy">{s.display_name || s.email}</td>
                  <td className="py-3 text-muted">{s.email}</td>
                  <td className="py-3">
                    <select
                      value={s.role}
                      onChange={(e) => void changeRole(s.user_id, e.target.value)}
                      className={fieldClass + " mt-0 w-auto"}
                    >
                      <option value="admin">{t("bo.role.admin")}</option>
                      <option value="consular">{t("bo.role.consular")}</option>
                      <option value="comms">{t("bo.role.comms")}</option>
                      <option value="assistance">{t("bo.role.assistance")}</option>
                    </select>
                  </td>
                  <td className="py-3">{s.is_active ? t("bo.users.active") : t("bo.users.inactive")}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      className="mr-3 text-xs font-bold uppercase text-navy underline"
                      onClick={() => void toggleActive(s.user_id, s.is_active)}
                    >
                      {s.is_active ? t("bo.team.deactivate") : t("bo.team.activate")}
                    </button>
                    <button
                      type="button"
                      className="text-xs font-bold uppercase text-navy underline"
                      onClick={() => setResetId(s.user_id)}
                    >
                      {t("bo.team.reset")}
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
