import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Bell,
  BookOpen,
  CalendarDays,
  FolderOpen,
  History,
  House,
  Plane,
  UserRound,
} from "lucide-react";
import { ACCOUNT_NAV, accountNavLabel, type AccountNavIcon } from "./accountNavItems";

const ICONS: Record<AccountNavIcon, typeof House> = {
  home: House,
  folder: FolderOpen,
  plane: Plane,
  book: BookOpen,
  calendar: CalendarDays,
  bell: Bell,
  history: History,
  user: UserRound,
};

export function AccountNav({ unread = 0 }: { unread?: number }) {
  const { t } = useTranslation();

  return (
    <nav className="account-nav" aria-label={t("account.navLabel")}>
      <div className="container-page flex flex-wrap gap-2 py-3">
        {ACCOUNT_NAV.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `account-nav-link ${isActive ? "is-active" : ""}`}
            >
              <Icon size={15} aria-hidden />
              <span>{accountNavLabel(item.labelKey, unread, t)}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
