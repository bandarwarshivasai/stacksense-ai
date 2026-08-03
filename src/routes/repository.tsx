import { createFileRoute } from "@tanstack/react-router";
import {
  FileCode, Folder, Boxes, Gauge, ShieldCheck, Container, Workflow, Sparkles,
  Check, X, AlertTriangle, ScrollText, Layers, ArrowUpRight, FileWarning,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/stacksense/AppShell";
import { HealthGauge } from "@/components/stacksense/HealthGauge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Panel, SectionCard, Chip, ScoreBadge, RiskBadge, PriorityBadge, ScoreBar, FadeIn,
} from "@/components/stacksense/ui-kit";
import { repoDetail } from "@/lib/analysis-data";

export const Route = createFileRoute("/repository")({
  head: () => ({ meta: [
    { title: "vercel/next.js — Repository Intelligence | StackSense AI" },
    { name: "description", content: "AI analysis of vercel/next.js: quality score, architecture, tech stack, security posture, CI/CD, Docker and recommendations." },
    { property: "og:title", content: "Repository Intelligence — StackSense AI" },
    { property: "og:description", content: "AI-generated quality, architecture and security report for any repository." },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: RepositoryPage,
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

const TABS = [
  { value: "overview", label: "Overview" },
  { value: "stack", label: "Tech Stack" },
  { value: "architecture", label: "Architecture" },
  { value: "security", label: "Security" },
  { value: "quality", label: "Quality" },
  { value: "features", label: "Features" },
  { value: "cicd", label: "CI/CD" },
  { value: "recommendations", label: "Recommendations" },
  { value: "summary", label: "AI Summary" },
];

function RepositoryPage() {
  return (
    <AppShell>
      <div className="space-y-6 min-w-0">
        <Hero />
        <HeaderStats />

        <Tabs defaultValue="overview" className="w-full min-w-0">
          <div className="overflow-x-auto pb-1 -mx-1 px-1">
            <TabsList className="glass p-1 h-auto w-max gap-1">
              {TABS.map((t) => (
                <TabsTrigger
                  key={t.value}
                  value={t.value}
                  className="text-xs sm:text-sm px-3 py-1.5 data-[state=active]:gradient-primary data-[state=active]:text-primary-foreground"
                >
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value="overview" className="mt-6"><Overview /></TabsContent>
          <TabsContent value="stack" className="mt-6"><TechStack /></TabsContent>
          <TabsContent value="architecture" className="mt-6"><Architecture /></TabsContent>
          <TabsContent value="security" className="mt-6"><Security /></TabsContent>
          <TabsContent value="quality" className="mt-6"><Quality /></TabsContent>
          <TabsContent value="features" className="mt-6"><Features /></TabsContent>
          <TabsContent value="cicd" className="mt-6"><CICD /></TabsContent>
          <TabsContent value="recommendations" className="mt-6"><Recommendations /></TabsContent>
          <TabsContent value="summary" className="mt-6"><AISummary /></TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

function Hero() {
  return (
    <FadeIn>
      <Panel strong className="p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row gap-6 lg:items-center">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-mono text-muted-foreground">{repoDetail.path}</span>
              <RiskBadge risk={repoDetail.risk} />
              <Chip><Boxes className="w-3 h-3" />{repoDetail.architecture}</Chip>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{repoDetail.name}</h1>
            <p className="text-sm text-muted-foreground mt-2 max-w-2xl">{repoDetail.summary}</p>
            <div className="flex flex-wrap gap-1.5 mt-4">
              {repoDetail.languages.map((l) => <Chip key={l}>{l}</Chip>)}
            </div>
          </div>
          <div className="shrink-0 flex justify-center lg:justify-end">
            <HealthGauge score={repoDetail.score} grade={repoDetail.grade} size={180} label="Overall score" />
          </div>
        </div>
      </Panel>
    </FadeIn>
  );
}

function HeaderStats() {
  const items = [
    { icon: FileCode, label: "Total files", value: repoDetail.files.toLocaleString() },
    { icon: Folder, label: "Total folders", value: repoDetail.folders.toLocaleString() },
    { icon: Gauge, label: "Repository quality", value: `${repoDetail.quality.score} · ${repoDetail.quality.grade}` },
    { icon: Layers, label: "Architecture type", value: repoDetail.architecture },
  ];
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((s, i) => (
        <FadeIn key={s.label} delay={i * 0.05}>
          <Panel hover className="p-5 h-full flex items-center gap-4">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center">
              <s.icon className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground truncate">{s.label}</div>
              <div className="font-semibold truncate">{s.value}</div>
            </div>
          </Panel>
        </FadeIn>
      ))}
    </div>
  );
}

function InfoCard({ label, value, icon: Icon }: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Panel hover className="p-5">
      <Icon className="w-4 h-4 text-primary mb-3" />
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-semibold mt-1 truncate">{value}</div>
    </Panel>
  );
}

function Overview() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
        <InfoCard icon={ScrollText} label="License" value={repoDetail.license} />
        <InfoCard icon={Gauge} label="Repository grade" value={repoDetail.grade} />
        <InfoCard icon={Sparkles} label="Overall score" value={`${repoDetail.score} / 100`} />
        <InfoCard icon={Layers} label="Architecture" value={repoDetail.architecture} />
        <InfoCard icon={Boxes} label="Repository features" value={`${repoDetail.features.filter((f) => f.enabled).length} detected`} />
        <InfoCard icon={FileCode} label="Languages" value={`${repoDetail.languageBreakdown.length} detected`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Language distribution" description="Share of analyzed source">
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={repoDetail.languageBreakdown} dataKey="value" innerRadius={44} outerRadius={70} paddingAngle={3} stroke="none">
                  {repoDetail.languageBreakdown.map((l) => <Cell key={l.name} fill={l.color} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} itemStyle={tooltipItemStyle} labelStyle={tooltipLabelStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {repoDetail.languageBreakdown.map((l) => (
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

        <SectionCard title="AI summary" description="Generated from the full repository context" className="lg:col-span-2">
          <Markdownish text={repoDetail.aiSummary} />
        </SectionCard>
      </div>
    </div>
  );
}

function TechStack() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Object.entries(repoDetail.techStack).map(([group, items]) => (
        <SectionCard key={group} title={group} description={`${items.length} detected`}>
          <div className="flex flex-wrap gap-2">
            {items.map((i) => (
              <Chip key={i} className="text-foreground">{i}</Chip>
            ))}
          </div>
        </SectionCard>
      ))}
    </div>
  );
}

function Architecture() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {repoDetail.architectures.map((a) => (
        <Panel key={a.name} hover className={`p-5 ${a.detected ? "border-primary/30" : ""}`}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <Layers className={`w-4 h-4 shrink-0 ${a.detected ? "text-primary" : "text-muted-foreground"}`} />
              <span className="font-medium truncate">{a.name}</span>
            </div>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
              a.detected ? "text-success bg-success/10 border-success/20" : "text-muted-foreground bg-white/5 border-border"
            }`}>
              {a.detected ? "Detected" : "Not found"}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{a.desc}</p>
        </Panel>
      ))}
    </div>
  );
}

function Quality() {
  const q = repoDetail.quality;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-6 flex flex-col items-center justify-center text-center">
          <HealthGauge score={q.score} grade={q.grade} size={200} label="Quality score" />
          <p className="mt-4 text-sm text-muted-foreground max-w-xs">
            Excellent overall quality — consistently structured, well tested and thoroughly documented.
          </p>
        </Panel>
        <SectionCard title="Quality breakdown" description="Weighted sub-scores" className="lg:col-span-2">
          <div className="space-y-5">
            {q.breakdown.map((b) => <ScoreBar key={b.label} label={b.label} score={b.score} />)}
          </div>
        </SectionCard>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Strengths" description="What this repository does well">
          <ul className="space-y-3 text-sm">
            {q.strengths.map((s) => (
              <li key={s} className="flex gap-3">
                <Check className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{s}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Improvements" description="Where the AI found friction">
          <ul className="space-y-3 text-sm">
            {q.improvements.map((s) => (
              <li key={s} className="flex gap-3">
                <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{s}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}

function Security() {
  const s = repoDetail.security;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Panel hover className="p-5">
          <ShieldCheck className="w-5 h-5 text-success mb-3" />
          <div className="text-xs text-muted-foreground">Risk level</div>
          <div className="mt-2"><RiskBadge risk={s.risk} /></div>
        </Panel>
        <InfoCard icon={ScrollText} label="Security policy" value={s.policyFile ? "SECURITY.md present" : "Missing"} />
        <InfoCard icon={Workflow} label="Automation" value={`${[s.dependabot && "Dependabot", s.codeql && "CodeQL"].filter(Boolean).join(" · ")}`} />
        <InfoCard icon={FileWarning} label="Committed secrets" value={`${s.secretsFound} found`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Security status" description="Automated posture checks">
          <ul className="space-y-3 text-sm">
            {s.checks.map((c) => (
              <li key={c.label} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${c.ok ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}`}>
                  {c.ok ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                </span>
                <span className={c.ok ? "text-muted-foreground" : "text-foreground"}>{c.label}</span>
                <span className={`ml-auto text-xs ${c.ok ? "text-success" : "text-warning"}`}>{c.ok ? "Pass" : "Review"}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Sensitive files" description="Paths flagged during the scan">
          <div className="space-y-3">
            {s.sensitiveFiles.map((f) => (
              <div key={f.path} className="rounded-xl border border-border bg-white/5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs truncate">{f.path}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-md shrink-0 ${
                    f.status === "safe" ? "text-success bg-success/10" : "text-warning bg-warning/10"
                  }`}>
                    {f.status === "safe" ? "Safe" : "Review"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">{f.note}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

function Features() {
  return (
    <div className="space-y-4">
      <SectionCard title="Repository features" description="Capabilities detected in the codebase">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {repoDetail.features.map((f) => (
            <div key={f.label} className="flex items-center gap-3 rounded-xl border border-border bg-white/5 p-3">
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${f.enabled ? "bg-success/15 text-success" : "bg-white/5 text-muted-foreground"}`}>
                {f.enabled ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
              </span>
              <span className={`text-sm truncate ${f.enabled ? "" : "text-muted-foreground"}`}>{f.label}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Docker" description={repoDetail.docker.detected ? "Container configuration detected" : "No container configuration"}>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0">
            <Container className="w-6 h-6 text-accent" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2 mb-3">
              {repoDetail.docker.files.map((f) => <Chip key={f} className="font-mono">{f}</Chip>)}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoRow label="Base image" value={repoDetail.docker.baseImage} />
              <InfoRow label="Build type" value={repoDetail.docker.multiStage ? "Multi-stage" : "Single stage"} />
            </div>
            <p className="text-sm text-muted-foreground mt-3">{repoDetail.docker.notes}</p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-white/5 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-medium mt-0.5 truncate">{value}</div>
    </div>
  );
}

function CICD() {
  const c = repoDetail.cicd;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <InfoCard icon={Workflow} label="Pipeline provider" value={c.provider} />
        <InfoCard icon={Boxes} label="Workflows detected" value={`${c.workflows.length}`} />
        <InfoCard icon={Gauge} label="Total jobs" value={`${c.workflows.reduce((a, w) => a + w.jobs, 0)}`} />
      </div>
      <SectionCard title="Workflow detection" description="Pipelines discovered in .github/workflows">
        <div className="grid gap-3 sm:grid-cols-2">
          {c.workflows.map((w) => (
            <Panel key={w.name} hover className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm truncate">{w.name}</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-md shrink-0 ${
                  w.status === "passing" ? "text-success bg-success/10" : "text-warning bg-warning/10"
                }`}>
                  {w.status}
                </span>
              </div>
              <div className="text-xs text-muted-foreground mt-2">Trigger: {w.trigger}</div>
              <div className="text-xs text-muted-foreground">{w.jobs} jobs</div>
            </Panel>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function Recommendations() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {repoDetail.recommendations.map((r) => (
        <Panel key={r.id} hover className="p-5">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <PriorityBadge priority={r.priority} />
            <Chip>{r.category}</Chip>
            <ArrowUpRight className="w-4 h-4 text-muted-foreground ml-auto" />
          </div>
          <h3 className="font-semibold">{r.title}</h3>
          <p className="text-sm text-muted-foreground mt-2">{r.body}</p>
        </Panel>
      ))}
    </div>
  );
}

function AISummary() {
  return (
    <Panel strong className="p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h2 className="font-semibold">AI repository explanation</h2>
          <p className="text-xs text-muted-foreground">Generated from architecture, quality and security signals</p>
        </div>
        <div className="ml-auto hidden sm:block"><ScoreBadge score={repoDetail.score} grade={repoDetail.grade} /></div>
      </div>
      <Markdownish text={repoDetail.aiSummary} />
    </Panel>
  );
}

/** Minimal markdown renderer: paragraphs, **bold** and `code`. */
export function Markdownish({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
      {text.split("\n\n").map((para, i) => (
        <p key={i} className="break-words">
          {para.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, j) => {
            if (part.startsWith("**") && part.endsWith("**"))
              return <strong key={j} className="text-foreground font-semibold">{part.slice(2, -2)}</strong>;
            if (part.startsWith("`") && part.endsWith("`"))
              return <code key={j} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-accent">{part.slice(1, -1)}</code>;
            return part;
          })}
        </p>
      ))}
    </div>
  );
}
