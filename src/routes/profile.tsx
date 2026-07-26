import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/stacksense/AppShell";
import { RepoCard } from "@/components/stacksense/RepoCard";
import { mockRepos } from "@/lib/mock-data";
import { Github, MapPin, Link as LinkIcon } from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: "Profile — StackSense AI" },
    { name: "description", content: "Your StackSense AI profile, repositories, and history." },
    { property: "og:title", content: "Profile — StackSense AI" },
    { property: "og:description", content: "Your profile and activity." },
  ]}),
  component: Profile,
});

function Profile() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div className="glass-strong rounded-2xl p-8 flex flex-wrap items-center gap-6">
          <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center text-white text-3xl font-bold glow">JD</div>
          <div className="flex-1 min-w-[240px]">
            <h1 className="text-2xl font-bold">Jane Doe</h1>
            <p className="text-muted-foreground">Senior Frontend Engineer</p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Github className="w-4 h-4" /> @janedoe</span>
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> San Francisco, CA</span>
              <span className="flex items-center gap-1"><LinkIcon className="w-4 h-4" /> janedoe.dev</span>
            </div>
          </div>
          <div className="flex gap-6 text-center">
            <div><div className="text-2xl font-bold">12</div><div className="text-xs text-muted-foreground">Repos</div></div>
            <div><div className="text-2xl font-bold">1.2k</div><div className="text-xs text-muted-foreground">Queries</div></div>
            <div><div className="text-2xl font-bold">47</div><div className="text-xs text-muted-foreground">Fixes</div></div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your repositories</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mockRepos.map((r) => <RepoCard key={r.id} repo={r} />)}
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-4">Recent history</h2>
          <ul className="divide-y divide-border/60 text-sm">
            {[
              ["Analyzed vercel/next.js", "2h ago"],
              ["Chat with supabase/supabase", "5h ago"],
              ["Fixed 3 issues in shadcn/ui", "1d ago"],
              ["Generated docs for linear/linear", "2d ago"],
            ].map(([action, when]) => (
              <li key={action} className="flex items-center justify-between py-3">
                <span>{action}</span>
                <span className="text-muted-foreground text-xs">{when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
