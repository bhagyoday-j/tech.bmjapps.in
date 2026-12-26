const rawBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  "https://cone-angle-calculator.onrender.com";

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

export interface ConeAnalysisResult {
  angle: number;
  height: number;
  diameter: number;
  processed_image: string;
  edge_image: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions {
  method?: string;
  body?: BodyInit | null;
  headers?: Record<string, string>;
  timeoutMs?: number;
  retries?: number;
  token?: string | null;
  /** Called once when the request is slow (server cold start). */
  onSlow?: () => void;
  /** Called before a retry attempt (1-based retry number). */
  onRetry?: (attempt: number) => void;
}

const RETRYABLE_STATUS = new Set([502, 503, 504]);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readErrorMessage(response: Response): Promise<string> {
  let message = `Server error (${response.status})`;
  try {
    const data = await response.json();
    if (data?.error) message = String(data.error);
  } catch {
    // Keep the status based message when the body is not JSON.
  }
  return message;
}

/**
 * Fetch JSON from the Render backend with timeout and retry support.
 * Handles Render cold starts: retries gateway/network errors with backoff
 * and reports slow requests through the onSlow callback.
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = "GET",
    body = null,
    headers = {},
    timeoutMs = 60000,
    retries = 2,
    token = null,
    onSlow,
    onRetry,
  } = options;

  const maxAttempts = Math.max(1, retries + 1);
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    let timedOut = false;
    let slowTimer: number | undefined;

    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    if (onSlow) {
      slowTimer = window.setTimeout(onSlow, 4000);
    }

    try {
      const res = await fetch(apiUrl(path), {
        method,
        body,
        headers: {
          ...headers,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);
      if (slowTimer) window.clearTimeout(slowTimer);

      if (res.ok) {
        if (res.status === 204) return undefined as T;
        return (await res.json()) as T;
      }

      const message = await readErrorMessage(res);
      if (RETRYABLE_STATUS.has(res.status) && attempt < maxAttempts) {
        lastError = new ApiError(message, res.status);
        onRetry?.(attempt);
        await wait(1500 * attempt);
        continue;
      }
      throw new ApiError(message, res.status);
    } catch (err) {
      window.clearTimeout(timeoutId);
      if (slowTimer) window.clearTimeout(slowTimer);

      if (err instanceof ApiError) throw err;

      lastError = err;
      const isTimeout = timedOut;
      const isNetwork = err instanceof TypeError || isTimeout;

      if (isNetwork && attempt < maxAttempts) {
        onRetry?.(attempt);
        await wait(1500 * attempt);
        continue;
      }

      if (isTimeout) {
        throw new ApiError(
          "The server is taking too long to respond. It may be waking up. Please try again.",
          0
        );
      }
      throw new ApiError(
        "Could not reach the server. Check your connection, or wait a moment while the server wakes up, then try again.",
        0
      );
    }
  }

  if (lastError instanceof ApiError) throw lastError;
  throw new ApiError("The server is not available right now. Please try again shortly.", 0);
}

export async function analyzeConeImage(
  image: Blob,
  pixelsPerCm: string | number,
  callbacks: { onSlow?: () => void; onRetry?: (attempt: number) => void } = {}
): Promise<ConeAnalysisResult> {
  const formData = new FormData();
  formData.append("image", image, "capture.jpg");
  formData.append("pixels_per_cm", String(pixelsPerCm));

  return apiFetch<ConeAnalysisResult>("/analyze", {
    method: "POST",
    body: formData,
    timeoutMs: 90000,
    retries: 1,
    onSlow: callbacks.onSlow,
    onRetry: callbacks.onRetry,
  });
}

// ---------------------------------------------------------------------------
// Pharma authentication API
// ---------------------------------------------------------------------------
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface AdminUsersResponse {
  total: number;
  users: AuthUser[];
}

const TOKEN_KEY = "pharma_auth_token";
const USER_KEY = "pharma_auth_user";

export interface StoredSession {
  token: string;
  user: AuthUser;
}

export function loadSession(): StoredSession | null {
  if (typeof window === "undefined") return null;
  try {
    const token = window.localStorage.getItem(TOKEN_KEY);
    const rawUser = window.localStorage.getItem(USER_KEY);
    if (!token || !rawUser) return null;
    const user = JSON.parse(rawUser) as AuthUser;
    if (!user || typeof user.email !== "string") return null;
    return { token, user };
  } catch {
    clearSession();
    return null;
  }
}

export function saveSession(session: StoredSession) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TOKEN_KEY, session.token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(session.user));
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

export function clearSession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export async function signupPharma(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    retries: 2,
  });
}

export async function loginPharma(input: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    retries: 2,
  });
}

export async function fetchCurrentUser(token: string): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser }>("/auth/me", { token, retries: 1 });
  return data.user;
}

export async function fetchAdminUsers(token: string): Promise<AdminUsersResponse> {
  return apiFetch<AdminUsersResponse>("/admin/users", { token, retries: 2 });
}

export async function updateAdminUserRole(
  token: string,
  userId: string,
  role: "user" | "admin"
): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser }>(`/admin/users/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
    token,
    retries: 1,
  });
  return data.user;
}

export async function deleteAdminUser(token: string, userId: string): Promise<void> {
  await apiFetch<{ deleted: string }>(`/admin/users/${userId}`, {
    method: "DELETE",
    token,
    retries: 1,
  });
}
