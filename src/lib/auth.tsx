import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  AuthError,
  authApi,
  clearStoredSession,
  persistSession,
  readStoredSession,
  type AuthUser,
  type Session,
} from "./auth-api";

type AuthContextValue = {
  user: AuthUser | null;
  session: Session | null;
  status: "loading" | "authenticated" | "unauthenticated";
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signInWithProvider: (provider: "github" | "google") => Promise<AuthUser>;
  signUp: (name: string, email: string, password: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ token: string }>;
  resetPassword: (token: string, password: string) => Promise<void>;
  updateProfile: (patch: Partial<Pick<AuthUser, "name" | "email" | "avatarUrl">>) => Promise<AuthUser>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");

  // Session persistence: rehydrate on mount and stay in sync across tabs.
  useEffect(() => {
    const restored = readStoredSession();
    setSession(restored);
    setStatus(restored ? "authenticated" : "unauthenticated");

    const onStorage = (e: StorageEvent) => {
      if (e.key && !e.key.startsWith("stacksense.session")) return;
      const next = readStoredSession();
      setSession(next);
      setStatus(next ? "authenticated" : "unauthenticated");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const commit = useCallback((next: Session) => {
    persistSession(next);
    setSession(next);
    setStatus("authenticated");
    return next.user;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      status,
      isAuthenticated: status === "authenticated",
      signIn: async (email, password) => commit(await authApi.signIn(email, password)),
      signInWithProvider: async (provider) => commit(await authApi.signInWithProvider(provider)),
      signUp: async (name, email, password) => commit(await authApi.signUp(name, email, password)),
      signOut: async () => {
        await authApi.signOut();
        clearStoredSession();
        setSession(null);
        setStatus("unauthenticated");
      },
      requestPasswordReset: authApi.requestPasswordReset,
      resetPassword: authApi.resetPassword,
      updateProfile: async (patch) => {
        const user = await authApi.updateProfile(patch);
        setSession((s) => (s ? { ...s, user } : s));
        return user;
      },
    }),
    [session, status, commit],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

export { AuthError };
export type { AuthUser };
