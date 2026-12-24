export interface AuthCookieData {
  token?: string | null;
  effectiveRole?: string | null;
  orgId?: string | null;
  organizationId?: string | null;
  studentId?: string | number | null;
  supervisorId?: string | null;
}

/**
 * Persist auth metadata as first-party cookies on the client domain.
 *
 * The backend also sets these cookies, but in production it lives on a
 * different onrender.com subdomain, so its cookies are invisible to the
 * Next.js middleware and document.cookie here. Cookie names must stay in
 * sync with COOKIE_NAMES in lib/logout.ts so logout clears them.
 */
export function setAuthCookies(d: AuthCookieData) {
  const maxAge = 7 * 24 * 3600; // matches the server's 7-day JWT
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const set = (name: string, value: unknown) => {
    if (value === null || value === undefined || value === "") return;
    document.cookie = `${name}=${encodeURIComponent(String(value))}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
  };
  // The JWT itself. In production the backend's httpOnly `token` cookie lives on
  // a different onrender.com subdomain, so /api/auth/token (which reads cookies
  // on THIS domain) can't see it — leaving the chat assistant unable to identify
  // the user. Mirroring it here as a first-party cookie restores that. It is
  // necessarily non-httpOnly; the token already travels through client JS (it's
  // sent over the chat socket), so this matches the existing exposure level.
  set("token", d.token);
  set("effectiveRole", d.effectiveRole);
  set("orgId", d.orgId ?? d.organizationId);
  set("studentId", d.studentId);
  set("supervisorId", d.supervisorId);
}
