export type StaffRole = "admin" | "consular" | "comms" | "assistance";

export type BackofficeNavLeaf = { to: string; labelKey: string };
export type BackofficeNavItem =
  | { kind: "link"; to: string; labelKey: string; icon: string; end?: boolean; roles: StaffRole[] }
  | { kind: "group"; id: string; labelKey: string; icon: string; roles: StaffRole[]; children: BackofficeNavLeaf[] };

const ALL: StaffRole[] = ["admin", "consular", "comms", "assistance"];
const OPS: StaffRole[] = ["admin", "consular"];
const CONTENT: StaffRole[] = ["admin", "comms", "consular"];
const ASSIST: StaffRole[] = ["admin", "assistance", "consular"];

export const BACKOFFICE_NAV: BackofficeNavItem[] = [
  { kind: "link", to: "/backoffice", labelKey: "bo.nav.dashboard", icon: "dashboard", end: true, roles: ALL },
  {
    kind: "group",
    id: "demandes",
    labelKey: "bo.nav.requests",
    icon: "requests",
    roles: ASSIST,
    children: [
      { to: "/backoffice/demandes", labelKey: "bo.nav.allRequests" },
      { to: "/backoffice/demandes?type=visa", labelKey: "bo.nav.visas" },
      { to: "/backoffice/demandes?type=passport", labelKey: "bo.nav.passports" },
      { to: "/backoffice/demandes?type=civil", labelKey: "bo.nav.civil" },
      { to: "/backoffice/demandes?type=consular", labelKey: "bo.nav.consular" },
    ],
  },
  { kind: "link", to: "/backoffice/rendez-vous", labelKey: "bo.nav.appointments", icon: "appointments", roles: OPS },
  { kind: "link", to: "/backoffice/incidents", labelKey: "bo.nav.incidents", icon: "incidents", roles: ASSIST },
  { kind: "link", to: "/backoffice/usagers", labelKey: "bo.nav.users", icon: "users", roles: ASSIST },
  { kind: "link", to: "/backoffice/contacts", labelKey: "bo.nav.contacts", icon: "contacts", roles: ALL },
  {
    kind: "group",
    id: "contenus",
    labelKey: "bo.nav.content",
    icon: "content",
    roles: CONTENT,
    children: [
      { to: "/backoffice/actualites", labelKey: "bo.nav.news" },
      { to: "/backoffice/faq", labelKey: "bo.nav.faq" },
      { to: "/backoffice/services", labelKey: "bo.nav.services" },
      { to: "/backoffice/pages", labelKey: "bo.nav.pages" },
    ],
  },
  { kind: "link", to: "/backoffice/documents", labelKey: "bo.nav.documents", icon: "documents", roles: ASSIST },
  { kind: "link", to: "/backoffice/stats", labelKey: "bo.nav.stats", icon: "stats", roles: OPS },
  {
    kind: "group",
    id: "parametres",
    labelKey: "bo.nav.settings",
    icon: "settings",
    roles: ALL,
    children: [
      { to: "/backoffice/equipe", labelKey: "bo.nav.team" },
      { to: "/backoffice/audit", labelKey: "bo.nav.audit" },
    ],
  },
];

export function navForRole(role: string | undefined): BackofficeNavItem[] {
  const current = (role || "consular") as StaffRole;
  return BACKOFFICE_NAV.flatMap((item) => {
    if (!item.roles.includes(current) && current !== "admin") return [];
    if (item.kind === "group" && item.id === "parametres") {
      const children = item.children.filter((child) =>
        child.to.endsWith("/equipe") ? current === "admin" : true,
      );
      return [{ ...item, children }];
    }
    return [item];
  });
}

export function canAccessPath(role: string | undefined, pathname: string): boolean {
  const items = navForRole(role);
  const paths = items.flatMap((item) =>
    item.kind === "link" ? [item.to] : item.children.map((child) => child.to.split("?")[0]),
  );
  if (pathname === "/backoffice" || pathname === "/backoffice/") return true;
  return paths.some((path) => {
    if (path === "/backoffice") return false;
    return pathname === path || pathname.startsWith(`${path}/`);
  });
}
