import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Search, MessageSquare, User, Settings, GitBranch, Sparkles,
  Menu, LogOut, HelpCircle, Moon, Sun, BookMarked, Bell, ChevronRight,
  PanelLeftClose, PanelLeftOpen, ShieldCheck, FileText,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "./Logo";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { RequireAuth } from "./RequireAuth";


const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/analyze", label: "Analyze", icon: Search },
  { to: "/repository", label: "Repository", icon: GitBranch },
  { to: "/chat", label: "AI Chat", icon: MessageSquare },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

const notifications = [
  { id: "n1", icon: ShieldCheck, title: "Security scan finished", detail: "vercel/next.js — 0 secrets found", when: "12m" },
  { id: "n2", icon: Sparkles, title: "Analysis complete", detail: "supabase/supabase scored 88 (A)", when: "5h" },
  { id: "n3", icon: FileText, title: "Docs generated", detail: "API reference ready for linear/linear", when: "2d" },
];

function isActivePath(pathname: string, to: string) {
  return pathname === to || (to !== "/dashboard" && pathname.startsWith(to));
}

function NavLinks({
  pathname,
  collapsed,
  onNavigate,
}: {
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav className="p-3 space-y-1 flex-1" aria-label="Main navigation">
      {nav.map(({ to, label, icon: Icon }) => {
        const active = isActivePath(pathname, to);
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
              collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
              active
                ? "gradient-primary text-primary-foreground shadow-lg shadow-primary/20"
                : "text-muted-foreground hover:text-foreground hover:bg-white/5",
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function ProBanner() {
  return (
    <div className="p-3 border-t border-border/60">
      <div className="glass rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-accent" />
          <span className="text-xs font-medium">Pro Plan</span>
        </div>
        <p className="text-xs text-muted-foreground mb-3">Unlimited repositories & AI queries.</p>
        <button
          onClick={() => toast.success("You're already on Pro 🎉")}
          className="w-full text-xs py-1.5 rounded-md gradient-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          Manage plan
        </button>
      </div>
    </div>
  );
}

function NotificationsMenu() {
  const [notifications, setNotifications] = useState([
    {
      id: "n1",
      icon: ShieldCheck,
      title: "Security scan finished",
      detail: "vercel/next.js — 0 secrets found",
      when: "12m",
      read: false,
    },
    {
      id: "n2",
      icon: Sparkles,
      title: "Analysis complete",
      detail: "supabase/supabase scored 88 (A)",
      when: "5h",
      read: false,
    },
    {
      id: "n3",
      icon: FileText,
      title: "Docs generated",
      detail: "linear/linear API reference is ready",
      when: "2d",
      read: true,
    },
  ]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const markAsRead = (id: string) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );

    toast.success("All notifications marked as read");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={
            unreadCount > 0
              ? `Open notifications, ${unreadCount} unread`
              : "Open notifications"
          }
          className="relative w-9 h-9 rounded-lg glass flex items-center justify-center hover:border-primary/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <Bell className="w-4 h-4" />

          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent" />
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 glass-strong"
      >
        <DropdownMenuLabel className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>Notifications</span>

            {unreadCount > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                {unreadCount} new
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              className="text-xs text-primary hover:underline"
              onClick={markAllAsRead}
            >
              Mark all read
            </button>
          )}
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {notifications.length === 0 ? (
          <div className="py-8 text-center">
            <Bell className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium">
              No notifications
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              You're all caught up.
            </p>
          </div>
        ) : (
          notifications.map((notification) => {
            const Icon = notification.icon;

            return (
              <DropdownMenuItem
                key={notification.id}
                onClick={() => markAsRead(notification.id)}
                className={cn(
                  "items-start gap-3 py-3 cursor-pointer",
                  !notification.read && "bg-primary/5"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                    notification.read
                      ? "bg-muted"
                      : "bg-primary/10"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4",
                      notification.read
                        ? "text-muted-foreground"
                        : "text-primary"
                    )}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-medium truncate">
                      {notification.title}
                    </div>

                    {!notification.read && (
                      <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    )}
                  </div>

                  <div className="text-xs text-muted-foreground line-clamp-2">
                    {notification.detail}
                  </div>

                  <div className="text-[11px] text-muted-foreground mt-1">
                    {notification.when} ago
                  </div>
                </div>
              </DropdownMenuItem>
            );
          })
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserMenu() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [signingOut, setSigningOut] = useState(false);

  const initials = user?.initials ?? "SS";

  const onSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      toast.success("Signed out");
      navigate({ to: "/login", replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Open user menu"
          className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-semibold hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 transition"
        >
          {initials}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 glass-strong">
        <DropdownMenuLabel className="flex items-center gap-3 py-3">
          <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-semibold">{initials}</div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{user?.name ?? "StackSense user"}</div>
            <div className="text-xs text-muted-foreground truncate">{user?.email ?? ""}</div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate({ to: "/profile" })}>
          <User className="w-4 h-4 mr-2" /> My Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/repository" })}>
          <BookMarked className="w-4 h-4 mr-2" /> Repository analysis
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
          <Settings className="w-4 h-4 mr-2" /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            toggleTheme();
          }}
        >
          {resolvedTheme === "dark" ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
          Switch to {resolvedTheme === "dark" ? "light" : "dark"} mode
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: "/", hash: "faq" })}>
          <HelpCircle className="w-4 h-4 mr-2" /> Help & FAQ
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={signingOut}
          onSelect={(e) => {
            e.preventDefault();
            void onSignOut();
          }}
          className="text-danger focus:text-danger"
        >
          <LogOut className="w-4 h-4 mr-2" /> {signingOut ? "Signing out…" : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


function Breadcrumbs({ pathname }: { pathname: string }) {
  const current = nav.find((n) => isActivePath(pathname, n.to));
  return (
    <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-sm min-w-0">
      <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">StackSense</Link>
      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
      <span className="font-medium truncate">{current?.label ?? "Overview"}</span>
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <AppShellLayout>{children}</AppShellLayout>
    </RequireAuth>
  );
}

function AppShellLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("stacksense.sidebar") === "collapsed");
    } catch { /* storage unavailable */ }
  }, []);

  const toggleCollapsed = () =>
    setCollapsed((c) => {
      const next = !c;
      try { localStorage.setItem("stacksense.sidebar", next ? "collapsed" : "expanded"); } catch { /* ignore */ }
      return next;
    });

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      toast("Type a repository name or URL to analyze");
      return;
    }
    setQuery("");
    navigate({ to: "/analyze", search: { repo: q } });
  };


  return (
    <div className="min-h-screen flex w-full overflow-x-hidden">
      <aside
        className={cn(
          "hidden lg:flex shrink-0 flex-col border-r border-border/60 glass-strong transition-[width] duration-300",
          collapsed ? "w-[76px]" : "w-64",
        )}
      >
        <div className={cn("h-16 flex items-center border-b border-border/60", collapsed ? "justify-center px-2" : "px-5")}>
          {collapsed ? (
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground font-bold">S</div>
          ) : (
            <Logo />
          )}
        </div>
        <NavLinks pathname={pathname} collapsed={collapsed} />
        {!collapsed && <ProBanner />}
        <div className="p-3 border-t border-border/60">
          <button
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-full h-9 rounded-lg glass flex items-center justify-center gap-2 text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <><PanelLeftClose className="w-4 h-4" /> Collapse</>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border/60 glass-strong flex items-center justify-between px-3 sm:px-6 sticky top-0 z-40 gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  aria-label="Open navigation menu"
                  className="lg:hidden w-9 h-9 rounded-lg glass flex items-center justify-center hover:border-primary/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <Menu className="w-4 h-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-72 glass-strong border-r border-border/60 flex flex-col">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <div className="h-16 flex items-center px-5 border-b border-border/60"><Logo /></div>
                <NavLinks pathname={pathname} onNavigate={() => setMobileOpen(false)} />
                <ProBanner />
              </SheetContent>
            </Sheet>
            <div className="lg:hidden"><Logo /></div>
            <Breadcrumbs pathname={pathname} />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <form
              className="hidden md:block relative"
              onSubmit={onSearch}
            >
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search repositories"
                placeholder="Search repositories…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-9 w-44 lg:w-64 pl-9 bg-white/5 border-border"
              />
            </form>
            <div className="hidden xl:flex items-center gap-2 glass rounded-lg px-3 py-1.5 text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              All systems operational
            </div>
            <NotificationsMenu />
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">{children}</main>
      </div>
    </div>
  );
}
