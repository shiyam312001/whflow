import { UserSession } from "./types";

const SESSION_KEY = "whatsflow_session";

export const DEMO_EMAIL = "admin@whatsflow.com";
export const DEMO_PASSWORD = "admin123";

export function saveSession(session: UserSession): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

export function getSession(): UserSession | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}

export function generateToken(email: string): string {
  return btoa(`${email}:${Date.now()}`);
}

export function validateCredentials(email: string, password: string): boolean {
  return email === DEMO_EMAIL && password === DEMO_PASSWORD;
}

export function validateToken(token: string | null): boolean {
  if (!token) return false;
  try {
    const decoded = atob(token);
    return decoded.startsWith(DEMO_EMAIL);
  } catch {
    return false;
  }
}
