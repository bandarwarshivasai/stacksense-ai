import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Github,
  Sparkles,
  Check,
  Loader2,
  ArrowRight,
  ScanLine,
} from "lucide-react";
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

  head: () => ({
    meta: [
      { title: "Analyze a Repository — StackSense AI" },
      {
        name: "description",
        content:
          "Paste a GitHub URL and let StackSense AI clone, scan, and explain any repository in minutes.",
      },
      {
        property: "og:title",
        content: "Analyze a Repository — StackSense AI",
      },
      {
        property: "og:description",
        content:
          "AI cloning, scanning, architecture detection and security analysis.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),

  component: Analyze,
});

const GITHUB_URL_RE =
  /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/i;

function normalizeRepoInput(value: string) {
  const v = value.trim();

  if (!v) return "";

  if (/^https?:\/\//i.test(v)) return v;

  if (/^[\w.-]+\/[\w.-]+$/.test(v)) {
    return `https://github.com/${v}`;
  }

  return v;
}

function Analyze() {
  const { repo } = Route.useSearch();

  const [url, setUrl] = useState(() =>
    normalizeRepoInput(repo ?? "")
  );

  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [step, setStep] = useState(0);

  const navigate = useNavigate();

  const setAnalysis = useRepositoryStore(
    (state) => state.setAnalysis
  );

  const clearAnalysis = useRepositoryStore(
    (state) => state.clearAnalysis
  );

  // Prevent an old analysis request from updating the UI
  // after the user has cancelled or started another analysis.
  const analysisRunRef = useRef(0);

  const isValid = GITHUB_URL_RE.test(url.trim());

  const showError =
    url.length > 0 && !isValid;

  useEffect(() => {
    if (repo) {
      setUrl(normalizeRepoInput(repo));
    }
  }, [repo]);

  /*
   * Progress animation.
   *
   * The steps are only a visual representation while the
   * real backend request is running. We never mark the
   * analysis complete from this timer.
   *
   * The final step remains active until the backend actually
   * returns the analysis result.
   */
  useEffect(() => {
    if (!running || done) return;

    if (step >= analyzeSteps.length - 1) {
      return;
    }

    const timer = setTimeout(() => {
      setStep((current) =>
        Math.min(
          current + 1,
          analyzeSteps.length - 1
        )
      );
    }, 900);

    return () => clearTimeout(timer);
  }, [running, done, step]);

  const handleAnalyze = async () => {
    if (!isValid || running) return;

    const currentRun =
      analysisRunRef.current + 1;

    analysisRunRef.current = currentRun;

    clearAnalysis();

    setRunning(true);
    setDone(false);
    setStep(0);

    try {
      const result = await analyzeRepo(url);

      /*
       * Ignore the result if the user cancelled the
       * analysis or started another analysis.
       */
      if (
        analysisRunRef.current !== currentRun
      ) {
        return;
      }

      console.log(
        "Analysis Result:",
        result
      );

      setAnalysis(result);

      /*
       * Only the real backend response can complete
       * the progress UI.
       */
      setStep(analyzeSteps.length);
      setDone(true);

      toast.success(
        "Repository analyzed successfully!"
      );

      setTimeout(() => {
      navigate({
        to: "/repository",
        search: {
          repoId: result.analysis_id,
          tab: undefined,
        },
      });
    }, 1000);

    } catch (error) {
      /*
       * Ignore errors from an analysis that was cancelled
       * or superseded by another run.
       */
      if (
        analysisRunRef.current !== currentRun
      ) {
        return;
      }

      console.error(
        "Repository analysis failed:",
        error
      );

      toast.error(
        "Repository analysis failed"
      );

      setRunning(false);
      setDone(false);
      setStep(0);
    }
  };

  const handleCancel = () => {
    /*
     * Invalidate the current request from the UI's point
     * of view. The underlying fetch may still finish, but
     * its result can no longer update this analysis session.
     */
    analysisRunRef.current += 1;

    setRunning(false);
    setDone(false);
    setStep(0);

    toast("Analysis cancelled");
  };

  const progressPercent =
    analyzeSteps.length > 0
      ? Math.min(
          100,
          (step / analyzeSteps.length) * 100
        )
      : 0;

  const currentStep =
    analyzeSteps[
      Math.min(
        step,
        Math.max(analyzeSteps.length - 1, 0)
      )
    ];

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto w-full">

        {/* ------------------------------------------------ */}
        {/* Header */}
        {/* ------------------------------------------------ */}

        <FadeIn className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-6 text-xs">
            <Sparkles className="w-3.5 h-3.5 text-accent" />

            AI repository intelligence
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            Analyze a{" "}
            <span className="text-gradient">
              repository
            </span>
          </h1>

          <p className="text-muted-foreground mt-3 text-sm sm:text-base max-w-lg mx-auto">
            Paste any public GitHub URL. StackSense clones it,
            detects the stack, maps the architecture and prepares
            an AI chat session.
          </p>
        </FadeIn>

        {/* ------------------------------------------------ */}
        {/* Repository input */}
        {/* ------------------------------------------------ */}

        <FadeIn delay={0.1}>
          <div
            className={`glass-strong rounded-2xl p-2 transition-colors ${
              showError
                ? "ring-1 ring-danger/60"
                : ""
            }`}
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2">

              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Github className="w-5 h-5 text-muted-foreground shrink-0 ml-2" />

                <Input
                  value={url}
                  onChange={(event) =>
                    setUrl(event.target.value)
                  }
                  disabled={running}
                  aria-label="GitHub repository URL"
                  aria-invalid={showError}
                  placeholder="https://github.com/owner/repo"
                  className="h-12 border-0 bg-transparent text-sm sm:text-base focus-visible:ring-0 shadow-none min-w-0"
                />
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={
                  running || !isValid
                }
                className="h-12 px-6 gradient-primary text-primary-foreground border-0 disabled:opacity-50 shrink-0"
              >
                {running ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing…
                  </>
                ) : (
                  <>
                    Analyze
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </>
                )}
              </Button>

              {running && !done && (
                <Button
                  variant="outline"
                  className="h-12 px-4 shrink-0"
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </FadeIn>

        {/* ------------------------------------------------ */}
        {/* Validation */}
        {/* ------------------------------------------------ */}

        {showError && (
          <p
            className="text-xs text-danger mt-2 pl-2"
            role="alert"
          >
            Enter a valid GitHub URL like
            https://github.com/owner/repo
          </p>
        )}

        {/* ------------------------------------------------ */}
        {/* Analysis progress */}
        {/* ------------------------------------------------ */}

        <AnimatePresence mode="wait">
          {running && (
            <motion.div
              key="progress"
              initial={{
                opacity: 0,
                y: 16,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -8,
              }}
              transition={{
                duration: 0.3,
              }}
              className="mt-8"
            >
              <Panel className="p-5 sm:p-7">

                {/* Header */}
                <div className="flex items-center gap-3 mb-6">

                  <motion.div
                    animate={{
                      rotate: done
                        ? 0
                        : 360,
                    }}
                    transition={{
                      duration: 2,
                      repeat: done
                        ? 0
                        : Infinity,
                      ease: "linear",
                    }}
                    className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0"
                  >
                    {done ? (
                      <Check className="w-5 h-5 text-success" />
                    ) : (
                      <ScanLine className="w-5 h-5 text-primary" />
                    )}
                  </motion.div>

                  <div className="min-w-0">
                    <div className="text-sm font-semibold">
                      {done
                        ? "Analysis complete"
                        : "Analyzing your repository"}
                    </div>

                    <div className="text-xs text-muted-foreground mt-0.5 truncate">
                      {done
                        ? "Your repository intelligence report is ready."
                        : currentStep}
                    </div>
                  </div>

                  <span className="ml-auto text-xs text-muted-foreground tabular-nums shrink-0">
                    {done
                      ? analyzeSteps.length
                      : Math.min(
                          step + 1,
                          analyzeSteps.length
                        )}
                    /
                    {analyzeSteps.length}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mb-7">

                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      className="h-full gradient-primary"
                      initial={{
                        width: "0%",
                      }}
                      animate={{
                        width: done
                          ? "100%"
                          : `${Math.max(
                              progressPercent,
                              5
                            )}%`,
                      }}
                      transition={{
                        duration: 0.5,
                      }}
                    />
                  </div>

                  <div className="flex justify-between mt-2 text-[11px] text-muted-foreground">
                    <span>
                      {done
                        ? "Complete"
                        : "Processing repository"}
                    </span>

                    <span>
                      {done
                        ? "100%"
                        : `${Math.round(
                            Math.max(
                              progressPercent,
                              5
                            )
                          )}%`}
                    </span>
                  </div>
                </div>

                {/* Steps */}
                <ul className="space-y-3">
                  {analyzeSteps.map(
                    (label, index) => {

                      const isDone =
                        done ||
                        index < step;

                      const active =
                        !done &&
                        index === step;

                      return (
                        <motion.li
                          key={label}
                          initial={{
                            opacity: 0,
                            x: -6,
                          }}
                          animate={{
                            opacity: 1,
                            x: 0,
                          }}
                          transition={{
                            delay:
                              index * 0.03,
                          }}
                          className="flex items-center gap-3 text-sm"
                        >

                          <div
                            className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs transition-all ${
                              isDone
                                ? "bg-success/20 text-success"
                                : active
                                ? "bg-primary/20 text-primary ring-1 ring-primary/30"
                                : "bg-white/5 text-muted-foreground"
                            }`}
                          >
                            {isDone ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : active ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              index + 1
                            )}
                          </div>

                          <span
                            className={
                              isDone
                                ? "text-muted-foreground"
                                : active
                                ? "text-foreground font-medium"
                                : "text-muted-foreground"
                            }
                          >
                            {label}
                          </span>

                          {active && (
                            <span className="ml-auto text-xs text-primary shrink-0">
                              Running…
                            </span>
                          )}

                          {isDone && (
                            <span className="ml-auto text-xs text-success shrink-0">
                              Done
                            </span>
                          )}
                        </motion.li>
                      );
                    }
                  )}
                </ul>

                {/* Completion message */}
                <AnimatePresence>
                  {done && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        y: 8,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      className="mt-6 flex items-center gap-3 rounded-xl border border-success/20 bg-success/10 p-4"
                    >
                      <motion.span
                        initial={{
                          scale: 0,
                        }}
                        animate={{
                          scale: 1,
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 260,
                          damping: 16,
                        }}
                        className="w-9 h-9 rounded-full bg-success/20 flex items-center justify-center shrink-0"
                      >
                        <Check className="w-4 h-4 text-success" />
                      </motion.span>

                      <div className="text-sm">
                        <div className="font-medium">
                          Repository ready
                        </div>

                        <div className="text-muted-foreground text-xs">
                          Opening the intelligence report…
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </Panel>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ------------------------------------------------ */}
        {/* Example repositories */}
        {/* ------------------------------------------------ */}

        {!running && (
          <FadeIn
            delay={0.2}
            className="mt-8"
          >
            <div className="text-xs text-muted-foreground mb-3 pl-1">
              Try an example repository
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {exampleRepos.map(
                (sample) => (
                  <button
                    key={sample.path}
                    onClick={() =>
                      setUrl(
                        `https://github.com/${sample.path}`
                      )
                    }
                    className="glass rounded-xl p-4 text-left hover:border-primary/40 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    <div className="font-mono text-sm truncate">
                      {sample.path}
                    </div>

                    <div className="text-xs text-muted-foreground mt-1 truncate">
                      {sample.note}
                    </div>
                  </button>
                )
              )}
            </div>
          </FadeIn>
        )}
      </div>
    </AppShell>
  );
}