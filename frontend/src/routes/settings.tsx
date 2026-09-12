
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { supabase } from "@/lib/supabase";

import { AppShell } from "@/components/stacksense/AppShell";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Github,
  Key,
  Bell,
  Palette,
  Copy,
  Check,
  ScanSearch,
  AlertTriangle,
  Moon,
  Sun,
  Monitor,
  Loader2,
} from "lucide-react";

import { useTheme, type Theme } from "@/lib/theme";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      {
        title: "Settings — StackSense AI",
      },
      {
        name: "description",
        content:
          "Manage theme, notifications, API keys, and GitHub connection.",
      },
      {
        property: "og:title",
        content: "Settings — StackSense AI",
      },
      {
        property: "og:description",
        content: "Manage your account settings.",
      },
    ],
  }),

  component: Settings,
});

/* ============================================================
   DEFAULT SETTINGS
============================================================ */

const defaultNotifs = {
  "Analysis complete": true,
  "Weekly summary email": true,
  "New security vulnerabilities": true,
  "Product updates": false,
};

const defaultAnalysis: Record<string, boolean> = {
  "Deep security scan": true,
  "Generate documentation": true,
  "Detect architecture patterns": true,
  "Include test coverage signals": false,
};

/* ============================================================
   STORAGE
============================================================ */

const API_KEY_STORAGE_KEY =
  "stacksense.apiKey";

/*
 * This key is kept only for backwards compatibility
 * with older local settings.
 *
 * Notifications and analysis preferences now use
 * the FastAPI backend.
 */
const PREFS_KEY =
  "stacksense.preferences";

/* ============================================================
   THEME OPTIONS
============================================================ */

const themeOptions: {
  value: Theme;
  label: string;
  icon: typeof Moon;
  hint: string;
}[] = [
  {
    value: "dark",
    label: "Dark",
    icon: Moon,
    hint: "Always dark",
  },
  {
    value: "light",
    label: "Light",
    icon: Sun,
    hint: "Always light",
  },
  {
    value: "system",
    label: "System",
    icon: Monitor,
    hint: "Match your OS",
  },
];

/* ============================================================
   API KEY
============================================================ */

function generateApiKey() {
  return `sk_live_${crypto
    .randomUUID()
    .replace(/-/g, "")}`;
}

/* ============================================================
   SETTINGS
============================================================ */

function Settings() {
  const {
    theme,
    resolvedTheme,
    setTheme,
  } = useTheme();

  const [
    notifs,
    setNotifs,
  ] = useState(defaultNotifs);

  const [
    analysis,
    setAnalysis,
  ] = useState(defaultAnalysis);

  const [
    connected,
    setConnected,
  ] = useState(true);

  const [
    copied,
    setCopied,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    loadingPreferences,
    setLoadingPreferences,
  ] = useState(true);

  const [
    apiKey,
    setApiKey,
  ] = useState(() => {
    try {
      const stored =
        localStorage.getItem(
          API_KEY_STORAGE_KEY,
        );

      if (stored) {
        return stored;
      }

      const generated =
        generateApiKey();

      localStorage.setItem(
        API_KEY_STORAGE_KEY,
        generated,
      );

      return generated;
    } catch {
      return "sk_live_local";
    }
  });

  /* ==========================================================
     LOAD SETTINGS FROM BACKEND
  ========================================================== */

  useEffect(() => {
    const loadPreferences =
      async () => {
        try {
          setLoadingPreferences(true);

          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (!session?.access_token) {
            throw new Error(
              "You must be signed in to continue.",
            );
          }

          const response =
            await fetch(
              `${import.meta.env.VITE_API_URL}/settings/preferences`,
              {
                headers: {
                  Authorization:
                    `Bearer ${session.access_token}`,
                },
              },
            );

          if (!response.ok) {
            throw new Error(
              "Failed to load settings",
            );
          }

          const data =
            await response.json();

          if (!data.success) {
            throw new Error(
              "Failed to load settings",
            );
          }

          const settings =
            data.settings;

          /*
           * Backend uses "notifications".
           *
           * The old "notifs" fallback is kept
           * for compatibility in case an older
           * response is encountered.
           */
          if (
            settings?.notifications
          ) {
            setNotifs({
              ...defaultNotifs,
              ...settings.notifications,
            });
          } else if (
            settings?.notifs
          ) {
            setNotifs({
              ...defaultNotifs,
              ...settings.notifs,
            });
          }

          if (
            settings?.analysis
          ) {
            setAnalysis({
              ...defaultAnalysis,
              ...settings.analysis,
            });
          }
        } catch (error) {
          console.error(
            "Failed to load settings:",
            error,
          );

          /*
           * Do not destroy the current UI state.
           * Keep defaults if the backend is unavailable.
           */
          toast.error(
            "Could not load saved settings",
          );
        } finally {
          setLoadingPreferences(
            false,
          );
        }
      };

    loadPreferences();
  }, []);

  /* ==========================================================
     THEME
  ========================================================== */

  const changeTheme = (
    nextTheme: Theme,
  ) => {
    setTheme(nextTheme);

    toast.success(
      `Theme set to ${
        nextTheme === "system"
          ? "System"
          : nextTheme === "dark"
            ? "Dark"
            : "Light"
      }`,
    );
  };

  /* ==========================================================
     SAVE SETTINGS TO BACKEND
  ========================================================== */

  const save = async () => {
    setSaving(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error(
          "You must be signed in to continue.",
        );
      }

      const response =
        await fetch(
          `${import.meta.env.VITE_API_URL}/settings/preferences`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
              Authorization:
                `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({
              analysis,
              notifications: notifs,
            }),
          },
        );

      if (!response.ok) {
        throw new Error(
          "Failed to save settings",
        );
      }

      const data =
        await response.json();

      if (!data.success) {
        throw new Error(
          "Failed to save settings",
        );
      }

      /*
       * Keep a local copy for backwards
       * compatibility, but backend data
       * remains the source of truth.
       */
      try {
        localStorage.setItem(
          PREFS_KEY,
          JSON.stringify({
            analysis,
            notifications: notifs,
            notifs,
            connected,
          }),
        );
      } catch {
        /* localStorage unavailable */
      }

      toast.success(
        "Settings saved",
      );
    } catch (error) {
      console.error(
        "Failed to save settings:",
        error,
      );

      toast.error(
        "Could not save settings",
      );
    } finally {
      setSaving(false);
    }
  };

  /* ==========================================================
     RESET
  ========================================================== */

  const reset = async () => {
    setNotifs(
      defaultNotifs,
    );

    setAnalysis(
      defaultAnalysis,
    );

    setConnected(true);

    setTheme("dark");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error(
          "You must be signed in to continue.",
        );
      }

      /*
       * Reset backend preferences too.
       */
      const response =
        await fetch(
          `${import.meta.env.VITE_API_URL}/settings/preferences`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
              Authorization:
                `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({
              analysis:
                defaultAnalysis,
              notifications:
                defaultNotifs,
            }),
          },
        );

      if (!response.ok) {
        throw new Error(
          "Failed to reset settings",
        );
      }

      try {
        localStorage.removeItem(
          PREFS_KEY,
        );
      } catch {
        /* ignore */
      }

      toast.success(
        "Settings reset to defaults",
      );
    } catch (error) {
      console.error(
        "Failed to reset settings:",
        error,
      );

      toast.error(
        "Could not reset saved settings",
      );
    }
  };

  /* ==========================================================
     COPY API KEY
  ========================================================== */

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(
        apiKey,
      );

      setCopied(true);

      setTimeout(
        () =>
          setCopied(false),
        1500,
      );

      toast.success(
        "API key copied",
      );
    } catch {
      toast.error(
        "Couldn't copy",
      );
    }
  };

  /* ==========================================================
     REGENERATE API KEY
  ========================================================== */

  const regenerateApiKey =
    () => {
      const newKey =
        generateApiKey();

      try {
        localStorage.setItem(
          API_KEY_STORAGE_KEY,
          newKey,
        );
      } catch {
        toast.error(
          "Could not save the new API key",
        );

        return;
      }

      setApiKey(newKey);
      setCopied(false);

      toast.success(
        "New API key generated",
      );
    };

  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">

        {/* ==================================================
            HEADER
        ================================================== */}

        <div className="flex flex-wrap items-end justify-between gap-3">

          <div>

            <h1 className="text-3xl font-bold tracking-tight">
              Settings
            </h1>

            <p className="text-muted-foreground mt-1">
              Manage your account preferences and
              integrations.
            </p>

          </div>

          <div className="flex gap-2">

            <Button
              variant="outline"
              onClick={reset}
              disabled={
                saving ||
                loadingPreferences
              }
            >
              Reset
            </Button>

            <Button
              onClick={save}
              disabled={
                saving ||
                loadingPreferences
              }
              className="gradient-primary text-primary-foreground border-0"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}

              {saving
                ? "Saving…"
                : "Save changes"}
            </Button>

          </div>

        </div>

        {/* ==================================================
            THEME
        ================================================== */}

        <Section
          icon={Palette}
          title="Theme"
          desc="Choose your preferred color scheme."
        >

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

            {themeOptions.map(
              ({
                value,
                label,
                icon: Icon,
                hint,
              }) => (

                <button
                  key={value}
                  type="button"
                  aria-pressed={
                    theme === value
                  }
                  onClick={() =>
                    changeTheme(
                      value,
                    )
                  }
                  className={`glass rounded-xl px-4 py-3 text-sm text-left transition-all hover:border-primary/40 ${
                    theme === value
                      ? "border-primary/60 ring-1 ring-primary/40"
                      : ""
                  }`}
                >

                  <span className="flex items-center gap-2 font-medium">

                    <Icon className="w-4 h-4 text-primary" />

                    {label}

                  </span>

                  <span className="block text-xs text-muted-foreground mt-1">
                    {hint}
                  </span>

                </button>

              ),
            )}

          </div>

          <p className="text-xs text-muted-foreground mt-3">

            Currently showing the{" "}

            <span className="text-foreground font-medium">
              {resolvedTheme}
            </span>{" "}

            appearance.

          </p>

        </Section>

        {/* ==================================================
            NOTIFICATIONS
        ================================================== */}

        <Section
          icon={Bell}
          title="Notifications"
          desc="Choose which alerts you receive."
        >

          {loadingPreferences ? (

            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">

              <Loader2 className="w-4 h-4 animate-spin" />

              Loading saved notification preferences...

            </div>

          ) : (

            Object.entries(
              notifs,
            ).map(
              ([label, on]) => (

                <div
                  key={label}
                  className="flex items-center justify-between py-3 border-t border-border/60 first:border-t-0"
                >

                  <Label
                    htmlFor={`n-${label}`}
                  >
                    {label}
                  </Label>

                  <Switch
                    id={`n-${label}`}
                    checked={on}
                    onCheckedChange={(
                      value,
                    ) =>
                      setNotifs(
                        (current) => ({
                          ...current,
                          [label]:
                            value,
                        }),
                      )
                    }
                  />

                </div>

              ),
            )

          )}

        </Section>

        {/* ==================================================
            API KEYS
        ================================================== */}

        <Section
          icon={Key}
          title="API Keys"
          desc="Programmatically access StackSense."
        >

          <div className="space-y-2">

            <Label>
              Personal API Key
            </Label>

            <div className="flex gap-2">

              <Input
                readOnly
                value={apiKey}
                className="font-mono bg-white/5"
              />

              <Button
                variant="outline"
                onClick={copyKey}
                aria-label="Copy API key"
              >

                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}

              </Button>

              <Button
                variant="outline"
                onClick={
                  regenerateApiKey
                }
              >
                Regenerate
              </Button>

            </div>

            <p className="text-xs text-muted-foreground">
              Keep your API key private. Regenerating
              it replaces the previous key.
            </p>

          </div>

        </Section>

        {/* ==================================================
            GITHUB
        ================================================== */}

        <Section
          icon={Github}
          title="GitHub Connection"
          desc="Analyze private repositories."
        >

          <div className="flex items-center justify-between glass rounded-xl p-4 flex-wrap gap-3">

            <div>

              <div className="font-medium">
                {connected
                  ? "Connected as @janedoe"
                  : "Not connected"}
              </div>

              <div className="text-xs text-muted-foreground">
                {connected
                  ? "Last synced 2 minutes ago"
                  : "Connect to analyze private repos"}
              </div>

            </div>

            <Button
              variant="outline"
              onClick={() => {

                setConnected(
                  (current) =>
                    !current,
                );

                toast.success(
                  connected
                    ? "GitHub disconnected"
                    : "GitHub connected",
                );

              }}
            >
              {connected
                ? "Disconnect"
                : "Connect"}
            </Button>

          </div>

        </Section>

        {/* ==================================================
            ANALYSIS PREFERENCES
        ================================================== */}

        <Section
          icon={ScanSearch}
          title="Analysis Preferences"
          desc="Control how deeply StackSense inspects your repositories."
        >

          {loadingPreferences ? (

            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">

              <Loader2 className="w-4 h-4 animate-spin" />

              Loading saved analysis preferences...

            </div>

          ) : (

            Object.entries(
              analysis,
            ).map(
              ([label, on]) => (

                <div
                  key={label}
                  className="flex items-center justify-between py-3 border-t border-border/60 first:border-t-0"
                >

                  <Label
                    htmlFor={`a-${label}`}
                  >
                    {label}
                  </Label>

                  <Switch
                    id={`a-${label}`}
                    checked={on}
                    onCheckedChange={(
                      value,
                    ) =>
                      setAnalysis(
                        (current) => ({
                          ...current,
                          [label]:
                            value,
                        }),
                      )
                    }
                  />

                </div>

              ),
            )

          )}

        </Section>

        {/* ==================================================
            DANGER ZONE
        ================================================== */}

        <div className="rounded-2xl border border-danger/30 bg-danger/5 p-6">

          <div className="flex items-start gap-3 mb-5">

            <div className="w-9 h-9 rounded-lg bg-danger/10 flex items-center justify-center">

              <AlertTriangle className="w-4 h-4 text-danger" />

            </div>

            <div>

              <h3 className="font-semibold">
                Danger Zone
              </h3>

              <p className="text-sm text-muted-foreground">
                Irreversible actions. Please be certain.
              </p>

            </div>

          </div>

          <div className="space-y-3">

            {/* ==================================================
                CLEAR HISTORY
            ================================================== */}

            <div className="flex items-center justify-between glass rounded-xl p-4 flex-wrap gap-3">

              <div>

                <div className="font-medium">
                  Clear analysis history
                </div>

                <div className="text-xs text-muted-foreground">
                  Removes all stored reports and chat
                  conversations.
                </div>

              </div>

              <ConfirmAction
                trigger="Clear history"
                title="Clear all analysis history?"
                description="Every repository report and AI conversation will be permanently deleted."
                confirmLabel="Clear history"
                onConfirm={async () => {

                  try {

                    const {
                      data: {
                        session,
                      },
                    } =
                      await supabase.auth.getSession();

                    if (
                      !session?.access_token
                    ) {
                      throw new Error(
                        "You must be signed in to continue.",
                      );
                    }

                    const response =
                      await fetch(
                        `${import.meta.env.VITE_API_URL}/settings/history`,
                        {
                          method:
                            "DELETE",
                          headers: {
                            Authorization:
                              `Bearer ${session.access_token}`,
                          },
                        },
                      );

                    if (!response.ok) {
                      throw new Error(
                        "Failed to clear history",
                      );
                    }

                    toast.success(
                      "Analysis history and conversations cleared",
                    );

                  } catch (error) {

                    console.error(
                      error,
                    );

                    toast.error(
                      "Could not clear analysis history",
                    );

                  }

                }}
              />

            </div>

            {/* ==================================================
                DELETE ACCOUNT
            ================================================== */}

            <div className="flex items-center justify-between glass rounded-xl p-4 flex-wrap gap-3">

              <div>

                <div className="font-medium">
                  Delete account
                </div>

                <div className="text-xs text-muted-foreground">
                  Permanently removes your account and
                  all associated data.
                </div>

              </div>

              <ConfirmAction
                trigger="Delete account"
                title="Delete your StackSense account?"
                description="This cannot be undone. All reports, keys and workspace data will be lost."
                confirmLabel="Delete account"
                onConfirm={() => {
                  toast.success(
                    "Account deletion requested",
                  );
                }}
              />

            </div>

          </div>

        </div>

      </div>
    </AppShell>
  );
}

/* ============================================================
   SECTION COMPONENT
============================================================ */

function Section({
  icon: Icon,
  title,
  desc,
  children,
}: {
  icon: typeof Palette;
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass rounded-2xl p-6">

      <div className="flex items-start gap-3 mb-5">

        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">

          <Icon className="w-4 h-4 text-primary" />

        </div>

        <div>

          <h3 className="font-semibold">
            {title}
          </h3>

          <p className="text-sm text-muted-foreground">
            {desc}
          </p>

        </div>

      </div>

      {children}

    </div>
  );
}

/* ============================================================
   CONFIRM ACTION
============================================================ */

function ConfirmAction({
  trigger,
  title,
  description,
  confirmLabel,
  onConfirm,
}: {
  trigger: string;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm:
    () => void | Promise<void>;
}) {
  return (
    <AlertDialog>

      <AlertDialogTrigger asChild>

        <Button
          variant="outline"
          className="border-danger/40 text-danger hover:bg-danger/10 hover:text-danger"
        >
          {trigger}
        </Button>

      </AlertDialogTrigger>

      <AlertDialogContent className="glass-strong">

        <AlertDialogHeader>

          <AlertDialogTitle>
            {title}
          </AlertDialogTitle>

          <AlertDialogDescription>
            {description}
          </AlertDialogDescription>

        </AlertDialogHeader>

        <AlertDialogFooter>

          <AlertDialogCancel>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            onClick={onConfirm}
            className="bg-danger text-white hover:bg-danger/90"
          >
            {confirmLabel}
          </AlertDialogAction>

        </AlertDialogFooter>

      </AlertDialogContent>

    </AlertDialog>
  );
}