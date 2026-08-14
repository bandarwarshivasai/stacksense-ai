import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Github, Sparkles, Check, Loader2, ArrowRight, ScanLine } from "lucide-react";
import { AppShell } from "@/components/stacksense/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel, FadeIn } from "@/components/stacksense/ui-kit";
import { analyzeSteps, exampleRepos } from "@/lib/analysis-data";
import { analyzeRepo } from "@/services/repositoryService";
import { useRepositoryStore } from "@/store/repositoryStore";

export const Route = createFileRoute("/analyze")({
  validateSearch: (search: Record<string, unknown>): { repo?: string } => ({
    repo: typeof search.repo === "string" ? search.repo : undefined,
  }),
  head: () => ({ meta: [
    { title: "Analyze a Repository — StackSense AI" },
    { name: "description", content: "Paste a GitHub URL and let StackSense AI clone, scan, and explain any repository in minutes." },
    { property: "og:title", content: "Analyze a Repository — StackSense AI" },
    { property: "og:description", content: "AI cloning, scanning, architecture detection and security analysis." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Analyze,
});

const GITHUB_URL_RE = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/i;

function normalizeRepoInput(value: string) {
  const v = value.trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[\w.-]+\/[\w.-]+$/.test(v)) return `https://github.com/${v}`;
  return v;
}

function Analyze() {
  const { repo } = Route.useSearch();
  const [url, setUrl] = useState(() => normalizeRepoInput(repo ?? "https://github.com/vercel/next.js"));
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const setAnalysis = useRepositoryStore((state) => state.setAnalysis);
  const clearAnalysis = useRepositoryStore((state) => state.clearAnalysis);

  const isValid = GITHUB_URL_RE.test(url.trim());
  const showError = url.length > 0 && !isValid;

  useEffect(() => {
    if (repo) setUrl(normalizeRepoInput(repo));
  }, [repo]);


  useEffect(() => {
    if (!running) return;
    if (step >= analyzeSteps.length) {
      setDone(true);
      const t = setTimeout(() => navigate({ to: "/repository" }), 1400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), 850);
    return () => clearTimeout(t);
  }, [running, step, navigate]);

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto w-full">
        <FadeIn className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-6 text-xs">
            <Sparkles className="w-3.5 h-3.5 text-accent" /> AI repository intelligence
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            Analyze a <span className="text-gradient">repository</span>
          </h1>
          <p className="text-muted-foreground mt-3 text-sm sm:text-base max-w-lg mx-auto">
            Paste any public GitHub URL. StackSense clones it, detects the stack, maps the architecture and
            prepares an AI chat session.
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className={`glass-strong rounded-2xl p-2 transition-colors ${showError ? "ring-1 ring-danger/60" : ""}`}>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Github className="w-5 h-5 text-muted-foreground shrink-0 ml-2" />
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={running}
                  aria-label="GitHub repository URL"
                  aria-invalid={showError}
                  placeholder="https://github.com/owner/repo"
                  className="h-12 border-0 bg-transparent text-sm sm:text-base focus-visible:ring-0 shadow-none min-w-0"
                />
              </div>
              <Button
                onClick={async () => {
                  if (!isValid) return;

                  try {
                    clearAnalysis();

                    setRunning(true);
                    setDone(false);
                    setStep(0);

                    const result = await analyzeRepo(url);

                   console.log("Analysis Result:", result);

                    // Save backend response globally
                    setAnalysis(result);

                    toast.success("Repository analyzed successfully!");

                    setDone(true);

                    setTimeout(() => {
                      navigate({
                        to: "/repository",
                      });
                    }, 1000);

                  } catch (error) {
                    console.error(error);

                    toast.error("Repository analysis failed");

                    setRunning(false);
                    setDone(false);
                    setStep(0);
                  }
                }}
                disabled={running || !isValid}
                className="h-12 px-6 gradient-primary text-primary-foreground border-0 disabled:opacity-50 shrink-0"
              >
                {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Analyze <ArrowRight className="w-4 h-4 ml-1.5" /></>}
              </Button>
              {running && !done && (
                <Button
                  variant="outline"
                  className="h-12 px-4 shrink-0"
                  onClick={() => { setRunning(false); setStep(0); setDone(false); toast("Analysis cancelled"); }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </FadeIn>

        {showError && (
          <p className="text-xs text-danger mt-2 pl-2" role="alert">
            Enter a valid GitHub URL like https://github.com/owner/repo
          </p>
        )}

        <AnimatePresence mode="wait">
          {running && (
            <motion.div
              key="progress"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8"
            >
              <Panel className="p-5 sm:p-6">
                <div className="flex items-center gap-2 mb-5">
                  <ScanLine className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">{done ? "Analysis complete" : "Analysis in progress…"}</span>
                  <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                    {Math.min(step, analyzeSteps.length)}/{analyzeSteps.length}
                  </span>
                </div>
                <ul className="space-y-3">
                  {analyzeSteps.map((label, i) => {
                    const isDone = i < step;
                    const active = i === step;
                    return (
                      <li key={label} className="flex items-center gap-3 text-sm">
                        <div className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs transition-all ${
                          isDone ? "bg-success/20 text-success" : active ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"
                        }`}>
                          {isDone ? <Check className="w-3.5 h-3.5" /> : active ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : i + 1}
                        </div>
                        <span className={isDone ? "text-muted-foreground line-through decoration-success/70 decoration-2" : active ? "text-foreground" : "text-muted-foreground"}>
                          {label}
                        </span>
                        {active && <span className="ml-auto text-xs text-primary shrink-0">Running…</span>}
                        {isDone && <span className="ml-auto text-xs text-success shrink-0">Done</span>}
                      </li>

                    );
                  })}
                </ul>
                <div className="mt-6 h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    className="h-full gradient-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${(Math.min(step, analyzeSteps.length) / analyzeSteps.length) * 100}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>

                <AnimatePresence>
                  {done && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-6 flex items-center gap-3 rounded-xl border border-success/20 bg-success/10 p-4"
                    >
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 16 }}
                        className="w-9 h-9 rounded-full bg-success/20 flex items-center justify-center"
                      >
                        <Check className="w-4 h-4 text-success" />
                      </motion.span>
                      <div className="text-sm">
                        <div className="font-medium">Repository ready</div>
                        <div className="text-muted-foreground text-xs">Opening the intelligence report…</div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Panel>
            </motion.div>
          )}
        </AnimatePresence>

        {!running && (
          <FadeIn delay={0.2} className="mt-8">
            <div className="text-xs text-muted-foreground mb-3 pl-1">Try an example repository</div>
            <div className="grid gap-3 sm:grid-cols-3">
              {exampleRepos.map((sample) => (
                <button
                  key={sample.path}
                  onClick={() => setUrl(`https://github.com/${sample.path}`)}
                  className="glass rounded-xl p-4 text-left hover:border-primary/40 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <div className="font-mono text-sm truncate">{sample.path}</div>
                  <div className="text-xs text-muted-foreground mt-1 truncate">{sample.note}</div>
                </button>
              ))}
            </div>
          </FadeIn>
        )}
      </div>
    </AppShell>
  );
}
