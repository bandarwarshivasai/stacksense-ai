import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Github, MapPin, Link as LinkIcon, Pencil, Upload, Trophy, GitBranch, Sparkles, Gauge, Lock } from "lucide-react";
import { AppShell } from "@/components/stacksense/AppShell";
import { RepoCard } from "@/components/stacksense/RepoCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { Panel, SectionCard, StatCard, FadeIn, ScoreBadge } from "@/components/stacksense/ui-kit";
import { analyzedRepos, achievements, activityFeed } from "@/lib/analysis-data";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: "Profile — StackSense AI" },
    { name: "description", content: "Your StackSense AI profile: analyzed repositories, AI query volume, achievements and analysis history." },
    { property: "og:title", content: "Profile — StackSense AI" },
    { property: "og:description", content: "Your repository intelligence activity and achievements." },
    { property: "og:type", content: "profile" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Profile,
});

function Profile() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? "Jane Doe");
  const [title, setTitle] = useState("Senior Frontend Engineer");
  const [location, setLocation] = useState("San Francisco, CA");
  const [website, setWebsite] = useState("janedoe.dev");
  const [avatar, setAvatar] = useState<string | null>(user?.avatarUrl ?? null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({ name, title, location, website });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user?.name) setName(user.name);
    if (user?.avatarUrl) setAvatar(user.avatarUrl);
  }, [user?.name, user?.avatarUrl]);

  const openEdit = () => { setDraft({ name, title, location, website }); setOpen(true); };
  const save = async () => {
    if (!draft.name.trim()) { toast.error("Name cannot be empty"); return; }
    setSaving(true);
    try {
      await updateProfile({ name: draft.name.trim() });
      setName(draft.name.trim()); setTitle(draft.title); setLocation(draft.location); setWebsite(draft.website);
      setOpen(false);
      toast.success("Profile updated");
    } catch {
      toast.error("Could not update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };
  const onAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) { toast.error("Please choose an image file"); return; }
    const url = URL.createObjectURL(f);
    setAvatar(url);
    try {
      await updateProfile({ avatarUrl: url });
      toast.success("Avatar updated");
    } catch {
      toast.error("Could not update avatar");
    }
  };


  const initials = name.split(" ").map((n: string) => n[0]).slice(0, 2).join("").toUpperCase();

  return (
    <AppShell>
      <div className="space-y-8">
        <FadeIn>
          <Panel strong className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="relative shrink-0">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="relative w-24 h-24 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-3xl font-bold glow overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  aria-label="Upload avatar"
                >
                  {avatar ? <img src={avatar} alt={`${name} avatar`} className="w-full h-full object-cover" /> : initials}
                  <span className="absolute inset-0 rounded-full bg-background/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </span>
                </button>
                <input ref={fileRef} type="file" accept="image/*" onChange={onAvatar} className="hidden" />
              </div>

              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold truncate">{name}</h1>
                <p className="text-muted-foreground">{title}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Github className="w-4 h-4" /> @janedoe</span>
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {location}</span>
                  <span className="flex items-center gap-1"><LinkIcon className="w-4 h-4" /> {website}</span>
                </div>
              </div>

              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" onClick={openEdit} className="shrink-0 self-start">
                    <Pencil className="w-4 h-4 mr-1.5" /> Edit profile
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-strong">
                  <DialogHeader><DialogTitle>Edit profile</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    {([
                      ["Full name", "name"],
                      ["Title", "title"],
                      ["Location", "location"],
                      ["Website", "website"],
                    ] as const).map(([label, key]) => (
                      <div key={key} className="space-y-1.5">
                        <Label htmlFor={`field-${key}`}>{label}</Label>
                        <Input
                          id={`field-${key}`}
                          value={draft[key]}
                          onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                        />
                      </div>
                    ))}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={save} disabled={saving} className="gradient-primary text-primary-foreground border-0">{saving ? "Saving…" : "Save changes"}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </Panel>
        </FadeIn>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Repositories analyzed" value="12" icon={GitBranch} hint="+3 this week" />
          <StatCard label="AI queries" value="1,248" icon={Sparkles} hint="+218 this week" delay={0.05} />
          <StatCard label="Average score" value="86" icon={Gauge} hint="Grade A" delay={0.1} />
          <StatCard label="Achievements" value={`${achievements.filter((a) => a.earned).length}/${achievements.length}`} icon={Trophy} delay={0.15} />
        </div>

        <SectionCard title="Achievements" description="Milestones unlocked on StackSense AI">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {achievements.map((a) => (
              <div
                key={a.id}
                className={`flex items-start gap-3 rounded-xl border p-4 ${
                  a.earned ? "border-primary/30 bg-primary/5" : "border-border bg-white/5 opacity-70"
                }`}
              >
                <span className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${a.earned ? "gradient-primary text-primary-foreground" : "bg-white/5 text-muted-foreground"}`}>
                  {a.earned ? <Trophy className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{a.title}</div>
                  <div className="text-xs text-muted-foreground">{a.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <div>
          <h2 className="text-lg sm:text-xl font-semibold mb-4">Your analyzed repositories</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {analyzedRepos.map((r) => <RepoCard key={r.id} repo={r} />)}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <SectionCard title="Analysis history" description="Your most recent repository reports">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[420px]">
                <thead>
                  <tr className="text-left text-xs text-muted-foreground">
                    <th className="pb-3 font-medium">Repository</th>
                    <th className="pb-3 font-medium">Architecture</th>
                    <th className="pb-3 font-medium">Score</th>
                    <th className="pb-3 font-medium text-right">Analyzed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {analyzedRepos.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 font-mono text-xs truncate max-w-[160px]">{r.path}</td>
                      <td className="py-3 text-muted-foreground">{r.architecture}</td>
                      <td className="py-3"><ScoreBadge score={r.score} grade={r.grade} /></td>
                      <td className="py-3 text-right text-xs text-muted-foreground whitespace-nowrap">{r.analyzedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard title="Recent activity" description="Everything you did lately">
            <ol className="relative space-y-5 pl-5">
              <span className="absolute left-1 top-1 bottom-1 w-px bg-border" aria-hidden />
              {activityFeed.map((a) => (
                <li key={a.id} className="relative">
                  <span className="absolute -left-[17px] top-1.5 w-2 h-2 rounded-full bg-primary ring-4 ring-primary/10" aria-hidden />
                  <div className="text-sm font-medium">{a.title}</div>
                  <div className="text-xs text-muted-foreground">{a.detail}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{a.when}</div>
                </li>
              ))}
            </ol>
          </SectionCard>
        </div>
      </div>
    </AppShell>
  );
}
