import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="relative">
        <div className="absolute -inset-8 animate-pulse-glow rounded-full bg-neon-cyan/10 blur-2xl" />
        <h1 className="relative text-7xl font-bold tracking-tight text-white">404</h1>
      </div>
      <p className="max-w-md text-white/60">
        This corner of the world isn&apos;t on the map. The page you&apos;re
        looking for drifted off into space.
      </p>
      <Link
        href="/"
        className="rounded-full bg-gradient-to-r from-neon-cyan to-neon-blue px-5 py-2.5 text-sm font-semibold text-space-950 transition-transform hover:scale-105"
      >
        Back to the globe
      </Link>
    </div>
  );
}
