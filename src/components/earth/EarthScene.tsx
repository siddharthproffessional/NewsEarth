"use client";

import { Suspense, useRef, useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Globe, Atmosphere, Starfield, SUN_DIRECTION } from "./Globe";
import { Markers } from "./Markers";
import { HeatLayer } from "./HeatLayer";
import type { CountryActivity } from "@/lib/types";

interface EarthSceneProps {
  countries: CountryActivity[];
  accent: string;
  showHeatmap: boolean;
  onSelect: (country: CountryActivity) => void;
  selectedCode?: string;
  /** When set, the globe smoothly rotates so this lat/lng faces the camera. */
  focus?: { lat: number; lng: number } | null;
}

/**
 * Rotating world group. Holds the globe + markers + heat overlay so they all
 * spin together. Auto-rotation pauses while the user is interacting and can be
 * steered to `focus` a particular country (used by search).
 */
function World({
  countries,
  accent,
  showHeatmap,
  onSelect,
  selectedCode,
  focus,
  paused,
}: EarthSceneProps & { paused: boolean }) {
  const group = useRef<THREE.Group>(null);
  const targetY = useRef<number | null>(null);

  useEffect(() => {
    if (focus) {
      // Rotate so longitude faces +Z (camera). Derived from the geo mapping.
      targetY.current = -((focus.lng + 180) * (Math.PI / 180)) - Math.PI / 2;
    }
  }, [focus]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    if (targetY.current !== null) {
      // Ease toward focus target.
      const diff = targetY.current - g.rotation.y;
      g.rotation.y += diff * Math.min(1, delta * 2.5);
      if (Math.abs(diff) < 0.01) targetY.current = null;
    } else if (!paused) {
      g.rotation.y += delta * 0.06;
    }
  });

  return (
    <group ref={group}>
      <Globe paused />
      <Atmosphere />
      <Markers
        countries={countries}
        accent={accent}
        onSelect={onSelect}
        selectedCode={selectedCode}
      />
      {showHeatmap && <HeatLayer countries={countries} />}
    </group>
  );
}

export default function EarthScene(props: EarthSceneProps) {
  const [interacting, setInteracting] = useState(false);

  return (
    <div className="h-full w-full">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        onPointerDown={() => setInteracting(true)}
        onPointerUp={() => setInteracting(false)}
      >
        {/* Brighter, lighter globe: lifted ambient + warm key light */}
        <ambientLight intensity={0.75} />
        <directionalLight
          position={SUN_DIRECTION.clone().multiplyScalar(6).toArray()}
          intensity={2.4}
          color="#ffffff"
        />
        <pointLight position={[-6, -2, -4]} intensity={0.5} color="#a5b4fc" />

        <Suspense fallback={null}>
          <Starfield />
          <World {...props} paused={interacting || Boolean(props.focus)} />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom
          minDistance={3.4}
          maxDistance={9}
          rotateSpeed={0.5}
          zoomSpeed={0.6}
        />
      </Canvas>
    </div>
  );
}
