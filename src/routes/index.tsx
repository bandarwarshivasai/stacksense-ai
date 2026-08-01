import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  MessageSquare, ShieldCheck, GitBranch, FileText, Compass, Activity, ArrowRight, Github, Sparkles,
  Check, Link2, ScanSearch, Brain,
} from "lucide-react";
import { Navbar } from "@/components/stacksense/Navbar";
import { Footer } from "@/components/stacksense/Footer";
import { Button } from "@/components/ui/button";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StackSense AI — Understand Any GitHub Repository in Minutes" },
      { name: "description", content: "AI-powered repository intelligence. Analyze architecture, detect security issues, generate docs, and chat with your codebase." },
      { property: "og:title", content: "StackSense AI — Repository Intelligence" },
      { property: "og:description", content: "Chat with any GitHub repo. Understand architecture, security & health." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const features = [
  { icon: MessageSquare, title: "AI Repository Chat", desc: "Ask any question about the codebase. Get grounded, cited answers instantly." },
  { icon: Activity, title: "Repository Health Score", desc: "One number that captures maintainability, security, docs, and complexity." },
  { icon: ShieldCheck, title: "Security Scanner", desc: "Detect vulnerabilities, leaked secrets, and unsafe patterns automatically." },
  { icon: GitBranch, title: "Architecture Visualization", desc: "Interactive diagrams of services, controllers, and data flow." },
  { icon: FileText, title: "Documentation Generator", desc: "Auto-generated READMEs, API docs, and developer guides." },
  { icon: Compass, title: "Developer Learning Path", desc: "AI-curated reading order to onboard onto any repo in hours, not weeks." },
];

const stats = [
  { value: "48k+", label: "Repositories analyzed" },
  { value: "2.1M", label: "Files understood" },
  { value: "94%", label: "Issue detection accuracy" },
  { value: "< 3 min", label: "Average time to insight" },
];

const steps = [
  { icon: Link2, title: "Paste a repo URL", desc: "Point StackSense at any public GitHub repository — no setup, no config files." },
  { icon: ScanSearch, title: "AI analyzes the stack", desc: "We map architecture, dependencies, security posture, CI/CD and quality signals." },
  { icon: Brain, title: "Explore & chat", desc: "Read the intelligence report, then ask follow-up questions with full repo context." },
];

const testimonials = [
  { name: "Maya Chen", role: "Staff Engineer, Fintech", quote: "I onboarded onto a 400k-line monorepo in an afternoon. The architecture map alone paid for itself." },
  { name: "Diego Ramos", role: "Engineering Manager", quote: "Every new hire starts with a StackSense report now. Ramp-up time dropped by more than half." },
  { name: "Priya Nair", role: "Security Lead", quote: "The risk scoring surfaced two unsafe patterns our own review missed. Genuinely useful signal." },
];

const plans = [
  {
    name: "Free", price: "$0", period: "/mo", desc: "For students and open-source explorers.",
    cta: "Start free", featured: false,
    features: ["Unlimited public repositories", "Health score & quality report", "50 AI chat messages / month", "Community support"],
  },
  {
    name: "Pro", price: "$19", period: "/mo", desc: "For professional developers shipping daily.",
    cta: "Start 14-day trial", featured: true,
    features: ["Private repositories", "Unlimited AI chat", "Security & CI/CD deep scans", "Documentation generator", "Priority analysis queue"],
  },
  {
    name: "Team", price: "$49", period: "/user/mo", desc: "For teams standardising onboarding.",
    cta: "Contact sales", featured: false,
    features: ["Everything in Pro", "Shared workspaces", "Onboarding learning paths", "SSO & audit log", "Dedicated support"],
  },
];

const faqs = [
  { q: "Does StackSense store my source code?", a: "No. Repositories are analyzed in an ephemeral sandbox and the working copy is discarded once the intelligence report is generated. Only derived metrics and summaries are retained." },
  { q: "Which languages are supported?", a: "TypeScript, JavaScript, Python, Go, Java, Rust, Ruby, PHP and C# have full architecture and quality analysis. Every other language still receives structural and dependency insights." },
  { q: "How accurate is the health score?", a: "The score blends maintainability, test coverage signals, dependency freshness, documentation and security findings. It is a directional indicator designed for comparison, not a certification." },
  { q: "Can I analyze private repositories?", a: "Yes, on the Pro and Team plans. Connect your GitHub account from Settings and grant read-only access to the repositories you choose." },
  { q: "Do I need to install anything?", a: "No. StackSense runs entirely in the browser — paste a URL and the analysis starts immediately." },
];


function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)" }} />
        <div className="absolute inset-0 -z-10 opacity-40"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.08) 1px, transparent 0)", backgroundSize: "40px 40px" }} />
        {/* Floating orbs */}
        <motion.div
          aria-hidden
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full -z-10 blur-3xl opacity-30"
          style={{ background: "var(--gradient-primary)" }}
          animate={{ y: [0, 30, 0], x: [0, 20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute top-40 -right-24 w-80 h-80 rounded-full -z-10 blur-3xl opacity-20"
          style={{ background: "var(--gradient-primary)" }}
          animate={{ y: [0, -25, 0], x: [0, -15, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
        <div className="mx-auto max-w-7xl px-6 pt-24 pb-32 text-center">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-8 text-xs">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span className="text-muted-foreground">Now with GPT-powered architecture analysis</span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.05]">
            Understand Any GitHub<br />Repository <span className="text-gradient">Using AI</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground">
            StackSense AI helps developers analyze repositories, detect security issues, understand architecture,
            generate documentation and chat with their codebase.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register">
              <Button size="lg" className="gradient-primary text-white border-0 hover:opacity-90 h-12 px-6 glow">
                Get started <ArrowRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="h-12 px-6 border-border/60 bg-white/5 backdrop-blur"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              Learn more
            </Button>
          </motion.div>

          {/* Fake terminal / repo input preview */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-20 mx-auto max-w-3xl">
            <div className="glass-strong rounded-2xl p-2 shadow-2xl shadow-primary/10">
              <div className="rounded-xl bg-background/60 p-4">
                <div className="flex items-center gap-2 pb-3 border-b border-border/60">
                  <div className="w-2.5 h-2.5 rounded-full bg-danger/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-warning/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-success/60" />
                  <div className="ml-3 text-xs text-muted-foreground font-mono">stacksense.ai / analyze</div>
                </div>
                <div className="pt-4 font-mono text-sm text-left space-y-2">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Github className="w-4 h-4" /> https://github.com/vercel/next.js
                  </div>
                  <div className="text-success">✓ Cloned in 2.3s</div>
                  <div className="text-accent">→ Analyzing 12,483 files…</div>
                  <div className="text-primary">→ Health score: <span className="font-bold">92/100</span></div>
                  <div className="text-foreground/70">→ Ready to chat 💬</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24 scroll-mt-20">
        <div className="text-center mb-16">
          <div className="text-sm text-accent font-medium mb-3">EVERYTHING YOU NEED</div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Ship faster on any codebase</h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            Six intelligent modules that turn unfamiliar repositories into knowledge you can act on.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div key={f.title}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.05 }}
              className="glass rounded-2xl p-6 hover:border-primary/40 transition-all hover:-translate-y-1 group">
              <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/30 mb-4 group-hover:scale-110 transition-transform">
                <f.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* STATS BAND */}
      <section className="mx-auto max-w-7xl px-6 pb-8">
        <div className="glass-strong rounded-3xl grid gap-6 sm:grid-cols-2 lg:grid-cols-4 p-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl md:text-4xl font-bold tabular-nums text-gradient">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="text-center mb-14">
          <div className="text-sm text-accent font-medium mb-3">HOW IT WORKS</div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Three steps to full clarity</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <motion.div key={s.title}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }}
              className="glass rounded-2xl p-6 relative">
              <div className="text-5xl font-bold text-primary/15 absolute top-4 right-5 tabular-nums">{i + 1}</div>
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <s.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="text-center mb-14">
          <div className="text-sm text-accent font-medium mb-3">LOVED BY ENGINEERS</div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Onboarding, solved</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.figure key={t.name}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }}
              className="glass rounded-2xl p-6 flex flex-col gap-4">
              <blockquote className="text-sm leading-relaxed text-foreground/90">“{t.quote}”</blockquote>
              <figcaption className="flex items-center gap-3 mt-auto">
                <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-xs font-semibold text-white">
                  {t.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{t.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{t.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="mx-auto max-w-7xl px-6 pb-24 scroll-mt-20">
        <div className="text-center mb-14">
          <div className="text-sm text-accent font-medium mb-3">PRICING</div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Simple, predictable plans</h2>
          <p className="mt-4 text-muted-foreground">Free forever for public repositories.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3 items-stretch">
          {plans.map((p, i) => (
            <motion.div key={p.name}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }}
              className={`rounded-2xl p-6 flex flex-col ${p.featured ? "glass-strong border-primary/40 ring-1 ring-primary/30" : "glass"}`}>
              {p.featured && (
                <div className="self-start mb-3 rounded-full gradient-primary px-3 py-1 text-[11px] font-semibold text-white">
                  Most popular
                </div>
              )}
              <h3 className="font-semibold text-lg">{p.name}</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-bold tabular-nums">{p.price}</span>
                <span className="text-sm text-muted-foreground">{p.period}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{p.desc}</p>
              <ul className="mt-6 space-y-2.5 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{f}</span>
                  </li>
                ))}
              </ul>
              <Link to="/register" className="mt-8 block">
                <Button
                  className={`w-full h-11 ${p.featured ? "gradient-primary text-white border-0 glow" : ""}`}
                  variant={p.featured ? "default" : "outline"}
                >
                  {p.cta}
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-6 pb-24 scroll-mt-20">
        <div className="text-center mb-10">
          <div className="text-sm text-accent font-medium mb-3">FAQ</div>
          <h2 className="text-4xl font-bold tracking-tight">Questions, answered</h2>
        </div>
        <Accordion type="single" collapsible className="glass rounded-2xl px-5">
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q} className="border-border/60">
              <AccordionTrigger className="text-left text-sm font-medium">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CTA */}

      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="glass-strong rounded-3xl p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)" }} />
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Ready to decode your next repo?</h2>
          <p className="mt-3 text-muted-foreground">Free forever for public repositories.</p>
          <Link to="/register" className="inline-block mt-8">
            <Button size="lg" className="gradient-primary text-white border-0 h-12 px-8 glow">
              Start analyzing <ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
