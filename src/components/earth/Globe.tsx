"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

const TEX_BASE =
  "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets";
const EARTH_DAY = `${TEX_BASE}/earth_atmos_2048.jpg`; // daytime color
const EARTH_NIGHT = `${TEX_BASE}/earth_lights_2048.png`; // city lights
const EARTH_SPEC = `${TEX_BASE}/earth_specular_2048.jpg`; // ocean/land mask
const EARTH_CLOUDS = `${TEX_BASE}/earth_clouds_1024.png`; // cloud alpha

export const EARTH_RADIUS = 2;

/** Fixed sun direction (world space) shared by the day/night shader + lights. */
export const SUN_DIRECTION = new THREE.Vector3(1, 0.35, 0.9).normalize();

// --- Day/Night surface shader ---------------------------------------------
// Blends the daytime texture with glowing night lights based on how each
// fragment faces the sun, producing a realistic terminator (day/night line).
const surfaceVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const surfaceFragmentShader = /* glsl */ `
  uniform sampler2D dayMap;
  uniform sampler2D nightMap;
  uniform sampler2D specMap;
  uniform vec3 sunDirection;
  uniform float nightIntensity;
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  uniform float brightness;
  uniform float dayFloor;

  void main() {
    float sun = dot(normalize(vWorldNormal), normalize(sunDirection));
    // Keep the whole globe bright/daytime: high floor so the far side stays lit.
    float dayAmount = mix(dayFloor, 1.0, smoothstep(-0.35, 0.30, sun));

    vec3 day = texture2D(dayMap, vUv).rgb;
    vec3 night = texture2D(nightMap, vUv).rgb * nightIntensity;

    // Subtle specular sheen on oceans facing the sun.
    float ocean = 1.0 - texture2D(specMap, vUv).r;
    float spec = pow(max(sun, 0.0), 8.0) * ocean * 0.5;

    vec3 color = mix(night, day, dayAmount) * brightness + spec * vec3(0.6, 0.75, 1.0);
    gl_FragColor = vec4(color, 1.0);
  }
`;

/** The planet surface with realistic day/night + city lights. */
function EarthSurface() {
  const [dayMap, nightMap, specMap] = useTexture([EARTH_DAY, EARTH_NIGHT, EARTH_SPEC]);

  const uniforms = useMemo(() => {
    dayMap.colorSpace = THREE.SRGBColorSpace;
    nightMap.colorSpace = THREE.SRGBColorSpace;
    dayMap.anisotropy = 4;
    return {
      dayMap: { value: dayMap },
      nightMap: { value: nightMap },
      specMap: { value: specMap },
      sunDirection: { value: SUN_DIRECTION },
      nightIntensity: { value: 0.8 },
      // Lighter look: keep the far side bright and lift overall exposure.
      brightness: { value: 1.35 },
      dayFloor: { value: 0.82 },
    };
  }, [dayMap, nightMap, specMap]);

  return (
    <mesh>
      <sphereGeometry args={[EARTH_RADIUS, 96, 96]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={surfaceVertexShader}
        fragmentShader={surfaceFragmentShader}
      />
    </mesh>
  );
}

/** Translucent cloud shell that drifts slowly relative to the surface. */
export function Clouds({ radius = EARTH_RADIUS * 1.012 }: { radius?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const map = useTexture(EARTH_CLOUDS);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.018;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[radius, 64, 64]} />
      <meshStandardMaterial
        map={map}
        alphaMap={map}
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </mesh>
  );
}

/**
 * The Earth: realistic surface + drifting clouds. Self-rotation is handled by
 * the parent group (so attached markers stay aligned); `paused` is accepted for
 * API compatibility but the surface itself never spins on its own.
 */
export function Globe({ paused = false }: { paused?: boolean }) {
  void paused;
  return (
    <group>
      <EarthSurface />
      <Clouds />
    </group>
  );
}

/**
 * Atmospheric glow — a back-side sphere with additive blending so it reads as
 * a soft halo around the planet's edge.
 */
export function Atmosphere() {
  return (
    <mesh scale={1.16}>
      <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
      <shaderMaterial
        transparent
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        uniforms={{ glowColor: { value: new THREE.Color("#7dd3fc") } }}
        vertexShader={`
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec3 vNormal;
          uniform vec3 glowColor;
          void main() {
            float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
            gl_FragColor = vec4(glowColor, 1.0) * intensity;
          }
        `}
      />
    </mesh>
  );
}

/** Field of stars for the backdrop. */
export function Starfield({ count = 1500 }: { count?: number }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    for (let i = 0; i < count; i++) {
      const r = 18 + rand() * 22;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        {/* R3F v9: construct the attribute via args=[array, itemSize] */}
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="#9bbcff" transparent opacity={0.8} sizeAttenuation />
    </points>
  );
}
