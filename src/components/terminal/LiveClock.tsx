"use client";

import { useEffect, useState } from "react";

/** Live UTC clock for the terminal status bar. Mounts client-side to avoid
 *  hydration mismatch (renders a placeholder until the first tick). */
export function LiveClock() {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow(
        d.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZone: "UTC",
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="data-num text-[11px] text-white/55">
      {now ?? "--:--:--"} <span className="text-white/30">UTC</span>
    </span>
  );
}
