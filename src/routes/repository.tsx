import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Star, GitFork, FileCode, Folder, Package, HardDrive, ShieldAlert, Sparkles, BookOpen, FileText } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/stacksense/AppShell";
import { HealthGauge } from "@/components/stacksense/HealthGauge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { languages, healthBreakdown, securityIssues, suggestions, learningPath } from "@/lib/mock-data";

export const Route = createFileRoute("/repository")({
  head: () => ({ meta: [
    { title: "vercel/next.js — StackSense AI" },
    { name: "description", content: "Deep repository intelligence: health, security, architecture, docs, and learning path." },
    { property: "og:title", content: "Repository details — StackSense AI" },
    { property: "og:description", content: "Health, security, architecture and AI insights for any repo." },
  ]}),
  component: RepositoryPage,
});

function RepositoryPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <Header />
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="glass p-1 h-auto flex-wrap">
            {["overview", "health", "security", "architecture", "suggestions", "documentation", "learning"].map((t) => (
              <TabsTrigger key={t} value={t} className="capitalize data-[state=active]:gradient-primary data-[state=active]:text-white">
                {t}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="mt-6"><Overview /></TabsContent>
          <TabsContent value="health" className="mt-6"><Health /></TabsContent>
          <TabsContent value="security" className="mt-6"><Security /></TabsContent>
          <TabsContent value="architecture" className="mt-6"><Architecture /></TabsContent>
          <TabsContent value="suggestions" className="mt-6"><Suggestions /></TabsContent>
          <TabsContent value="documentation" className="mt-6"><Documentation /></TabsContent>
          <TabsContent value="learning" className="mt-6"><Learning /></TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

function Header() {
  return (
    <div className="glass-strong rounded-2xl p-6 flex flex-wrap items-center gap-6">
      <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-white text-2xl font-bold">▲</div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-muted-foreground">vercel</div>
        <h1 className="text-2xl font-bold">next.js</h1>
        <p className="text-sm text-muted-foreground mt-1">The React Framework for the Web</p>
      </div>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Stat icon={Star} label="Stars" value="128.5k" />
        <Stat icon={GitFork} label="Forks" value="27.6k" />
        <Stat icon={FileCode} label="Files" value="12,483" />
        <Stat icon={Folder} label="Folders" value="847" />
        <Stat icon={Package} label="Deps" value="342" />
        <Stat icon={HardDrive} label="Size" value="284 MB" />
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="w-4 h-4 text-muted-foreground" />
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-semibold">{value}</div>
      </div>
    </div>
  );
}

function Overview() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold mb-4">Languages</h3>
        <div className="h-52">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={languages} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {languages.map((l) => <Cell key={l.name} fill={l.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#0F172A", border: "1px solid #334155", borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          {languages.map((l) => (
            <li key={l.name} className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: l.color }} />
                {l.name}
              </span>
              <span className="text-muted-foreground">{l.value}%</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="glass rounded-2xl p-6 lg:col-span-2">
        <h3 className="font-semibold mb-4">Frameworks & tools</h3>
        <div className="flex flex-wrap gap-2">
          {["React 19", "TypeScript", "Turbopack", "SWC", "Jest", "Playwright", "Rspack", "esbuild", "Node.js", "Webpack 5"].map((t) => (
            <span key={t} className="px-3 py-1.5 rounded-lg glass text-xs">{t}</span>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <InfoCard label="Primary branch" value="canary" />
          <InfoCard label="License" value="MIT" />
          <InfoCard label="Last commit" value="2 hours ago" />
          <InfoCard label="Open issues" value="1,247" />
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-medium mt-1">{value}</div>
    </div>
  );
}

function Health() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="glass rounded-2xl p-8 flex flex-col items-center justify-center">
        <HealthGauge score={92} />
        <p className="mt-6 text-sm text-muted-foreground text-center max-w-xs">
          Excellent overall health. Well-maintained, secure, and thoroughly documented.
        </p>
      </div>
      <div className="glass rounded-2xl p-6 space-y-5">
        {healthBreakdown.map((b, i) => (
          <div key={b.label}>
            <div className="flex justify-between text-sm mb-2">
              <span>{b.label}</span>
              <span className="font-semibold">{b.score}</span>
            </div>
            <div className="h-2 rounded-full bg-white/5 overflow-hidden">
              <motion.div className="h-full gradient-primary"
                initial={{ width: 0 }} animate={{ width: `${b.score}%` }} transition={{ delay: i * 0.1, duration: 0.8 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const sevStyles: Record<string, string> = {
  critical: "bg-danger/15 text-danger border-danger/30",
  high: "bg-warning/15 text-warning border-warning/30",
  medium: "bg-accent/15 text-accent border-accent/30",
  low: "bg-muted text-muted-foreground border-border",
};

function Security() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {securityIssues.map((i) => (
        <div key={i.id} className="glass rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-danger" />
              <h3 className="font-semibold">{i.title}</h3>
            </div>
            <span className={`text-xs px-2 py-1 rounded-md border capitalize ${sevStyles[i.severity]}`}>{i.severity}</span>
          </div>
          <p className="text-sm text-muted-foreground mt-3">{i.description}</p>
          <div className="mt-4 space-y-2 text-sm">
            <div><span className="text-muted-foreground">Impact:</span> {i.impact}</div>
            <div className="glass rounded-lg p-3 border-l-2 border-success">
              <div className="text-xs text-success font-medium mb-1">Recommended fix</div>
              <div>{i.fix}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Architecture() {
  const nodes = [
    { label: "Controllers", x: "10%", color: "var(--primary)" },
    { label: "Services", x: "35%", color: "var(--accent)" },
    { label: "Repositories", x: "60%", color: "var(--success)" },
    { label: "Database", x: "85%", color: "var(--warning)" },
  ];
  return (
    <div className="glass rounded-2xl p-8">
      <h3 className="font-semibold mb-6">Interactive architecture</h3>
      <div className="relative h-80 rounded-xl bg-background/40 overflow-hidden border border-border/60">
        <svg className="absolute inset-0 w-full h-full">
          <line x1="15%" y1="50%" x2="35%" y2="50%" stroke="url(#grad)" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="40%" y1="50%" x2="60%" y2="50%" stroke="url(#grad)" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="65%" y1="50%" x2="85%" y2="50%" stroke="url(#grad)" strokeWidth="2" strokeDasharray="4 4" />
          <defs>
            <linearGradient id="grad" x1="0" x2="1"><stop offset="0" stopColor="#3B82F6" /><stop offset="1" stopColor="#06B6D4" /></linearGradient>
          </defs>
        </svg>
        {nodes.map((n, i) => (
          <motion.div key={n.label}
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.15 }}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2" style={{ left: n.x }}>
            <div className="glass-strong rounded-xl px-4 py-6 text-center min-w-[120px]"
              style={{ boxShadow: `0 0 30px -5px ${n.color}` }}>
              <div className="w-3 h-3 rounded-full mx-auto mb-2" style={{ background: n.color }} />
              <div className="font-semibold text-sm">{n.label}</div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-3 text-sm">
        <div className="glass rounded-xl p-4"><div className="text-xs text-muted-foreground">Layers</div><div className="font-semibold mt-1">4 detected</div></div>
        <div className="glass rounded-xl p-4"><div className="text-xs text-muted-foreground">Circular deps</div><div className="font-semibold mt-1 text-success">None</div></div>
        <div className="glass rounded-xl p-4"><div className="text-xs text-muted-foreground">Entry points</div><div className="font-semibold mt-1">3 files</div></div>
      </div>
    </div>
  );
}

function Suggestions() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {suggestions.map((s) => (
        <div key={s.id} className="glass rounded-2xl p-5 hover:border-primary/40 transition-all">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-xs font-medium text-accent">{s.type}</span>
          </div>
          <h4 className="font-semibold mb-2">{s.title}</h4>
          <p className="text-sm text-muted-foreground">{s.body}</p>
        </div>
      ))}
    </div>
  );
}

function Documentation() {
  const docs = [
    { icon: FileText, title: "README.md", desc: "Project overview, setup, and usage." },
    { icon: BookOpen, title: "Architecture Summary", desc: "High-level system design and data flow." },
    { icon: FileCode, title: "API Documentation", desc: "Every public function, typed and explained." },
    { icon: FileText, title: "Developer Guide", desc: "Onboarding and contribution walkthrough." },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {docs.map((d) => (
        <div key={d.title} className="glass rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
              <d.icon className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold">{d.title}</h4>
              <p className="text-sm text-muted-foreground mt-1">{d.desc}</p>
              <button className="mt-3 text-xs text-primary hover:underline">Generate now →</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Learning() {
  return (
    <div className="glass rounded-2xl p-6">
      <div className="mb-6">
        <h3 className="font-semibold">Recommended reading order</h3>
        <p className="text-sm text-muted-foreground mt-1">Auto-generated by AI for new contributors.</p>
      </div>
      <ol className="space-y-3">
        {learningPath.map((p) => (
          <li key={p.step} className="glass rounded-xl p-4 flex items-start gap-4">
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-semibold shrink-0">
              {p.step}
            </div>
            <div>
              <div className="font-mono text-sm">{p.file}</div>
              <div className="text-sm text-muted-foreground mt-1">{p.why}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
