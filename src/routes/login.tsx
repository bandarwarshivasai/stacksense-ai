import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Github, Mail, Eye, EyeOff, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/stacksense/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Sign in — StackSense AI" },
    { name: "description", content: "Sign in to your StackSense AI account." },
    { property: "og:title", content: "Sign in — StackSense AI" },
    { property: "og:description", content: "Sign in to your StackSense AI account." },
  ]}),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<null | "github" | "google">(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email address.";
    if (password.length < 6) e.password = "Password must be at least 6 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Signed in successfully");
      navigate({ to: "/dashboard" });
    }, 900);
  };

  const social = (provider: "github" | "google") => {
    setSocialLoading(provider);
    setTimeout(() => {
      setSocialLoading(null);
      toast.success(`Signed in with ${provider === "github" ? "GitHub" : "Google"}`);
      navigate({ to: "/dashboard" });
    }, 900);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-10 relative overflow-hidden border-r border-border/60">
        <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)" }} />
        <Logo />
        <div>
          <blockquote className="text-2xl font-medium leading-relaxed">
            "StackSense onboarded me to a 400k-line codebase in an afternoon. It's the tool I wish I had five years ago."
          </blockquote>
          <div className="mt-6 text-sm text-muted-foreground">— Ana K., Staff Engineer at Kepler</div>
        </div>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8"><Logo /></div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-sm text-muted-foreground mt-2">Sign in to continue to StackSense AI.</p>

          <div className="mt-8 space-y-3">
            <Button
              type="button"
              variant="outline"
              disabled={!!socialLoading || loading}
              onClick={() => social("github")}
              className="w-full h-11 bg-white/5 border-border/60"
            >
              {socialLoading === "github" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Github className="w-4 h-4 mr-2" />}
              Continue with GitHub
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!!socialLoading || loading}
              onClick={() => social("google")}
              className="w-full h-11 bg-white/5 border-border/60"
            >
              {socialLoading === "google" ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24"><path fill="currentColor" d="M12 11v3.4h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.9 14.6 3 12 3 6.9 3 2.8 7.1 2.8 12S6.9 21 12 21c6.9 0 9.5-4.8 9.5-8.6 0-.6-.1-1-.1-1.4H12z"/></svg>
              )}
              Continue with Google
            </Button>
          </div>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-border" /> OR <div className="flex-1 h-px bg-border" />
          </div>

          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email" type="email" placeholder="you@company.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
                className="h-11 bg-white/5"
              />
              {errors.email && <p className="text-xs text-danger">{errors.email}</p>}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  onClick={() => toast("Password reset link sent")}
                  className="text-xs text-primary hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="password" type={show ? "text" : "password"}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password}
                  className="h-11 bg-white/5 pr-10"
                />
                <button
                  type="button" onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
                >
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-danger">{errors.password}</p>}
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="remember" checked={remember} onCheckedChange={(v) => setRemember(!!v)} />
              <Label htmlFor="remember" className="text-xs text-muted-foreground cursor-pointer">Remember me for 30 days</Label>
            </div>
            <Button type="submit" disabled={loading} className="w-full h-11 gradient-primary text-white border-0">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />}
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground text-center">
            Don't have an account? <Link to="/register" className="text-primary hover:underline">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
