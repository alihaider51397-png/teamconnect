import { cn } from "@/lib/utils";

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="tc-grad" x1="0" y1="0" x2="28" y2="28">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <rect width="28" height="28" rx="7" fill="url(#tc-grad)" />
        {/* three nodes connected — connection + people + tech */}
        <circle cx="9" cy="9" r="2.4" fill="white" />
        <circle cx="19" cy="9" r="2.4" fill="white" />
        <circle cx="14" cy="19" r="2.4" fill="white" />
        <path
          d="M9 9 L19 9 M9 9 L14 19 M19 9 L14 19"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
      {showText && (
        <span className="font-semibold tracking-tight text-[15px]">
          TeamConnect
        </span>
      )}
    </div>
  );
}
