import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 group ${className}`}>
      <div className="relative w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-shadow">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {/* stacked layers */}
          <path d="M12 3 3.5 7.2 12 11.4l8.5-4.2L12 3Z" fill="currentColor" fillOpacity="0.95" stroke="none" />
          <path d="M3.5 12 12 16.2 20.5 12" opacity="0.75" />
          <path d="M3.5 16.8 12 21l8.5-4.2" opacity="0.45" />
        </svg>
      </div>

      <span className="font-semibold text-lg tracking-tight">
        StackSense<span className="text-primary"> AI</span>
      </span>
    </Link>
  );
}
