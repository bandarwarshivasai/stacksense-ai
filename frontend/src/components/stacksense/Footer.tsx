import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

const productLinks = [
  { label: "Features", to: "/", hash: "features" },
  { label: "Pricing", to: "/", hash: "pricing" },
  { label: "FAQ", to: "/", hash: "faq" },
  { label: "Dashboard", to: "/dashboard" },
] as const;
const companyLinks = [
  { label: "Analyze a repo", to: "/analyze" },
  { label: "AI Chat", to: "/chat" },
  { label: "Profile", to: "/profile" },
  { label: "Settings", to: "/settings" },
] as const;


export function Footer() {
  return (
    <footer className="border-t border-border/60 mt-20">
      <div className="mx-auto max-w-7xl px-6 py-12 grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2 space-y-3">
          <Logo />
          <p className="text-sm text-muted-foreground max-w-sm">
            AI-powered repository intelligence. Understand any GitHub codebase in minutes.
          </p>
        </div>
        <div>
          <h4 className="font-medium text-sm mb-3">Product</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {productLinks.map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  hash={"hash" in l ? l.hash : undefined}
                  className="hover:text-foreground transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-sm mb-3">Workspace</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {companyLinks.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="hover:text-foreground transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

      </div>
      <div className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} StackSense AI. Built with intelligence.
      </div>
    </footer>
  );
}
