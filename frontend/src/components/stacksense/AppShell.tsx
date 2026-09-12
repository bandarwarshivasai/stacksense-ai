import { useEffect, useState, type ReactNode } from "react";
import { getDashboardData } from "@/api/repository";
import { supabase } from "@/lib/supabase";
import {
  Link,
  useRouterState,
  useNavigate,
} from "@tanstack/react-router";

import {
  LayoutDashboard,
  Search,
  MessageSquare,
  User,
  Settings,
  GitBranch,
  Sparkles,
  Menu,
  LogOut,
  HelpCircle,
  Moon,
  Sun,
  BookMarked,
  Bell,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  FileText,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";
import { Logo } from "./Logo";

import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";

import { Input } from "@/components/ui/input";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { RequireAuth } from "./RequireAuth";

const nav = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/analyze",
    label: "Analyze",
    icon: Search,
  },
  {
    to: "/repository",
    label: "Repository",
    icon: GitBranch,
  },
  {
    to: "/chat",
    label: "AI Chat",
    icon: MessageSquare,
  },
  {
    to: "/profile",
    label: "Profile",
    icon: User,
  },
  {
    to: "/settings",
    label: "Settings",
    icon: Settings,
  },
] as const;

function isActivePath(
  pathname: string,
  to: string
) {
  return (
    pathname === to ||
    (to !== "/dashboard" &&
      pathname.startsWith(to))
  );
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
    <nav
      className="p-3 space-y-1 flex-1"
      aria-label="Main navigation"
    >
      {nav.map(
        ({
          to,
          label,
          icon: Icon,
        }) => {
          const active = isActivePath(
            pathname,
            to
          );

          return (
            <Link
              key={to}
              to={to}
              onClick={onNavigate}
              title={
                collapsed
                  ? label
                  : undefined
              }
              className={cn(
                "flex items-center gap-3 rounded-xl text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                collapsed
                  ? "justify-center px-2 py-2.5"
                  : "px-3 py-2.5",
                active
                  ? "gradient-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
              aria-current={
                active
                  ? "page"
                  : undefined
              }
            >
              <Icon className="w-4 h-4 shrink-0" />

              {!collapsed && (
                <span className="truncate">
                  {label}
                </span>
              )}
            </Link>
          );
        }
      )}
    </nav>
  );
}

function ProBanner() {
  return (
    <div className="p-3 border-t border-border/60">
      <div className="glass rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-accent" />

          <span className="text-xs font-medium">
            Pro Plan
          </span>
        </div>

        <p className="text-xs text-muted-foreground mb-3">
          Unlimited repositories & AI queries.
        </p>

        <button
          onClick={() =>
            toast.success(
              "You're already on Pro 🎉"
            )
          }
          className="w-full text-xs py-1.5 rounded-md gradient-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          Manage plan
        </button>
      </div>
    </div>
  );
}

function NotificationsMenu() {
  const navigate = useNavigate();

  const [notifications, setNotifications] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    let mounted = true;

    const loadNotifications =
      async () => {
        try {
          const data =
            await getDashboardData();

          if (!mounted) return;

          const analyses =
            Array.isArray(data)
              ? data
              : data?.analyses ??
                data?.history ??
                data?.repositories ??
                [];

          const realNotifications =
            analyses
              .slice()
              .sort(
                (
                  a: any,
                  b: any
                ) =>
                  new Date(
                    b.analyzed_at ?? 0
                  ).getTime() -
                  new Date(
                    a.analyzed_at ?? 0
                  ).getTime()
              )
              .slice(0, 10)
              .map(
                (
                  analysis: any
                ) => {
                  const repository =
                    analysis.repository ??
                    "Repository";

                  const score =
                    analysis.score ??
                    0;

                  const grade =
                    analysis.grade ??
                    "Unknown";

                  const security =
                    analysis.security ??
                    {};

                  const risk =
                    security.risk ??
                    security.risk_level ??
                    security.overall_risk ??
                    "Unknown";

                  const hasSecurityRisk =
                    typeof risk ===
                      "string" &&
                    [
                      "high",
                      "critical",
                      "severe",
                    ].includes(
                      risk.toLowerCase()
                    );

                  return {
                    id:
                      analysis.id ??
                      `${repository}-${analysis.analyzed_at}`,

                    icon:
                      hasSecurityRisk
                        ? ShieldCheck
                        : Sparkles,

                    title:
                      hasSecurityRisk
                        ? "Security issue detected"
                        : "Analysis complete",

                    detail:
                      hasSecurityRisk
                        ? `${repository} — ${risk} security risk`
                        : `${repository} scored ${score} (${grade})`,

                    analyzedAt:
                      analysis.analyzed_at ??
                      null,

                    read: false,
                  };
                }
              );

          setNotifications(
            realNotifications
          );
        } catch (error) {
          console.error(
            "Failed to load notifications:",
            error
          );

          if (mounted) {
            setNotifications([]);
          }
        } finally {
          if (mounted) {
            setLoading(false);
          }
        }
      };

    void loadNotifications();

    return () => {
      mounted = false;
    };
  }, []);

  const unreadCount =
    notifications.filter(
      (notification) =>
        !notification.read
    ).length;

  const formatTime = (
    value: string | null
  ) => {
    if (!value) return "";

    const date = new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "";
    }

    const seconds = Math.floor(
      (Date.now() -
        date.getTime()) /
        1000
    );

    if (seconds < 60) {
      return "just now";
    }

    const minutes = Math.floor(
      seconds / 60
    );

    if (minutes < 60) {
      return `${minutes}m ago`;
    }

    const hours = Math.floor(
      minutes / 60
    );

    if (hours < 24) {
      return `${hours}h ago`;
    }

    const days = Math.floor(
      hours / 24
    );

    return `${days}d ago`;
  };

  const markAsRead = (
    id: string
  ) => {
    setNotifications(
      (current) =>
        current.map(
          (notification) =>
            notification.id === id
              ? {
                  ...notification,
                  read: true,
                }
              : notification
        )
    );
  };

  const markAllAsRead = () => {
    setNotifications(
      (current) =>
        current.map(
          (notification) => ({
            ...notification,
            read: true,
          })
        )
    );

    toast.success(
      "All notifications marked as read"
    );
  };

  const openNotification = (
    notification: any
  ) => {
    markAsRead(
      notification.id
    );

    navigate({
      to: "/repository",
      search: {
        repoId:
          notification.id,
        tab: undefined,
      },
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        asChild
      >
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
            <span>
              Notifications
            </span>

            {unreadCount > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                {unreadCount} new
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              className="text-xs text-primary hover:underline"
              onClick={
                markAllAsRead
              }
            >
              Mark all read
            </button>
          )}
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {loading ? (
          <div className="py-8 text-center">
            <Loader2 className="w-5 h-5 mx-auto mb-2 animate-spin text-muted-foreground" />

            <p className="text-xs text-muted-foreground">
              Loading notifications...
            </p>
          </div>
        ) : notifications.length ===
          0 ? (
          <div className="py-8 text-center">
            <Bell className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />

            <p className="text-sm font-medium">
              No notifications
            </p>

            <p className="text-xs text-muted-foreground mt-1">
              Analyze a repository to see activity here.
            </p>
          </div>
        ) : (
          notifications.map(
            (notification) => {
              const Icon =
                notification.icon;

              return (
                <DropdownMenuItem
                  key={
                    notification.id
                  }
                  onClick={() =>
                    openNotification(
                      notification
                    )
                  }
                  className={cn(
                    "items-start gap-3 py-3 cursor-pointer",
                    !notification.read &&
                      "bg-primary/5"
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
                        {
                          notification.title
                        }
                      </div>

                      {!notification.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground line-clamp-2">
                      {
                        notification.detail
                      }
                    </div>

                    <div className="text-[11px] text-muted-foreground mt-1">
                      {formatTime(
                        notification.analyzedAt
                      )}
                    </div>
                  </div>
                </DropdownMenuItem>
              );
            }
          )
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserMenu() {
  const navigate =
    useNavigate();

  const {
    user,
    signOut,
  } = useAuth();

  const {
    resolvedTheme,
    toggleTheme,
  } = useTheme();

  const [
    signingOut,
    setSigningOut,
  ] = useState(false);

  const initials =
    user?.initials ?? "SS";

  const onSignOut =
    async () => {
      setSigningOut(true);

      try {
        await signOut();

        toast.success(
          "Signed out"
        );

        navigate({
          to: "/login",
          replace: true,
        });
      } finally {
        setSigningOut(false);
      }
    };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        asChild
      >
        <button
          aria-label="Open user menu"
          className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-semibold hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 transition"
        >
          {initials}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-64 glass-strong"
      >
        <DropdownMenuLabel className="flex items-center gap-3 py-3">
          <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-semibold">
            {initials}
          </div>

          <div className="min-w-0">
            <div className="text-sm font-medium truncate">
              {user?.name ??
                "StackSense user"}
            </div>

            <div className="text-xs text-muted-foreground truncate">
              {user?.email ?? ""}
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={() =>
            navigate({
              to: "/profile",
            })
          }
        >
          <User className="w-4 h-4 mr-2" />
          My Profile
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() =>
            navigate({
              to: "/dashboard",
            })
          }
        >
          <BookMarked className="w-4 h-4 mr-2" />
          Repository history
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() =>
            navigate({
              to: "/settings",
            })
          }
        >
          <Settings className="w-4 h-4 mr-2" />
          Settings
        </DropdownMenuItem>

        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            toggleTheme();
          }}
        >
          {resolvedTheme ===
          "dark" ? (
            <Sun className="w-4 h-4 mr-2" />
          ) : (
            <Moon className="w-4 h-4 mr-2" />
          )}

          Switch to{" "}
          {resolvedTheme ===
          "dark"
            ? "light"
            : "dark"}{" "}
          mode
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() =>
            navigate({
              to: "/",
              hash: "faq",
            })
          }
        >
          <HelpCircle className="w-4 h-4 mr-2" />
          Help & FAQ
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
          <LogOut className="w-4 h-4 mr-2" />

          {signingOut
            ? "Signing out…"
            : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Breadcrumbs({
  pathname,
}: {
  pathname: string;
}) {
  const current =
    nav.find((n) =>
      isActivePath(
        pathname,
        n.to
      )
    );

  return (
    <nav
      aria-label="Breadcrumb"
      className="hidden md:flex items-center gap-1.5 text-sm min-w-0"
    >
      <Link
        to="/"
        className="text-muted-foreground hover:text-foreground transition-colors"
      >
        StackSense
      </Link>

      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />

      <span className="font-medium truncate">
        {current?.label ??
          "Overview"}
      </span>
    </nav>
  );
}

export function AppShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireAuth>
      <AppShellLayout>
        {children}
      </AppShellLayout>
    </RequireAuth>
  );
}

function AppShellLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname =
    useRouterState({
      select: (s) =>
        s.location.pathname,
    });

  const [
    mobileOpen,
    setMobileOpen,
  ] = useState(false);

  const [
    collapsed,
    setCollapsed,
  ] = useState(false);

  const [
    query,
    setQuery,
  ] = useState("");
  const [backendOnline, setBackendOnline] = useState(true);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  const navigate =
    useNavigate();
 useEffect(() => {
  let mounted = true;

  const checkBackend = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        if (mounted) {
          setBackendOnline(false);
        }

        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/dashboard/`,
        {
          method: "GET",
          headers: {
            Authorization:
              `Bearer ${session.access_token}`,
          },
        }
      );

      if (mounted) {
        setBackendOnline(response.ok);
      }
    } catch {
      if (mounted) {
        setBackendOnline(false);
      }
    }
  };

  void checkBackend();

  const interval = window.setInterval(
    checkBackend,
    30000
  );

  return () => {
    mounted = false;
    window.clearInterval(interval);
  };
}, []);
  useEffect(() => {
    try {
      setCollapsed(
        localStorage.getItem(
          "stacksense.sidebar"
        ) === "collapsed"
      );
    } catch {
      // storage unavailable
    }
  }, []);

  const toggleCollapsed =
    () =>
      setCollapsed((c) => {
        const next = !c;

        try {
          localStorage.setItem(
            "stacksense.sidebar",
            next
              ? "collapsed"
              : "expanded"
          );
        } catch {
          // ignore
        }

        return next;
      });

  const onSearch = async (
  e: React.FormEvent
) => {
  e.preventDefault();

  const q = query.trim().toLowerCase();

  if (!q) {
    setSearchOpen(false);
    return;
  }

  try {
    setSearchLoading(true);
    setSearchOpen(true);

    const data = await getDashboardData();

    const analyses = Array.isArray(data)
      ? data
      : data?.analyses ?? [];

    const matches = analyses
      .filter((analysis: any) => {
        const repository = String(
          analysis.repository ?? ""
        ).toLowerCase();

        const url = String(
          analysis.url ?? ""
        ).toLowerCase();

        return (
          repository.includes(q) ||
          url.includes(q)
        );
      })
      .slice(0, 8);

    setSearchResults(matches);
  } catch (error) {
    console.error(
      "Repository search failed:",
      error
    );

    toast.error(
      "Failed to search repositories"
    );

    setSearchResults([]);
  } finally {
    setSearchLoading(false);
  }
};
  return (
    <div className="min-h-screen flex w-full overflow-x-hidden">
      <aside
        className={cn(
          "hidden lg:flex shrink-0 flex-col border-r border-border/60 glass-strong transition-[width] duration-300",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div
          className={cn(
            "h-16 flex items-center border-b border-border/60",
            collapsed
              ? "justify-center px-2"
              : "px-5"
          )}
        >
          {collapsed ? (
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground font-bold">
              S
            </div>
          ) : (
            <Logo />
          )}
        </div>

        <NavLinks
          pathname={pathname}
          collapsed={collapsed}
        />

        {!collapsed && (
          <ProBanner />
        )}

        <div className="p-3 border-t border-border/60">
          <button
            onClick={
              toggleCollapsed
            }
            aria-label={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            className="w-full h-9 rounded-lg glass flex items-center justify-center gap-2 text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4" />
                Collapse
              </>
            )}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border/60 glass-strong flex items-center justify-between px-3 sm:px-6 sticky top-0 z-40 gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Sheet
              open={mobileOpen}
              onOpenChange={
                setMobileOpen
              }
            >
              <SheetTrigger
                asChild
              >
                <button
                  aria-label="Open navigation menu"
                  className="lg:hidden w-9 h-9 rounded-lg glass flex items-center justify-center hover:border-primary/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <Menu className="w-4 h-4" />
                </button>
              </SheetTrigger>

              <SheetContent
                side="left"
                className="p-0 w-72 glass-strong border-r border-border/60 flex flex-col"
              >
                <SheetTitle className="sr-only">
                  Navigation
                </SheetTitle>

                <div className="h-16 flex items-center px-5 border-b border-border/60">
                  <Logo />
                </div>

                <NavLinks
                  pathname={
                    pathname
                  }
                  onNavigate={() =>
                    setMobileOpen(
                      false
                    )
                  }
                />

                <ProBanner />
              </SheetContent>
            </Sheet>

            <div className="lg:hidden">
              <Logo />
            </div>

            <Breadcrumbs
              pathname={
                pathname
              }
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:block relative">
  <form
    onSubmit={onSearch}
    className="relative"
  >
    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />

    <Input
      aria-label="Search repositories"
      placeholder="Search repositories…"
      value={query}
      onChange={(e) => {
        setQuery(e.target.value);

        if (!e.target.value.trim()) {
          setSearchOpen(false);
          setSearchResults([]);
        }
      }}
      onFocus={() => {
        if (query.trim()) {
          setSearchOpen(true);
        }
      }}
      className="h-9 w-44 lg:w-64 pl-9 bg-white/5 border-border"
    />
  </form>

              {searchOpen && (
                <div className="absolute top-11 right-0 w-80 glass-strong rounded-xl border border-border/60 shadow-xl z-50 overflow-hidden">
                  {searchLoading ? (
                    <div className="p-4 flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Searching repositories...
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="p-4 text-center">
                      <Search className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />

                      <p className="text-sm font-medium">
                        No repositories found
                      </p>

                      <p className="text-xs text-muted-foreground mt-1">
                        Try another repository name.
                      </p>
                    </div>
                  ) : (
                    <div className="py-1">
                      {searchResults.map(
                        (analysis: any) => (
                          <button
                            key={analysis.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              setQuery("");

                              navigate({
                                to: "/repository",
                                search: {
                                  repoId: String(
                                    analysis.id
                                  ),
                                  tab: "overview",
                                },
                              });
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                <GitBranch className="w-4 h-4 text-primary" />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-medium truncate">
                                  {analysis.repository ??
                                    "Unknown repository"}
                                </div>

                                <div className="text-xs text-muted-foreground">
                                  Score:{" "}
                                  {analysis.score ?? 0}{" "}
                                  ·{" "}
                                  {analysis.grade ??
                                    "Unknown"}
                                </div>
                              </div>

                              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                            </div>
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="hidden xl:flex items-center gap-2 glass rounded-lg px-3 py-1.5 text-xs text-muted-foreground">
            <span
              className={cn(
                "w-2 h-2 rounded-full animate-pulse",
                backendOnline
                  ? "bg-success"
                  : "bg-danger"
              )}
            />

            {backendOnline
              ? "All systems operational"
              : "Backend unavailable"}
          </div>

            <NotificationsMenu />

            <UserMenu />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}