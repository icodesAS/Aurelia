"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { useTheme } from "next-themes";
import * as THREE from "three";
import Orb from "@/components/ui/Orb";

function HeroOrbFallback() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
      <Orb color="#C9A96E" size={320} className="-translate-x-20 -translate-y-6 opacity-60" />
      <Orb color="#E7B7A8" size={280} className="translate-x-20 translate-y-8 opacity-50" />
    </div>
  );
}

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch() {
    // Fallback to static orbs when WebGL throws
  }

  render() {
    if (this.state.hasError) {
      return <HeroOrbFallback />;
    }
    return this.props.children;
  }
}

function KineticOrbitalSculpture({
  isMobile,
  isLight,
}: {
  isMobile: boolean;
  isLight: boolean;
}) {
  const goldColor = isLight ? "#7F5F25" : "#C9A96E";
  const roseColor = isLight ? "#7F5F25" : "#E7B7A8";
  const ringOpacity = isLight ? 0.15 : 0.62;
  const sparkleOpacity = isLight ? 0.3 : 0.85;
  const finePointerRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      finePointerRef.current = window.matchMedia("(pointer: fine)").matches;
    }
  }, []);
  const rootGroupRef = useRef<THREE.Group>(null);
  const goldOrbGroupRef = useRef<THREE.Group>(null);
  const roseOrbGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const equatorialRingRef = useRef<THREE.Mesh>(null);
  const dustPointsRef = useRef<THREE.Points>(null);

  // Pre-generate procedural orbital stardust points (zero external assets)
  const dustGeometry = useMemo(() => {
    const count = isMobile ? 88 : 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.8 + ((i * 19) % 100) * 0.032;
      const theta = i * 0.42;
      const phi = ((i * 31) % 100) * 0.031 - 1.5;
      positions[i * 3] = r * Math.cos(theta) * Math.cos(phi);
      positions[i * 3 + 1] = r * Math.sin(phi) * 0.75;
      positions[i * 3 + 2] = r * Math.sin(theta) * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      dustGeometry.dispose();
    };
  }, [dustGeometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();

    const targetCamX = finePointerRef.current ? state.pointer.x * 0.28 : 0;
    const targetCamY = finePointerRef.current ? state.pointer.y * 0.18 : 0;
    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      targetCamX,
      3.0,
      dt
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      targetCamY,
      3.0,
      dt
    );
    state.camera.lookAt(0, isMobile ? -0.55 : -0.35, 0);

    // Desktop only (pointer: fine): tilt up to 4° (~0.07 rad) toward pointer, smoothed
    if (rootGroupRef.current) {
      const maxTilt = 0.07;
      const pointerX = finePointerRef.current ? state.pointer.x : 0;
      const pointerY = finePointerRef.current ? state.pointer.y : 0;
      rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.y,
        pointerX * maxTilt + t * 0.06,
        2.4,
        dt
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.x,
        -pointerY * maxTilt,
        2.4,
        dt
      );
    }

    // Two separate slow orbits with different speeds, in opposite directions, clear of center text
    if (goldOrbGroupRef.current) {
      goldOrbGroupRef.current.position.x = Math.cos(t * 0.38) * 1.62;
      goldOrbGroupRef.current.position.y = Math.sin(t * 0.52) * 0.42 - 0.15;
      goldOrbGroupRef.current.position.z = Math.sin(t * 0.38) * 0.72;
      const pulse = 1 + Math.sin(t * 1.6) * 0.03;
      goldOrbGroupRef.current.scale.setScalar(pulse);
    }

    if (roseOrbGroupRef.current) {
      roseOrbGroupRef.current.position.x = Math.cos(-t * 0.27 + Math.PI) * 1.72;
      roseOrbGroupRef.current.position.y = Math.sin(-t * 0.36 + Math.PI) * 0.46 + 0.12;
      roseOrbGroupRef.current.position.z = Math.sin(-t * 0.27 + Math.PI) * 0.75;
      const pulse = 1 + Math.cos(t * 1.4) * 0.03;
      roseOrbGroupRef.current.scale.setScalar(pulse);
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.08;
      outerRingRef.current.rotation.x = Math.PI * 0.28 + Math.sin(t * 0.22) * 0.06;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.y = -t * 0.12;
      innerRingRef.current.rotation.x = -Math.PI * 0.18 + Math.cos(t * 0.18) * 0.05;
    }

    if (equatorialRingRef.current) {
      equatorialRingRef.current.rotation.z = -t * 0.05;
    }

    if (dustPointsRef.current) {
      dustPointsRef.current.rotation.y = t * 0.012;
    }
  });

  return (
    <>
      <group
        position={[0, isMobile ? -0.58 : -0.35, 0]}
        scale={isMobile ? 0.8 : 1}
      >
        {/* Drifting golden Sparkles from @react-three/drei */}
        <Sparkles
          count={isMobile ? 60 : 150}
          scale={[9, 6, 5]}
          size={1.9}
          speed={0.24}
          opacity={sparkleOpacity}
          color={goldColor}
        />
        <Sparkles
          count={isMobile ? 36 : 90}
          scale={[7, 5, 4]}
          size={1.3}
          speed={0.06}
          opacity={isLight ? 0.18 : 0.5}
          color={roseColor}
        />

        {/* Additional stardust particles */}
        <points ref={dustPointsRef} geometry={dustGeometry}>
          <pointsMaterial
            size={0.028}
            color={goldColor}
            transparent
            opacity={isLight ? 0.2 : 0.55}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      </group>

      <group
        ref={rootGroupRef}
        position={[0, isMobile ? -0.58 : -0.35, 0]}
        scale={isMobile ? 0.8 : 1}
      >
        {/* Warm & Cool studio lighting rig */}
        <ambientLight intensity={0.55} color="#F4EFE6" />
        <hemisphereLight args={["#E8D5A8", "#121214", 0.75]} />
        <pointLight position={[3.5, 3, 4]} intensity={26} color="#C9A96E" distance={14} />
        <pointLight position={[-3.5, -2.5, 3]} intensity={18} color="#E7B7A8" distance={12} />

      {/* Primary Gold Orb Assembly (multi-part group) */}
      <Float speed={1.5} rotationIntensity={0.35} floatIntensity={0.45}>
        <group ref={goldOrbGroupRef}>
          {/* Inner glowing core */}
          <mesh>
            <icosahedronGeometry args={[0.58, isMobile ? 2 : 5]} />
            <meshStandardMaterial
              color={goldColor}
              emissive={goldColor}
              emissiveIntensity={isLight ? 0.14 : 0.62}
              transparent={isLight}
              opacity={isLight ? 0.18 : 1}
              roughness={0.18}
              metalness={0.85}
            />
          </mesh>
          {/* Geodesic wireframe cage */}
          <mesh scale={1.12}>
            <icosahedronGeometry args={[0.58, 2]} />
            <meshStandardMaterial
              color={goldColor}
              emissive={goldColor}
              emissiveIntensity={isLight ? 0.08 : 0.34}
              wireframe
              transparent
              opacity={isLight ? 0.13 : 0.44}
              roughness={0.45}
              metalness={0.6}
            />
          </mesh>
          {/* Precision collar ring */}
          <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
            <torusGeometry args={[0.78, 0.009, 16, 72]} />
            <meshStandardMaterial
              color={goldColor}
              emissive={goldColor}
              emissiveIntensity={isLight ? 0.14 : 0.72}
              transparent={isLight}
              opacity={isLight ? 0.2 : 1}
              roughness={0.2}
              metalness={0.9}
            />
          </mesh>
        </group>
      </Float>

      {/* Secondary Rose Quartz Orb Assembly (multi-part group) */}
      <Float speed={1.3} rotationIntensity={0.4} floatIntensity={0.5}>
        <group ref={roseOrbGroupRef}>
          <mesh>
            <icosahedronGeometry args={[0.46, isMobile ? 2 : 5]} />
            <meshStandardMaterial
              color={roseColor}
              emissive={roseColor}
              emissiveIntensity={isLight ? 0.12 : 0.54}
              transparent={isLight}
              opacity={isLight ? 0.16 : 1}
              roughness={0.22}
              metalness={0.78}
            />
          </mesh>
          <mesh scale={1.14}>
            <icosahedronGeometry args={[0.46, 2]} />
            <meshStandardMaterial
              color={roseColor}
              emissive={roseColor}
              emissiveIntensity={isLight ? 0.08 : 0.28}
              wireframe
              transparent
              opacity={isLight ? 0.11 : 0.38}
              roughness={0.5}
              metalness={0.5}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 3, -0.4, 0]}>
            <torusGeometry args={[0.64, 0.008, 16, 64]} />
            <meshStandardMaterial
              color={roseColor}
              emissive={roseColor}
              emissiveIntensity={isLight ? 0.12 : 0.62}
              transparent={isLight}
              opacity={isLight ? 0.18 : 1}
              roughness={0.25}
              metalness={0.85}
            />
          </mesh>
        </group>
      </Float>

      {/* Outer Kinetic Wireframe Torus */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[2.15, 0.38, 18, 72]} />
        <meshStandardMaterial
          color={goldColor}
          emissive={goldColor}
          emissiveIntensity={0.18}
          wireframe
          transparent
          opacity={isLight ? 0.1 : 0.24}
          roughness={0.4}
          metalness={0.7}
        />
      </mesh>

      {/* Inner Precision Astrolabe Ring */}
      <mesh ref={innerRingRef}>
        <torusGeometry args={[1.65, 0.012, 16, 120]} />
        <meshStandardMaterial
          color={goldColor}
          emissive={goldColor}
          emissiveIntensity={isLight ? 0.14 : 0.58}
          transparent
          opacity={ringOpacity}
          roughness={0.2}
          metalness={0.9}
        />
      </mesh>

      {/* Equatorial Rose Ring */}
      <mesh ref={equatorialRingRef} rotation={[Math.PI / 2.1, 0.15, 0]}>
        <torusGeometry args={[2.55, 0.008, 12, 120]} />
        <meshStandardMaterial
          color={roseColor}
          emissive={roseColor}
          emissiveIntensity={isLight ? 0.12 : 0.45}
          transparent
          opacity={isLight ? 0.13 : 0.42}
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>
      </group>
    </>
  );
}

export default function HeroScene() {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";
  const [canRenderWebGL, setCanRenderWebGL] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [inView, setInView] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      return;
    }
    setIsMobile(window.innerWidth < 768);
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (gl) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        setCanRenderWebGL(true);
      }
    } catch {
      setCanRenderWebGL(false);
    }

    return () => {
      canvasCleanupRef.current?.();
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [canRenderWebGL]);

  if (!canRenderWebGL) {
    return <HeroOrbFallback />;
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <WebGLErrorBoundary>
        <Suspense fallback={<HeroOrbFallback />}>
          <Canvas
            frameloop={inView ? "always" : "never"}
            dpr={[1, 1.5]}
            gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
            camera={{ position: [0, 0, 6.2], fov: 45 }}
            onCreated={({ gl }) => {
              const handleContextLost = (e: Event) => {
                e.preventDefault();
                setCanRenderWebGL(false);
              };
              gl.domElement.addEventListener("webglcontextlost", handleContextLost);
              canvasCleanupRef.current = () => {
                gl.domElement.removeEventListener("webglcontextlost", handleContextLost);
              };
            }}
          >
            <KineticOrbitalSculpture isMobile={isMobile} isLight={isLight} />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  );
}
