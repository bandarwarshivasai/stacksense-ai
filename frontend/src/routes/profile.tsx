import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Github,
  MapPin,
  Link as LinkIcon,
  Pencil,
  Upload,
  Trophy,
  GitBranch,
  Sparkles,
  Gauge,
  Lock,
} from "lucide-react";

import { AppShell } from "@/components/stacksense/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Panel,
  SectionCard,
  StatCard,
  FadeIn,
  ScoreBadge,
} from "@/components/stacksense/ui-kit";

import { useAuth } from "@/lib/auth";
import {
  getProfile,
  type ProfileData,
} from "@/lib/auth-api";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      {
        title: "Profile — StackSense AI",
      },
      {
        name: "description",
        content:
          "Your StackSense AI profile: analyzed repositories, AI query volume, achievements and analysis history.",
      },
      {
        property: "og:title",
        content: "Profile — StackSense AI",
      },
      {
        property: "og:description",
        content:
          "Your repository intelligence activity and achievements.",
      },
      {
        property: "og:type",
        content: "profile",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
  }),

  component: Profile,
});

/* ============================================================
   TYPES
============================================================ */

type Achievement = {
  id: string;
  title: string;
  desc: string;
  earned: boolean;
};

type Activity = {
  id: string;
  title: string;
  detail: string;
  when: string;
};

type ProfilePreferences = {
  title: string;
  location: string;
  website: string;
  githubUsername: string;
};

/* ============================================================
   STORAGE
============================================================ */

const PROFILE_PREFERENCES_KEY = "stacksense.profile.preferences";

const DEFAULT_PROFILE_PREFERENCES: ProfilePreferences = {
  title: "Senior Frontend Engineer",
  location: "Kompally",
  website: "shiva.dev",
  githubUsername: "janedoe",
};

function readProfilePreferences(
  userId?: string
): ProfilePreferences {
  try {
    const key = userId
      ? `${PROFILE_PREFERENCES_KEY}.${userId}`
      : PROFILE_PREFERENCES_KEY;

    const raw = localStorage.getItem(key);

    if (!raw) {
      return DEFAULT_PROFILE_PREFERENCES;
    }

    const parsed =
      JSON.parse(raw) as Partial<ProfilePreferences>;

    return {
      ...DEFAULT_PROFILE_PREFERENCES,
      ...parsed,
    };
  } catch {
    return DEFAULT_PROFILE_PREFERENCES;
  }
}

function saveProfilePreferences(
  preferences: ProfilePreferences,
  userId?: string
) {
  try {
    const key = userId
      ? `${PROFILE_PREFERENCES_KEY}.${userId}`
      : PROFILE_PREFERENCES_KEY;

    localStorage.setItem(
      key,
      JSON.stringify(preferences)
    );
  } catch {
    /* localStorage unavailable */
  }
}

/* ============================================================
   PROFILE
============================================================ */

function Profile() {
  const {
    user,
    updateProfile,
  } = useAuth();

  /* ==========================================================
     REAL PROFILE DATA
  ========================================================== */

  const [
    profileData,
    setProfileData,
  ] = useState<ProfileData | null>(null);

  const [
    profileLoading,
    setProfileLoading,
  ] = useState(true);

  const [
    profileError,
    setProfileError,
  ] = useState<string | null>(null);

  /* ==========================================================
     USER PROFILE UI STATE
  ========================================================== */

  const [
    name,
    setName,
  ] = useState(
    user?.name ?? "Jane Doe"
  );

  const [
    title,
    setTitle,
  ] = useState(
    DEFAULT_PROFILE_PREFERENCES.title
  );

  const [
    location,
    setLocation,
  ] = useState(
    DEFAULT_PROFILE_PREFERENCES.location
  );

  const [
    website,
    setWebsite,
  ] = useState(
    DEFAULT_PROFILE_PREFERENCES.website
  );

  const [
    githubUsername,
    setGithubUsername,
  ] = useState(
    DEFAULT_PROFILE_PREFERENCES.githubUsername
  );

  const [
    avatar,
    setAvatar,
  ] = useState<string | null>(
    user?.avatarUrl ?? null
  );

  const [
    open,
    setOpen,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    draft,
    setDraft,
  ] = useState({
    name:
      user?.name ?? "Jane Doe",
    title:
      DEFAULT_PROFILE_PREFERENCES.title,
    location:
      DEFAULT_PROFILE_PREFERENCES.location,
    website:
      DEFAULT_PROFILE_PREFERENCES.website,
    githubUsername:
      DEFAULT_PROFILE_PREFERENCES.githubUsername,
  });

  const fileRef =
    useRef<HTMLInputElement>(null);

  /* ==========================================================
     LOAD PROFILE PREFERENCES
  ========================================================== */

  useEffect(() => {
    const preferences =
      readProfilePreferences(
        user?.id
      );

    setTitle(
      preferences.title
    );

    setLocation(
      preferences.location
    );

    setWebsite(
      preferences.website
    );

    setGithubUsername(
      preferences.githubUsername
    );

    setDraft({
      name:
        user?.name ?? "Jane Doe",
      title:
        preferences.title,
      location:
        preferences.location,
      website:
        preferences.website,
      githubUsername:
        preferences.githubUsername,
    });
  }, [user?.id]);

  /* ==========================================================
     LOAD REAL PROFILE DATA
  ========================================================== */

  const loadProfile = async () => {
    try {
      setProfileLoading(true);
      setProfileError(null);

      const data =
        await getProfile();

      setProfileData(data);
    } catch (error) {
      console.error(
        "Failed to load profile:",
        error
      );

      setProfileError(
        "Could not load profile statistics."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  /* ==========================================================
     REFRESH PROFILE WHEN WINDOW BECOMES ACTIVE
  ========================================================== */

  useEffect(() => {
    const handleFocus = () => {
      loadProfile();
    };

    window.addEventListener(
      "focus",
      handleFocus
    );

    return () => {
      window.removeEventListener(
        "focus",
        handleFocus
      );
    };
  }, []);

  /* ==========================================================
     SYNC AUTH USER
  ========================================================== */

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }

    if (user?.avatarUrl) {
      setAvatar(user.avatarUrl);
    }
  }, [
    user?.name,
    user?.avatarUrl,
  ]);

  /* ==========================================================
     EDIT PROFILE
  ========================================================== */

  const openEdit = () => {
    setDraft({
      name,
      title,
      location,
      website,
      githubUsername,
    });

    setOpen(true);
  };

  const save = async () => {
    if (!draft.name.trim()) {
      toast.error(
        "Name cannot be empty"
      );

      return;
    }

    setSaving(true);

    try {
      await updateProfile({
        name: draft.name.trim(),
      });

      const updatedPreferences: ProfilePreferences = {
        title:
          draft.title.trim(),
        location:
          draft.location.trim(),
        website:
          draft.website.trim(),
        githubUsername:
          draft.githubUsername
            .trim()
            .replace(/^@/, ""),
      };

      saveProfilePreferences(
        updatedPreferences,
        user?.id
      );

      setName(
        draft.name.trim()
      );

      setTitle(
        updatedPreferences.title
      );

      setLocation(
        updatedPreferences.location
      );

      setWebsite(
        updatedPreferences.website
      );

      setGithubUsername(
        updatedPreferences.githubUsername
      );

      setOpen(false);

      toast.success(
        "Profile updated"
      );
    } catch {
      toast.error(
        "Could not update profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  /* ==========================================================
     AVATAR
  ========================================================== */

  const onAvatar = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      e.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error(
        "Please choose an image file"
      );

      return;
    }

    const url =
      URL.createObjectURL(file);

    setAvatar(url);

    try {
      await updateProfile({
        avatarUrl: url,
      });

      toast.success(
        "Avatar updated"
      );
    } catch {
      toast.error(
        "Could not update avatar"
      );
    }
  };

  /* ==========================================================
     DERIVED DATA
  ========================================================== */

  const initials = name
    .split(" ")
    .map(
      (part: string) =>
        part[0]
    )
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const realRepos =
    profileData?.analyzed_repositories ?? [];

  const statistics =
    profileData?.statistics;

  /* ==========================================================
     REAL ACHIEVEMENTS
  ========================================================== */

  const repositoryCount =
    statistics?.repositories_analyzed ?? 0;

  const aiQueryCount =
    statistics?.ai_queries ?? 0;

  const perfectScoreCount =
    realRepos.filter(
      (repo) =>
        repo.score >= 90
    ).length;

  const securityFindingCount =
    realRepos.reduce(
      (
        total,
        repo
      ) => {
        const security =
          repo.security ?? {};

        const possibleCounts = [
          security["total"],
          security["total_findings"],
          security["findings_count"],
          security["issues"],
          security["vulnerabilities"],
        ];

        const found =
          possibleCounts.find(
            (value) =>
              typeof value === "number"
          );

        return (
          total +
          (typeof found === "number"
            ? found
            : 0)
        );
      },
      0
    );

  /*
   * These achievements are based on actual repository
   * analysis data instead of hardcoded 4/6 values.
   *
   * Architecture/documentation currently use the number
   * of analyzed repositories because the profile endpoint
   * does not yet expose separate architecture/documentation
   * counters.
   */
  const architectureCount =
    realRepos.length;

  const documentationCount =
    realRepos.length;

  const realAchievements: Achievement[] = [
    {
      id: "first-analysis",
      title: "First Analysis",
      desc: "Analyzed your first repository",
      earned:
        repositoryCount >= 1,
    },
    {
      id: "security-sentinel",
      title: "Security Sentinel",
      desc: "Resolved 25 security findings",
      earned:
        securityFindingCount >= 25,
    },
    {
      id: "conversationalist",
      title: "Conversationalist",
      desc: "1,000 AI queries sent",
      earned:
        aiQueryCount >= 1000,
    },
    {
      id: "architect",
      title: "Architect",
      desc: "Mapped 10 architectures",
      earned:
        architectureCount >= 10,
    },
    {
      id: "documentarian",
      title: "Documentarian",
      desc: "Generated 50 documents",
      earned:
        documentationCount >= 50,
    },
    {
      id: "perfect-score",
      title: "Perfect Score",
      desc: "Reach an A+ on 5 repositories",
      earned:
        perfectScoreCount >= 5,
    },
  ];

  const earnedAchievements =
    realAchievements.filter(
      (achievement) =>
        achievement.earned
    );

  /* ==========================================================
     REAL RECENT ACTIVITY
  ========================================================== */

  const realActivity: Activity[] =
    [...realRepos]
      .sort(
        (a, b) =>
          new Date(
            b.analyzed_at
          ).getTime() -
          new Date(
            a.analyzed_at
          ).getTime()
      )
      .slice(0, 5)
      .map(
        (repo) => ({
          id:
            `analysis-${repo.id}`,
          title:
            "Analysis completed",
          detail:
            `${repo.repository} scored ${repo.score} (${repo.grade})`,
          when:
            formatRelativeTime(
              repo.analyzed_at
            ),
        })
      );

  return (
    <AppShell>
      <div className="space-y-8">

        {/* ==================================================
            PROFILE HEADER
        ================================================== */}

        <FadeIn>
          <Panel
            strong
            className="p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">

              <div className="relative shrink-0">

                <button
                  type="button"
                  onClick={() =>
                    fileRef.current?.click()
                  }
                  className="relative w-24 h-24 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-3xl font-bold glow overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  aria-label="Upload avatar"
                >
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={`${name} avatar`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    initials
                  )}

                  <span className="absolute inset-0 rounded-full bg-background/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </span>
                </button>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={onAvatar}
                  className="hidden"
                />

              </div>

              <div className="flex-1 min-w-0">

                <h1 className="text-2xl font-bold truncate">
                  {name}
                </h1>

                <p className="text-muted-foreground">
                  {title}
                </p>

                <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-sm text-muted-foreground">

                  <span className="flex items-center gap-1">
                    <Github className="w-4 h-4" />
                    @{githubUsername}
                  </span>

                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {location}
                  </span>

                  <span className="flex items-center gap-1">
                    <LinkIcon className="w-4 h-4" />
                    {website}
                  </span>

                </div>

              </div>

              <Dialog
                open={open}
                onOpenChange={setOpen}
              >
                <DialogTrigger asChild>

                  <Button
                    variant="outline"
                    onClick={openEdit}
                    className="shrink-0 self-start"
                  >
                    <Pencil className="w-4 h-4 mr-1.5" />
                    Edit profile
                  </Button>

                </DialogTrigger>

                <DialogContent className="glass-strong">

                  <DialogHeader>
                    <DialogTitle>
                      Edit profile
                    </DialogTitle>
                  </DialogHeader>

                  <div className="space-y-3">

                    {(
                      [
                        ["Full name", "name"],
                        ["Title", "title"],
                        ["Location", "location"],
                        ["Website", "website"],
                        [
                          "GitHub username",
                          "githubUsername",
                        ],
                      ] as const
                    ).map(
                      ([label, key]) => (
                        <div
                          key={key}
                          className="space-y-1.5"
                        >
                          <Label
                            htmlFor={`field-${key}`}
                          >
                            {label}
                          </Label>

                          <Input
                            id={`field-${key}`}
                            value={
                              draft[key]
                            }
                            onChange={(e) =>
                              setDraft(
                                (current) => ({
                                  ...current,
                                  [key]:
                                    e.target.value,
                                })
                              )
                            }
                          />
                        </div>
                      )
                    )}

                  </div>

                  <DialogFooter>

                    <Button
                      variant="outline"
                      onClick={() =>
                        setOpen(false)
                      }
                    >
                      Cancel
                    </Button>

                    <Button
                      onClick={save}
                      disabled={saving}
                      className="gradient-primary text-primary-foreground border-0"
                    >
                      {saving
                        ? "Saving…"
                        : "Save changes"}
                    </Button>

                  </DialogFooter>

                </DialogContent>

              </Dialog>

            </div>
          </Panel>
        </FadeIn>

        {/* ==================================================
            PROFILE STATISTICS
        ================================================== */}

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            label="Repositories analyzed"
            value={
              profileLoading
                ? "..."
                : String(
                    statistics?.repositories_analyzed ??
                      0
                  )
            }
            icon={GitBranch}
            hint="Total repositories"
          />

          <StatCard
            label="AI queries"
            value={
              profileLoading
                ? "..."
                : String(
                    statistics?.ai_queries ??
                      0
                  )
            }
            icon={Sparkles}
            hint="AI chat queries"
            delay={0.05}
          />

          <StatCard
            label="Average score"
            value={
              profileLoading
                ? "..."
                : String(
                    statistics?.average_score ??
                      0
                  )
            }
            icon={Gauge}
            hint="Overall repository average"
            delay={0.1}
          />

          <StatCard
            label="Achievements"
            value={
              profileLoading
                ? "..."
                : `${earnedAchievements.length}/${realAchievements.length}`
            }
            icon={Trophy}
            delay={0.15}
          />

        </div>

        {/* ==================================================
            PROFILE ERROR
        ================================================== */}

        {profileError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {profileError}
          </div>
        )}

        {/* ==================================================
            ACHIEVEMENTS
        ================================================== */}

        <SectionCard
          title="Achievements"
          description="Milestones unlocked on StackSense AI"
        >

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">

            {profileLoading ? (

              <div className="col-span-full text-sm text-muted-foreground">
                Loading achievements...
              </div>

            ) : (

              realAchievements.map(
                (achievement) => (

                  <div
                    key={achievement.id}
                    className={`flex items-start gap-3 rounded-xl border p-4 ${
                      achievement.earned
                        ? "border-primary/30 bg-primary/5"
                        : "border-border bg-white/5 opacity-70"
                    }`}
                  >

                    <span
                      className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${
                        achievement.earned
                          ? "gradient-primary text-primary-foreground"
                          : "bg-white/5 text-muted-foreground"
                      }`}
                    >
                      {achievement.earned ? (
                        <Trophy className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </span>

                    <div className="min-w-0">

                      <div className="text-sm font-medium truncate">
                        {achievement.title}
                      </div>

                      <div className="text-xs text-muted-foreground">
                        {achievement.desc}
                      </div>

                    </div>

                  </div>

                )
              )

            )}

          </div>

        </SectionCard>

        {/* ==================================================
            ANALYZED REPOSITORIES
        ================================================== */}

        <div>

          <h2 className="text-lg sm:text-xl font-semibold mb-4">
            Your analyzed repositories
          </h2>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

            {profileLoading ? (

              <div className="text-sm text-muted-foreground">
                Loading repositories...
              </div>

            ) : realRepos.length === 0 ? (

              <div className="text-sm text-muted-foreground">
                No repositories analyzed yet.
              </div>

            ) : (

              realRepos.map(
                (repo) => (

                  <div
                    key={repo.id}
                    className="rounded-xl border border-border bg-card/50 p-4"
                  >

                    <div className="flex items-start justify-between gap-3">

                      <div className="min-w-0">

                        <h3 className="font-semibold truncate">
                          {repo.repository}
                        </h3>

                        <p className="text-xs text-muted-foreground truncate mt-1">
                          {repo.url}
                        </p>

                      </div>

                      <ScoreBadge
                        score={repo.score}
                        grade={repo.grade}
                      />

                    </div>

                    <div className="mt-4 text-sm text-muted-foreground">

                      <div>
                        Languages:{" "}
                        {repo.languages.length
                          ? repo.languages.join(", ")
                          : "Not detected"}
                      </div>

                      <div className="mt-1">
                        Files:{" "}
                        {repo.total_files.toLocaleString()}
                      </div>

                      <div className="mt-1">
                        Folders:{" "}
                        {repo.total_folders.toLocaleString()}
                      </div>

                      <div className="mt-1">
                        Analyzed:{" "}
                        {new Date(
                          repo.analyzed_at
                        ).toLocaleDateString()}
                      </div>

                    </div>

                  </div>

                )
              )

            )}

          </div>

        </div>

        {/* ==================================================
            ANALYSIS HISTORY + RECENT ACTIVITY
        ================================================== */}

        <div className="grid gap-4 lg:grid-cols-2">

          {/* ==================================================
              ANALYSIS HISTORY
          ================================================== */}

          <SectionCard
            title="Analysis history"
            description="Your most recent repository reports"
          >

            <div className="overflow-x-auto">

              <table className="w-full text-sm min-w-105">

                <thead>

                  <tr className="text-left text-xs text-muted-foreground">

                    <th className="pb-3 font-medium">
                      Repository
                    </th>

                    <th className="pb-3 font-medium">
                      Languages
                    </th>

                    <th className="pb-3 font-medium">
                      Score
                    </th>

                    <th className="pb-3 font-medium text-right">
                      Analyzed
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-border/60">

                  {profileLoading ? (

                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-muted-foreground"
                      >
                        Loading analysis history...
                      </td>
                    </tr>

                  ) : realRepos.length === 0 ? (

                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-muted-foreground"
                      >
                        No analysis history available.
                      </td>
                    </tr>

                  ) : (

                    realRepos.map(
                      (repo) => (

                        <tr key={repo.id}>

                          <td className="py-3 font-mono text-xs truncate max-w-40">
                            {repo.repository}
                          </td>

                          <td className="py-3 text-muted-foreground">
                            {repo.languages.length
                              ? repo.languages.join(", ")
                              : "Not detected"}
                          </td>

                          <td className="py-3">

                            <ScoreBadge
                              score={repo.score}
                              grade={repo.grade}
                            />

                          </td>

                          <td className="py-3 text-right text-xs text-muted-foreground whitespace-nowrap">

                            {new Date(
                              repo.analyzed_at
                            ).toLocaleDateString()}

                          </td>

                        </tr>
                      )
                    )

                  )}

                </tbody>

              </table>

            </div>

          </SectionCard>

          {/* ==================================================
              RECENT ACTIVITY
          ================================================== */}

          <SectionCard
            title="Recent activity"
            description="Everything you did lately"
          >

            <ol className="relative space-y-5 pl-5">

              {realActivity.length > 0 && (
                <span
                  className="absolute left-1 top-1 bottom-1 w-px bg-border"
                  aria-hidden
                />
              )}

              {profileLoading ? (

                <li className="text-sm text-muted-foreground">
                  Loading activity...
                </li>

              ) : realActivity.length === 0 ? (

                <li className="text-sm text-muted-foreground">
                  No recent activity.
                </li>

              ) : (

                realActivity.map(
                  (activity) => (

                    <li
                      key={activity.id}
                      className="relative"
                    >

                      <span
                        className="absolute -left-4 top-1.5 w-2 h-2 rounded-full bg-primary ring-4 ring-primary/10"
                        aria-hidden
                      />

                      <div className="text-sm font-medium">
                        {activity.title}
                      </div>

                      <div className="text-xs text-muted-foreground">
                        {activity.detail}
                      </div>

                      <div className="text-xs text-muted-foreground mt-0.5">
                        {activity.when}
                      </div>

                    </li>

                  )
                )

              )}

            </ol>

          </SectionCard>

        </div>

      </div>
    </AppShell>
  );
}

/* ============================================================
   RELATIVE TIME HELPER
============================================================ */

function formatRelativeTime(
  dateString: string
): string {
  const timestamp =
    new Date(dateString).getTime();

  if (Number.isNaN(timestamp)) {
    return "Recently";
  }

  const diff =
    Date.now() - timestamp;

  const seconds =
    Math.max(
      0,
      Math.floor(diff / 1000)
    );

  const minutes =
    Math.floor(seconds / 60);

  const hours =
    Math.floor(minutes / 60);

  const days =
    Math.floor(hours / 24);

  if (seconds < 60) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  if (hours < 24) {
    return `${hours}h ago`;
  }

  if (days < 7) {
    return `${days}d ago`;
  }

  return new Date(
    dateString
  ).toLocaleDateString();
}