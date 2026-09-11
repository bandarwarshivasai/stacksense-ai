import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  AuthError,
  authApi,
  type AuthUser,
  type Session,
} from "./auth-api";

import { supabase } from "./supabase";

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
  updateProfile: (
    patch: Partial<
      Pick<AuthUser, "name" | "email" | "avatarUrl">
    >,
  ) => Promise<AuthUser>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] =
    useState<AuthContextValue["status"]>("loading");

  useEffect(() => {
    let mounted = true;

    const loadSession = async () => {
      const {
        data: { session: supabaseSession },
        error,
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error || !supabaseSession) {
        setSession(null);
        setStatus("unauthenticated");
        return;
      }

      const mapped: Session = {
        token: supabaseSession.access_token,
        user: {
          id: supabaseSession.user.id,
          name:
            typeof supabaseSession.user.user_metadata
              ?.full_name === "string"
              ? supabaseSession.user.user_metadata.full_name
              : typeof supabaseSession.user.user_metadata
                    ?.name === "string"
                ? supabaseSession.user.user_metadata.name
                : supabaseSession.user.email?.split("@")[0] ??
                  "StackSense User",
          email: supabaseSession.user.email ?? "",
          avatarUrl:
            typeof supabaseSession.user.user_metadata
              ?.avatar_url === "string"
              ? supabaseSession.user.user_metadata.avatar_url
              : undefined,
          plan: "Free",
          initials: getInitials(
            typeof supabaseSession.user.user_metadata
              ?.full_name === "string"
              ? supabaseSession.user.user_metadata.full_name
              : typeof supabaseSession.user.user_metadata
                    ?.name === "string"
                ? supabaseSession.user.user_metadata.name
                : supabaseSession.user.email?.split("@")[0] ??
                  "StackSense User",
          ),
        },
        expiresAt:
          (supabaseSession.expires_at ?? 0) * 1000,
      };

      setSession(mapped);
      setStatus("authenticated");
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, supabaseSession) => {
        if (!mounted) return;

        if (!supabaseSession) {
          setSession(null);
          setStatus("unauthenticated");
          return;
        }

        const user = supabaseSession.user;

        const name =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : typeof user.user_metadata?.name === "string"
              ? user.user_metadata.name
              : user.email?.split("@")[0] ??
                "StackSense User";

        setSession({
          token: supabaseSession.access_token,
          user: {
            id: user.id,
            name,
            email: user.email ?? "",
            avatarUrl:
              typeof user.user_metadata?.avatar_url === "string"
                ? user.user_metadata.avatar_url
                : undefined,
            plan: "Free",
            initials: getInitials(name),
          },
          expiresAt:
            (supabaseSession.expires_at ?? 0) * 1000,
        });

        setStatus("authenticated");
      },
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      status,
      isAuthenticated:
        status === "authenticated",

      signIn: async (
        email,
        password,
      ) => {
        const next =
          await authApi.signIn(
            email,
            password,
          );

        return next.user;
      },

      signInWithProvider: async (
        provider,
      ) => {
        const next =
          await authApi.signInWithProvider(
            provider,
          );

        return next.user;
      },

      signUp: async (
        name,
        email,
        password,
      ) => {
        const next =
          await authApi.signUp(
            name,
            email,
            password,
          );

        return next.user;
      },

      signOut: async () => {
        await authApi.signOut();
      },

      requestPasswordReset:
        authApi.requestPasswordReset,

      resetPassword:
        authApi.resetPassword,

      updateProfile: async (
        patch,
      ) => {
        const user =
          await authApi.updateProfile(
            patch,
          );

        setSession((current) =>
          current
            ? {
                ...current,
                user,
              }
            : current,
        );

        return user;
      },
    }),
    [session, status],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

function getInitials(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return "SS";
  }

  return (
    parts[0][0] +
    (parts[1]?.[0] ?? "")
  ).toUpperCase();
}

export function useAuth() {
  const ctx =
    useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "useAuth must be used within an AuthProvider",
    );
  }

  return ctx;
}

export { AuthError };
export type { AuthUser };