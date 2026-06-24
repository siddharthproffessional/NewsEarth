"use client";

import { useMemo, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { latLngToVector3 } from "@/lib/geo";
import { EARTH_RADIUS } from "./Globe";

const LOCAL_UP = new THREE.Vector3(0, 1, 0);

export interface NewsMarkerInput<TPayload = unknown> {
  id?: string;
  latitude: number;
  longitude: number;
  title: string;
  meta?: string;
  intensity?: number;
  payload?: TPayload;
}

interface NewsMarkersProps<TPayload = unknown> {
  markers: NewsMarkerInput<TPayload>[];
  accent: string;
  selectedId?: string;
  onSelect?: (marker: NewsMarkerInput<TPayload>) => void;
}

export function NewsMarkers<TPayload = unknown>({
  markers,
  accent,
  selectedId,
  onSelect,
}: NewsMarkersProps<TPayload>) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <group>
      {markers.map((marker, index) => {
        const id = getMarkerId(marker, index);
        return (
          <NewsMarkerPin
            key={id}
            marker={marker}
            markerId={id}
            accent={accent}
            open={openId === id || selectedId === id}
            onToggle={() => setOpenId((current) => (current === id ? null : id))}
            onSelect={onSelect}
          />
        );
      })}
    </group>
  );
}

function NewsMarkerPin<TPayload>({
  marker,
  markerId,
  accent,
  open,
  onToggle,
  onSelect,
}: {
  marker: NewsMarkerInput<TPayload>;
  markerId: string;
  accent: string;
  open: boolean;
  onToggle: () => void;
  onSelect?: (marker: NewsMarkerInput<TPayload>) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const position = useMemo(
    () => latLngToVector3(marker.latitude, marker.longitude, EARTH_RADIUS + 0.045),
    [marker.latitude, marker.longitude]
  );

  const orientation = useMemo(() => {
    return new THREE.Quaternion().setFromUnitVectors(
      LOCAL_UP,
      position.clone().normalize()
    );
  }, [position]);

  const ringLookAt = useMemo(() => position.clone().multiplyScalar(2), [position]);
  const intensity = Math.min(Math.max(marker.intensity ?? 0.65, 0), 1);
  const size = 0.045 + intensity * 0.035;

  useFrame((state) => {
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.2 + marker.latitude) * 0.18;
    ringRef.current?.scale.setScalar((open || hovered ? 1.45 : 1) * pulse);
    glowRef.current?.scale.setScalar((open || hovered ? 1.35 : 1) * (1 + intensity * 0.4));
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onToggle();
    onSelect?.(marker);
  };

  return (
    <group position={position}>
      <group quaternion={orientation}>
        <mesh position={[0, size * 0.45, 0]} onClick={handleClick}>
          <coneGeometry args={[size * 0.52, size * 1.45, 28]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>

        <mesh
          position={[0, size * 1.24, 0]}
          onClick={handleClick}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[size * 0.58, 24, 24]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>

        <mesh ref={glowRef} position={[0, size * 1.24, 0]}>
          <sphereGeometry args={[size * 1.35, 24, 24]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={0.16 + intensity * 0.16}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      <mesh ref={ringRef} onUpdate={(mesh) => mesh.lookAt(ringLookAt)}>
        <ringGeometry args={[size * 1.15, size * 1.85, 36]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={open || hovered ? 0.72 : 0.46}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {open && (
        <Html position={[0, size * 2.8, 0]} distanceFactor={7} center>
          <div
            className="w-56 rounded-md border border-white/15 bg-space-900/95 p-3 text-left shadow-glow backdrop-blur-xl"
            style={{ pointerEvents: "auto" }}
            onPointerDown={(event) => event.stopPropagation()}
          >
            {marker.meta && (
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-white/45">
                {marker.meta}
              </p>
            )}
            <p className="text-xs font-medium leading-snug text-white">{marker.title}</p>
            <button
              type="button"
              className="mt-2 text-[10px] font-medium text-white/45 hover:text-white"
              onClick={(event) => {
                event.stopPropagation();
                onToggle();
              }}
            >
              Close
            </button>
          </div>
        </Html>
      )}
    </group>
  );
}

function getMarkerId(marker: NewsMarkerInput, index: number) {
  return marker.id ?? `${index}:${marker.latitude}:${marker.longitude}:${marker.title}`;
}
