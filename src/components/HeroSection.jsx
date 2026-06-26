"use client";

/**
 * HeroSection.jsx
 * ───────────────────────────────────────────────────────────────────────────
 * Dependencies (add to package.json if not already present):
 *   @react-three/fiber   ^8.x
 *   @react-three/drei    ^9.x
 *   three                ^0.165.x
 *
 * Tailwind custom additions required in tailwind.config.js → theme.extend:
 *   animation: { marquee: 'marquee 28s linear infinite' }
 *   keyframes:  { marquee: { '0%': { transform: 'translateX(0%)' },
 *                            '100%': { transform: 'translateX(-50%)' } } }
 * ───────────────────────────────────────────────────────────────────────────
 */

import { useRef, useMemo, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN TOKENS (mirrors tailwind.config.js palette)
// ─────────────────────────────────────────────────────────────────────────────
const COLOR = {
  mysticMint:           new THREE.Color("#D9E8E2"),
  deepSaffron:          new THREE.Color("#FF9932"),
  oceanicNoir:          new THREE.Color("#172B36"),
  nodeDim:              new THREE.Color("#1E4A5A"),
  edgeDim:              new THREE.Color("#1B3A47"),
};

// ─────────────────────────────────────────────────────────────────────────────
// UTILITY — deterministic pseudo-random seeded by index
// ─────────────────────────────────────────────────────────────────────────────
function seededRandom(seed) {
  const x = Math.sin(seed + 1) * 43758.5453123;
  return x - Math.floor(x);
}

// ─────────────────────────────────────────────────────────────────────────────
// NEURAL GRAPH GEOMETRY BUILDER
// Generates N nodes distributed on a hollow sphere shell,
// plus a set of edges connecting nearby node pairs.
// ─────────────────────────────────────────────────────────────────────────────
function buildGraph(nodeCount = 90, radius = 2.8, maxEdgeDist = 1.6) {
  // Fibonacci sphere distribution for even spacing
  const positions = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < nodeCount; i++) {
    const y = 1 - (i / (nodeCount - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    positions.push(
      new THREE.Vector3(
        Math.cos(theta) * r * radius,
        y * radius,
        Math.sin(theta) * r * radius
      )
    );
  }

  // Build edges between nodes within maxEdgeDist
  const edges = [];
  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      const dist = positions[i].distanceTo(positions[j]);
      if (dist < maxEdgeDist) {
        edges.push({ from: i, to: j, dist });
      }
    }
  }

  // Tag a subset of edges as "active signal carriers" for pulse animation
  const activeFraction = 0.35;
  const activeEdges = new Set();
  edges.forEach((_, idx) => {
    if (seededRandom(idx) < activeFraction) activeEdges.add(idx);
  });

  return { positions, edges, activeEdges };
}

// ─────────────────────────────────────────────────────────────────────────────
// NODE INSTANCES
// Renders all sphere nodes as a single InstancedMesh for performance.
// Nodes near the top hemisphere glow in deep-saffron; others in mystic-mint.
// ─────────────────────────────────────────────────────────────────────────────
function Nodes({ positions }) {
  const meshRef = useRef();
  const dummy   = useMemo(() => new THREE.Object3D(), []);

  // Per-instance color array
  const colors = useMemo(() => {
    const arr = new Float32Array(positions.length * 3);
    positions.forEach((pos, i) => {
      // Nodes in the upper hemisphere → saffron accent; lower → mint
      const col = pos.y > 0.8
        ? COLOR.deepSaffron
        : seededRandom(i * 7) > 0.82
          ? COLOR.deepSaffron
          : COLOR.mysticMint;
      arr[i * 3]     = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    });
    return arr;
  }, [positions]);

  useEffect(() => {
    positions.forEach((pos, i) => {
      dummy.position.copy(pos);
      // Slightly vary node sizes for depth
      const scale = 0.035 + seededRandom(i * 3) * 0.04;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    meshRef.current.geometry.setAttribute(
      "color",
      new THREE.InstancedBufferAttribute(colors, 3)
    );
  }, [positions, dummy, colors]);

  // Gentle pulse: scale the entire instances group imperceptibly
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Very subtle global breathe — 0.4% amplitude
    meshRef.current.scale.setScalar(1 + Math.sin(t * 0.6) * 0.004);
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, positions.length]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshBasicMaterial vertexColors toneMapped={false} />
    </instancedMesh>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EDGE LINES
// Static dim edges rendered as LineSegments for cheap overdraw.
// ─────────────────────────────────────────────────────────────────────────────
function Edges({ positions, edges }) {
  const geo = useMemo(() => {
    const pts = [];
    const cols = [];

    edges.forEach(({ from, to }) => {
      pts.push(positions[from].x, positions[from].y, positions[from].z);
      pts.push(positions[to].x,   positions[to].y,   positions[to].z);

      // Subtle variation: edges touching a saffron node get a warmer tint
      const fromHot = positions[from].y > 0.8;
      const toHot   = positions[to].y   > 0.8;
      const c = (fromHot || toHot) ? COLOR.deepSaffron : COLOR.edgeDim;
      // Keep edges dim
      cols.push(c.r * 0.25, c.g * 0.25, c.b * 0.25);
      cols.push(c.r * 0.25, c.g * 0.25, c.b * 0.25);
    });

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    g.setAttribute("color",    new THREE.Float32BufferAttribute(cols, 3));
    return g;
  }, [positions, edges]);

  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial vertexColors toneMapped={false} />
    </lineSegments>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PULSE TRAVELLERS
// A set of small bright spheres that slide along active edges over time,
// simulating data propagation through the network.
// ─────────────────────────────────────────────────────────────────────────────
function PulseTravellers({ positions, edges, activeEdges }) {
  const meshRef  = useRef();
  const dummy    = useMemo(() => new THREE.Object3D(), []);
  const count    = activeEdges.size;

  // Each traveller needs its own phase offset so they don't all coincide
  const travellers = useMemo(() => {
    return [...activeEdges].map((edgeIdx, i) => ({
      edge:  edges[edgeIdx],
      phase: seededRandom(i * 11),        // 0–1 starting position
      speed: 0.18 + seededRandom(i * 17) * 0.22,  // traversal cycles / sec
      // Colour: mint vs saffron
      isSaffron: seededRandom(i * 5) > 0.6,
    }));
  }, [edges, activeEdges]);

  // Pre-compute per-instance colour buffer (static colour per traveller)
  const colors = useMemo(() => {
    const arr = new Float32Array(count * 3);
    travellers.forEach(({ isSaffron }, i) => {
      const c = isSaffron ? COLOR.deepSaffron : COLOR.mysticMint;
      arr[i * 3]     = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    });
    return arr;
  }, [travellers, count]);

  useEffect(() => {
    if (!meshRef.current) return;
    meshRef.current.geometry.setAttribute(
      "color",
      new THREE.InstancedBufferAttribute(colors, 3)
    );
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [colors]);

  const _from = useMemo(() => new THREE.Vector3(), []);
  const _to   = useMemo(() => new THREE.Vector3(), []);
  const _pos  = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();

    travellers.forEach(({ edge, phase, speed }, i) => {
      // t → 0..1 along the edge, looping
      const u = ((phase + t * speed) % 1 + 1) % 1;
      _from.copy(positions[edge.from]);
      _to.copy(positions[edge.to]);
      _pos.lerpVectors(_from, _to, u);

      dummy.position.copy(_pos);
      // Pulse the traveller scale: brightest at midpoint
      const scaleBoost = Math.sin(u * Math.PI);
      dummy.scale.setScalar(0.04 + scaleBoost * 0.055);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial vertexColors toneMapped={false} />
    </instancedMesh>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OUTER AMBIENT RING
// A faint equatorial torus that reinforces the "sphere" silhouette.
// ─────────────────────────────────────────────────────────────────────────────
function AmbientRing() {
  const ref = useRef();
  useFrame(({ clock }) => {
    // Tilt slowly like a gyroscope
    ref.current.rotation.x = Math.PI / 2 + Math.sin(clock.getElapsedTime() * 0.12) * 0.15;
    ref.current.rotation.z = Math.cos(clock.getElapsedTime() * 0.09) * 0.1;
  });

  return (
    <mesh ref={ref}>
      <torusGeometry args={[3.15, 0.008, 8, 120]} />
      <meshBasicMaterial color={COLOR.mysticMint} transparent opacity={0.18} toneMapped={false} />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCENE ROOT
// Wraps all 3D objects; handles auto-rotation of the entire graph group.
// ─────────────────────────────────────────────────────────────────────────────
function NeuralGraphScene({ mouseRef }) {
  const groupRef = useRef();

  // Build the graph once
  const { positions, edges, activeEdges } = useMemo(
    () => buildGraph(90, 2.8, 1.65),
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    // Slow base auto-rotation
    groupRef.current.rotation.y = t * 0.07;
    groupRef.current.rotation.x = Math.sin(t * 0.04) * 0.18;

    // Subtle mouse parallax — mouseRef is updated from DOM events (no re-render)
    if (mouseRef?.current) {
      const { nx, ny } = mouseRef.current;
      groupRef.current.rotation.y += nx * 0.25;
      groupRef.current.rotation.x += ny * 0.12;
    }
  });

  return (
    <group ref={groupRef}>
      <Edges        positions={positions} edges={edges} />
      <Nodes        positions={positions} />
      <PulseTravellers
        positions={positions}
        edges={edges}
        activeEdges={activeEdges}
      />
      <AmbientRing />
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MARQUEE LOGOS — static company name placeholders
// You can replace these strings with <img> tags pointing to real SVG logos.
// ─────────────────────────────────────────────────────────────────────────────
const MARQUEE_LOGOS = [
  "Veritas AI",
  "NovaCorp",
  "Luminary Labs",
  "Axion Systems",
  "Helix Cloud",
  "PulseData",
  "OrbitML",
  "Stratex",
  "CipherOps",
  "Zenith IO",
  "NovaCorp",         // duplicated block so the seam is invisible
  "Veritas AI",
  "Luminary Labs",
  "Axion Systems",
  "Helix Cloud",
  "PulseData",
  "OrbitML",
  "Stratex",
  "CipherOps",
  "Zenith IO",
];

// ─────────────────────────────────────────────────────────────────────────────
// HERO SECTION — exported component
// ─────────────────────────────────────────────────────────────────────────────
export default function HeroSection() {
  // Mouse position tracked via ref — never triggers re-render
  const mouseRef = useRef({ nx: 0, ny: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      // Normalise to -1..+1
      mouseRef.current.nx = (e.clientX / window.innerWidth  - 0.5) * 2;
      mouseRef.current.ny = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section
      className="relative w-full min-h-screen flex flex-col overflow-hidden bg-transparent font-sans"
      aria-label="Hero"
    >
      {/* ── 3D CANVAS — absolute inset, z-0 ──────────────────────────── */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}           // cap pixel ratio for perf
          camera={{ position: [0, 0, 7.5], fov: 52 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
          style={{ background: "transparent" }}
        >
          {/* Fog adds depth — makes the rear of the sphere fade */}
          <fog attach="fog" args={["#0f172a", 9, 18]} />

          <Suspense fallback={null}>
            <NeuralGraphScene mouseRef={mouseRef} />
          </Suspense>

          {/* Read-only orbit for touch drag, no zoom, very damped */}
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={false}   // we handle rotation in useFrame
            dampingFactor={0.04}
            rotateSpeed={0.35}
          />
        </Canvas>

        {/* Radial vignette to focus the eye on the centre text */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 65% at 50% 50%, transparent 30%, #0f172a 100%)",
          }}
        />

        {/* Bottom gradient blends into page content below */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0f172a] to-transparent pointer-events-none" />
      </div>

      {/* ── FOREGROUND CONTENT — z-10 ─────────────────────────────────── */}
      <div className="relative z-10 flex flex-col flex-1">

        {/* ── NAV EYEBROW — minimal wordmark placeholder ───────────── */}
        <div className="flex items-center justify-between px-6 md:px-12 pt-8">
          <span className="font-mono text-sm font-semibold tracking-widest text-[#D9E8E2]/80 uppercase">
            AI<span className="text-[#FF9932]">os</span>
          </span>
          <nav className="hidden md:flex items-center gap-8 text-sm text-[#D9E8E2]/50">
            <a href="#" className="hover:text-[#D9E8E2] transition-colors duration-150">Platform</a>
            <a href="#" className="hover:text-[#D9E8E2] transition-colors duration-150">Docs</a>
            <a href="#" className="hover:text-[#D9E8E2] transition-colors duration-150">Pricing</a>
            <a
              href="#"
              className="text-[#172B36] bg-[#D9E8E2] px-4 py-1.5 rounded-full font-medium hover:bg-white transition-colors duration-150"
            >
              Sign in
            </a>
          </nav>
        </div>

        {/* ── MAIN HERO COPY — centred ─────────────────────────────── */}
        <div className="flex-1 flex flex-col items-center justify-center text-center px-5 pt-8 pb-4">

          {/* Kicker badge */}
          <div className="inline-flex items-center gap-2 bg-[#D9E8E2]/5 border border-[#D9E8E2]/10 rounded-full px-4 py-1.5 mb-8">
            <span
              className="block w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: "#FF9932" }}
            />
            <span className="text-[#D9E8E2]/60 text-xs font-mono tracking-widest uppercase">
              Enterprise AI · Now in General Availability
            </span>
          </div>

          {/* ── HEADLINE — text gradient across mystic-mint → saffron ── */}
          <h1
            className="font-sans font-bold leading-[1.05] tracking-tight mb-6"
            style={{
              fontSize: "clamp(2.6rem, 7vw, 6rem)",
              background: "linear-gradient(135deg, #D9E8E2 35%, #FF9932 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              maxWidth: "16ch",
            }}
          >
            Power your future with AI.
          </h1>

          {/* Subheadline */}
          <p
            className="text-[#D9E8E2]/55 leading-relaxed mb-10 max-w-xl"
            style={{ fontSize: "clamp(1rem, 2.2vw, 1.2rem)" }}
          >
            Deploy custom enterprise agents and automate complex workflows.
            Scale your intelligence today.
          </p>

          {/* ── CTA BUTTONS ──────────────────────────────────────────── */}
          <div className="flex flex-col sm:flex-row items-center gap-4">

            {/* Primary — glowing saffron */}
            <a
              href="#"
              className="relative inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-sm text-[#172B36] transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9932] focus-visible:ring-offset-2 focus-visible:ring-offset-[#172B36]"
              style={{
                background: "linear-gradient(135deg, #FF9932 0%, #FFB347 100%)",
                boxShadow:
                  "0 0 0 1px rgba(255,153,50,0.3), 0 4px 24px rgba(255,153,50,0.35), 0 1px 4px rgba(0,0,0,0.3)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 0 0 1px rgba(255,153,50,0.5), 0 6px 36px rgba(255,153,50,0.55), 0 1px 4px rgba(0,0,0,0.3)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 0 0 1px rgba(255,153,50,0.3), 0 4px 24px rgba(255,153,50,0.35), 0 1px 4px rgba(0,0,0,0.3)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              Build A Workflow
              {/* Arrow inline SVG — no library */}
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>

            {/* Secondary — glass border */}
            <a
              href="#"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-sm text-[#D9E8E2]/80 border border-[#D9E8E2]/15 bg-[#D9E8E2]/4 backdrop-blur-sm transition-all duration-150 ease-out hover:border-[#D9E8E2]/30 hover:text-[#D9E8E2] hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9E8E2]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#172B36]"
            >
              View Documentation
              <svg className="w-4 h-4 opacity-60" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M5 3h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.2" />
                <path d="M6 6.5h4M6 9h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </a>
          </div>

          {/* ── TRUST MICRO-COPY ─────────────────────────────────────── */}
          <p className="mt-6 text-[#D9E8E2]/25 text-xs font-mono tracking-wide">
            No credit card required · SOC 2 Type II · 99.99% SLA
          </p>
        </div>

        {/* ── SOCIAL PROOF MARQUEE ─────────────────────────────────────── */}
        {/*
          CSS keyframes are defined in tailwind.config.js:
            animation: { marquee: 'marquee 28s linear infinite' }
            keyframes:  { marquee: { '0%': { transform: 'translateX(0%)' },
                                     '100%': { transform: 'translateX(-50%)' } } }
          The inner track is 200% wide and contains two identical logo lists
          so the right half snaps seamlessly into place when the left half exits.
        */}
        <div className="relative z-10 pb-10 mt-auto">
          {/* Label */}
          <p className="text-center text-[#D9E8E2]/25 text-[10px] font-mono tracking-widest uppercase mb-5">
            Trusted by innovative teams worldwide
          </p>

          {/* Marquee fade masks */}
          <div className="relative overflow-hidden">
            <div
              className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 z-10"
              style={{
                background:
                  "linear-gradient(to right, #172B36 0%, transparent 100%)",
              }}
            />
            <div
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 z-10"
              style={{
                background:
                  "linear-gradient(to left, #172B36 0%, transparent 100%)",
              }}
            />

            {/* Scrolling track — 200% width, two identical halves */}
            <div className="flex animate-marquee" style={{ width: "200%" }}>
              {/* First half */}
              <div className="flex items-center gap-10 px-5" style={{ width: "50%" }}>
                {MARQUEE_LOGOS.slice(0, 10).map((name, i) => (
                  <MarqueeLogo key={`a-${i}`} name={name} seed={i} />
                ))}
              </div>
              {/* Second half — exact duplicate for seamless loop */}
              <div className="flex items-center gap-10 px-5" style={{ width: "50%" }}>
                {MARQUEE_LOGOS.slice(0, 10).map((name, i) => (
                  <MarqueeLogo key={`b-${i}`} name={name} seed={i} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MARQUEE LOGO CHIP — placeholder; swap inner content for <img> when ready
// ─────────────────────────────────────────────────────────────────────────────
function MarqueeLogo({ name, seed }) {
  // Alternate between mint and saffron accent dots for visual rhythm
  const accentColor = seededRandom(seed * 3) > 0.5 ? "#D9E8E2" : "#FF9932";

  return (
    <div className="flex items-center gap-2 whitespace-nowrap flex-shrink-0">
      {/* Placeholder logomark — swap with <img src={...} alt={name} className="h-5 w-auto opacity-40" /> */}
      <span
        className="w-5 h-5 rounded flex items-center justify-center text-[9px] font-mono font-bold opacity-40"
        style={{
          backgroundColor: accentColor + "18",
          color: accentColor,
          border: `1px solid ${accentColor}28`,
        }}
      >
        {name.charAt(0)}
      </span>
      <span
        className="text-sm font-semibold opacity-35 tracking-tight"
        style={{ color: "#D9E8E2" }}
      >
        {name}
      </span>
    </div>
  );
}
