import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "@/lib/api/Api";

interface AuthState {
  isAuthenticated: boolean;
  userId: number | null;
  name: string | null;
  email: string | null;
  role: "USER" | "MODERATOR" | "ADMIN" | null;
  avatarUrl: string | null;
  /**
   * Optional bearer token. Cookie auth is the primary path on this project,
   * but the api lib also supports a global Authorization header — useful
   * when calling the backend from a context where the cookie isn't
   * available (e.g. test harness, native shell).
   */
  accessToken: string | null;
  setUser: (user: {
    userId: number;
    name: string;
    email: string;
    role: "USER" | "MODERATOR" | "ADMIN";
    avatarUrl?: string | null;
    accessToken?: string | null;
  }) => void;
  setAccessToken: (token: string | null) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      userId: null,
      name: null,
      email: null,
      role: null,
      avatarUrl: null,
      accessToken: null,
      setUser: (user) => {
        if (user.accessToken) api.setAuthToken(user.accessToken);
        set({
          isAuthenticated: true,
          userId: user.userId,
          name: user.name,
          email: user.email,
          role: user.role,
          avatarUrl: user.avatarUrl ?? null,
          accessToken: user.accessToken ?? null,
        });
      },
      setAccessToken: (token) => {
        if (token) api.setAuthToken(token);
        else api.clearAuthToken();
        set({ accessToken: token });
      },
      clearUser: () => {
        api.clearAuthToken();
        set({
          isAuthenticated: false,
          userId: null,
          name: null,
          email: null,
          role: null,
          avatarUrl: null,
          accessToken: null,
        });
      },
    }),
    {
      name: "auth-store",
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        userId: state.userId,
        name: state.name,
        email: state.email,
        role: state.role,
        avatarUrl: state.avatarUrl,
        accessToken: state.accessToken,
      }),
      // After hydration, restore the bearer token to the api lib so a
      // persisted session re-attaches the Authorization header on reload.
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken) api.setAuthToken(state.accessToken);
      },
    },
  ),
);
