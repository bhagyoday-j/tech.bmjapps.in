/**
 * Central feature flags.
 *
 * LOGIN_ENABLED
 * --------------
 * Client instruction: "Till 5 January 2027 remove login."
 * Login UI is hidden and auth gates are bypassed until the end of 5 Jan 2027.
 * The existing auth code, routes and data stay untouched, so login comes back
 * automatically after that date (or earlier if VITE_LOGIN_ENABLED is set).
 *
 * Override with the environment variable VITE_LOGIN_ENABLED:
 *   "true"  -> force login on
 *   "false" -> force login off
 */

export const LOGIN_DISABLED_UNTIL = new Date(2027, 0, 6, 0, 0, 0); // 6 Jan 2027, 00:00 local time

function resolveLoginEnabled(): boolean {
  const raw = import.meta.env.VITE_LOGIN_ENABLED as string | undefined;
  if (raw === "true") return true;
  if (raw === "false") return false;
  return Date.now() >= LOGIN_DISABLED_UNTIL.getTime();
}

export const LOGIN_ENABLED: boolean = resolveLoginEnabled();

export function isLoginEnabled(): boolean {
  return LOGIN_ENABLED;
}
