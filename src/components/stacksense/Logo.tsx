import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 group ${className}`}>
      <div className="relative w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-shadow">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M4 6h16M4 12h10M4 18h16" strokeLinecap="round" />
          <circle cx="19" cy="12" r="2" fill="currentColor" />
        </svg>
      </div>
      <span className="font-semibold text-lg tracking-tight">
        StackSense<span className="text-primary"> AI</span>
      </span>
    </Link>
  );
}
