"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// The logo is built from real "pixels": a voxel P and C.
const P = ["1110", "1001", "1001", "1110", "1000", "1000"];
const C = ["0111", "1000", "1000", "1000", "1000", "0111"];
const VOXELS = [P, C].flatMap((g, i) =>
  g.flatMap((row, y) => [...row].flatMap((v, x) => (v === "1" ? [{ x: (x + i * 5 - 4) * 0.42, y: (2.5 - y) * 0.42, red: i === 1 }] : [])))
);

function Logo({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const born = useRef(0);
  const wide = useThree((s) => s.size.width > 900);
  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    born.current = still ? 1 : Math.min(1, born.current + dt / 1.8);
    const scroll = still ? 0 : Math.min(window.scrollY / (window.innerHeight * 0.8), 1);
    const t = still ? 0 : state.clock.elapsedTime;
    g.rotation.y = Math.sin(t * 0.4) * 0.35 + (still ? -0.3 : state.pointer.x * 0.4) + scroll * Math.PI;
    g.rotation.x = still ? 0 : -state.pointer.y * 0.25 + scroll * 0.4;
    const spread = Math.pow(1 - born.current, 3) * 4 + scroll * scroll * 7;
    g.position.z = (wide ? 0 : -2) + scroll * 2;
    g.children.forEach((c, i) => {
      const v = VOXELS[i];
      c.position.set(v.x + Math.sin(i * 12.9) * spread, v.y + Math.cos(i * 7.3) * spread, Math.sin(i * 3.7) * spread);
      c.rotation.set(spread * Math.sin(i), spread * Math.cos(i), 0);
    });
  });
  return (
    <group ref={group} position={wide ? [2.6, 0, 0] : [0, 1.7, -2]} scale={wide ? 1 : 0.72}>
      {VOXELS.map((v, i) => (
        <mesh key={i}>
          <boxGeometry args={[0.37, 0.37, 0.55]} />
          <meshStandardMaterial color={v.red ? "#e0142a" : "#c9ccd4"} metalness={0.85} roughness={0.28} emissive={v.red ? "#5a0008" : "#000"} />
        </mesh>
      ))}
    </group>
  );
}

// Floating shapes: play (video), frame (design), ring and crystal (technology).
function Floaters({ still }: { still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (still || !ref.current) return;
    ref.current.children.forEach((c, i) => {
      c.rotation.x = s.clock.elapsedTime * 0.2 + i;
      c.rotation.y = s.clock.elapsedTime * 0.3 + i;
      c.position.y = c.userData.y + Math.sin(s.clock.elapsedTime * 0.6 + i * 2) * 0.25;
    });
  });
  const items: { p: [number, number, number]; g: React.ReactNode }[] = [
    { p: [-5.2, 2.4, -3], g: <coneGeometry args={[0.45, 0.7, 3]} /> },
    { p: [5.6, -2.2, -2], g: <torusGeometry args={[0.55, 0.12, 16, 48]} /> },
    { p: [-4.4, -2.6, -4], g: <octahedronGeometry args={[0.6]} /> },
    { p: [4.8, 2.7, -4], g: <boxGeometry args={[0.8, 0.8, 0.08]} /> },
  ];
  return (
    <group ref={ref}>
      {items.map((it, i) => (
        <mesh key={i} position={it.p} userData={{ y: it.p[1] }}>
          {it.g}
          <meshStandardMaterial color="#4a4b55" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function Particles({ still }: { still: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(900 * 3);
    for (let i = 0; i < a.length; i++) a[i] = (Math.sin(i * 91.7) * 43758.5) % 1 * (i % 3 === 2 ? 6 : 10);
    return a;
  }, []);
  useFrame((s, dt) => {
    if (still) return;
    if (ref.current) ref.current.rotation.y += dt * 0.02;
    s.camera.position.x += (s.pointer.x * 0.5 - s.camera.position.x) * 0.03;
    s.camera.position.y += (s.pointer.y * 0.3 - s.camera.position.y) * 0.03;
    s.camera.lookAt(0, 0, 0);
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={0.025} color="#ff6470" transparent opacity={0.7} />
    </points>
  );
}

export default function Scene({ still, active, onLost }: { still: boolean; active: boolean; onLost: () => void }) {
  const cleanup = useRef<() => void>(undefined);
  useEffect(() => () => cleanup.current?.(), []);
  return (
    <Canvas
      aria-hidden
      dpr={[1, 1.6]}
      camera={{ position: [0, 0, 8], fov: 45 }}
      frameloop={still ? "demand" : active ? "always" : "never"}
      eventSource={document.body}
      eventPrefix="client"
      onCreated={({ gl }) => {
        const el = gl.domElement;
        el.addEventListener("webglcontextlost", onLost);
        cleanup.current = () => el.removeEventListener("webglcontextlost", onLost);
      }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 6]} intensity={2.2} />
      <pointLight position={[-4, -1, 3]} color="#ff2438" intensity={60} />
      <pointLight position={[5, 2, -1]} color="#ff2438" intensity={40} />
      <Logo still={still} />
      <Floaters still={still} />
      <Particles still={still} />
    </Canvas>
  );
}
