import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  FileCode,
  Folder,
  Boxes,
  Gauge,
  ShieldCheck,
  Container,
  Workflow,
  Sparkles,
  Check,
  X,
  AlertTriangle,
  ScrollText,
  Layers,
  ArrowUpRight,
  FileWarning,
  Loader2,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/stacksense/AppShell";
import { HealthGauge } from "@/components/stacksense/HealthGauge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Panel, SectionCard, Chip, ScoreBadge, RiskBadge, PriorityBadge, ScoreBar, FadeIn,
} from "@/components/stacksense/ui-kit";
import { repoDetail } from "@/lib/analysis-data";
import { useRepositoryStore } from "@/store/repositoryStore";
import { getAnalysisById } from "@/api/repository";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/repository")({
 validateSearch: (search) => ({
  repoId: typeof search.repoId === "string" ? search.repoId : undefined,
  tab: typeof search.tab === "string" ? search.tab : undefined,
}),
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
  { value: "evidence", label: "Evidence" },
  { value: "summary", label: "AI Summary" },
];

function RepositoryPage() {
  const { repoId, tab } = Route.useSearch();

  const storedAnalysis = useRepositoryStore((state) => state.analysis);
  const [selectedAnalysis, setSelectedAnalysis] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!repoId) {
      setSelectedAnalysis(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    getAnalysisById(repoId)
      .then((data) => {
        setSelectedAnalysis(data);
      })
      .catch((error) => {
        console.error("Failed to load repository analysis:", error);
        setSelectedAnalysis(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [repoId]);

  const analysis = selectedAnalysis ?? storedAnalysis;

  if (loading) {
  const loadingSteps = [
    "Connecting to repository",
    "Cloning repository",
    "Scanning files and dependencies",
    "Detecting technologies",
    "Analyzing architecture",
    "Running security analysis",
    "Calculating quality score",
    "Preparing AI insights",
  ];

  return (
    <AppShell>
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <Panel strong className="w-full max-w-2xl p-6 sm:p-8">

          {/* Header */}
          <div className="flex flex-col items-center text-center mb-8">

            <motion.div
              className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-5"
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Sparkles className="w-7 h-7 text-primary" />
            </motion.div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Analyzing your repository
            </h1>

            <p className="text-sm text-muted-foreground mt-2 max-w-md">
              StackSense AI is cloning, scanning, and analyzing the repository.
              This may take a little while for larger projects.
            </p>
          </div>

          {/* Animated progress line */}
          <div className="relative h-2 rounded-full bg-white/5 overflow-hidden mb-8">
            <motion.div
              className="absolute inset-y-0 left-0 w-1/3 gradient-primary rounded-full"
              animate={{
                x: ["-100%", "300%"],
              }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>

          {/* Analysis stages */}
          <div className="space-y-3">
            {loadingSteps.map((label, index) => (
              <motion.div
                key={label}
                initial={{
                  opacity: 0,
                  x: -8,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  delay: index * 0.08,
                  duration: 0.25,
                }}
                className="flex items-center gap-3 rounded-xl border border-border bg-white/5 px-4 py-3"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Loader2 className="w-4 h-4 text-primary animate-spin" />
                </div>

                <span className="text-sm">
                  {label}
                </span>

                <span className="ml-auto text-xs text-muted-foreground">
                  Processing
                </span>
              </motion.div>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-7 pt-5 border-t border-border flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Please keep this page open while analysis is running
          </div>

        </Panel>
      </div>
    </AppShell>
  );
}

  if (!analysis) {
    return (
      <AppShell>
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
          <h1 className="text-xl font-semibold">
            No Repository Selected
          </h1>

          <p className="text-sm text-muted-foreground mt-2 max-w-md">
            Please analyze a repository first or open a repository from the dashboard.
          </p>
        </div>
      </AppShell>
    );
  }
  const repository = analysis
      ? {
          ...repoDetail,

          path: analysis.repository.path,

          name: analysis.repository.repository,

          summary: analysis.ai_summary.summary,

          files: analysis.analysis.total_files,

          folders: analysis.analysis.total_folders,

          license: analysis.license.name,

          score: analysis.quality.overall_score,

          grade: analysis.quality.grade,

          architecture: analysis.architecture.join(", "),

          languages: analysis.tech_stack.languages,

          risk: analysis.security.risk.level,
        }
      : repoDetail;
        

  return (
    <AppShell>
      <div className="space-y-6 min-w-0">
        <Hero repository={repository} />
        <HeaderStats repository={repository} />

        <Tabs
            defaultValue={tab ?? "overview"}
            className="w-full min-w-0"
          >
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

          <TabsContent value="overview" className="mt-6">
            <Overview repository={repository} analysis={analysis} />
          </TabsContent>
          <TabsContent value="stack" className="mt-6">
              <TechStack analysis={analysis} />
          </TabsContent>
          <TabsContent value="architecture" className="mt-6">
            <Architecture analysis={analysis} />
        </TabsContent>
          <TabsContent value="security" className="mt-6">
            <Security analysis={analysis} />
          </TabsContent>
          <TabsContent value="quality" className="mt-6">
            <Quality analysis={analysis} />
          </TabsContent>
          <TabsContent value="features" className="mt-6">
            <Features analysis={analysis} />
          </TabsContent>
          <TabsContent value="cicd" className="mt-6">
            <CICD analysis={analysis} />
          </TabsContent>
          <TabsContent value="recommendations" className="mt-6">
              <Recommendations analysis={analysis} />
          </TabsContent>
          <TabsContent value="evidence" className="mt-6">
            <Evidence analysis={analysis} />
          </TabsContent>
         <TabsContent value="summary" className="mt-6">
          <AISummary repository={repository} />
        </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

function Hero({ repository }: { repository: any }) {
  return (
    <FadeIn>
      <Panel strong className="p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row gap-6 lg:items-center">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-mono text-muted-foreground">{repository.path}</span>
              <RiskBadge risk={repository.risk} />
              <Chip><Boxes className="w-3 h-3" />{repository.architecture}</Chip>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{repository.name}</h1>
            <p className="text-sm text-muted-foreground mt-2 max-w-2xl">{repository.summary}</p>
            <div className="flex flex-wrap gap-1.5 mt-4">
             {repository.languages.map((l: string) => (
                    <Chip key={l}>{l}</Chip>
                  ))}
            </div>
          </div>
          <div className="shrink-0 flex justify-center lg:justify-end">
            <HealthGauge score={repository.score} grade={repository.grade} size={180} label="Overall score" />
          </div>
        </div>
      </Panel>
    </FadeIn>
  );
}

function HeaderStats({ repository }: { repository: any }) {
  const items = [
        {
          icon: FileCode,
          label: "Total files",
          value: repository.files.toLocaleString(),
        },
        {
          icon: Folder,
          label: "Total folders",
          value: repository.folders.toLocaleString(),
        },
        {
          icon: Gauge,
          label: "Repository quality",
          value: `${repository.score} · ${repository.grade}`,
        },
        {
          icon: Layers,
          label: "Architecture type",
          value: repository.architecture,
        },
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

function Overview({
  repository,
  analysis,
}: {
  repository: any;
  analysis: any;
}) {
 const languageMap: Record<string, string> = {
  ".js": "JavaScript",
  ".jsx": "JavaScript",
  ".mjs": "JavaScript",
  ".cjs": "JavaScript",

  ".ts": "TypeScript",
  ".tsx": "TypeScript",

  ".py": "Python",
  ".java": "Java",
  ".c": "C",
  ".cpp": "C++",
  ".cc": "C++",
  ".h": "C",
  ".hpp": "C++",

  ".rs": "Rust",
  ".go": "Go",
  ".rb": "Ruby",
  ".php": "PHP",
  ".swift": "Swift",
  ".kt": "Kotlin",
  ".kts": "Kotlin",
};

const languageCounts: Record<string, number> = {};

Object.entries(
  analysis.analysis.file_types as Record<string, number>
).forEach(([extension, count]) => {
  const language = languageMap[extension.toLowerCase()];

  if (!language) return;

  languageCounts[language] = (languageCounts[language] || 0) + count;
});

const totalLanguageFiles = Object.values(languageCounts).reduce(
  (sum, count) => sum + count,
  0
);

const colors = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
];
const languageBreakdown = Object.entries(languageCounts)
  .filter(([, count]) => count > 0)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 6)
  .map(([name, count], index) => ({
    name,
    value:
      totalLanguageFiles > 0
        ? Math.round((count / totalLanguageFiles) * 100)
        : 0,
    color: colors[index % colors.length],
  }));
  return (
    <div className="space-y-4">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
        <InfoCard
          icon={ScrollText}
          label="License"
          value={repository.license}
        />

        <InfoCard
          icon={Gauge}
          label="Repository grade"
          value={repository.grade}
        />

        <InfoCard
          icon={Sparkles}
          label="Overall score"
          value={`${repository.score} / 100`}
        />

        <InfoCard
          icon={Layers}
          label="Architecture"
          value={repository.architecture}
        />

        <InfoCard
          icon={Boxes}
          label="Repository features"
          value={`${analysis.repository_features.length} detected`}
        />

        <InfoCard
          icon={FileCode}
          label="Languages"
          value={`${repository.languages.length} detected`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard
          title="Language distribution"
          description="Top detected file types"
        >
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languageBreakdown}
                  dataKey="value"
                  innerRadius={44}
                  outerRadius={70}
                  paddingAngle={3}
                  stroke="none"
                >
                  {languageBreakdown.map((l: any) => (
                    <Cell key={l.name} fill={l.color} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={tooltipItemStyle}
                  labelStyle={tooltipLabelStyle}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="mt-4 space-y-2 text-sm">
            {languageBreakdown.map((l: any) => (
              <li
                key={l.name}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: l.color }}
                  />
                  <span className="truncate">{l.name}</span>
                </span>

                <span className="text-muted-foreground tabular-nums">
                  {l.value}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title="AI Summary"
          description="Generated from the full repository context"
          className="lg:col-span-2"
        >
          <Markdownish
            text={analysis?.ai_summary?.summary ?? repository.summary}
          />
        </SectionCard>
      </div>
    </div>
  );
}
function TechStack({ analysis }: { analysis: any }) {
  if (!analysis) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Object.entries(analysis.tech_stack).map(([group, items]) => {
        const values = items as string[];

        return (
          <SectionCard
            key={group}
            title={group}
            description={`${values.length} detected`}
          >
            <div className="flex flex-wrap gap-2">
              {values.map((item) => (
                <Chip key={item} className="text-foreground">
                  {item}
                </Chip>
              ))}
            </div>
          </SectionCard>
        );
      })}
    </div>
  );
}

function Architecture({ analysis }: { analysis: any }) {
  const architectures = Array.isArray(analysis?.architecture)
    ? analysis.architecture
    : [];

  if (architectures.length === 0) {
    return (
      <Panel className="p-8 flex flex-col items-center justify-center text-center min-h-[220px]">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
          <Layers className="w-6 h-6 text-primary" />
        </div>

        <h3 className="text-lg font-semibold">
          No architecture detected
        </h3>

        <p className="text-sm text-muted-foreground max-w-md mt-2">
          This repository does not contain enough source-code structure
          to identify a recognized architectural pattern.
        </p>

        <p className="text-xs text-muted-foreground max-w-md mt-2">
          Add or analyze a repository with source files and project
          structure to generate architecture insights.
        </p>
      </Panel>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {architectures.map((item: string) => (
        <Panel
          key={item}
          hover
          className="p-5 border-primary/30"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <Layers className="w-4 h-4 text-primary shrink-0" />

              <h3 className="font-semibold truncate">
                {item}
              </h3>
            </div>

            <span className="text-xs px-2 py-1 rounded-full bg-green-500/10 text-green-500">
              Detected
            </span>
          </div>

          <p className="text-sm text-muted-foreground">
            Architecture detected by StackSense AI.
          </p>
        </Panel>
      ))}
    </div>
  );
}

function Quality({ analysis }: { analysis: any }) {
  const q = {
  score: analysis.quality.overall_score,

  grade: analysis.quality.grade,

  breakdown: analysis.quality.breakdown,

  strengths: analysis.quality.strengths,

  improvements: analysis.quality.improvements,
};
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-6 flex flex-col items-center justify-center text-center">
          <HealthGauge score={q.score} grade={q.grade} size={200} label="Quality score" />
          <p className="mt-4 text-sm text-muted-foreground max-w-xs">
          Repository quality is based on documentation, architecture, testing,
          DevOps, structure, licensing, and security analysis.
        </p>
        </Panel>
        <SectionCard title="Quality breakdown" description="Weighted sub-scores" className="lg:col-span-2">
          <div className="space-y-5">
            {Object.entries(q.breakdown).map(([label, data]) => (
              <ScoreBar
                key={label}
                label={label}
                score={(data as any).score}
              />
            ))}
          </div>
        </SectionCard>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Strengths" description="What this repository does well">
          <ul className="space-y-3 text-sm">
            {q.strengths.map((s: string) => (
              <li key={s} className="flex gap-3">
                <Check className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{s}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Improvements" description="Where the AI found friction">
          <ul className="space-y-3 text-sm">
            {q.improvements.map((s: string) => (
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

function Security({ analysis }: { analysis: any }) {
  const s = {
  risk: analysis.security.risk.level,

  policyFile: analysis.security.policy.present,

  dependabot: analysis.security.automation.dependabot,

  codeql: analysis.security.automation.codeql,

  secretsFound:
    analysis.security.sensitive_files.keys.length +
    analysis.security.sensitive_files.credentials.length,

  checks: [
    {
      label: "Security Policy",
      ok: analysis.security.policy.present,
    },
    {
      label: "Dependabot",
      ok: analysis.security.automation.dependabot,
    },
    {
      label: "CodeQL",
      ok: analysis.security.automation.codeql,
    },
    {
      label: "Git Ignore",
      ok: analysis.security.repository.gitignore,
    },
  ],

  sensitiveFiles: analysis.security.sensitive_files.environment.map(
    (file: any) => ({
      path: file.file,
      status: "safe",
      note: ".env file detected",
    })
  ),
};
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Panel hover className="p-5">
          <ShieldCheck className="w-5 h-5 text-success mb-3" />
          <div className="text-xs text-muted-foreground">Risk level</div>
          <div className="mt-2"><RiskBadge risk={s.risk} /></div>
        </Panel>
        <InfoCard icon={ScrollText} label="Security policy" value={s.policyFile ? "SECURITY.md present" : "Missing"} />
        <InfoCard
          icon={Workflow}
          label="Automation"
          value={
            [
              s.dependabot && "Dependabot",
              s.codeql && "CodeQL",
              analysis.security.automation.secret_scanning && "Secret Scanning",
            ]
              .filter(Boolean)
              .join(" · ") || "None"
          }
        />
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
            {s.sensitiveFiles.map((f: any) => (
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

function Features({ analysis }: { analysis: any }) {
  return (
    <div className="space-y-4">
      <SectionCard
          title="Repository features"
          description="Capabilities detected in the codebase"
        >
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {analysis.repository_features.map((feature: string) => (
              <div
                key={feature}
                className="flex items-center gap-3 rounded-xl border border-border bg-white/5 p-3"
              >
                <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-success/15 text-success">
                  <Check className="w-4 h-4" />
                </span>

                <span className="text-sm truncate">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

      <SectionCard
          title="Docker"
          description={
            analysis.docker.files.length > 0
              ? "Container configuration detected"
              : "No container configuration"
          }
        >
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0">
            <Container className="w-6 h-6 text-accent" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2 mb-3">
              {analysis.docker.files.map((f: string) => (
                  <Chip key={f} className="font-mono">
                    {f}
                  </Chip>
                ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoRow
                label="Docker files"
                value={`${analysis.docker.files.length}`}
              />
              <InfoRow
                label="Docker Status"
                value={
                  analysis.docker.files.length > 0
                    ? "Configured"
                    : "Not Configured"
                }
              />
            </div>
            <p className="text-sm text-muted-foreground mt-3">
              {analysis.docker.files.length > 0
                ? "Docker configuration files were detected in this repository."
                : "No Docker configuration was found in this repository."}
            </p>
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

function CICD({ analysis }: { analysis: any }) {
  const c = {
    provider:
      Object.keys(analysis.cicd.score.scores)[0] || "None",

    workflows: analysis.cicd.files.map((file: string) => ({
      name: file.split("\\").pop(),
      status: "Detected",
      trigger: "Repository Scan",
      jobs: 1,
    })),
  };
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <InfoCard
            icon={Boxes}
            label="Workflows detected"
            value={`${c.workflows.length}`}
          />
        <InfoCard icon={Boxes} label="Workflows detected" value={`${c.workflows.length}`} />
        <InfoCard
          icon={Gauge}
          label="Workflow Files"
          value={`${analysis.cicd.files.length}`}
        />
      </div>
      <SectionCard title="Workflow detection" description="Pipelines discovered in .github/workflows">
        <div className="grid gap-3 sm:grid-cols-2">
          {c.workflows.map((w: any) => (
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

function Recommendations({ analysis }: { analysis: any }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {analysis.recommendations.map((r: any, index: number) => (
        <Panel key={index} hover className="p-5">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <PriorityBadge priority={r.priority} />
            <Chip>{r.category}</Chip>
            <ArrowUpRight className="w-4 h-4 text-muted-foreground ml-auto" />
          </div>

          <h3 className="font-semibold">{r.title}</h3>

          <p className="text-sm text-muted-foreground mt-2">
            {r.description}
          </p>
        </Panel>
      ))}
    </div>
  );
}

function Evidence({ analysis }: { analysis: any }) {
  const evidence = analysis?.evidence ?? {};

  const entries = Object.entries(evidence);

  if (entries.length === 0) {
    return (
      <SectionCard
        title="Evidence"
        description="Dependency evidence supporting detected technologies"
      >
        <p className="text-sm text-muted-foreground">
          No dependency evidence was detected for this repository.
        </p>
      </SectionCard>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {entries.map(([technology, item]: [string, any]) => (
        <Panel key={technology} hover className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <FileCode className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">{technology}</h3>
          </div>

          <div className="space-y-2 text-sm">
            <div>
              <span className="text-muted-foreground">Found in: </span>
              <span className="font-medium">{item.found_in}</span>
            </div>

            <div>
              <span className="text-muted-foreground">Matched: </span>
              <span className="font-medium">{item.matched}</span>
            </div>

            <div>
              <span className="text-muted-foreground">Version: </span>
              <span className="font-medium">{item.version}</span>
            </div>
          </div>
        </Panel>
      ))}
    </div>
  );
}

function AISummary({ repository }: { repository: any }) {
  return (
    <Panel strong className="p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-primary-foreground" />
        </div>

        <div>
          <h2 className="font-semibold">AI Repository Explanation</h2>
          <p className="text-xs text-muted-foreground">
            Generated from architecture, quality and security signals
          </p>
        </div>

        <div className="ml-auto hidden sm:block">
          <ScoreBadge
            score={repository.score}
            grade={repository.grade}
          />
        </div>
      </div>

      <Markdownish text={repository.summary} />
    </Panel>
  );
}

/** Minimal markdown renderer: paragraphs, **bold** and `code`. */
export function Markdownish({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
      {text.split("\n\n").map((para, i) => (
        <p key={i} className="wrap-break-word">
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
