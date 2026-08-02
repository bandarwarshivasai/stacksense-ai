import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Check, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/stacksense/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, AuthError } from "@/lib/auth";

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>): { token?: string } => ({
    token: typeof search.token === "string" ? search.token : undefined,
  }),
  head: () => ({ meta: [
    { title: "Set a new password — StackSense AI" },
    { name: "description", content: "Choose a new password for your StackSense AI account." },
    { property: "og:title", content: "Set a new password — StackSense AI" },
    { property: "og:description", content: "Choose a new password for your StackSense AI account." },
  ]}),
  component: ResetPassword,
});

function score(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

function ResetPassword() {
  const navigate = useNavigate();
  const { token } = Route.useSearch();
  const { resetPassword } = useAuth();
  const [tokenValue, setTokenValue] = useState(token ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const strength = useMemo(() => score(password), [password]);
  const strengthLabel = ["Too weak", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["bg-danger", "bg-danger", "bg-warning", "bg-accent", "bg-success"][strength];

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!tokenValue.trim()) e.token = "Paste the reset code from your email.";
    if (strength < 2) e.password = "Choose a stronger password.";
    if (password !== confirm) e.confirm = "Passwords do not match.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await resetPassword(tokenValue.trim(), password);
      setDone(true);
      toast.success("Password updated — you can sign in now");
      setTimeout(() => navigate({ to: "/login", replace: true }), 1200);
    } catch (err) {
      const message = err instanceof AuthError ? err.message : "Could not reset your password. Try again.";
      setErrors({ [err instanceof AuthError && err.field ? err.field : "form"]: message });
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)" }} />
      <div className="w-full max-w-md glass-strong rounded-3xl p-6 sm:p-8">
        <div className="mb-6 flex justify-center"><Link to="/" aria-label="Back to home"><Logo /></Link></div>

        {done ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-success/20 text-success flex items-center justify-center mb-4">
              <Check className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Password updated</h1>
            <p className="text-sm text-muted-foreground mt-2">Redirecting you to sign in…</p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-center tracking-tight">Set a new password</h1>
            <p className="text-sm text-muted-foreground text-center mt-1">
              Your new password must be different from previous ones.
            </p>
            <form className="mt-8 space-y-4" onSubmit={submit} noValidate>
              {errors.form && (
                <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                  {errors.form}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="rp-token">Reset code</Label>
                <Input
                  id="rp-token" value={tokenValue} onChange={(e) => setTokenValue(e.target.value)}
                  placeholder="Paste the code from your email"
                  aria-invalid={!!errors.token} className="h-11 bg-white/5 font-mono"
                />
                {errors.token && <p className="text-xs text-danger">{errors.token}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rp-pw">New password</Label>
                <div className="relative">
                  <Input
                    id="rp-pw" type={show ? "text" : "password"} autoComplete="new-password"
                    value={password} onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={!!errors.password} className="h-11 bg-white/5 pr-10"
                  />
                  <button
                    type="button" onClick={() => setShow((s) => !s)}
                    aria-label={show ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
                  >
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {password && (
                  <div>
                    <div className="flex gap-1 mt-1">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className={`h-1 flex-1 rounded-full ${i < strength ? strengthColor : "bg-white/10"}`} />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{strengthLabel}</p>
                  </div>
                )}
                {errors.password && <p className="text-xs text-danger">{errors.password}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rp-confirm">Confirm new password</Label>
                <Input
                  id="rp-confirm" type={show ? "text" : "password"} autoComplete="new-password"
                  value={confirm} onChange={(e) => setConfirm(e.target.value)}
                  aria-invalid={!!errors.confirm} className="h-11 bg-white/5"
                />
                {errors.confirm && <p className="text-xs text-danger">{errors.confirm}</p>}
              </div>
              <Button type="submit" disabled={loading} className="w-full h-11 gradient-primary text-primary-foreground border-0">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <KeyRound className="w-4 h-4 mr-2" />}
                {loading ? "Updating…" : "Update password"}
              </Button>
            </form>
          </>
        )}

        <Link to="/login" className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
        </Link>
      </div>
    </div>
  );
}
