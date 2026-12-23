export type AccountNavIcon =
  | "home"
  | "folder"
  | "plane"
  | "book"
  | "calendar"
  | "bell"
  | "history"
  | "user";

export type AccountNavItem = {
  to: string;
  labelKey: string;
  hintKey: string;
  icon: AccountNavIcon;
  end?: boolean;
};

export const ACCOUNT_NAV: AccountNavItem[] = [
  { to: "/compte", labelKey: "account.dashboardTitle", hintKey: "account.nav.homeHint", icon: "home", end: true },
  { to: "/compte/dossiers", labelKey: "cases.title", hintKey: "account.nav.casesHint", icon: "folder" },
  { to: "/compte/visas", labelKey: "visaPre.listTitle", hintKey: "account.nav.visasHint", icon: "plane" },
  { to: "/compte/passeport", labelKey: "passportReq.title", hintKey: "account.nav.passportHint", icon: "book" },
  { to: "/compte/rendez-vous", labelKey: "appointments.title", hintKey: "account.nav.appointmentsHint", icon: "calendar" },
  { to: "/compte/notifications", labelKey: "notifications.title", hintKey: "account.nav.notificationsHint", icon: "bell" },
  { to: "/compte/historique", labelKey: "history.title", hintKey: "account.nav.historyHint", icon: "history" },
  { to: "/compte/profil", labelKey: "account.editProfile", hintKey: "account.nav.profileHint", icon: "user" },
];

export function accountNavLabel(labelKey: string, unread: number, t: (key: string) => string): string {
  const label = t(labelKey);
  if (labelKey === "notifications.title" && unread > 0) return `${label} (${unread})`;
  return label;
}

export function readUnreadCount(data: { unread_count?: unknown }): number {
  return typeof data.unread_count === "number" && data.unread_count > 0 ? data.unread_count : 0;
}

export function readCaseCount(data: unknown): number {
  return Array.isArray(data) ? data.length : 0;
}
