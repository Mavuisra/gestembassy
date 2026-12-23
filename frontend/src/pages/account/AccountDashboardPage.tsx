import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  FolderOpen,
  History,
  IdCard,
  Plane,
  UserRound,
} from "lucide-react";
import { apiAuthGet } from "../../shared/api/client";
import {
  ACCOUNT_NAV,
  accountNavLabel,
  readCaseCount,
  readUnreadCount,
  type AccountNavIcon,
} from "../../shared/account/accountNavItems";
import { useAuth } from "../../shared/auth/AuthContext";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { PageShell } from "../../shared/ui/PageShell";

const ICONS: Record<AccountNavIcon, typeof FolderOpen> = {
  home: FolderOpen,
  folder: FolderOpen,
  plane: Plane,
  book: BookOpen,
  calendar: CalendarDays,
  bell: Bell,
  history: History,
  user: UserRound,
};

export function AccountDashboardPage() {
  const { t } = useTranslation();
  usePageTitle("account.dashboardTitle");
  const { user, token, isAuthenticated, logout } = useAuth();
  const [unread, setUnread] = useState(0);
  const [caseCount, setCaseCount] = useState<number | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    apiAuthGet<{ unread_count?: unknown }>("/account/notifications/unread-count/", token)
      .then((data) => {
        if (!cancelled) setUnread(readUnreadCount(data));
      })
      .catch(() => {
        if (!cancelled) setUnread(0);
      });
    apiAuthGet<unknown>("/account/cases/", token)
      .then((data) => {
        if (!cancelled) setCaseCount(readCaseCount(data));
      })
      .catch(() => {
        if (!cancelled) setCaseCount(null);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (!isAuthenticated || !user) {
    return <Navigate to="/compte/connexion" replace />;
  }

  const cards = ACCOUNT_NAV.filter((item) => item.to !== "/compte");

  return (
    <PageShell
      eyebrow={t("account.eyebrow")}
      title={t("account.dashboardTitle")}
      subtitle={t("account.dashboardIntro", { name: user.prenom })}
      crumbs={[
        { label: t("nav.home"), to: "/" },
        { label: t("account.dashboardTitle") },
      ]}
    >
      <section className="account-identity mb-8 grid gap-5 border border-line bg-white p-5 md:grid-cols-[1fr_auto] md:items-center md:p-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue">{t("account.profileTitle")}</p>
          <h2 className="mt-2 text-xl font-extrabold text-navy">
            {user.nom} {user.post_nom} {user.prenom}
          </h2>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
          {user.telephone ? <p className="mt-1 text-sm text-muted">{user.telephone}</p> : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/compte/profil" className="btn-navy">
            {t("account.editProfile")}
          </Link>
          <button type="button" onClick={logout} className="account-logout">
            {t("account.logout")}
          </button>
        </div>
      </section>

      <div className="mb-8 grid gap-3 sm:grid-cols-2">
        <Link to="/compte/dossiers" className="account-stat">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{t("cases.title")}</span>
          <strong className="mt-2 block text-3xl font-extrabold text-navy">{caseCount ?? "—"}</strong>
        </Link>
        <Link to="/compte/notifications" className="account-stat">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{t("notifications.title")}</span>
          <strong className="mt-2 block text-3xl font-extrabold text-navy">{unread}</strong>
        </Link>
      </div>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="text-lg font-extrabold text-navy">{t("account.nextStepsTitle")}</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <Link key={item.to} to={item.to} className="account-card">
                <span className="account-card-icon">
                  <Icon size={18} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold text-navy">
                    {accountNavLabel(item.labelKey, unread, t)}
                  </span>
                  <span className="mt-1 block text-sm text-muted">{t(item.hintKey)}</span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-navy" aria-hidden />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-8 border border-line bg-[rgba(74,143,212,0.05)] p-5 md:p-6">
        <h2 className="text-base font-extrabold text-navy">{t("account.otherFormsTitle")}</h2>
        <p className="mt-2 text-sm text-muted">{t("account.formsReuseHint")}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link to="/services/enregistrement-consulaire" className="account-card">
            <span className="account-card-icon">
              <IdCard size={18} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold text-navy">{t("home.svc.card.title")}</span>
              <span className="mt-1 block text-sm text-muted">{t("account.nav.cardHint")}</span>
            </span>
            <ArrowRight size={16} className="shrink-0 text-navy" aria-hidden />
          </Link>
          <Link to="/services/etat-civil" className="account-card">
            <span className="account-card-icon">
              <BookOpen size={18} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold text-navy">{t("home.svc.civil.title")}</span>
              <span className="mt-1 block text-sm text-muted">{t("account.nav.civilHint")}</span>
            </span>
            <ArrowRight size={16} className="shrink-0 text-navy" aria-hidden />
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
