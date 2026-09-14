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
import { getDashboardData, generateDocumentation } from "@/api/repository";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useAuth } from "@/lib/auth";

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
  const { user } = useAuth();
  console.log("LOGGED IN USER:", user);
  const [query, setQuery] = useState("");
  const [risk, setRisk] = useState("all");
  const [sort, setSort] = useState("score");
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [generatingDocs, setGeneratingDocs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [documentationMessage, setDocumentationMessage] =
  useState("");
  const [documentationDialogOpen, setDocumentationDialogOpen] =
  useState(false);

  const [selectedDocumentationRepo, setSelectedDocumentationRepo] =
  useState<any>(null);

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
    analyzedAtTimestamp: number;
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
        Array.isArray(a.full_analysis?.architecture)
          ? a.full_analysis.architecture.join(", ")
          : "Repository",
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
      hasDocker: (a.full_analysis?.docker?.files?.length ?? 0) > 0,
      hasCI: (a.full_analysis?.cicd?.files?.length ?? 0) > 0,
      analyzedAt: a.analyzed_at
        ? new Date(a.analyzed_at).toLocaleDateString()
        : "Recently",
      analyzedAtTimestamp: a.analyzed_at
        ? new Date(a.analyzed_at).getTime()
        : 0,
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
    .sort((a: DashboardRepo, b: DashboardRepo) => {
      switch (sort) {
        case "score":
          return b.score - a.score;

        case "lowest-score":
          return a.score - b.score;

        case "files":
          return b.files - a.files;

        case "smallest":
          return a.files - b.files;

        case "newest":
          return b.analyzedAtTimestamp - a.analyzedAtTimestamp;

        case "oldest":
          return a.analyzedAtTimestamp - b.analyzedAtTimestamp;

        case "name":
          return a.path.localeCompare(b.path);

        case "name-desc":
          return b.path.localeCompare(a.path);

        default:
          return b.score - a.score;
      }
    });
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
      repositoryId: analysis.id,
      title: "Analysis completed",
      detail: `${analysis.repository} scored ${analysis.score ?? 0} (${analysis.grade ?? "Unknown"})`,
      when: analysis.analyzed_at
        ? new Date(analysis.analyzed_at).toLocaleDateString()
        : "Recently",
    }));
}, [dashboardData]);
const latestAnalysisId = useMemo(() => {
  return (dashboardData?.analyses ?? [])
    .slice()
    .sort(
      (a: any, b: any) =>
        new Date(b.analyzed_at ?? 0).getTime() -
        new Date(a.analyzed_at ?? 0).getTime()
    )[0]?.id;
}, [dashboardData]);

const handleGenerateDocs = () => {
  const analyses = dashboardData?.analyses ?? [];

  if (analyses.length === 0) {
    setError("No analyzed repository available.");
    return;
  }

  setError("");
  setDocumentationMessage("");
  setSelectedDocumentationRepo(null);
  setDocumentationDialogOpen(true);
};

const handleGenerateDocsForRepo = async (
  analysisId: string
) => {
  if (!analysisId) {
    setError("No analyzed repository selected.");
    return;
  }

  try {
    setGeneratingDocs(true);
    setError("");
    setDocumentationMessage("");
    setDocumentationDialogOpen(false);

    const result = await generateDocumentation(analysisId);

    console.log("Generated documentation:", result);

    if (result.enabled === false) {
      setDocumentationMessage(
        result.message ||
          "Documentation generation is disabled in Settings."
      );
      return;
    }

    const documentation = result.documentation ?? {};
    const analysis = documentation.analysis ?? {};

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const margin = 18;
    const contentWidth = pageWidth - margin * 2;
    let y = 22;

    const repositoryName =
      documentation.title ||
      documentation.repository ||
      analysis.repository?.name ||
      analysis.repository ||
      "Repository";

    const repositoryUrl =
  documentation.url ||
  analysis.url ||
  analysis.repository?.url ||
  "Not available";

    const totalFiles =
      documentation.total_files ??
      analysis.total_files ??
      "Not available";

    const totalFolders =
      documentation.total_folders ??
      analysis.total_folders ??
      "Not available";

    const addPageIfNeeded = (height = 10) => {
      if (y + height > pageHeight - 20) {
        doc.addPage();
        y = 22;
      }
    };

    const sectionTitle = (title: string) => {
      addPageIfNeeded(18);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text(title, margin, y);

      y += 9;

      doc.setDrawColor(40, 120, 200);
      doc.setLineWidth(0.6);
      doc.line(margin, y, pageWidth - margin, y);

      y += 8;
    };

    const paragraph = (value: any) => {
      if (
        value === undefined ||
        value === null ||
        value === "" ||
        value === "Not available"
      ) {
        return;
      }

      const text = String(value);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);

      const lines = doc.splitTextToSize(text, contentWidth);

      lines.forEach((line: string) => {
        addPageIfNeeded(6);
        doc.text(line, margin, y);
        y += 5;
      });

      y += 4;
    };

    const bulletList = (items: any[]) => {
      if (!Array.isArray(items) || items.length === 0) {
        paragraph("None detected.");
        return;
      }

      items.forEach((item) => {
        let text = "";

        if (typeof item === "string") {
          text = item;
        } else if (item?.title) {
          text = item.title;
        } else if (item?.name) {
          text = item.name;
        } else if (item?.description) {
          text = item.description;
        } else {
          text = String(item);
        }

        const lines = doc.splitTextToSize(
          `• ${text}`,
          contentWidth - 6
        );

        lines.forEach((line: string) => {
          addPageIfNeeded(6);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.text(line, margin + 3, y);
          y += 5;
        });
      });

      y += 4;
    };

    const table = (
      headers: string[],
      rows: string[][]
    ) => {
      if (!rows.length) {
        paragraph("No information available.");
        return;
      }

      autoTable(doc, {
        startY: y,
        head: [headers],
        body: rows,
        margin: {
          left: margin,
          right: margin,
        },
        theme: "grid",
        styles: {
          font: "helvetica",
          fontSize: 9,
          cellPadding: 4,
          overflow: "linebreak",
          valign: "top",
        },
        headStyles: {
          fontStyle: "bold",
          textColor: 255,
          fillColor: [35, 120, 185],
        },
        alternateRowStyles: {
          fillColor: [245, 247, 250],
        },
        columnStyles: {
          0: {
            cellWidth: contentWidth * 0.32,
          },
          1: {
            cellWidth: contentWidth * 0.68,
          },
        },
      });

      y = ((doc as any).lastAutoTable?.finalY ?? y) + 10;
    };

    const formatArray = (value: any) => {
      if (Array.isArray(value)) {
        return value.length ? value.join(", ") : "None detected";
      }

      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        return "Not available";
      }

      return String(value);
    };

    const cleanObjectValue = (value: any): string => {
      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        return "Not available";
      }

      if (Array.isArray(value)) {
        return value.length
          ? value.map((item) => cleanObjectValue(item)).join(", ")
          : "None detected";
      }

      if (typeof value === "object") {
        return Object.entries(value)
          .map(([key, val]) => `${key}: ${cleanObjectValue(val)}`)
          .join("\n");
      }

      const text = String(value);

      if (
        text.includes("<app.services.") ||
        text.includes("object at 0x")
      ) {
        return "Not available";
      }

      return text;
    };

    // ============================================================
    // COVER
    // ============================================================

    doc.setFont("helvetica", "bold");
    doc.setFontSize(26);
    doc.text("StackSense AI", margin, y);

    y += 14;

    doc.setFontSize(19);
    doc.text(
      `${repositoryName} Intelligence Report`,
      margin,
      y
    );

    y += 12;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.text(
      `Generated: ${new Date().toLocaleString()}`,
      margin,
      y
    );

    y += 7;

    doc.text(
      `Analysis ID: ${analysisId}`,
      margin,
      y
    );

    y += 16;

    doc.setDrawColor(40, 120, 200);
    doc.setLineWidth(1);
    doc.line(
      margin,
      y,
      pageWidth - margin,
      y
    );

    y += 14;

    // ============================================================
    // REPOSITORY INFORMATION
    // ============================================================

    sectionTitle("Repository Information");

    table(
      ["Property", "Value"],
      [
        ["Repository", repositoryName],
        ["GitHub URL", repositoryUrl],
        ["Files Analyzed", String(totalFiles)],
        ["Folders Analyzed", String(totalFolders)],
        [
          "Analysis Date",
          new Date().toLocaleDateString(),
        ],
      ]
    );

    // ============================================================
    // EXECUTIVE SUMMARY
    // ============================================================

    sectionTitle("Executive Summary");

    let overview =
      documentation.overview ||
      documentation.summary ||
      documentation.ai_summary?.summary ||
      "No executive summary available.";

    overview = String(overview)
      .replace(
        /follows Component-Based Architecture architecture/gi,
        "follows a Component-Based Architecture"
      )
      .replace(
        /follows ([A-Za-z -]+) architecture architecture/gi,
        "follows a $1 architecture"
      )
      .replace(
        /released under the Unknown license/gi,
        "has no recognized open-source license detected"
      )
      .replace(
        /released under an Unknown license/gi,
        "has no recognized open-source license detected"
      );

    paragraph(overview);

    // ============================================================
    // TECHNOLOGY STACK
    // ============================================================

    sectionTitle("Technology Stack");

    const techStack = documentation.technology_stack ?? {};

    const techRows = Object.entries(techStack)
      .filter(([, value]) => {
        return Array.isArray(value)
          ? value.length > 0
          : value !== undefined &&
              value !== null &&
              value !== "";
      })
      .map(([key, value]) => [
        key
          .replace(/_/g, " ")
          .replace(/\b\w/g, (char) => char.toUpperCase()),
        formatArray(value),
      ]);

    table(
      ["Category", "Technologies"],
      techRows
    );

    // ============================================================
    // ARCHITECTURE
    // ============================================================

    sectionTitle("Architecture");

    bulletList(
      Array.isArray(documentation.architecture)
        ? documentation.architecture
        : documentation.architecture
          ? [documentation.architecture]
          : []
    );

    // ============================================================
    // REPOSITORY FEATURES
    // ============================================================

    sectionTitle("Repository Features");

    bulletList(
      Array.isArray(documentation.features)
        ? documentation.features
        : []
    );

    // ============================================================
    // FOLDER STRUCTURE
    // ============================================================

    sectionTitle("Folder Structure");

    bulletList(
      Array.isArray(documentation.folders)
        ? documentation.folders
        : []
    );

    // ============================================================
    // CODE QUALITY
    // ============================================================

    sectionTitle("Code Quality");

    const quality = documentation.quality ?? {};

    const qualityRows: string[][] = [];

    if (quality.overall_score !== undefined) {
      qualityRows.push([
        "Overall Score",
        `${quality.overall_score}/100`,
      ]);
    }

    if (quality.grade) {
      qualityRows.push([
        "Grade",
        String(quality.grade),
      ]);
    }

    if (quality.breakdown) {
      Object.entries(quality.breakdown).forEach(
        ([category, value]: [string, any]) => {
          qualityRows.push([
            category,
            `${value?.score ?? "N/A"}/${value?.max_score ?? "N/A"}${
              value?.reason
                ? ` — ${value.reason}`
                : ""
            }`,
          ]);
        }
      );
    }

    table(
      ["Quality Metric", "Result"],
      qualityRows
    );

    if (quality.strengths?.length) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Strengths", margin, y);
      y += 7;

      bulletList(quality.strengths);
    }

    if (quality.improvements?.length) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Areas for Improvement", margin, y);
      y += 7;

      bulletList(quality.improvements);
    }

    // ============================================================
    // SECURITY
    // ============================================================

    // Keep the complete security assessment together.
    addPageIfNeeded(125);
    if (y > 30) {
      doc.addPage();
      y = 22;
    }

    sectionTitle("Security Assessment");

    const security = documentation.security ?? {};
    const securityRows: string[][] = [];

    const risk = security.risk ?? {};

    if (risk.level) {
      securityRows.push([
        "Risk Level",
        String(risk.level),
      ]);
    }

    if (risk.score !== undefined) {
      securityRows.push([
        "Risk Score",
        String(risk.score),
      ]);
    }

    if (security.policy) {
      securityRows.push([
        "Security Policy",
        security.policy.present
          ? "Present"
          : "Not configured",
      ]);
    }

    if (security.repository) {
      securityRows.push([
        "Gitignore",
        security.repository.gitignore
          ? "Present"
          : "Missing",
      ]);
    }

    if (security.automation) {
      securityRows.push([
        "Dependabot",
        security.automation.dependabot
          ? "Enabled"
          : "Not enabled",
      ]);

      securityRows.push([
        "CodeQL",
        security.automation.codeql
          ? "Enabled"
          : "Not enabled",
      ]);

      securityRows.push([
        "Secret Scanning",
        security.automation.secret_scanning
          ? "Enabled"
          : "Not enabled",
      ]);
    }

    table(
      ["Security Check", "Status"],
      securityRows
    );

    if (risk.summary) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Security Summary", margin, y);
      y += 7;

      paragraph(risk.summary);
    }

    if (Array.isArray(risk.issues) && risk.issues.length) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Detected Issues", margin, y);
      y += 7;

      bulletList(risk.issues);
    }

    // ============================================================
    // DOCKER
    // ============================================================

    sectionTitle("Docker");

    const docker = documentation.docker ?? {};
    const dockerFiles = Array.isArray(docker.files)
      ? docker.files
      : [];

    table(
      ["Docker Check", "Result"],
      [
        [
          "Docker Support",
          dockerFiles.length
            ? "Configured"
            : "Not configured",
        ],
        [
          "Docker Files",
          dockerFiles.length
            ? dockerFiles.join(", ")
            : "None detected",
        ],
      ]
    );

    // ============================================================
    // CI/CD
    // ============================================================

    sectionTitle("CI/CD");

    const cicd = documentation.cicd ?? {};
    const cicdFiles = Array.isArray(cicd.files)
      ? cicd.files
      : [];

    table(
      ["CI/CD Check", "Result"],
      [
        [
          "CI/CD Pipeline",
          cicdFiles.length
            ? "Configured"
            : "Not configured",
        ],
        [
          "Workflow Files",
          cicdFiles.length
            ? cicdFiles.join(", ")
            : "None detected",
        ],
      ]
    );

    // ============================================================
    // EVIDENCE
    // ============================================================

    sectionTitle("Evidence");

    const evidence = documentation.evidence ?? {};

    const evidenceRows: string[][] = Object.entries(evidence).map(
      ([technology, value]: [string, any]) => [
        technology,
        value?.found_in || "Not available",
        value?.matched || "Not available",
        value?.version || "Not available",
      ]
    );

    autoTable(doc, {
      startY: y,
      head: [["Technology", "Found In", "Matched", "Version"]],
      body: evidenceRows,
      margin: {
        left: margin,
        right: margin,
      },
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 9,
        cellPadding: 4,
        overflow: "linebreak",
        valign: "top",
      },
      headStyles: {
        fontStyle: "bold",
        textColor: 255,
        fillColor: [35, 120, 185],
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250],
      },
      columnStyles: {
        0: {
          cellWidth: contentWidth * 0.25,
        },
        1: {
          cellWidth: contentWidth * 0.25,
        },
        2: {
          cellWidth: contentWidth * 0.25,
        },
        3: {
          cellWidth: contentWidth * 0.25,
        },
      },
    });

    y = ((doc as any).lastAutoTable?.finalY ?? y) + 10;

    // ============================================================
    // RECOMMENDATIONS
    // ============================================================

    sectionTitle("Recommendations");

    bulletList(
      Array.isArray(documentation.recommendations)
        ? documentation.recommendations
        : []
    );

    // ============================================================
    // LICENSE
    // ============================================================

    sectionTitle("License");

    const license = documentation.license ?? {};

   table(
      ["Property", "Value"],
      [
        ["License", license.name || "Unknown"],
        ["Source", license.source || "Not available"],
        ["File", license.file || "Not available"],
      ]
    );

    // ============================================================
    // FOOTER
    // ============================================================

    const totalPages = doc.getNumberOfPages();

    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);

      doc.setTextColor(100, 100, 100);

      doc.text(
        `StackSense AI • Repository Intelligence Report • Page ${page} of ${totalPages}`,
        margin,
        pageHeight - 8
      );

      doc.setTextColor(0, 0, 0);
    }

    // ============================================================
    // DOWNLOAD
    // ============================================================

    const safeTitle = String(repositoryName)
      .replace(/[^a-z0-9-_]/gi, "_")
      .replace(/_+/g, "_");

    doc.save(
      `${safeTitle}-StackSense-AI-Report.pdf`
    );

  } catch (err) {
    console.error(
      "Documentation generation failed:",
      err
    );

    setError(
      "Failed to generate documentation."
    );
  } finally {
    setGeneratingDocs(false);
  }
};
if (loading) {
  return (
    <AppShell>
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin mb-5" />

        <h1 className="text-xl font-semibold">
          Loading dashboard...
        </h1>

        <p className="text-sm text-muted-foreground mt-2 max-w-md">
          StackSense AI is loading your repository intelligence.
        </p>
      </div>
    </AppShell>
  );
}

if (error) {
  return (
    <AppShell>
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-5">
          <Activity className="w-5 h-5 text-destructive" />
        </div>

        <h1 className="text-xl font-semibold">
          Unable to load dashboard
        </h1>

        <p className="text-sm text-muted-foreground mt-2 max-w-md">
          {error}
        </p>

        <Button
          variant="outline"
          className="mt-5"
          onClick={() => window.location.reload()}
        >
          Try again
        </Button>
      </div>
    </AppShell>
  );
}

return (
  <AppShell>
    <div className="space-y-8">
      <FadeIn className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {user?.name ?? "User"} 👋
          </h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Repository intelligence across your workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/chat">
            <Button variant="outline" className="h-11">
              <MessageSquare className="w-4 h-4 mr-1.5" />
              Open AI Chat
            </Button>
          </Link>

          <Link to="/analyze">
            <Button className="gradient-primary text-primary-foreground border-0 h-11">
              <Plus className="w-4 h-4 mr-1.5" />
              Analyze Repository
            </Button>
          </Link>
        </div>
      </FadeIn>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Repositories analyzed"
          value={dashboardData?.analyses?.length ?? 0}
          hint="Total completed analyses"
          icon={GitBranch}
          delay={0}
        />

        <StatCard
          label="Files analyzed"
          value={
            dashboardData?.analyses
              ?.reduce(
                (sum: number, a: any) =>
                  sum + (a.total_files ?? 0),
                0
              )
              .toLocaleString() ?? "0"
          }
          hint="Across analyzed repositories"
          icon={Sparkles}
          delay={0.05}
        />

        <StatCard
          label="Average repo score"
          value={
            dashboardData?.analyses?.length
              ? Math.round(
                  dashboardData.analyses.reduce(
                    (sum: number, a: any) =>
                      sum + (a.score ?? 0),
                    0
                  ) / dashboardData.analyses.length
                )
              : 0
          }
          hint="Across analyzed repositories"
          icon={Gauge}
          delay={0.1}
        />

        <StatCard
          label="Repositories secured"
          value={
            dashboardData?.analyses?.filter(
              (a: any) =>
                a.security?.risk?.level?.toLowerCase() === "low"
            ).length ?? 0
          }
          hint="Low-risk repositories"
          icon={ShieldCheck}
          delay={0.15}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard
          title="Repository quality scores"
          description="AI quality scores across analyzed repositories"
          className="lg:col-span-2"
        >
          <div className="h-64 w-full -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={realQualityTrend}
                margin={{
                  top: 8,
                  right: 8,
                  bottom: 0,
                  left: 0,
                }}
              >
                <defs>
                  <linearGradient
                    id="scoreFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#3B82F6"
                      stopOpacity={0.5}
                    />
                    <stop
                      offset="100%"
                      stopColor="#3B82F6"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.06)"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  stroke="rgba(255,255,255,0.4)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  domain={[0, 100]}
                  stroke="rgba(255,255,255,0.4)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={32}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={tooltipItemStyle}
                  labelStyle={tooltipLabelStyle}
                />

                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#scoreFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard
          title="Languages detected"
          description="Languages detected across analyzed repositories"
        >
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={realLanguageDistribution}
                  dataKey="value"
                  innerRadius={44}
                  outerRadius={70}
                  paddingAngle={3}
                  stroke="none"
                >
                  {realLanguageDistribution.map((l) => (
                    <Cell
                      key={l.name}
                      fill={l.color}
                    />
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
            {realLanguageDistribution.map((l) => (
              <li
                key={l.name}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: l.color }}
                  />
                  <span className="truncate">
                    {l.name}
                  </span>
                </span>

                <span className="text-muted-foreground tabular-nums">
                  {l.value}%
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard
          title="Technology breakdown"
          description="Technologies across analyzed repositories"
          className="lg:col-span-2"
        >
          <div className="h-56 w-full -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={realTechnologyBreakdown}
                margin={{
                  top: 8,
                  right: 8,
                  bottom: 0,
                  left: 0,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.06)"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={46}
                />

                <YAxis
                  stroke="rgba(255,255,255,0.4)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={28}
                  allowDecimals={false}
                />

                <Tooltip
                  cursor={{
                    fill: "var(--muted)",
                    fillOpacity: 0.5,
                  }}
                  contentStyle={tooltipStyle}
                  itemStyle={tooltipItemStyle}
                  labelStyle={tooltipLabelStyle}
                />

                <Bar
                  dataKey="count"
                  fill="#06B6D4"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard
          title="Recent activity"
          description="Latest events in your workspace"
        >
          <ol className="relative space-y-5 pl-5">
            <span
              className="absolute left-1 top-1 bottom-1 w-px bg-border"
              aria-hidden
            />

            {realActivityFeed.map((a: any) => (
              <li key={a.id} className="relative">
                <span
                  className="absolute -left-4.25 top-1.5 w-2 h-2 rounded-full bg-primary ring-4 ring-primary/10"
                  aria-hidden
                />

                <Link
                  to="/repository"
                  search={{
                    repoId: String(a.repositoryId),
                    tab: "overview",
                  }}
                  className="block rounded-lg -ml-2 pl-2 py-1 hover:bg-muted/40 transition-colors"
                >
                  <div className="text-sm font-medium">
                    {a.title}
                  </div>

                  <div className="text-xs text-muted-foreground">
                    {a.detail}
                  </div>

                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {a.when}
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </SectionCard>
      </div>

      {/* Documentation status message */}
      {documentationMessage && (
        <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          {documentationMessage}
        </div>
      )}
      {/* Documentation repository selector */}
{documentationDialogOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
    <div className="w-full max-w-lg rounded-2xl border border-border bg-card shadow-2xl">
      <div className="flex items-start justify-between gap-4 border-b border-border p-5">
        <div>
          <h2 className="text-lg font-semibold">
            Generate Documentation
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Select the analyzed repository you want documentation for.
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDocumentationDialogOpen(false);
            setSelectedDocumentationRepo(null);
          }}
        >
          ✕
        </Button>
      </div>

      <div className="max-h-[55vh] overflow-y-auto p-5 space-y-3">
        {(dashboardData?.analyses ?? []).map((analysis: any) => {
          const isSelected =
            selectedDocumentationRepo?.id === analysis.id;

          return (
            <button
              key={analysis.id}
              type="button"
              onClick={() => {
                setSelectedDocumentationRepo(analysis);
              }}
              className={`w-full rounded-xl border p-4 text-left transition-colors ${
                isSelected
                  ? "border-primary bg-primary/10"
                  : "border-border hover:bg-muted/40"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium truncate">
                    {analysis.repository ?? "Unknown Repository"}
                  </div>

                  <div className="text-xs text-muted-foreground mt-1">
                    {analysis.total_files ?? 0} files •{" "}
                    {analysis.total_folders ?? 0} folders
                  </div>
                </div>

                {isSelected && (
                  <div className="text-xs font-medium text-primary shrink-0">
                    Selected
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex justify-end gap-2 border-t border-border p-5">
        <Button
          variant="outline"
          onClick={() => {
            setDocumentationDialogOpen(false);
            setSelectedDocumentationRepo(null);
          }}
        >
          Cancel
        </Button>

        <Button
          disabled={!selectedDocumentationRepo || generatingDocs}
          onClick={() => {
            if (!selectedDocumentationRepo?.id) {
              return;
            }

            void handleGenerateDocsForRepo(
              selectedDocumentationRepo.id
            );
          }}
        >
          {generatingDocs
            ? "Generating..."
            : "Generate Documentation"}
        </Button>
      </div>
    </div>
  </div>
)}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Analyze a repository",
            desc: "Paste any GitHub URL to begin.",
            to: "/analyze" as const,
            icon: SearchIcon,
          },
          {
            title: "Ask the AI",
            desc: "Chat with an analyzed codebase.",
            to: "/chat" as const,
            icon: MessageSquare,
          },
          {
            title: "Review security",
            desc: "Risk level, policies & secrets.",
            to: "/repository" as const,
            search: {
              repoId: latestAnalysisId,
              tab: "security",
            },
            icon: ShieldCheck,
          },
          {
            title: "Generate docs",
            desc: "AI README & API reference.",
            to: "/repository" as const,
            icon: FileText,
            action: handleGenerateDocs,
          },
        ].map((a) => (
          <Link
            key={a.title}
            to={a.to}
            search={"search" in a ? a.search : undefined}
            onClick={(e) => {
              if ("action" in a && a.action) {
                e.preventDefault();
                void a.action();
              }
            }}
            className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <Panel hover className="p-5 h-full">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <a.icon className="w-4 h-4 text-primary" />
                </div>

                <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
              </div>

              <div className="font-medium text-sm">
                {a.title}
              </div>

              <div className="text-xs text-muted-foreground mt-1">
                {a.desc}
              </div>
            </Panel>
          </Link>
        ))}
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg sm:text-xl font-semibold">
            Recent analyses
          </h2>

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

            <Select
              value={risk}
              onValueChange={setRisk}
            >
              <SelectTrigger
                className="h-9 w-32.5"
                aria-label="Filter by risk"
              >
                <Filter className="w-3.5 h-3.5 mr-1" />
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">
                  All risk
                </SelectItem>
                <SelectItem value="low">
                  Low risk
                </SelectItem>
                <SelectItem value="medium">
                  Medium risk
                </SelectItem>
                <SelectItem value="high">
                  High risk
                </SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={sort}
              onValueChange={setSort}
            >
              <SelectTrigger
                className="h-9 w-32.5"
                aria-label="Sort analyses"
              >
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="score">
                  Top score
                </SelectItem>
                <SelectItem value="lowest-score">
                  Lowest score
                </SelectItem>
                <SelectItem value="files">
                  Largest
                </SelectItem>
                <SelectItem value="smallest">
                  Smallest
                </SelectItem>
                <SelectItem value="newest">
                  Newest
                </SelectItem>
                <SelectItem value="oldest">
                  Oldest
                </SelectItem>
                <SelectItem value="name">
                  Name A–Z
                </SelectItem>
                <SelectItem value="name-desc">
                  Name Z–A
                </SelectItem>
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
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setRisk("all");
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          </Panel>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {repos.map((r) => (
              <RepoCard
                key={r.id}
                repo={r}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  </AppShell>
);
}