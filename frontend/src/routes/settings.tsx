import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
      { title: "Settings — StackSense AI" },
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

const PREFS_KEY = "stacksense.preferences";
const API_KEY_STORAGE_KEY = "stacksense.apiKey";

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

function generateApiKey() {
  return `sk_live_${crypto
    .randomUUID()
    .replace(/-/g, "")}`;
}

function Settings() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const [notifs, setNotifs] = useState(defaultNotifs);
  const [analysis, setAnalysis] = useState(defaultAnalysis);
  const [connected, setConnected] = useState(true);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const [apiKey, setApiKey] = useState(() => {
    try {
      const stored = localStorage.getItem(
        API_KEY_STORAGE_KEY,
      );

      if (stored) {
        return stored;
      }

      const generated = generateApiKey();

      localStorage.setItem(
        API_KEY_STORAGE_KEY,
        generated,
      );

      return generated;
    } catch {
      return "sk_live_local";
    }
  });

  // Restore saved preferences.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);

      if (!raw) return;

      const parsed = JSON.parse(raw) as {
        notifs?: typeof defaultNotifs;
        analysis?: Record<string, boolean>;
        connected?: boolean;
      };

      if (parsed.notifs) {
        setNotifs({
          ...defaultNotifs,
          ...parsed.notifs,
        });
      }

      if (parsed.analysis) {
        setAnalysis({
          ...defaultAnalysis,
          ...parsed.analysis,
        });
      }

      if (typeof parsed.connected === "boolean") {
        setConnected(parsed.connected);
      }
    } catch {
      /* ignore malformed prefs */
    }
  }, []);

  const changeTheme = (t: Theme) => {
    setTheme(t);

    toast.success(
      `Theme set to ${
        t === "system"
          ? "System"
          : t === "dark"
            ? "Dark"
            : "Light"
      }`,
    );
  };

  const persist = (next: {
    notifs?: typeof notifs;
    analysis?: typeof analysis;
    connected?: boolean;
  }) => {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          notifs,
          analysis,
          connected,
          ...next,
        }),
      );
    } catch {
      /* storage unavailable */
    }
  };

  const save = async () => {
    setSaving(true);

    await new Promise((r) =>
      setTimeout(r, 500),
    );

    persist({});

    setSaving(false);

    toast.success("Settings saved");
  };

  const reset = () => {
    setNotifs(defaultNotifs);
    setAnalysis(defaultAnalysis);
    setConnected(true);
    setTheme("dark");

    try {
      localStorage.removeItem(PREFS_KEY);
    } catch {
      /* ignore */
    }

    toast("Settings reset to defaults");
  };

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(
        apiKey,
      );

      setCopied(true);

      setTimeout(
        () => setCopied(false),
        1500,
      );

      toast.success("API key copied");
    } catch {
      toast.error("Couldn't copy");
    }
  };

  const regenerateApiKey = () => {
    const newKey = generateApiKey();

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
            >
              Reset
            </Button>

            <Button
              onClick={save}
              disabled={saving}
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
                    changeTheme(value)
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

        <Section
          icon={Bell}
          title="Notifications"
          desc="Choose which alerts you receive."
        >
          {Object.entries(notifs).map(
            ([label, on]) => (
              <div
                key={label}
                className="flex items-center justify-between py-3 border-t border-border/60 first:border-t-0"
              >
                <Label htmlFor={`n-${label}`}>
                  {label}
                </Label>

                <Switch
                  id={`n-${label}`}
                  checked={on}
                  onCheckedChange={(v) =>
                    setNotifs((n) => ({
                      ...n,
                      [label]: v,
                    }))
                  }
                />
              </div>
            ),
          )}
        </Section>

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
                onClick={regenerateApiKey}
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
                setConnected((c) => !c);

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

        <Section
          icon={ScanSearch}
          title="Analysis Preferences"
          desc="Control how deeply StackSense inspects your repositories."
        >
          {Object.entries(analysis).map(
            ([label, on]) => (
              <div
                key={label}
                className="flex items-center justify-between py-3 border-t border-border/60 first:border-t-0"
              >
                <Label htmlFor={`a-${label}`}>
                  {label}
                </Label>

                <Switch
                  id={`a-${label}`}
                  checked={on}
                  onCheckedChange={(v) =>
                    setAnalysis((a) => ({
                      ...a,
                      [label]: v,
                    }))
                  }
                />
              </div>
            ),
          )}
        </Section>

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
                    const response =
                      await fetch(
                        "http://127.0.0.1:8000/settings/history",
                        {
                          method: "DELETE",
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
                    console.error(error);

                    toast.error(
                      "Could not clear analysis history",
                    );
                  }
                }}
              />
            </div>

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
                onConfirm={() =>
                  toast.success(
                    "Account deletion requested",
                  )
                }
              />
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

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
  onConfirm: () => void | Promise<void>;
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

function Section({
  icon: Icon,
  title,
  desc,
  children,
}: any) {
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