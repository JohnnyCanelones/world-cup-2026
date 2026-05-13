export const AUTH_STORAGE_KEY = "worldcup-2026-auth";

export function hasStoredAuthSession() {
  if (typeof window === "undefined") return false;
  return Boolean(window.localStorage.getItem(AUTH_STORAGE_KEY));
}
