import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { apiAuthGet } from "../api/client";
import { AccountNav } from "../account/AccountNav";
import { readUnreadCount } from "../account/accountNavItems";
import { useAuth } from "../auth/AuthContext";

export function AccountLayout() {
  const { token, isAuthenticated } = useAuth();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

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
    return () => {
      cancelled = true;
    };
  }, [token, location.pathname]);

  if (!isAuthenticated || !token) {
    return <Navigate to="/compte/connexion" replace />;
  }

  return (
    <>
      <AccountNav unread={unread} />
      <Outlet />
    </>
  );
}
