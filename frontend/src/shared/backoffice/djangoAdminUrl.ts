type AdminEnv = {
  VITE_DJANGO_ADMIN_URL?: string;
  VITE_API_BASE?: string;
};

type AdminLocation = {
  origin: string;
  port: string;
  hostname: string;
};

export function djangoAdminUrl(
  env: AdminEnv = import.meta.env,
  location: AdminLocation | undefined = typeof window === "undefined" ? undefined : window.location,
): string {
  const explicit = env.VITE_DJANGO_ADMIN_URL?.trim();
  if (explicit) return explicit.replace(/\/?$/, "/");

  const apiBase = env.VITE_API_BASE?.trim();
  if (apiBase?.startsWith("http")) {
    return `${apiBase.replace(/\/api\/v1\/?$/, "")}/admin/`;
  }

  if (!location) return "/admin/";
  if (location.port === "5173" || location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    return "http://127.0.0.1:8000/admin/";
  }
  if (location.hostname.endsWith("netlify.app")) {
    return "https://gestembassy.onrender.com/admin/";
  }
  return `${location.origin}/admin/`;
}
