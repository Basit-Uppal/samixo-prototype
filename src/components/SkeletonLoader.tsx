"use client";

type SkeletonLoaderProps = {
  variant?: "card" | "table" | "text" | "avatar";
  className?: string;
};

export function SkeletonLoader({ variant = "card", className = "" }: SkeletonLoaderProps) {
  const base = "animate-pulse bg-[var(--color-border)]";

  if (variant === "card") {
    return (
      <div className={`rounded-card border border-border bg-surface p-6 ${className}`}>
        <div className={`h-5 w-32 rounded ${base}`} />
        <div className={`mt-4 h-4 w-full rounded ${base}`} />
        <div className={`mt-2 h-4 w-4/5 rounded ${base}`} />
        <div className={`mt-2 h-4 w-3/4 rounded ${base}`} />
      </div>
    );
  }

  if (variant === "table") {
    return (
      <div className={`overflow-hidden rounded-card border border-border ${className}`}>
        <div className="flex border-b border-border bg-[var(--color-background)] px-3 py-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={`mx-2 h-4 flex-1 rounded ${base}`} />
          ))}
        </div>
        {[1, 2, 3, 4, 5].map((r) => (
          <div
            key={r}
            className="flex border-b border-border px-3 py-3 last:border-b-0"
          >
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={`mx-2 h-4 flex-1 rounded ${base}`} />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (variant === "avatar") {
    return <div className={`h-10 w-10 rounded-full ${base} ${className}`} />;
  }

  return <div className={`h-4 rounded ${base} ${className}`} />;
}
