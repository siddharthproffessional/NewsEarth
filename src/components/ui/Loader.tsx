"use client";

export function Loader({ label = "Scanning the planet…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 text-white/70">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-neon-cyan border-r-neon-blue" />
        <div className="absolute inset-2 animate-ping rounded-full bg-neon-cyan/20" />
        <div className="absolute inset-[42%] rounded-full bg-neon-cyan shadow-glow" />
      </div>
      <p className="text-sm tracking-wide">{label}</p>
    </div>
  );
}

/** Skeleton shimmer block for cards/lists. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-white/5 ${className}`}
    >
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  );
}
