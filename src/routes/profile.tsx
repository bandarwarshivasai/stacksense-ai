import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/stacksense/AppShell";
import { RepoCard } from "@/components/stacksense/RepoCard";
import { mockRepos } from "@/lib/mock-data";
import { Github, MapPin, Link as LinkIcon, Pencil, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";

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
  const [name, setName] = useState("Jane Doe");
  const [title, setTitle] = useState("Senior Frontend Engineer");
  const [location, setLocation] = useState("San Francisco, CA");
  const [website, setWebsite] = useState("janedoe.dev");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ name, title, location, website });
  const fileRef = useRef<HTMLInputElement>(null);

  const openEdit = () => { setDraft({ name, title, location, website }); setOpen(true); };
  const save = () => {
    setName(draft.name); setTitle(draft.title); setLocation(draft.location); setWebsite(draft.website);
    setOpen(false);
    toast.success("Profile updated");
  };
  const onAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setAvatar(url);
    toast.success("Avatar updated");
  };

  const initials = name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="glass-strong rounded-2xl p-8 flex flex-wrap items-center gap-6">
          <div className="relative">
            <button
              onClick={() => fileRef.current?.click()}
              className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center text-white text-3xl font-bold glow overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              aria-label="Upload avatar"
            >
              {avatar ? <img src={avatar} alt="Avatar" className="w-full h-full object-cover" /> : initials}
              <span className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </span>
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={onAvatar} className="hidden" />
          </div>
          <div className="flex-1 min-w-[240px]">
            <h1 className="text-2xl font-bold">{name}</h1>
            <p className="text-muted-foreground">{title}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Github className="w-4 h-4" /> @janedoe</span>
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {location}</span>
              <span className="flex items-center gap-1"><LinkIcon className="w-4 h-4" /> {website}</span>
            </div>
          </div>
          <div className="flex gap-6 text-center">
            <div><div className="text-2xl font-bold">12</div><div className="text-xs text-muted-foreground">Repos</div></div>
            <div><div className="text-2xl font-bold">1.2k</div><div className="text-xs text-muted-foreground">Queries</div></div>
            <div><div className="text-2xl font-bold">47</div><div className="text-xs text-muted-foreground">Fixes</div></div>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={openEdit}>
                <Pencil className="w-4 h-4 mr-1" /> Edit profile
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-strong">
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Full name</Label>
                  <Input value={draft.name} onChange={(e) => setDraft(d => ({ ...d, name: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Title</Label>
                  <Input value={draft.title} onChange={(e) => setDraft(d => ({ ...d, title: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Location</Label>
                  <Input value={draft.location} onChange={(e) => setDraft(d => ({ ...d, location: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Website</Label>
                  <Input value={draft.website} onChange={(e) => setDraft(d => ({ ...d, website: e.target.value }))} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={save} className="gradient-primary text-white border-0">Save changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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
