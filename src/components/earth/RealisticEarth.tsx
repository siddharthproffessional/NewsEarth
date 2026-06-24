"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Globe, Atmosphere, Starfield, SUN_DIRECTION } from "./Globe";
import { Loader } from "@/components/ui/Loader";

/** The Earth + atmosphere in a group that auto-rotates (pauses on drag). */
function SpinningEarth({ paused }: { paused: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ref.current && !paused) ref.current.rotation.y += delta * 0.05;
  });
  return (
    <group ref={ref}>
      <Globe />
      <Atmosphere />
    </group>
  );
}

interface Props {
  /** Auto-rotation pauses while the user is interacting. */
  className?: string;
}

/**
 * Self-contained realistic 3D Earth:
 *  • day/night surface with glowing city lights on the dark side
 *  • drifting cloud layer
 *  • additive atmospheric glow + starfield
 *  • auto-rotation (pauses on interaction)
 *  • mouse/touch orbit + zoom controls
 *
 * Drop it into any sized container: `<div className="h-screen"><RealisticEarth /></div>`
 */
export default function RealisticEarth({ className = "h-full w-full" }: Props) {
  const [interacting, setInteracting] = useState(false);

  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true }}
        onPointerDown={() => setInteracting(true)}
        onPointerUp={() => setInteracting(false)}
      >
        <color attach="background" args={["#02040a"]} />

        {/* Sun: a strong warm key light aligned with the shader's sunDirection */}
        <ambientLight intensity={0.75} />
        <directionalLight
          position={SUN_DIRECTION.clone().multiplyScalar(6).toArray()}
          intensity={2.4}
          color="#ffffff"
        />

        <Suspense fallback={null}>
          <Starfield />
          <SpinningEarth paused={interacting} />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom
          minDistance={3.2}
          maxDistance={10}
          zoomSpeed={0.6}
          rotateSpeed={0.5}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
    </div>
  );
}

/** Lightweight loader wrapper for use with next/dynamic. */
export function RealisticEarthFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <Loader label="Rendering the planet…" />
    </div>
  );
}
