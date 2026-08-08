import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface ProjectEmblemsProps {
  /** Pauses the render loop when the section is scrolled off-screen — perf gate. */
  active: boolean
}

// ---------------------------------------------------------------------------
// 1. HeartSync Pro — ECG/heartbeat motif. A smooth tube traces one QRS-style
// spike pattern (repeated twice within its slot); the whole tube throbs on a
// "lub-dub" double-pulse rhythm (scale + emissive flash) rather than scrolling,
// so it stays fully confined to its slot instead of spilling into neighbours.
const ECG_POINTS: [number, number][] = [
  [-0.62, 0], [-0.42, 0], [-0.3, 0], [-0.24, 0.16], [-0.19, -0.38], [-0.14, 0.28], [-0.06, 0],
  [0.08, 0], [0.2, 0], [0.26, 0.16], [0.31, -0.38], [0.36, 0.28], [0.46, 0], [0.62, 0],
]

// Twin-peaked "lub-dub" envelope, looping once per beat cycle. Windows are kept wide
// enough (relative to the cycle) that the throb reads clearly within a couple of
// seconds of looking at it, rather than being a rare, easy-to-miss blip.
function heartbeatPulse(t: number, freq: number) {
  const phase = (t * freq) % 1
  const lub = Math.exp(-Math.pow((phase - 0.1) / 0.07, 2))
  const dub = Math.exp(-Math.pow((phase - 0.32) / 0.09, 2))
  return lub * 0.6 + dub * 0.4
}

function HeartbeatEmblem({ x, color }: { x: number; color: string }) {
  const groupRef = useRef<THREE.Group>(null)
  const matRef = useRef<THREE.MeshStandardMaterial>(null)

  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(ECG_POINTS.map(([px, py]) => new THREE.Vector3(px, py, 0)))
    return new THREE.TubeGeometry(curve, 120, 0.018, 8, false)
  }, [])

  useFrame((state) => {
    const pulse = heartbeatPulse(state.clock.elapsedTime, 0.75)
    if (groupRef.current) {
      groupRef.current.scale.set(1, 1 + pulse * 0.6, 1)
    }
    if (matRef.current) {
      matRef.current.emissiveIntensity = 0.3 + pulse * 0.9
    }
  })

  return (
    <group ref={groupRef} position={[x, 0, 0]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          ref={matRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.3}
          roughness={0.35}
          metalness={0.3}
        />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------------------
// 2. StocKast — animated candlestick chart. A row of small vertical bars with
// deterministic-but-shifting heights (golden-angle pseudo-noise, no Math.random
// so it's stable across StrictMode double-invoke), alternating up/down colors,
// each with a thin wick line — reads as live market data ticking.
const CANDLE_COUNT = 6

function candleHeight(i: number, t: number, seed: number) {
  const base = 0.22 + (((i * 47 + seed) % 10) / 10) * 0.2
  const wobble = Math.sin(t * 0.6 + i * 1.7 + seed) * 0.08
  return Math.max(0.08, base + wobble)
}

function Candle({ x, i, seed, up }: { x: number; i: number; seed: number; up: boolean }) {
  const boxRef = useRef<THREE.Mesh>(null)
  const wickRef = useRef<THREE.Mesh>(null)
  const color = up ? '#A855F7' : '#1E1B4B'

  useFrame((state) => {
    const h = candleHeight(i, state.clock.elapsedTime, seed)
    if (boxRef.current) {
      boxRef.current.scale.y = h
      boxRef.current.position.y = -0.3 + h / 2
    }
    if (wickRef.current) {
      wickRef.current.scale.y = h * 1.5
      wickRef.current.position.y = -0.3 + h / 2
    }
  })

  return (
    <group position={[x, 0, 0]}>
      <mesh ref={wickRef}>
        <cylinderGeometry args={[0.006, 0.006, 1, 6]} />
        <meshBasicMaterial color={color} transparent opacity={0.4} />
      </mesh>
      <mesh ref={boxRef}>
        <boxGeometry args={[0.06, 1, 0.06]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          roughness={0.3}
          metalness={0.35}
        />
      </mesh>
    </group>
  )
}

function CandlestickEmblem({ x }: { x: number }) {
  const slot = 0.16
  const candles = useMemo(
    () =>
      Array.from({ length: CANDLE_COUNT }, (_, i) => ({
        i,
        x: (i - (CANDLE_COUNT - 1) / 2) * slot,
        up: i % 2 === 0,
      })),
    []
  )

  return (
    <group position={[x, 0, 0]}>
      {candles.map(c => (
        <Candle key={c.i} x={c.x} i={c.i} seed={11} up={c.up} />
      ))}
    </group>
  )
}

// ---------------------------------------------------------------------------
// 3. Carbon Footprint Optimizer — route/node network. A handful of small nodes
// connected by thin path segments, with a bright pulse traveling continuously
// along the route to suggest live routing/optimization.
const ROUTE_NODES: [number, number][] = [
  [-0.55, -0.12], [-0.28, 0.22], [0, -0.18], [0.28, 0.2], [0.55, -0.08],
]

function segmentBetween(a: THREE.Vector3, b: THREE.Vector3) {
  const mid = a.clone().add(b).multiplyScalar(0.5)
  const dir = b.clone().sub(a)
  const length = dir.length()
  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  )
  return { mid, length, quaternion }
}

function RoutePulse({ nodes, color }: { nodes: THREE.Vector3[]; color: string }) {
  const ref = useRef<THREE.Mesh>(null)
  const segments = nodes.length - 1

  useFrame((state) => {
    const mesh = ref.current
    if (!mesh || segments <= 0) return
    const t = (state.clock.elapsedTime * 0.28) % 1
    const scaled = t * segments
    const segIndex = Math.min(Math.floor(scaled), segments - 1)
    const localT = scaled - segIndex
    const a = nodes[segIndex]
    const b = nodes[segIndex + 1]
    mesh.position.lerpVectors(a, b, localT)
  })

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.035, 16, 16]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  )
}

function RouteEmblem({ x, color }: { x: number; color: string }) {
  const groupRef = useRef<THREE.Group>(null)

  const nodes = useMemo(() => ROUTE_NODES.map(([nx, ny]) => new THREE.Vector3(nx, ny, 0)), [])
  const links = useMemo(
    () => nodes.slice(0, -1).map((a, i) => segmentBetween(a, nodes[i + 1])),
    [nodes]
  )

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.z += delta * 0.02
  })

  return (
    <group ref={groupRef} position={[x, 0, 0]}>
      {links.map((link, i) => (
        <mesh key={i} position={link.mid} quaternion={link.quaternion}>
          <cylinderGeometry args={[0.006, 0.006, link.length, 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.35} />
        </mesh>
      ))}
      {nodes.map((n, i) => (
        <mesh key={i} position={n}>
          <icosahedronGeometry args={[0.035, 0]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.4}
            roughness={0.3}
            metalness={0.4}
          />
        </mesh>
      ))}
      <RoutePulse nodes={nodes} color="#FDBA74" />
    </group>
  )
}

// ---------------------------------------------------------------------------
// Spaces the three emblems evenly across the canvas's current world width, so
// they land roughly under the three project cards at the md breakpoint (and
// just read as ambient motion otherwise) — same technique PhilosophyEmblems
// uses for its four-card layout.
function ProjectEmblemsLayout() {
  const { viewport } = useThree()
  const slot = viewport.width / 3
  const xs = [0, 1, 2].map(i => (i - 1) * slot)

  return (
    <>
      <HeartbeatEmblem x={xs[0]} color="#EC4899" />
      <CandlestickEmblem x={xs[1]} />
      <RouteEmblem x={xs[2]} color="#F97316" />
    </>
  )
}

// One shared canvas behind the projects card grid — three small, thematically
// distinct 3D motifs (heartbeat line / candlestick chart / route network), one
// per card. Confined to a short top band so they sit near each card's header
// instead of drifting over the description/tags, same discipline as
// PhilosophyEmblems.
export default function ProjectEmblems({ active }: ProjectEmblemsProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.5], fov: 35 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      frameloop={active ? 'always' : 'never'}
    >
      <ambientLight intensity={0.7} />
      <pointLight position={[2, 2, 3]} intensity={1} color="#EC4899" />
      <pointLight position={[-2, -1, 2]} intensity={0.5} color="#6B21A8" />
      <ProjectEmblemsLayout />
    </Canvas>
  )
}
