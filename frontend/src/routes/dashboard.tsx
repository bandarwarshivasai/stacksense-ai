import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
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
import type { AnalyzedRepo } from "@/lib/analysis-data";
import { getDashboardData } from "@/api/repository";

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
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
  async function loadDashboard() {
    try {
      setLoading(true);

      const data = await getDashboardData();

      setDashboardData(data);
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  loadDashboard();
}, []);

const repos = useMemo(() => {
  const q = query.trim().toLowerCase();

  type DashboardRepo = {
    id: string;
    owner: string;
    name: string;
    path: string;
    folders: number;
    summary: string;
    architecture: string;
    languages: string[];
    score: number;
    grade: AnalyzedRepo["grade"];
    risk: AnalyzedRepo["risk"];
    files: number;
    stack: string[];
    hasDocker: boolean;
    hasCI: boolean;
    analyzedAt: string;
  };

  const realRepos: DashboardRepo[] = (dashboardData?.analyses ?? []).map(
    (a: any): DashboardRepo => ({
      id: a.id ?? a.repository,
      owner: "GitHub",
      name: a.repository ?? "Unknown",
      path: a.repository ?? "",
      folders: Number(a.total_folders ?? 0),
      summary: "Repository analyzed by StackSense AI.",
      architecture:
        a.tech_stack?.frontend?.join(", ") || "Repository",
      languages: Array.isArray(a.tech_stack?.languages)
        ? a.tech_stack.languages
        : [],
      score: Number(a.score ?? 0),
      grade: a.grade ?? "F",
      risk: a.security?.risk?.level ?? "Medium",
      files: Number(a.total_files ?? 0),
      stack: (
        Object.values(a.tech_stack ?? {}).flat() as unknown[]
      ).filter(
        (value: unknown): value is string =>
          typeof value === "string"
      ),
      hasDocker: (a.docker?.files?.length ?? 0) > 0,
      hasCI: (a.cicd?.files?.length ?? 0) > 0,
      analyzedAt: a.analyzed_at
        ? new Date(a.analyzed_at).toLocaleDateString()
        : "Recently",
    })
  );

  return realRepos
    .filter((r: DashboardRepo) =>
      risk === "all"
        ? true
        : r.risk.toLowerCase() === risk
    )
    .filter(
      (r: DashboardRepo) =>
        !q ||
        r.path.toLowerCase().includes(q) ||
        r.stack.join(" ").toLowerCase().includes(q)
    )
    .sort(
      (a: DashboardRepo, b: DashboardRepo) =>
        sort === "score"
          ? b.score - a.score
          : sort === "files"
            ? b.files - a.files
            : a.path.localeCompare(b.path)
    );
}, [dashboardData, query, risk, sort]);
const realLanguageDistribution = useMemo(() => {
  const counts: Record<string, number> = {};

  (dashboardData?.analyses ?? []).forEach((analysis: any) => {
    const languages =
      analysis.languages ?? analysis.tech_stack?.languages ?? [];

    languages.forEach((language: string) => {
      counts[language] = (counts[language] ?? 0) + 1;
    });
  });

  const total = Object.values(counts).reduce(
    (sum, count) => sum + count,
    0
  );

  const colors = [
    "#3B82F6",
    "#22C55E",
    "#F59E0B",
    "#06B6D4",
    "#8B5CF6",
    "#EF4444",
  ];

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count], index) => ({
      name,
      value: total > 0 ? Math.round((count / total) * 100) : 0,
      color: colors[index % colors.length],
    }));
}, [dashboardData]);
const realTechnologyBreakdown = useMemo(() => {
  const counts: Record<string, number> = {};

  (dashboardData?.analyses ?? []).forEach((analysis: any) => {
    const techStack = analysis.tech_stack ?? {};

    Object.values(techStack).forEach((technologies) => {
      if (!Array.isArray(technologies)) return;

      technologies.forEach((technology) => {
        if (typeof technology !== "string") return;

        counts[technology] = (counts[technology] ?? 0) + 1;
      });
    });
  });

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({
      name,
      count,
    }));
}, [dashboardData]);

const realQualityTrend = useMemo(() => {
  return (dashboardData?.analyses ?? []).map(
    (analysis: any, index: number) => ({
      month: analysis.repository ?? `Repository ${index + 1}`,
      score: Number(analysis.score ?? 0),
    })
  );
}, [dashboardData]);

const realActivityFeed = useMemo(() => {
  return (dashboardData?.analyses ?? [])
    .slice()
    .sort(
      (a: any, b: any) =>
        new Date(b.analyzed_at ?? 0).getTime() -
        new Date(a.analyzed_at ?? 0).getTime()
    )
    .slice(0, 5)
    .map((analysis: any) => ({
      id: analysis.id ?? analysis.repository,
      title: "Analysis completed",
      detail: `${analysis.repository} scored ${analysis.score ?? 0} (${analysis.grade ?? "Unknown"})`,
      when: analysis.analyzed_at
        ? new Date(analysis.analyzed_at).toLocaleDateString()
        : "Recently",
    }));
}, [dashboardData]);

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
          <StatCard label="Repositories analyzed" value={dashboardData?.analyses?.length ?? 0} hint="Total completed analyses" icon={GitBranch} delay={0} />
          <StatCard label="Files analyzed" value={dashboardData?.analyses?.reduce((sum: number, a: any) => sum + (a.total_files ?? 0), 0).toLocaleString() ?? "0"} hint="Across analyzed repositories" icon={Sparkles} delay={0.05} />
          <StatCard label="Average repo score" value={dashboardData?.analyses?.length ? Math.round(dashboardData.analyses.reduce((sum: number, a: any) => sum + (a.score ?? 0), 0) / dashboardData.analyses.length) : 0} hint="Across analyzed repositories" icon={Gauge} delay={0.1} />
          <StatCard label="Repositories secured" value={dashboardData?.analyses?.filter((a: any) => a.security?.risk?.level?.toLowerCase() === "low").length ?? 0} hint="Low-risk repositories" icon={ShieldCheck} delay={0.15} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <SectionCard
            title="Repository quality scores"
            description="Average AI quality score across analyzed repositories"
            className="lg:col-span-2"
          >
            <div className="h-64 w-full -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={realQualityTrend} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} width={32} />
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
                  <Pie data={realLanguageDistribution} dataKey="value" innerRadius={44} outerRadius={70} paddingAngle={3} stroke="none">
                    {realLanguageDistribution.map((l) => <Cell key={l.name} fill={l.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} labelStyle={tooltipLabelStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {realLanguageDistribution.map((l) => (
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
          <SectionCard title="Technology breakdown" description="Technologies across analyzed repositories" className="lg:col-span-2">
            <div className="h-56 w-full -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={realTechnologyBreakdown} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} interval={0} angle={-15} textAnchor="end" height={46} />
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
              {realActivityFeed.map((a: any) => (
                <li key={a.id} className="relative">
                  <span className="absolute -left-4.25 top-1.5 w-2 h-2 rounded-full bg-primary ring-4 ring-primary/10" aria-hidden />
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
                <SelectTrigger className="h-9 w-32.5" aria-label="Filter by risk">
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
                <SelectTrigger className="h-9 w-32.5" aria-label="Sort analyses">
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
