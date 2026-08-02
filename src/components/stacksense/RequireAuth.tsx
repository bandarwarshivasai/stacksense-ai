import { useEffect } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Client-side route guard. Wraps every authenticated surface (see AppShell).
 * Swap `useAuth` for a real provider later without touching the pages.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.href });

  useEffect(() => {
    if (status === "unauthenticated") {
      navigate({ to: "/login", search: { redirect: pathname }, replace: true });
    }
  }, [status, navigate, pathname]);

  if (status !== "authenticated") {
    return (
      <div className="min-h-screen flex w-full overflow-x-hidden">
        <div className="hidden lg:flex w-64 shrink-0 flex-col gap-3 border-r border-border/60 p-4">
          <Skeleton className="h-9 w-40" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
        </div>
        <div className="flex-1 min-w-0">
          <div className="h-16 border-b border-border/60 flex items-center justify-between px-6">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
          <div className="p-4 sm:p-6 lg:p-8 space-y-4">
            <Skeleton className="h-10 w-64" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
