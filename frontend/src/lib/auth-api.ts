/**
 * Auth API boundary.
 *
 * Everything the UI needs from an auth backend lives behind this module.
 * Today it is a mock that resolves against localStorage; to go live, replace the
 * bodies below with real `fetch`/axios calls to the StackSense API — the shape of
 * the exported functions and types must stay the same and no UI change is needed.
 */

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
const USERS_STORAGE_KEY = "stacksense.users";
const RESET_TOKENS_KEY = "stacksense.resetTokens";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

export class AuthError extends Error {
  field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.name = "AuthError";
    this.field = field;
  }
}

const delay = (ms = 700) =>
  new Promise((r) => setTimeout(r, ms));

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);

    return raw
      ? (JSON.parse(raw) as T)
      : fallback;
  } catch {
    return fallback;
  }
}

function write(
  key: string,
  value: unknown,
) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(value),
    );
  } catch {
    /* storage unavailable */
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

type StoredUser = AuthUser & {
  password: string;
};

function demoUsers(): StoredUser[] {
  return [
    {
      id: "u_demo",
      name: "Jane Doe",
      email: "jane@stacksense.ai",
      plan: "Pro",
      initials: "JD",
      password: "stacksense",
    },
  ];
}

function allUsers(): StoredUser[] {
  const stored = read<StoredUser[]>(
    USERS_STORAGE_KEY,
    [],
  );

  const seeded = stored.length
    ? stored
    : demoUsers();

  if (!stored.length) {
    write(
      USERS_STORAGE_KEY,
      seeded,
    );
  }

  return seeded;
}

function toSession(
  user: StoredUser,
): Session {
  const {
    password: _password,
    ...safe
  } = user;

  return {
    token: `mock_${user.id}_${Date.now()}`,
    user: safe,
    expiresAt:
      Date.now() + SESSION_TTL_MS,
  };
}

export function readStoredSession():
  | Session
  | null {
  const session = read<
    Session | null
  >(
    SESSION_STORAGE_KEY,
    null,
  );

  if (!session) {
    return null;
  }

  if (
    session.expiresAt &&
    session.expiresAt < Date.now()
  ) {
    clearStoredSession();
    return null;
  }

  return session;
}

export function persistSession(
  session: Session,
) {
  write(
    SESSION_STORAGE_KEY,
    session,
  );
}

export function clearStoredSession() {
  try {
    localStorage.removeItem(
      SESSION_STORAGE_KEY,
    );
  } catch {
    /* storage unavailable */
  }
}

export const authApi = {
  async signIn(
    email: string,
    password: string,
  ): Promise<Session> {
    await delay();

    const user = allUsers().find(
      (u) =>
        u.email.toLowerCase() ===
        email.trim().toLowerCase(),
    );

    if (!user) {
      throw new AuthError(
        "No account found with that email.",
        "email",
      );
    }

    if (user.password !== password) {
      throw new AuthError(
        "Incorrect password. Try again.",
        "password",
      );
    }

    return toSession(user);
  },

  async signInWithProvider(
    provider: "github" | "google",
  ): Promise<Session> {
    await delay(900);

    const users = allUsers();

    const email = `${provider}.user@stacksense.ai`;

    let user = users.find(
      (u) => u.email === email,
    );

    if (!user) {
      user = {
        id: `u_${provider}`,
        name:
          provider === "github"
            ? "GitHub User"
            : "Google User",
        email,
        plan: "Pro",
        initials:
          provider === "github"
            ? "GH"
            : "GO",
        password:
          crypto.randomUUID(),
      };

      write(
        USERS_STORAGE_KEY,
        [...users, user],
      );
    }

    return toSession(user);
  },

  async signUp(
    name: string,
    email: string,
    password: string,
  ): Promise<Session> {
    await delay(900);

    const users = allUsers();

    if (
      users.some(
        (u) =>
          u.email.toLowerCase() ===
          email.trim().toLowerCase(),
      )
    ) {
      throw new AuthError(
        "An account with this email already exists.",
        "email",
      );
    }

    const user: StoredUser = {
      id: `u_${Date.now().toString(36)}`,
      name: name.trim(),
      email: email.trim(),
      plan: "Free",
      initials: initialsOf(name),
      password,
    };

    write(
      USERS_STORAGE_KEY,
      [...users, user],
    );

    return toSession(user);
  },

  async requestPasswordReset(
    email: string,
  ): Promise<{ token: string }> {
    await delay(800);

    const user = allUsers().find(
      (u) =>
        u.email.toLowerCase() ===
        email.trim().toLowerCase(),
    );

    if (!user) {
      throw new AuthError(
        "No account found with that email.",
        "email",
      );
    }

    const token =
      Math.random()
        .toString(36)
        .slice(2, 10);

    const tokens = read<
      Record<string, string>
    >(
      RESET_TOKENS_KEY,
      {},
    );

    tokens[token] = user.email;

    write(
      RESET_TOKENS_KEY,
      tokens,
    );

    return { token };
  },

  async resetPassword(
    token: string,
    password: string,
  ): Promise<void> {
    await delay(800);

    const tokens = read<
      Record<string, string>
    >(
      RESET_TOKENS_KEY,
      {},
    );

    const email = tokens[token];

    if (!email) {
      throw new AuthError(
        "This reset link is invalid or has expired.",
        "token",
      );
    }

    const users = allUsers().map(
      (u) =>
        u.email === email
          ? {
              ...u,
              password,
            }
          : u,
    );

    write(
      USERS_STORAGE_KEY,
      users,
    );

    delete tokens[token];

    write(
      RESET_TOKENS_KEY,
      tokens,
    );
  },

  async updateProfile(
    patch: Partial<
      Pick<
        AuthUser,
        "name" | "email" | "avatarUrl"
      >
    >,
  ): Promise<AuthUser> {
    await delay(500);

    const session =
      readStoredSession();

    if (!session) {
      throw new AuthError(
        "You are not signed in.",
      );
    }

    const updated: AuthUser = {
      ...session.user,
      ...patch,
      initials: patch.name
        ? initialsOf(patch.name)
        : session.user.initials,
    };

    const users = allUsers().map(
      (u) =>
        u.id === updated.id
          ? {
              ...u,
              ...updated,
            }
          : u,
    );

    write(
      USERS_STORAGE_KEY,
      users,
    );

    persistSession({
      ...session,
      user: updated,
    });

    return updated;
  },

  async signOut(): Promise<void> {
    await delay(150);
    clearStoredSession();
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
  tech_stack: Record<
    string,
    unknown
  >;
  security: Record<
    string,
    unknown
  >;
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

  languages: Record<
    string,
    number
  >;

  achievements:
    ProfileAchievement[];

  activity:
    ProfileActivity[];
};


export async function getProfile(): Promise<ProfileData> {
  const response = await fetch(
    "http://127.0.0.1:8000/profile/",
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