/**
 * Supabase-backed authentication API.
 *
 * The exported types and function shapes are kept compatible with
 * the existing StackSense UI.
 */

import { supabase } from "./supabase";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  plan: "Free" | "Pro" | "Team";
  initials: string;
};

export type Session = {
  token: string;
  user: AuthUser;
  expiresAt: number;
};

export const SESSION_STORAGE_KEY = "stacksense.session";

export class AuthError extends Error {
  field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.name = "AuthError";
    this.field = field;
  }
}

function initialsOf(name: string) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "SS";
  }

  return (
    parts[0][0] +
    (parts[1]?.[0] ?? "")
  ).toUpperCase();
}

function mapUser(user: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): AuthUser {
  const metadata = user.user_metadata ?? {};

  const name =
    typeof metadata.full_name === "string"
      ? metadata.full_name
      : typeof metadata.name === "string"
        ? metadata.name
        : user.email?.split("@")[0] ?? "StackSense User";

  const avatarUrl =
    typeof metadata.avatar_url === "string"
      ? metadata.avatar_url
      : undefined;

  return {
    id: user.id,
    name,
    email: user.email ?? "",
    avatarUrl,
    plan: "Free",
    initials: initialsOf(name),
  };
}

function mapSession(
  session: {
    access_token: string;
    expires_at?: number;
    user: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    };
  },
): Session {
  return {
    token: session.access_token,
    user: mapUser(session.user),
    expiresAt:
      (session.expires_at ?? 0) * 1000,
  };
}

export function readStoredSession():
  | Session
  | null {
  // Supabase owns the real authentication session.
  // This function remains for compatibility with AuthProvider.
  return null;
}

export function persistSession(
  _session: Session,
) {
  // Supabase automatically persists the authenticated session.
}

export function clearStoredSession() {
  // Supabase handles session persistence.
}

async function getCurrentSession(): Promise<Session> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw new AuthError(error.message);
  }

  if (!session) {
    throw new AuthError(
      "You are not signed in.",
    );
  }

  return mapSession(session);
}

export const authApi = {
  async signIn(
    email: string,
    password: string,
  ): Promise<Session> {
    const {
      data,
      error,
    } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      const message =
        error.message.toLowerCase();

      if (
        message.includes("invalid login credentials")
      ) {
        throw new AuthError(
          "Incorrect email or password.",
          "password",
        );
      }

      if (
        message.includes("email not confirmed")
      ) {
        throw new AuthError(
          "Please confirm your email before signing in.",
          "email",
        );
      }

      throw new AuthError(
        error.message,
      );
    }

    if (!data.session) {
      throw new AuthError(
        "Unable to create your session.",
      );
    }

    return mapSession(data.session);
  },

  async signInWithProvider(
    provider: "github" | "google",
  ): Promise<Session> {
    const {
      data,
      error,
    } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo:
          `${window.location.origin}/dashboard`,
      },
    });

    if (error) {
      throw new AuthError(
        error.message,
      );
    }

    if (data.url) {
      window.location.assign(data.url);
    }

    // OAuth redirects away from this page.
    throw new AuthError(
      "Redirecting to sign in...",
    );
  },

  async signUp(
    name: string,
    email: string,
    password: string,
  ): Promise<Session> {
    const {
      data,
      error,
    } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          name: name.trim(),
        },
      },
    });

    if (error) {
      const message =
        error.message.toLowerCase();

      if (
        message.includes("already registered") ||
        message.includes("already exists")
      ) {
        throw new AuthError(
          "An account with this email already exists.",
          "email",
        );
      }

      throw new AuthError(
        error.message,
      );
    }

    if (!data.session) {
      throw new AuthError(
        "Account created. Please check your email to confirm your account.",
        "email",
      );
    }

    return mapSession(data.session);
  },

  async requestPasswordReset(
    email: string,
  ): Promise<{ token: string }> {
    const {
      error,
    } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo:
          `${window.location.origin}/reset-password`,
      },
    );

    if (error) {
      throw new AuthError(
        error.message,
        "email",
      );
    }

    return { token: "" };
  },

  async resetPassword(
    _token: string,
    password: string,
  ): Promise<void> {
    const {
      error,
    } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      throw new AuthError(
        error.message,
        "password",
      );
    }
  },

  async updateProfile(
    patch: Partial<
      Pick<
        AuthUser,
        "name" | "email" | "avatarUrl"
      >
    >,
  ): Promise<AuthUser> {
    const metadata: Record<string, unknown> = {};

    if (patch.name !== undefined) {
      metadata.full_name = patch.name;
      metadata.name = patch.name;
    }

    if (patch.avatarUrl !== undefined) {
      metadata.avatar_url =
        patch.avatarUrl;
    }

    const {
      data,
      error,
    } = await supabase.auth.updateUser({
      ...(patch.email !== undefined
        ? { email: patch.email }
        : {}),
      ...(Object.keys(metadata).length
        ? { data: metadata }
        : {}),
    });

    if (error) {
      throw new AuthError(
        error.message,
      );
    }

    if (!data.user) {
      throw new AuthError(
        "Unable to update your profile.",
      );
    }

    return mapUser(data.user);
  },

  async signOut(): Promise<void> {
    const {
      error,
    } = await supabase.auth.signOut();

    if (error) {
      throw new AuthError(
        error.message,
      );
    }
  },
};


/* =========================================================
   PROFILE API
========================================================= */

export type ProfileRepository = {
  id: string;
  repository: string;
  url: string;
  path: string;
  score: number;
  grade: string;
  languages: string[];
  tech_stack: Record<string, unknown>;
  security: Record<string, unknown>;
  total_files: number;
  total_folders: number;
  analyzed_at: string;
};

export type ProfileAchievement = {
  id: string;
  title: string;
  desc: string;
  earned: boolean;
};

export type ProfileActivity = {
  id: string;
  title: string;
  detail: string;
  when: string;
};

export type ProfileData = {
  statistics: {
    repositories_analyzed: number;
    ai_queries: number;
    average_score: number;
  };

  analyzed_repositories:
    ProfileRepository[];

  languages: Record<string, number>;

  achievements:
    ProfileAchievement[];

  activity:
    ProfileActivity[];
};

export async function getProfile(): Promise<ProfileData> {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("You must be signed in to continue.");
  }

  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/profile/`,
    {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      "Failed to load profile",
    );
  }

  const data =
    await response.json();

  if (!data.success) {
    throw new Error(
      "Failed to load profile",
    );
  }

  return data as ProfileData;
}