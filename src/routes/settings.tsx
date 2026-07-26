import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/stacksense/AppShell";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Github, Key, Bell, Palette } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings — StackSense AI" },
    { name: "description", content: "Manage theme, notifications, API keys, and GitHub connection." },
    { property: "og:title", content: "Settings — StackSense AI" },
    { property: "og:description", content: "Manage your account settings." },
  ]}),
  component: Settings,
});

function Settings() {
  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account preferences and integrations.</p>
        </div>

        <Section icon={Palette} title="Theme" desc="Choose your preferred color scheme.">
          <div className="flex gap-3">
            {["Dark", "Light", "System"].map((t, i) => (
              <button key={t} className={`glass rounded-xl px-4 py-3 text-sm flex-1 ${i === 0 ? "border-primary/60" : ""}`}>
                {t}
              </button>
            ))}
          </div>
        </Section>

        <Section icon={Bell} title="Notifications" desc="Choose which alerts you receive.">
          {[
            ["Analysis complete", true],
            ["Weekly summary email", true],
            ["New security vulnerabilities", true],
            ["Product updates", false],
          ].map(([label, on]) => (
            <div key={String(label)} className="flex items-center justify-between py-3 border-t border-border/60 first:border-t-0">
              <Label>{label as string}</Label>
              <Switch defaultChecked={on as boolean} />
            </div>
          ))}
        </Section>

        <Section icon={Key} title="API Keys" desc="Programmatically access StackSense.">
          <div className="space-y-2">
            <Label>Personal API Key</Label>
            <div className="flex gap-2">
              <Input readOnly value="sk_live_••••••••••••••••••••8f42" className="font-mono bg-white/5" />
              <Button variant="outline">Regenerate</Button>
            </div>
          </div>
        </Section>

        <Section icon={Github} title="GitHub Connection" desc="Analyze private repositories.">
          <div className="flex items-center justify-between glass rounded-xl p-4">
            <div>
              <div className="font-medium">Connected as @janedoe</div>
              <div className="text-xs text-muted-foreground">Last synced 2 minutes ago</div>
            </div>
            <Button variant="outline">Disconnect</Button>
          </div>
        </Section>
      </div>
    </AppShell>
  );
}

function Section({ icon: Icon, title, desc, children }: any) {
  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-start gap-3 mb-5">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
