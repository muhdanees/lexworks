export const AUTH_COOKIE_NAME = "token";

export function getJwtExpiration(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(atob(padded));
    return typeof payload?.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

export function isTokenValid(token: string | null | undefined): token is string {
  if (typeof token !== "string") return false;
  const trimmed = token.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") return false;

  const exp = getJwtExpiration(trimmed);
  if (exp !== null && Date.now() >= exp * 1000) {
    return false;
  }

  return true;
}

export function setAuthCookie(token: string): void {
  const exp = getJwtExpiration(token);
  const maxAgePart =
    exp !== null
      ? `; Max-Age=${Math.max(0, exp - Math.floor(Date.now() / 1000))}`
      : "";
  const securePart = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; SameSite=Lax${maxAgePart}${securePart}`;
}

export function clearAuthCookie(): void {
  const securePart = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${AUTH_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax${securePart}`;
}

export function clearAuthSession(): void {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  clearAuthCookie();
}
