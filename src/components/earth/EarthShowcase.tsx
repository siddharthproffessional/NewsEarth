"use client";

import dynamic from "next/dynamic";
import { Loader } from "@/components/ui/Loader";

// Three.js must run client-side only — ssr:false is allowed here (client comp).
const RealisticEarth = dynamic(() => import("@/components/earth/RealisticEarth"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <Loader label="Rendering the planet…" />
    </div>
  ),
});

export function EarthShowcase() {
  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden">
      <RealisticEarth />

      {/* Overlay caption */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6">
        <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-space-900/70 p-4 text-center backdrop-blur-xl">
          <h1 className="text-lg font-semibold text-white">
            Realistic <span className="text-neon-cyan">Earth</span>
          </h1>
          <p className="mt-1 text-xs text-white/50">
            Day/night city lights · drifting clouds · atmospheric glow. Drag to
            rotate, scroll or pinch to zoom.
          </p>
        </div>
      </div>
    </div>
  );
}
