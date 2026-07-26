import { createFileRoute, Link } from "@tanstack/react-router";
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

function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)" }} />
      <div className="w-full max-w-md glass-strong rounded-3xl p-8">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <h1 className="text-2xl font-bold text-center tracking-tight">Create your account</h1>
        <p className="text-sm text-muted-foreground text-center mt-1">Start analyzing repositories in 30 seconds.</p>

        <form className="mt-8 space-y-4">
          <div className="space-y-1.5">
            <Label>Full name</Label>
            <Input placeholder="Jane Doe" className="h-11 bg-white/5" />
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input type="email" placeholder="you@company.com" className="h-11 bg-white/5" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Password</Label>
              <Input type="password" className="h-11 bg-white/5" />
            </div>
            <div className="space-y-1.5">
              <Label>Confirm</Label>
              <Input type="password" className="h-11 bg-white/5" />
            </div>
          </div>
          <Button className="w-full h-11 gradient-primary text-white border-0">Create account</Button>
        </form>

        <p className="mt-6 text-sm text-muted-foreground text-center">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
