import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Plus, MessageSquare, GitBranch, ShieldCheck, Sparkles, Gauge, Search as SearchIcon,
  ArrowUpRight, FileText, Activity, Filter,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, BarChart, Bar,
} from "recharts";
import { AppShell } from "@/components/stacksense/AppShell";
import { RepoCard } from "@/components/stacksense/RepoCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { StatCard, SectionCard, FadeIn, EmptyState, Panel } from "@/components/stacksense/ui-kit";
import {
  analyzedRepos, qualityTrend, languageDistribution, technologyBreakdown, activityFeed,
} from "@/lib/analysis-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Dashboard — StackSense AI" },
    { name: "description", content: "AI analytics for every repository you analyze: quality trends, risk, languages and technology breakdown." },
    { property: "og:title", content: "Dashboard — StackSense AI" },
    { property: "og:description", content: "Repository intelligence analytics at a glance." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Dashboard,
});

const tooltipStyle = {
  background: "var(--popover)",
  color: "var(--popover-foreground)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  fontSize: 12,
  boxShadow: "var(--shadow-card)",
} as const;
const tooltipItemStyle = { color: "var(--popover-foreground)" } as const;
const tooltipLabelStyle = { color: "var(--muted-foreground)" } as const;

function Dashboard() {
  const [query, setQuery] = useState("");
  const [risk, setRisk] = useState("all");
  const [sort, setSort] = useState("score");

  const repos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return analyzedRepos
      .filter((r) => (risk === "all" ? true : r.risk.toLowerCase() === risk))
      .filter((r) => !q || r.path.toLowerCase().includes(q) || r.stack.join(" ").toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "score" ? b.score - a.score : sort === "files" ? b.files - a.files : a.path.localeCompare(b.path),
      );
  }, [query, risk, sort]);

  return (
    <AppShell>
      <div className="space-y-8">
        <FadeIn className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Welcome back, Jane 👋</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">
              Repository intelligence across your workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/chat">
              <Button variant="outline" className="h-11">
                <MessageSquare className="w-4 h-4 mr-1.5" /> Open AI Chat
              </Button>
            </Link>
            <Link to="/analyze">
              <Button className="gradient-primary text-primary-foreground border-0 h-11">
                <Plus className="w-4 h-4 mr-1.5" /> Analyze Repository
              </Button>
            </Link>
          </div>
        </FadeIn>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Repositories analyzed" value="12" hint="+3 this week" icon={GitBranch} delay={0} />
          <StatCard label="AI queries" value="1,248" hint="+218 this week" icon={Sparkles} delay={0.05} />
          <StatCard label="Average repo score" value="86" hint="+4 pts this month" icon={Gauge} delay={0.1} />
          <StatCard label="Repositories secured" value="9" hint="0 secrets exposed" icon={ShieldCheck} delay={0.15} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <SectionCard
            title="Repository quality trend"
            description="Average AI quality score across analyzed repositories"
            className="lg:col-span-2"
          >
            <div className="h-64 w-full -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={qualityTrend} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis domain={[60, 100]} stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} width={32} />
                  <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} labelStyle={tooltipLabelStyle} />
                  <Area type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={2} fill="url(#scoreFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          <SectionCard title="Languages detected" description="Weighted across all analyses">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={languageDistribution} dataKey="value" innerRadius={44} outerRadius={70} paddingAngle={3} stroke="none">
                    {languageDistribution.map((l) => <Cell key={l.name} fill={l.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} labelStyle={tooltipLabelStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {languageDistribution.map((l) => (
                <li key={l.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: l.color }} />
                    <span className="truncate">{l.name}</span>
                  </span>
                  <span className="text-muted-foreground tabular-nums">{l.value}%</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <SectionCard title="Technology breakdown" description="Most frequently detected technologies" className="lg:col-span-2">
            <div className="h-56 w-full -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={technologyBreakdown} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={11} tickLine={false} axisLine={false} interval={0} angle={-15} textAnchor="end" height={46} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                  <Tooltip cursor={{ fill: "var(--muted)", fillOpacity: 0.5 }} contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} labelStyle={tooltipLabelStyle} />
                  <Bar dataKey="count" fill="#06B6D4" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          <SectionCard title="Recent activity" description="Latest events in your workspace">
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

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { title: "Analyze a repository", desc: "Paste any GitHub URL to begin.", to: "/analyze" as const, icon: SearchIcon },
            { title: "Ask the AI", desc: "Chat with an analyzed codebase.", to: "/chat" as const, icon: MessageSquare },
            { title: "Review security", desc: "Risk level, policies & secrets.", to: "/repository" as const, icon: ShieldCheck },
            { title: "Generate docs", desc: "AI README & API reference.", to: "/repository" as const, icon: FileText },
          ].map((a) => (
            <Link key={a.title} to={a.to} className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
              <Panel hover className="p-5 h-full">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <a.icon className="w-4 h-4 text-primary" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="font-medium text-sm">{a.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{a.desc}</div>
              </Panel>
            </Link>
          ))}
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg sm:text-xl font-semibold">Recent analyses</h2>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search analyses…"
                  aria-label="Search analyses"
                  className="h-9 pl-9 w-full sm:w-56 bg-white/5"
                />
              </div>
              <Select value={risk} onValueChange={setRisk}>
                <SelectTrigger className="h-9 w-[130px]" aria-label="Filter by risk">
                  <Filter className="w-3.5 h-3.5 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All risk</SelectItem>
                  <SelectItem value="low">Low risk</SelectItem>
                  <SelectItem value="medium">Medium risk</SelectItem>
                  <SelectItem value="high">High risk</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="h-9 w-[130px]" aria-label="Sort analyses">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score">Top score</SelectItem>
                  <SelectItem value="files">Largest</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {repos.length === 0 ? (
            <Panel>
              <EmptyState
                icon={Activity}
                title="No analyses match your filters"
                description="Try a different search term or reset the risk filter to see all analyzed repositories."
                action={
                  <Button variant="outline" onClick={() => { setQuery(""); setRisk("all"); }}>
                    Reset filters
                  </Button>
                }
              />
            </Panel>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {repos.map((r) => <RepoCard key={r.id} repo={r} />)}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
