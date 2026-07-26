export type Repo = {
  id: string;
  name: string;
  owner: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  health: number;
  updatedAt: string;
  url: string;
};

export const mockRepos: Repo[] = [
  {
    id: "1",
    name: "next.js",
    owner: "vercel",
    description: "The React Framework for the Web",
    language: "TypeScript",
    stars: 128500,
    forks: 27600,
    health: 92,
    updatedAt: "2h ago",
    url: "https://github.com/vercel/next.js",
  },
  {
    id: "2",
    name: "linear-client",
    owner: "linear",
    description: "Official TypeScript SDK for the Linear GraphQL API",
    language: "TypeScript",
    stars: 8420,
    forks: 340,
    health: 88,
    updatedAt: "1d ago",
    url: "https://github.com/linear/linear",
  },
  {
    id: "3",
    name: "supabase",
    owner: "supabase",
    description: "The open source Firebase alternative",
    language: "TypeScript",
    stars: 74300,
    forks: 7100,
    health: 95,
    updatedAt: "3h ago",
    url: "https://github.com/supabase/supabase",
  },
  {
    id: "4",
    name: "shadcn-ui",
    owner: "shadcn",
    description: "Beautifully designed components built with Radix UI and Tailwind CSS.",
    language: "TypeScript",
    stars: 74100,
    forks: 4700,
    health: 90,
    updatedAt: "6h ago",
    url: "https://github.com/shadcn-ui/ui",
  },
];

export const healthBreakdown = [
  { label: "Security", score: 88, color: "var(--danger)" },
  { label: "Maintainability", score: 92, color: "var(--primary)" },
  { label: "Documentation", score: 76, color: "var(--accent)" },
  { label: "Complexity", score: 84, color: "var(--warning)" },
];

export const languages = [
  { name: "TypeScript", value: 62, color: "#3B82F6" },
  { name: "JavaScript", value: 18, color: "#F59E0B" },
  { name: "CSS", value: 12, color: "#06B6D4" },
  { name: "MDX", value: 8, color: "#22C55E" },
];

export const securityIssues = [
  {
    id: "s1",
    severity: "critical" as const,
    title: "Prototype Pollution in lodash <4.17.21",
    description: "Vulnerable dependency allows attackers to modify object prototypes.",
    impact: "Remote code execution potential in production builds.",
    fix: "Upgrade lodash to ^4.17.21 or replace with es-toolkit.",
  },
  {
    id: "s2",
    severity: "high" as const,
    title: "Missing rate limiting on /api/login",
    description: "Login endpoint has no throttling for repeated attempts.",
    impact: "Vulnerable to brute-force credential stuffing attacks.",
    fix: "Add IP-based rate limiter (e.g. upstash/ratelimit) with 5 req/min cap.",
  },
  {
    id: "s3",
    severity: "medium" as const,
    title: "Hardcoded API key in config.ts",
    description: "Discovered a static API key committed in source control.",
    impact: "Credentials exposed publicly; risk of quota abuse.",
    fix: "Move secret to environment variables and rotate the key immediately.",
  },
  {
    id: "s4",
    severity: "low" as const,
    title: "Deprecated crypto.createCipher usage",
    description: "Uses deprecated Node.js crypto API without IV.",
    impact: "Weakens encryption strength for stored payloads.",
    fix: "Migrate to crypto.createCipheriv with a random IV.",
  },
];

export const suggestions = [
  { id: "1", type: "Refactoring", title: "Extract data fetching into custom hook", body: "AuthProvider.tsx has 4 useEffect blocks that can become useAuthQuery." },
  { id: "2", type: "Performance", title: "Memoize expensive graph traversal", body: "computeDependencyGraph() runs on every render — wrap with useMemo." },
  { id: "3", type: "Security", title: "Sanitize markdown before rendering", body: "README preview uses dangerouslySetInnerHTML without DOMPurify." },
  { id: "4", type: "Documentation", title: "Missing JSDoc for public API", body: "12 exported functions in src/lib/api.ts lack documentation." },
  { id: "5", type: "Naming", title: "Rename `data2` to `filteredRepos`", body: "Ambiguous variable names in DashboardStats.tsx reduce readability." },
  { id: "6", type: "Best Practices", title: "Replace any with proper types", body: "38 `any` usages found across src/ — consider stricter typing." },
];

export const learningPath = [
  { step: 1, file: "README.md", why: "Start here — project overview & setup." },
  { step: 2, file: "src/app/layout.tsx", why: "Root layout — understand global providers." },
  { step: 3, file: "src/lib/db.ts", why: "Database client — data flow entry point." },
  { step: 4, file: "src/features/auth/", why: "Authentication flow — core business logic." },
  { step: 5, file: "src/app/api/", why: "API surface — how the frontend talks to the backend." },
  { step: 6, file: "src/components/ui/", why: "Reusable UI primitives — design system." },
];

export const analyzeSteps = [
  "Downloading repository",
  "Reading files",
  "Analyzing architecture",
  "Finding vulnerabilities",
  "Generating embeddings",
  "Preparing AI",
];

export const suggestedQuestions = [
  "Explain the overall architecture of this repo",
  "Where is authentication handled?",
  "Which files should I read first?",
  "Are there any security concerns I should know about?",
  "How is state managed across the app?",
];
