import { create } from "zustand";

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  avatar: string | null;
  bio: string | null;
}

interface RegisterData {
  name: string;
  username: string;
  password: string;
}

interface RegisterResult {
  success: boolean;
  errors?: Record<string, string>;
}

const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<RegisterResult>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  updateProfile: (data: Partial<AuthUser> & { password?: string }) => Promise<{
    success: boolean;
    errors?: Record<string, string>;
  }>;
  resetInactivityTimer: () => void;
}

async function fetchJSON(url: string, options?: RequestInit) {
  const res = await fetch(url, options);
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

let inactivityTimer: ReturnType<typeof setTimeout> | null = null;

function startInactivityTracker(resetTimer: () => void) {
  const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
  const handler = () => resetTimer();
  events.forEach((e) => window.addEventListener(e, handler));
  handler();
  return () => events.forEach((e) => window.removeEventListener(e, handler));
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (username: string, password: string) => {
    const { ok, data } = await fetchJSON("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!ok) return false;

    set({ user: data.user, isAuthenticated: true });
    get().resetInactivityTimer();
    return true;
  },

  register: async (data: RegisterData) => {
    const { ok, status, data: resData } = await fetchJSON("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!ok) {
      return { success: false, errors: resData.errors };
    }

    set({ user: resData.user, isAuthenticated: true });
    return { success: true };
  },

  logout: async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    set({ user: null, isAuthenticated: false });
  },

  checkSession: async () => {
    const { ok, data } = await fetchJSON("/api/auth/me");
    if (ok && data.user) {
      set({ user: data.user, isAuthenticated: true, isLoading: false });
    } else {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateProfile: async (data: Partial<AuthUser> & { password?: string }) => {
    const { ok, data: resData } = await fetchJSON("/api/auth/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!ok) {
      return { success: false, errors: resData.errors };
    }

    set({ user: resData.user });
    return { success: true };
  },

  resetInactivityTimer: () => {
    const { logout } = get();
    if (inactivityTimer) clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
      logout();
    }, INACTIVITY_TIMEOUT);
  },
}));
