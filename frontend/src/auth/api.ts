/**
 * Auth API calls — talks to /auth/* backend endpoints.
 * Falls back gracefully when the backend is unreachable.
 */
import type { AuthResponse, LoginPayload, RegisterPayload, User } from "./types";

const envBase =
  typeof import.meta !== "undefined" && import.meta.env
    ? import.meta.env.VITE_API_BASE_URL
    : undefined;
const API_BASE = envBase || "http://localhost:8000";

async function authFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Auth request failed (${res.status})`);
  }

  return res.json();
}

export async function apiLogin(payload: LoginPayload): Promise<AuthResponse> {
  return authFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiRegister(payload: RegisterPayload): Promise<AuthResponse> {
  return authFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function apiGoogleLogin(idToken: string): Promise<AuthResponse> {
  return authFetch<AuthResponse>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ id_token: idToken }),
  });
}

export async function apiGetMe(token: string): Promise<User> {
  return authFetch<User>("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
}
