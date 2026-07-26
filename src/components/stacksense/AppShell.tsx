import { useState, type ReactNode } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Search, MessageSquare, User, Settings, GitBranch, Sparkles,
  Menu, LogOut, HelpCircle, Moon, Sun, BookMarked,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "./Logo";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/analyze", label: "Analyze", icon: Search },
  { to: "/repository", label: "Repository", icon: GitBranch },
  { to: "/chat", label: "AI Chat", icon: MessageSquare },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="p-4 space-y-1 flex-1">
      {nav.map(({ to, label, icon: Icon }) => {
        const active = pathname === to || (to !== "/dashboard" && pathname.startsWith(to));
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
              active
                ? "gradient-primary text-white shadow-lg shadow-primary/20"
                : "text-muted-foreground hover:text-foreground hover:bg-white/5"
            }`}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function ProBanner() {
  return (
    <div className="p-4 border-t border-border/60">
      <div className="glass rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-accent" />
          <span className="text-xs font-medium">Pro Plan</span>
        </div>
        <p className="text-xs text-muted-foreground mb-3">Unlimited repos & AI chats.</p>
        <button
          onClick={() => toast.success("You're already on Pro 🎉")}
          className="w-full text-xs py-1.5 rounded-md gradient-primary text-white font-medium hover:opacity-90 transition-opacity"
        >
          Upgrade
        </button>
      </div>
    </div>
  );
}

function UserMenu() {
  const navigate = useNavigate();
  const toggleTheme = () => {
    const el = document.documentElement;
    const isDark = el.classList.contains("dark");
    el.classList.toggle("dark", !isDark);
    try { localStorage.setItem("theme", !isDark ? "dark" : "light"); } catch {}
    toast(`${!isDark ? "Dark" : "Light"} mode enabled`);
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Open user menu"
          className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-semibold hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 transition"
        >
          JD
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 glass-strong">
        <DropdownMenuLabel className="flex items-center gap-3 py-3">
          <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-semibold">JD</div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">Jane Doe</div>
            <div className="text-xs text-muted-foreground truncate">jane@stacksense.ai</div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate({ to: "/profile" })}>
          <User className="w-4 h-4 mr-2" /> My Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/repository" })}>
          <BookMarked className="w-4 h-4 mr-2" /> My Repositories
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
          <Settings className="w-4 h-4 mr-2" /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={toggleTheme}>
          <Sun className="w-4 h-4 mr-2 dark:hidden" />
          <Moon className="w-4 h-4 mr-2 hidden dark:block" />
          Toggle Theme
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => toast("Help center coming soon")}>
          <HelpCircle className="w-4 h-4 mr-2" /> Help
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => { toast.success("Signed out"); navigate({ to: "/login" }); }}
          className="text-danger focus:text-danger"
        >
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentLabel = nav.find(n => pathname === n.to || (n.to !== "/dashboard" && pathname.startsWith(n.to)))?.label ?? "Overview";

  return (
    <div className="min-h-screen flex w-full">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-border/60 glass-strong">
        <div className="h-16 flex items-center px-6 border-b border-border/60">
          <Logo />
        </div>
        <NavLinks pathname={pathname} />
        <ProBanner />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border/60 glass-strong flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40 gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  aria-label="Open navigation menu"
                  className="lg:hidden w-9 h-9 rounded-lg glass flex items-center justify-center hover:border-primary/40 transition"
                >
                  <Menu className="w-4 h-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-72 glass-strong border-r border-border/60">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <div className="h-16 flex items-center px-6 border-b border-border/60"><Logo /></div>
                <NavLinks pathname={pathname} onNavigate={() => setMobileOpen(false)} />
                <ProBanner />
              </SheetContent>
            </Sheet>
            <div className="lg:hidden"><Logo /></div>
            <div className="hidden lg:block text-sm text-muted-foreground truncate">{currentLabel}</div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 glass rounded-lg px-3 py-1.5 text-xs text-muted-foreground">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              All systems operational
            </div>
            <UserMenu />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
