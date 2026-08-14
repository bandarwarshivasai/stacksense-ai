/**
 * StackSense AI — mock repository intelligence data.
 * No GitHub vanity metrics (stars/forks/watchers) — only AI analysis output.
 */

export type Grade = "A+" | "A" | "B" | "C" | "D" | "F";
export type Risk = "Low" | "Medium" | "High" | "Critical";

export type AnalyzedRepo = {
  id: string;
  name: string;
  owner: string;
  path: string;
  summary: string;
  score: number;
  grade: Grade;
  risk: Risk;
  architecture: string;
  languages: string[];
  stack: string[];
  files: number;
  folders: number;
  analyzedAt: string;
  hasDocker: boolean;
  hasCI: boolean;
};

export const analyzedRepos: AnalyzedRepo[] = [
  {
    id: "next",
    name: "next.js",
    owner: "vercel",
    path: "vercel/next.js",
    summary:
      "A large-scale, component-based React meta-framework with a modular compiler pipeline, strict typing and an extensive automated test matrix.",
    score: 92,
    grade: "A+",
    risk: "Low",
    architecture: "Monorepo",
    languages: ["TypeScript", "Rust", "JavaScript"],
    stack: ["React 19", "Turbopack", "SWC", "Jest", "pnpm"],
    files: 12483,
    folders: 847,
    analyzedAt: "2 hours ago",
    hasDocker: true,
    hasCI: true,
  },
  {
    id: "supabase",
    name: "supabase",
    owner: "supabase",
    path: "supabase/supabase",
    summary:
      "Service-oriented platform combining a Postgres core with edge functions, auth and storage services behind a shared API gateway.",
    score: 88,
    grade: "A",
    risk: "Low",
    architecture: "Microservices",
    languages: ["TypeScript", "Go", "SQL"],
    stack: ["Postgres", "Deno", "Next.js", "Docker", "Turborepo"],
    files: 8241,
    folders: 512,
    analyzedAt: "5 hours ago",
    hasDocker: true,
    hasCI: true,
  },
  {
    id: "shadcn",
    name: "ui",
    owner: "shadcn",
    path: "shadcn-ui/ui",
    summary:
      "A component-based design system distributed as source. Very high documentation coverage, low runtime complexity, minimal dependency surface.",
    score: 84,
    grade: "A",
    risk: "Medium",
    architecture: "Component Based",
    languages: ["TypeScript", "MDX", "CSS"],
    stack: ["React", "Radix UI", "Tailwind CSS", "Vitest"],
    files: 3120,
    folders: 268,
    analyzedAt: "1 day ago",
    hasDocker: false,
    hasCI: true,
  },
  {
    id: "linear",
    name: "linear-client",
    owner: "linear",
    path: "linear/linear",
    summary:
      "Typed GraphQL SDK organised in a layered MVC-like structure with generated clients, thin service wrappers and contract tests.",
    score: 71,
    grade: "B",
    risk: "Medium",
    architecture: "MVC",
    languages: ["TypeScript", "GraphQL"],
    stack: ["GraphQL Codegen", "Rollup", "Jest", "npm"],
    files: 1487,
    folders: 132,
    analyzedAt: "2 days ago",
    hasDocker: false,
    hasCI: true,
  },
];

/* ---------- Deep analysis for the Repository page ---------- */

export const repoDetail = {
  ...analyzedRepos[0],
  license: "MIT",
  aiSummary: `**next.js** is a mature monorepo containing the Next.js framework, its Rust-based compiler toolchain and a large documentation surface.

The codebase separates concerns cleanly: \`packages/next\` holds the runtime, \`packages/next-swc\` contains the Rust compiler bindings, and \`test/\` hosts an extensive integration matrix. Dependency boundaries are enforced through workspace protocols, which keeps coupling low despite the repository's size.

Quality signals are strong — strict TypeScript, high documentation coverage and consistent CI enforcement. The main risks are the sheer surface area of the compiler layer and a handful of transitive dependencies with pending advisories.`,
  languageBreakdown: [
    { name: "TypeScript", value: 58, color: "#3B82F6" },
    { name: "Rust", value: 21, color: "#F59E0B" },
    { name: "JavaScript", value: 12, color: "#06B6D4" },
    { name: "MDX", value: 9, color: "#22C55E" },
  ],
  techStack: {
    Languages: ["TypeScript", "Rust", "JavaScript", "MDX"],
    Frontend: ["React 19", "Tailwind CSS", "Radix UI"],
    Backend: ["Node.js", "Edge Runtime", "Server Actions"],
    Database: ["Not detected"],
    "Build Tools": ["Turbopack", "SWC", "Webpack 5", "Turborepo"],
    Testing: ["Jest", "Playwright", "Vitest"],
    "Package Manager": ["pnpm"],
  } as Record<string, string[]>,
  architectures: [
    { name: "Monorepo", detected: true, desc: "Workspace-managed packages with shared tooling and versioning." },
    { name: "Component Based", detected: true, desc: "UI composed of isolated, independently testable components." },
    { name: "Layered", detected: true, desc: "Clear runtime / compiler / tooling separation." },
    { name: "MVC", detected: false, desc: "No controller-model-view separation detected." },
    { name: "Microservices", detected: false, desc: "Single deployable artifact — not service oriented." },
    { name: "Event Driven", detected: false, desc: "No message broker or event bus detected." },
  ],
  quality: {
    score: 92,
    grade: "A+" as Grade,
    breakdown: [
      { label: "Maintainability", score: 94 },
      { label: "Documentation", score: 89 },
      { label: "Test Coverage", score: 91 },
      { label: "Complexity", score: 78 },
      { label: "Consistency", score: 96 },
    ],
    strengths: [
      "Strict TypeScript configuration across all workspaces",
      "Extensive integration and end-to-end test matrix",
      "Consistent linting and formatting enforced in CI",
      "Documentation coverage above 85% of public API",
    ],
    improvements: [
      "Compiler package exceeds recommended module complexity",
      "12 modules lack unit tests entirely",
      "Several deep relative import chains reduce readability",
    ],
  },
  security: {
    risk: "Low" as Risk,
    policyFile: true,
    dependabot: true,
    codeql: true,
    secretsFound: 0,
    sensitiveFiles: [
      { path: ".env.example", status: "safe" as const, note: "Template only — no real values." },
      { path: "packages/next/src/keys.ts", status: "warn" as const, note: "Static token constant — review scope." },
      { path: "scripts/deploy.sh", status: "safe" as const, note: "Uses CI-injected secrets." },
    ],
    checks: [
      { label: "Security policy", ok: true },
      { label: "Dependabot alerts", ok: true },
      { label: "CodeQL scanning", ok: true },
      { label: "Committed secrets", ok: true },
      { label: "Outdated dependencies", ok: false },
    ],
  },
  cicd: {
    detected: true,
    provider: "GitHub Actions",
    workflows: [
      { name: "build_and_test.yml", trigger: "push, pull_request", jobs: 14, status: "passing" as const },
      { name: "codeql.yml", trigger: "schedule", jobs: 2, status: "passing" as const },
      { name: "release.yml", trigger: "tag", jobs: 5, status: "passing" as const },
      { name: "canary.yml", trigger: "schedule", jobs: 3, status: "flaky" as const },
    ],
  },
  docker: {
    detected: true,
    files: ["Dockerfile", "docker-compose.yml", ".dockerignore"],
    baseImage: "node:20-alpine",
    multiStage: true,
    notes: "Multi-stage build with a non-root runtime user and pinned base image.",
  },
  features: [
    { label: "Docker", enabled: true },
    { label: "CI/CD", enabled: true },
    { label: "Tests", enabled: true },
    { label: "Linting", enabled: true },
    { label: "TypeScript", enabled: true },
    { label: "Monorepo", enabled: true },
    { label: "Contributing guide", enabled: true },
    { label: "Changelog", enabled: false },
  ],
  recommendations: [
    {
      id: "r1",
      priority: "High" as const,
      category: "Security",
      title: "Upgrade transitive dependency with a pending advisory",
      body: "A nested dependency in the build toolchain has a published advisory. Pin or override the resolution and re-run the security scan.",
    },
    {
      id: "r2",
      priority: "High" as const,
      category: "Quality",
      title: "Split the compiler binding module",
      body: "packages/next-swc/src/lib.rs exceeds the recommended complexity threshold. Extracting the transform registry would reduce cyclomatic complexity by an estimated 30%.",
    },
    {
      id: "r3",
      priority: "Medium" as const,
      category: "Testing",
      title: "Add unit tests for 12 untested modules",
      body: "These modules are only covered indirectly through integration tests, making regressions harder to localise.",
    },
    {
      id: "r4",
      priority: "Medium" as const,
      category: "Documentation",
      title: "Document the experimental runtime flags",
      body: "Six experimental flags are referenced in code but absent from the docs site.",
    },
    {
      id: "r5",
      priority: "Low" as const,
      category: "Maintainability",
      title: "Replace deep relative imports with aliases",
      body: "48 imports traverse three or more directory levels. Path aliases would improve readability and refactor safety.",
    },
  ],
};

/* ---------- Dashboard aggregates ---------- */

export const qualityTrend = [
  { month: "Feb", score: 71, issues: 42 },
  { month: "Mar", score: 74, issues: 38 },
  { month: "Apr", score: 78, issues: 31 },
  { month: "May", score: 81, issues: 27 },
  { month: "Jun", score: 85, issues: 19 },
  { month: "Jul", score: 89, issues: 12 },
];

export const languageDistribution = [
  { name: "TypeScript", value: 54, color: "#3B82F6" },
  { name: "Python", value: 17, color: "#22C55E" },
  { name: "Rust", value: 13, color: "#F59E0B" },
  { name: "Go", value: 9, color: "#06B6D4" },
  { name: "Other", value: 7, color: "#8B5CF6" },
];

export const technologyBreakdown = [
  { name: "React", count: 9 },
  { name: "Docker", count: 7 },
  { name: "Postgres", count: 6 },
  { name: "Tailwind", count: 6 },
  { name: "GitHub Actions", count: 5 },
  { name: "Vitest", count: 4 },
];

export const activityFeed = [
  { id: "a1", type: "analysis", title: "Analysis completed", detail: "vercel/next.js scored 92 (A+)", when: "2h ago" },
  { id: "a2", type: "chat", title: "AI chat session", detail: "14 questions about supabase/supabase", when: "5h ago" },
  { id: "a3", type: "security", title: "Security scan finished", detail: "0 secrets, 1 advisory in shadcn-ui/ui", when: "1d ago" },
  { id: "a4", type: "docs", title: "Documentation generated", detail: "API reference for linear/linear", when: "2d ago" },
  { id: "a5", type: "analysis", title: "Re-analysis queued", detail: "vercel/next.js scheduled weekly", when: "3d ago" },
];

export const analyzeSteps = [
  "Cloning Repository",
  "Scanning Files",
  "Detecting Technologies",
  "Architecture Analysis",
  "Security Scan",
  "Generating AI Summary",
  "Preparing Chat",
];

export const exampleRepos = [
  { path: "vercel/next.js", note: "Monorepo · TypeScript" },
  { path: "supabase/supabase", note: "Microservices · Go" },
  { path: "shadcn-ui/ui", note: "Component Based · React" },
];

export const suggestedQuestions = [
  "Explain the overall architecture of this repository",
  "Where is authentication handled?",
  "Which files should I read first?",
  "What are the biggest security risks here?",
  "How is state managed across the app?",
];

export const conversations = [
  { id: "c1", title: "Architecture walkthrough", repo: "vercel/next.js", when: "2h ago", pinned: true },
  { id: "c2", title: "Auth flow deep dive", repo: "supabase/supabase", when: "5h ago", pinned: true },
  { id: "c3", title: "Where do routes resolve?", repo: "vercel/next.js", when: "1d ago", pinned: false },
  { id: "c4", title: "Testing strategy review", repo: "shadcn-ui/ui", when: "2d ago", pinned: false },
  { id: "c5", title: "Docker build questions", repo: "supabase/supabase", when: "4d ago", pinned: false },
];

export const achievements = [
  { id: "ac1", title: "First Analysis", desc: "Analyzed your first repository", earned: true },
  { id: "ac2", title: "Security Sentinel", desc: "Resolved 25 security findings", earned: true },
  { id: "ac3", title: "Conversationalist", desc: "1,000 AI queries sent", earned: true },
  { id: "ac4", title: "Architect", desc: "Mapped 10 architectures", earned: true },
  { id: "ac5", title: "Documentarian", desc: "Generated 50 documents", earned: false },
  { id: "ac6", title: "Perfect Score", desc: "Reach an A+ on 5 repositories", earned: false },
];
