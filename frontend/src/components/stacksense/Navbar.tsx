import { Link, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";

const links = [
  { to: "/" as const, label: "Home" },
  { to: "/dashboard" as const, label: "Dashboard" },
  { to: "/analyze" as const, label: "Analyze" },
  { to: "/chat" as const, label: "AI Chat" },
];

export function Navbar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass-strong border-b border-border/60">
        <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden md:flex items-center gap-6 text-sm">
              {links.map((l) => {
                const active = pathname === l.to;
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`transition-colors ${active ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="gradient-primary text-white border-0 hover:opacity-90">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
