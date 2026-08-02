import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Loader2, Mail, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/stacksense/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, AuthError } from "@/lib/auth";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [
    { title: "Reset your password — StackSense AI" },
    { name: "description", content: "Request a secure password reset link for your StackSense AI account." },
    { property: "og:title", content: "Forgot password — StackSense AI" },
    { property: "og:description", content: "Request a password reset link for StackSense AI." },
  ]}),
  component: ForgotPassword,
});

function ForgotPassword() {
  const navigate = useNavigate();
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { token } = await requestPasswordReset(email);
      setSent(token);
      toast.success("Reset link sent — check your inbox");
    } catch (err) {
      const message = err instanceof AuthError ? err.message : "Could not send the reset link. Try again.";
      setError(message);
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

        {sent ? (
          <div className="text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-success/20 text-success flex items-center justify-center mb-4">
              <MailCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
            <p className="text-sm text-muted-foreground mt-2">
              We sent a password reset link to <span className="text-foreground font-medium">{email}</span>.
              The link expires in 30 minutes.
            </p>
            <div className="mt-6 space-y-3">
              <Button
                className="w-full h-11 gradient-primary text-primary-foreground border-0"
                onClick={() => navigate({ to: "/reset-password", search: { token: sent } })}
              >
                Open reset link
              </Button>
              <Button variant="outline" className="w-full h-11" onClick={() => { setSent(null); }}>
                Use a different email
              </Button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-center tracking-tight">Forgot your password?</h1>
            <p className="text-sm text-muted-foreground text-center mt-1">
              Enter your account email and we'll send you a secure reset link.
            </p>
            <form className="mt-8 space-y-4" onSubmit={submit} noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="fp-email">Email</Label>
                <Input
                  id="fp-email" type="email" autoComplete="email" placeholder="you@company.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!error} className="h-11 bg-white/5"
                />
                {error && <p className="text-xs text-danger" role="alert">{error}</p>}
              </div>
              <Button type="submit" disabled={loading} className="w-full h-11 gradient-primary text-primary-foreground border-0">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />}
                {loading ? "Sending link…" : "Send reset link"}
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
