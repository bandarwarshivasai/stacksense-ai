import { Link } from "@tanstack/react-router";
import { Star, GitFork, Circle } from "lucide-react";
import type { Repo } from "@/lib/mock-data";

const langColor: Record<string, string> = {
  TypeScript: "#3B82F6", JavaScript: "#F59E0B", Python: "#22C55E", Go: "#06B6D4",
};

export function RepoCard({ repo }: { repo: Repo }) {
  return (
    <Link to="/repository" className="group block">
      <div className="glass rounded-2xl p-5 hover:border-primary/40 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/10 h-full">
        <div className="flex items-start justify-between mb-3">
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">{repo.owner}</div>
            <div className="font-semibold truncate group-hover:text-primary transition-colors">
              {repo.name}
            </div>
          </div>
          <HealthBadge score={repo.health} />
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 min-h-[40px]">
          {repo.description}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Circle className="w-2.5 h-2.5 fill-current" style={{ color: langColor[repo.language] ?? "#888" }} />
            {repo.language}
          </span>
          <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5" />{(repo.stars/1000).toFixed(1)}k</span>
          <span className="flex items-center gap-1"><GitFork className="w-3.5 h-3.5" />{(repo.forks/1000).toFixed(1)}k</span>
          <span className="ml-auto">{repo.updatedAt}</span>
        </div>
      </div>
    </Link>
  );
}

function HealthBadge({ score }: { score: number }) {
  const color = score >= 90 ? "text-success bg-success/10" : score >= 75 ? "text-accent bg-accent/10" : "text-warning bg-warning/10";
  return <span className={`text-xs font-semibold px-2 py-1 rounded-md ${color}`}>{score}</span>;
}
