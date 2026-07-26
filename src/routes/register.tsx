import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/stacksense/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const strength = useMemo(() => scorePassword(password), [password]);
  const strengthLabel = ["Too weak", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["bg-danger", "bg-danger", "bg-warning", "bg-accent", "bg-success"][strength];

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email address.";
    if (strength < 2) e.password = "Choose a stronger password.";
    if (password !== confirm) e.confirm = "Passwords do not match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setDone(true);
      toast.success("Account created!");
      setTimeout(() => navigate({ to: "/dashboard" }), 900);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)" }} />
      <div className="w-full max-w-md glass-strong rounded-3xl p-8">
        <div className="mb-6 flex justify-center"><Logo /></div>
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
              <div className="space-y-1.5">
                <Label>Full name</Label>
                <Input placeholder="Jane Doe" value={name} onChange={(e) => setName(e.target.value)} className="h-11 bg-white/5" />
                {errors.name && <p className="text-xs text-danger">{errors.name}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 bg-white/5" />
                {errors.email && <p className="text-xs text-danger">{errors.email}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Password</Label>
                  <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 bg-white/5" />
                </div>
                <div className="space-y-1.5">
                  <Label>Confirm</Label>
                  <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-11 bg-white/5" />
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
              <Button type="submit" disabled={loading} className="w-full h-11 gradient-primary text-white border-0">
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
