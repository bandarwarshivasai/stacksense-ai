import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Plus, TrendingUp, GitBranch, ShieldCheck, Activity } from "lucide-react";
import { AppShell } from "@/components/stacksense/AppShell";
import { RepoCard } from "@/components/stacksense/RepoCard";
import { Button } from "@/components/ui/button";
import { mockRepos } from "@/lib/mock-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Dashboard — StackSense AI" },
    { name: "description", content: "Your repositories, insights, and activity at a glance." },
    { property: "og:title", content: "Dashboard — StackSense AI" },
    { property: "og:description", content: "Your repositories at a glance." },
  ]}),
  component: Dashboard,
});

const stats = [
  { label: "Repositories", value: "12", change: "+3", icon: GitBranch },
  { label: "Avg. Health", value: "89", change: "+4", icon: Activity },
  { label: "Issues Found", value: "47", change: "-12", icon: ShieldCheck },
  { label: "AI Queries", value: "1.2k", change: "+218", icon: TrendingUp },
];

function Dashboard() {
  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome back, Jane 👋</h1>
            <p className="text-muted-foreground mt-1">Here's what's happening across your repositories.</p>
          </div>
          <Link to="/analyze">
            <Button className="gradient-primary text-white border-0 h-11">
              <Plus className="w-4 h-4 mr-1" /> Analyze Repository
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                  <div className="text-3xl font-bold mt-1">{s.value}</div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <s.icon className="w-5 h-5 text-primary" />
                </div>
              </div>
              <div className="text-xs text-success mt-3">{s.change} this week</div>
            </motion.div>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Recent repositories</h2>
            <Link to="/repository" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {mockRepos.map((r) => <RepoCard key={r.id} repo={r} />)}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="glass rounded-2xl p-6 lg:col-span-2">
            <h3 className="font-semibold mb-4">Quick actions</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { title: "Analyze new repo", desc: "Paste any GitHub URL to begin.", to: "/analyze" },
                { title: "Ask AI a question", desc: "Chat with an existing repository.", to: "/chat" },
                { title: "Run security scan", desc: "Detect vulnerabilities & secrets.", to: "/repository" },
                { title: "Generate docs", desc: "Auto-create README & API docs.", to: "/repository" },
              ].map((a) => (
                <Link key={a.title} to={a.to} className="glass rounded-xl p-4 hover:border-primary/40 transition-all block">
                  <div className="font-medium text-sm">{a.title}</div>
                  <div className="text-xs text-muted-foreground mt-1">{a.desc}</div>
                </Link>
              ))}
            </div>
          </div>
          <div className="glass rounded-2xl p-6">
            <h3 className="font-semibold mb-4">Activity</h3>
            <ul className="space-y-4 text-sm">
              {[
                ["Analyzed", "vercel/next.js", "2h ago"],
                ["Chat session", "supabase/supabase", "5h ago"],
                ["Fixed 3 issues", "shadcn/ui", "1d ago"],
                ["Generated docs", "linear/linear", "2d ago"],
              ].map(([action, repo, when]) => (
                <li key={repo} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                  <div className="flex-1">
                    <div><span className="text-muted-foreground">{action}</span> <span className="font-medium">{repo}</span></div>
                    <div className="text-xs text-muted-foreground">{when}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
