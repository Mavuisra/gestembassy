import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  FolderOpen,
  CalendarDays,
  AlertTriangle,
  Users,
  Newspaper,
  BarChart3,
  FileText,
  Settings,
  Menu,
  X,
  LogOut,
  Bell,
  ChevronDown,
  ChevronRight,
  Mail,
} from "lucide-react";
import { useStaffAuth } from "../auth/StaffAuthContext";
import { boGet } from "../api/backofficeClient";
import { canAccessPath, navForRole, type BackofficeNavItem } from "../backoffice/nav";
import { setLocale } from "../i18n";

const ICONS = {
  dashboard: LayoutDashboard,
  requests: FolderOpen,
  appointments: CalendarDays,
  incidents: AlertTriangle,
  users: Users,
  contacts: Mail,
  content: Newspaper,
  documents: FileText,
  stats: BarChart3,
  settings: Settings,
} as const;

function groupOpenByPath(pathname: string, id: string): boolean {
  if (id === "demandes") return pathname.includes("/demandes");
  if (id === "contenus") {
    return (
      pathname.includes("/actualites") ||
      pathname.includes("/faq") ||
      pathname.includes("/services") ||
      pathname.includes("/pages")
    );
  }
  if (id === "parametres") return pathname.includes("/equipe") || pathname.includes("/audit");
  return false;
}

export function BackofficeLayout() {
  const { t, i18n } = useTranslation();
  const { isStaffAuthenticated, user, logout, token } = useStaffAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [pageLoading, setPageLoading] = useState(false);
  const [alertCount, setAlertCount] = useState(0);

  const navItems = useMemo(() => navForRole(user?.role), [user?.role]);

  useEffect(() => {
    setPageLoading(true);
    setMobileOpen(false);
    const timer = window.setTimeout(() => setPageLoading(false), 450);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    function loadAlerts() {
      boGet<{ total: number }>("/alerts/", token!)
        .then((data) => {
          if (!cancelled) setAlertCount(data.total);
        })
        .catch(() => {
          if (!cancelled) setAlertCount(0);
        });
    }
    loadAlerts();
    const interval = window.setInterval(loadAlerts, 60000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [token, location.pathname]);

  if (!isStaffAuthenticated) {
    return <Navigate to="/backoffice/login" replace />;
  }

  function toggleGroup(id: string) {
    setOpenGroups((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? groupOpenByPath(location.pathname, id)),
    }));
  }

  function isGroupOpen(id: string) {
    if (id in openGroups) return openGroups[id];
    return groupOpenByPath(location.pathname, id);
  }

  const allowed = canAccessPath(user?.role, location.pathname);

  const nav = (
    <div className="flex h-full flex-col">
      <div className="mb-5 flex items-center gap-3 px-1">
        <img src="/embleme-rdc.png" alt="" className="h-10 w-auto object-contain" />
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold leading-tight text-white">{t("bo.brand")}</p>
          <p className="truncate text-[11px] text-blue-soft/70">{t("bo.host")}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        {navItems.map((item: BackofficeNavItem) => {
          if (item.kind === "link") {
            const Icon = ICONS[item.icon as keyof typeof ICONS] ?? LayoutDashboard;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `bo-nav-item flex items-center gap-3 px-3 py-2.5 text-sm font-semibold ${
                    isActive ? "bo-nav-item-active" : ""
                  }`
                }
              >
                <Icon size={17} strokeWidth={2.2} />
                {t(item.labelKey)}
              </NavLink>
            );
          }

          const Icon = ICONS[item.icon as keyof typeof ICONS] ?? FolderOpen;
          const open = isGroupOpen(item.id);
          const childActive = item.children.some((c) => location.pathname.startsWith(c.to.split("?")[0]));
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => toggleGroup(item.id)}
                className={`bo-nav-item flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-semibold ${
                  childActive ? "text-white" : ""
                }`}
              >
                <Icon size={17} strokeWidth={2.2} />
                <span className="flex-1">{t(item.labelKey)}</span>
                {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {open ? (
                <div className="mb-1 ml-4 space-y-0.5 border-l border-white/15 pl-3">
                  {item.children.map((child) => (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      onClick={() => setMobileOpen(false)}
                      className={() => {
                        const pathOnly = child.to.split("?")[0];
                        const active =
                          location.pathname === pathOnly &&
                          (child.to.includes("?")
                            ? location.search === `?${child.to.split("?")[1]}`
                            : !location.search || location.search === "");
                        return `block px-2 py-1.5 text-[13px] font-medium ${
                          active ? "text-white" : "text-blue-soft/70 hover:text-white"
                        }`;
                      }}
                    >
                      {t(child.labelKey)}
                    </NavLink>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}

        <button
          type="button"
          onClick={logout}
          className="bo-nav-item mt-3 flex w-full items-center gap-3 px-3 py-2.5 text-sm font-semibold text-gold"
        >
          <LogOut size={17} />
          {t("bo.logout")}
        </button>
      </nav>

      <div className="mt-4 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2 px-1">
          <img src="/drapeau-rdc.svg" alt="" className="h-5 w-auto border border-white/20" />
          <p className="text-[11px] font-semibold leading-snug text-blue-soft/80">{t("bo.motto")}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bo-shell flex min-h-screen bg-[#eef3f9]">
      <aside className="bo-sidebar hidden w-[260px] shrink-0 flex-col p-4 text-white md:flex">{nav}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-navy/50"
            aria-label={t("bo.close")}
            onClick={() => setMobileOpen(false)}
          />
          <aside className="bo-sidebar relative z-10 flex h-full w-[280px] flex-col p-4 text-white shadow-2xl">
            <button
              type="button"
              className="mb-3 self-end text-white/80"
              onClick={() => setMobileOpen(false)}
              aria-label={t("bo.close")}
            >
              <X size={20} />
            </button>
            {nav}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bo-topbar flex items-center justify-between gap-4 px-4 py-3 text-white md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="bo-icon-btn md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label={t("bo.menu")}
            >
              <Menu size={18} />
            </button>
            <img src="/embleme-rdc.png" alt="" className="hidden h-9 w-auto object-contain sm:block" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{t("bo.embassy")}</p>
              <p className="truncate text-[11px] text-blue-soft/80">{t("bo.office")}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1 sm:flex" role="group" aria-label="Language">
              {(["fr", "en", "ko"] as const).map((lng) => (
                <button
                  key={lng}
                  type="button"
                  onClick={() => setLocale(lng)}
                  className={`px-1.5 text-[11px] font-bold uppercase ${
                    i18n.language.startsWith(lng) ? "text-gold" : "text-white/70"
                  }`}
                >
                  {lng}
                </button>
              ))}
            </div>
            <Link
              to={
                user?.role === "comms"
                  ? "/backoffice/contacts"
                  : user?.role === "assistance" || user?.role === "admin" || user?.role === "consular"
                    ? "/backoffice/incidents"
                    : "/backoffice/contacts"
              }
              className="bo-icon-btn relative"
              aria-label={t("bo.alerts")}
            >
              <Bell size={18} />
              {alertCount > 0 ? (
                <span className="absolute -right-1 -top-1 min-w-4 bg-rdc-red px-1 text-center text-[10px] font-bold leading-4 text-white">
                  {alertCount > 99 ? "99+" : alertCount}
                </span>
              ) : null}
            </Link>
            <div className="hidden items-center gap-2 sm:flex">
              <div className="bo-avatar flex h-9 w-9 items-center justify-center text-xs font-bold text-navy">
                {(user?.display_name || user?.email || "A").slice(0, 1).toUpperCase()}
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold">{user?.display_name || user?.email}</p>
                <p className="text-[11px] uppercase tracking-wide text-blue-soft/80">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="relative flex-1 p-4 md:p-6 lg:p-7">
          {pageLoading ? (
            <div className="bo-page-loader" role="status" aria-label={t("bo.loading")}>
              <span className="bo-page-spinner" />
            </div>
          ) : null}
          <div className={pageLoading ? "pointer-events-none opacity-40" : ""}>
            {allowed ? <Outlet /> : <p className="text-sm text-rdc-red">{t("bo.forbidden")}</p>}
          </div>
        </main>
      </div>
    </div>
  );
}
