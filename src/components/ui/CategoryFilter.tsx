"use client";

import { CATEGORIES, type CategoryId } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  active: CategoryId;
  onChange: (id: CategoryId) => void;
}

export function CategoryFilter({ active, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {CATEGORIES.map((c) => {
        const isActive = c.id === active;
        return (
          <button
            key={c.id}
            onClick={() => onChange(c.id)}
            className={cn(
              "group relative flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
              isActive
                ? "border-white/20 bg-white/10 text-white"
                : "border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/20"
            )}
            style={isActive ? { boxShadow: `0 0 18px ${c.color}55` } : undefined}
          >
            <span
              className="h-2 w-2 rounded-full transition-transform group-hover:scale-125"
              style={{ backgroundColor: c.color, boxShadow: `0 0 8px ${c.color}` }}
            />
            {c.label}
          </button>
        );
      })}
    </div>
  );
}
