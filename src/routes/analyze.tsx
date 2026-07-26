import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, Sparkles, Check, Loader2 } from "lucide-react";
import { AppShell } from "@/components/stacksense/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { analyzeSteps } from "@/lib/mock-data";

export const Route = createFileRoute("/analyze")({
  head: () => ({ meta: [
    { title: "Analyze Repository — StackSense AI" },
    { name: "description", content: "Paste a GitHub URL and let AI analyze the repository." },
    { property: "og:title", content: "Analyze Repository — StackSense AI" },
    { property: "og:description", content: "Paste any GitHub URL to begin analysis." },
  ]}),
  component: Analyze,
});

const GITHUB_URL_RE = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/i;

function Analyze() {
  const [url, setUrl] = useState("https://github.com/vercel/next.js");
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const isValid = GITHUB_URL_RE.test(url.trim());
  const showError = url.length > 0 && !isValid;

  useEffect(() => {
    if (!running) return;
    if (step >= analyzeSteps.length) {
      const t = setTimeout(() => navigate({ to: "/repository" }), 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), 900);
    return () => clearTimeout(t);
  }, [running, step, navigate]);

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-6 text-xs">
            <Sparkles className="w-3.5 h-3.5 text-accent" /> AI-powered analysis
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Analyze a repository</h1>
          <p className="text-muted-foreground mt-3">Paste any public GitHub URL. We'll do the rest.</p>
        </div>

        <div className={`glass-strong rounded-2xl p-2 transition-colors ${showError ? "ring-1 ring-danger/60" : ""}`}>
          <div className="flex items-center gap-2 p-2">
            <div className="pl-3"><Github className="w-5 h-5 text-muted-foreground" /></div>
            <Input value={url} onChange={(e) => setUrl(e.target.value)} disabled={running}
              placeholder="https://github.com/owner/repo"
              className="h-12 border-0 bg-transparent text-base focus-visible:ring-0 shadow-none" />
            <Button
              onClick={() => { if (isValid) { setRunning(true); setStep(0); } }}
              disabled={running || !isValid}
              className="h-12 px-6 gradient-primary text-white border-0 disabled:opacity-50"
            >
              {running ? <Loader2 className="w-4 h-4 animate-spin" /> : "Analyze"}
            </Button>
          </div>
        </div>
        {showError && (
          <p className="text-xs text-danger mt-2 pl-2">Enter a valid GitHub URL like https://github.com/owner/repo</p>
        )}

        <AnimatePresence>
          {running && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-8 glass rounded-2xl p-6">
              <div className="text-sm font-medium mb-4">Analysis in progress…</div>
              <ul className="space-y-3">
                {analyzeSteps.map((label, i) => {
                  const done = i < step;
                  const active = i === step;
                  return (
                    <li key={label} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                        done ? "bg-success/20 text-success" : active ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"
                      }`}>
                        {done ? <Check className="w-3.5 h-3.5" /> : active ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : i + 1}
                      </div>
                      <span className={done ? "text-muted-foreground line-through" : active ? "text-foreground" : "text-muted-foreground"}>
                        {label}
                      </span>
                      {active && <span className="ml-auto text-xs text-primary">Running…</span>}
                      {done && <span className="ml-auto text-xs text-success">Done</span>}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 h-1.5 rounded-full bg-white/5 overflow-hidden">
                <motion.div className="h-full gradient-primary"
                  initial={{ width: 0 }} animate={{ width: `${(step / analyzeSteps.length) * 100}%` }} transition={{ duration: 0.4 }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!running && (
          <div className="mt-8 grid gap-3 sm:grid-cols-3 text-sm">
            {["vercel/next.js", "supabase/supabase", "shadcn-ui/ui"].map((sample) => (
              <button key={sample}
                onClick={() => setUrl(`https://github.com/${sample}`)}
                className="glass rounded-xl p-4 text-left hover:border-primary/40 transition-all">
                <div className="text-xs text-muted-foreground">Try sample</div>
                <div className="font-mono text-sm mt-1">{sample}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
