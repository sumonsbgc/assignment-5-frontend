"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { AuthModal } from "@/modules/auth/components/AuthModal";
import type { AuthUser } from "@/lib/auth/types";

interface SessionContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** True until React has finished hydrating the client store. UIs can
   * skip flashes by treating !hydrated as "trust the SSR snapshot". */
  hydrated: boolean;
}

const SessionContext = createContext<SessionContextValue>({
  user: null,
  isAuthenticated: false,
  hydrated: false,
});

/**
 * Bridges server-rendered session state (read from the httpOnly cookie
 * in app/layout.tsx) into the client-side zustand store, and exposes a
 * stable SessionContext for components to consume.
 *
 * Why both a Zustand store AND an `initialUser` prop?
 *   - SSR: layout.tsx reads the cookie and passes `initialUser` so the
 *     first HTML paint already reflects the user — no logged-out flash.
 *   - Client: we seed the store synchronously inside a useState lazy
 *     initializer (runs once per mount, BEFORE child components subscribe)
 *     so React's first commit picks up the user too.
 *   - Logout / login on the client mutate the store, and the context
 *     follows the store afterwards (`hydrated` flips to true so we stop
 *     trusting the SSR snapshot once a client mutation has happened).
 */
export function SessionProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser?: AuthUser | null;
}) {
  // One-shot seed of the zustand store from SSR. The lazy initializer
  // runs synchronously during the first render of this component,
  // before children subscribe — they see the seeded state on read #1.
  useState(() => {
    if (typeof window === "undefined") return null;
    if (initialUser) {
      useAuthStore.setState({
        isAuthenticated: true,
        userId: initialUser.userId,
        email: initialUser.email,
        role: initialUser.role,
        name: initialUser.name ?? initialUser.email,
        avatarUrl: initialUser.avatarUrl ?? null,
      });
    }
    return null;
  });

  // Select primitive fields individually — Zustand's default Object.is
  // comparator keeps each subscription stable across renders. Composing
  // an object literal inside the selector would return a fresh reference
  // every render, which React (via useSyncExternalStore) flags as an
  // infinite-loop hazard.
  const isAuthed = useAuthStore((s) => s.isAuthenticated);
  const userId = useAuthStore((s) => s.userId);
  const email = useAuthStore((s) => s.email);
  const role = useAuthStore((s) => s.role);
  const name = useAuthStore((s) => s.name);
  const avatarUrl = useAuthStore((s) => s.avatarUrl);

  const storeUser = useMemo<AuthUser | null>(() => {
    if (!isAuthed || !userId || !email || !role) return null;
    return {
      userId,
      email,
      role,
      name: name ?? email,
      avatarUrl: avatarUrl ?? undefined,
    };
  }, [isAuthed, userId, email, role, name, avatarUrl]);

  // Track whether the store has been touched on the client. Before that
  // first touch, we fall back to `initialUser` (the SSR snapshot) so
  // SSR-rendered HTML matches the first client render.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  const user = hydrated ? storeUser : (storeUser ?? initialUser ?? null);
  const isAuthenticated = !!user;

  return (
    <SessionContext.Provider value={{ user, isAuthenticated, hydrated }}>
      {children}
      <AuthModal />
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
