// Small "signed in" hint cookie on the client's own domain. The session cookie is
// set by the API on another domain, so proxy.js can't read it. This is only a hint
// for redirects, never proof of login.
export const AUTH_COOKIE = "devdeck_authed";

const WEEK = 60 * 60 * 24 * 7;

export function setAuthCookie() {
  document.cookie = `${AUTH_COOKIE}=1; path=/; max-age=${WEEK}; samesite=lax`;
}

export function clearAuthCookie() {
  document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0; samesite=lax`;
}