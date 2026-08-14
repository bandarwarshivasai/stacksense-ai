import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Check, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/stacksense/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth, AuthError } from "@/lib/auth";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [
    { title: "Create your account — StackSense AI" },
    { name: "description", content: "Create your StackSense AI account and start analyzing repositories." },
    { property: "og:title", content: "Create account — StackSense AI" },
    { property: "og:description", content: "Sign up for StackSense AI." },
  ]}),
  component: Register,
});

function scorePassword(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s; // 0..4
}

function Register() {
  const navigate = useNavigate();
  const { signUp, status } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const strength = useMemo(() => scorePassword(password), [password]);
  const strengthLabel = ["Too weak", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["bg-danger", "bg-danger", "bg-warning", "bg-accent", "bg-success"][strength];

  useEffect(() => {
    if (status === "authenticated" && !done && !loading) navigate({ to: "/dashboard", replace: true });
  }, [status, done, loading, navigate]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email address.";
    if (strength < 2) e.password = "Choose a stronger password (8+ chars, mixed case or numbers).";
    if (password !== confirm) e.confirm = "Passwords do not match.";
    if (!terms) e.terms = "Please accept the terms to continue.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await signUp(name, email, password);
      setDone(true);
      toast.success("Account created!");
      setTimeout(() => navigate({ to: "/dashboard", replace: true }), 1000);
    } catch (err) {
      const message = err instanceof AuthError ? err.message : "Could not create your account. Please try again.";
      setErrors(err instanceof AuthError && err.field ? { [err.field]: message } : { form: message });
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
          <div className="text-center py-6">
            <div className="w-14 h-14 mx-auto rounded-full bg-success/20 text-success flex items-center justify-center mb-4">
              <Check className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Welcome to StackSense</h1>
            <p className="text-sm text-muted-foreground mt-2">Redirecting to your dashboard…</p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-center tracking-tight">Create your account</h1>
            <p className="text-sm text-muted-foreground text-center mt-1">Start analyzing repositories in 30 seconds.</p>

            <form className="mt-8 space-y-4" onSubmit={onSubmit} noValidate>
              {errors.form && (
                <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                  {errors.form}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" autoComplete="name" placeholder="Jane Doe" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} className="h-11 bg-white/5" />
                {errors.name && <p className="text-xs text-danger">{errors.name}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email</Label>
                <Input id="reg-email" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} className="h-11 bg-white/5" />
                {errors.email && <p className="text-xs text-danger">{errors.email}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-pw">Password</Label>
                  <div className="relative">
                    <Input id="reg-pw" type={show ? "text" : "password"} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} className="h-11 bg-white/5 pr-10" />
                    <button
                      type="button" onClick={() => setShow((s) => !s)}
                      aria-label={show ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
                    >
                      {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-confirm">Confirm</Label>
                  <Input id="reg-confirm" type={show ? "text" : "password"} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={!!errors.confirm} className="h-11 bg-white/5" />
                </div>
              </div>
              {password && (
                <div>
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full ${i < strength ? strengthColor : "bg-white/10"}`} />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{strengthLabel}</p>
                </div>
              )}
              {errors.password && <p className="text-xs text-danger">{errors.password}</p>}
              {errors.confirm && <p className="text-xs text-danger">{errors.confirm}</p>}
              <div className="flex items-start gap-2">
                <Checkbox id="terms" checked={terms} onCheckedChange={(v) => setTerms(!!v)} className="mt-0.5" />
                <Label htmlFor="terms" className="text-xs text-muted-foreground cursor-pointer leading-relaxed">
                  I agree to the Terms of Service and Privacy Policy.
                </Label>
              </div>
              {errors.terms && <p className="text-xs text-danger">{errors.terms}</p>}
              <Button type="submit" disabled={loading} className="w-full h-11 gradient-primary text-primary-foreground border-0">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {loading ? "Creating account…" : "Create account"}
              </Button>
            </form>

            <p className="mt-6 text-sm text-muted-foreground text-center">
              Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
