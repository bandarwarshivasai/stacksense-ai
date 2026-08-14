import { Link } from "@tanstack/react-router";
import { Boxes, FileCode, Clock, ShieldCheck, Container, Workflow } from "lucide-react";
import type { AnalyzedRepo } from "@/lib/analysis-data";
import { Panel, Chip, ScoreBadge, RiskBadge } from "./ui-kit";

export function RepoCard({ repo }: { repo: AnalyzedRepo }) {
  return (
    <Link
      to="/repository"
      search={{ repoId: repo.id }}
      className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
      aria-label={`Open analysis for ${repo.path}`}
    >
      <Panel hover className="p-5 h-full flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground truncate">{repo.owner}</div>
            <div className="font-semibold truncate group-hover:text-primary transition-colors">{repo.name}</div>
          </div>
          <ScoreBadge score={repo.score} grade={repo.grade} />
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{repo.summary}</p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          <Chip><Boxes className="w-3 h-3" />{repo.architecture}</Chip>
          {repo.languages.slice(0, 2).map((l) => (
            <Chip key={l}>{l}</Chip>
          ))}
          {repo.stack.length > 0 && <Chip>+{repo.stack.length} tools</Chip>}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <RiskBadge risk={repo.risk} />
          <span className="flex items-center gap-1"><FileCode className="w-3.5 h-3.5" />{repo.files.toLocaleString()} files</span>
          {repo.hasDocker && <span className="flex items-center gap-1" title="Docker detected"><Container className="w-3.5 h-3.5" />Docker</span>}
          {repo.hasCI && <span className="flex items-center gap-1" title="CI/CD detected"><Workflow className="w-3.5 h-3.5" />CI</span>}
          <span className="ml-auto flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{repo.analyzedAt}</span>
        </div>
      </Panel>
    </Link>
  );
}

export function RepoCardIcon() {
  return <ShieldCheck className="w-4 h-4" />;
}
