"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { latLngToVector3 } from "@/lib/geo";
import { EARTH_RADIUS } from "./Globe";
import type { CountryActivity } from "@/lib/types";

/**
 * Heatmap overlay: soft additive blobs hovering just above the surface, sized
 * and colored (green -> amber -> red) by news intensity. Toggled by the parent.
 */
export function HeatLayer({ countries }: { countries: CountryActivity[] }) {
  const blobs = useMemo(
    () =>
      countries.map((c) => {
        const pos = latLngToVector3(c.lat, c.lng, EARTH_RADIUS + 0.01);
        const color = heatColor(c.intensity);
        const radius = 0.12 + c.intensity * 0.42;
        return { key: c.countryCode, pos, color, radius, intensity: c.intensity };
      }),
    [countries]
  );

  return (
    <group>
      {blobs.map((b) => (
        <sprite key={b.key} position={b.pos} scale={[b.radius, b.radius, b.radius]}>
          <spriteMaterial
            map={getRadialTexture()}
            color={b.color}
            transparent
            opacity={0.25 + b.intensity * 0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

function heatColor(intensity: number): THREE.Color {
  // 0 -> green, 0.5 -> amber, 1 -> red
  const c = new THREE.Color();
  const hue = (1 - intensity) * 0.33; // 0.33 (green) .. 0 (red)
  c.setHSL(hue, 0.9, 0.55);
  return c;
}

// Cache a single radial-gradient texture for all sprites.
let _tex: THREE.Texture | null = null;
function getRadialTexture(): THREE.Texture {
  if (_tex) return _tex;
  const size = 128;
  const canvas =
    typeof document !== "undefined" ? document.createElement("canvas") : null;
  if (!canvas) {
    _tex = new THREE.Texture();
    return _tex;
  }
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,0.6)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  _tex = new THREE.CanvasTexture(canvas);
  return _tex;
}
