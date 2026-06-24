"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LiveClock } from "@/components/terminal/LiveClock";

const LINKS = [
  { href: "/", label: "Terminal" },
  { href: "/replay", label: "Replay" },
  { href: "/category/breaking", label: "Categories" },
  { href: "/earth", label: "3D Earth" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-space-950/80 backdrop-blur-xl">
      <nav className="flex h-16 items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative flex h-8 w-8 items-center justify-center">
            <span className="absolute inset-0 animate-pulse-glow rounded-full bg-neon-cyan/30 blur-md" />
            <span className="relative h-4 w-4 rounded-full bg-gradient-to-tr from-neon-cyan to-neon-blue shadow-glow" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            News<span className="text-neon-cyan">Earth</span>
          </span>
          <span className="data-num ml-2 hidden rounded border border-white/10 px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-white/40 sm:inline">
            Terminal
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <ul className="hidden items-center gap-1 text-sm md:flex">
            {LINKS.map((l) => {
              const active =
                l.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(l.href.split("/").slice(0, 2).join("/"));
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1.5 transition-colors duration-200",
                      active
                        ? "bg-white/10 text-white"
                        : "text-white/55 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="hidden items-center gap-2 border-l border-white/10 pl-3 sm:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-neon-green" />
              <span className="data-num text-[10px] uppercase tracking-wider text-neon-green/80">
                Online
              </span>
            </span>
            <LiveClock />
          </div>
        </div>
      </nav>
    </header>
  );
}
