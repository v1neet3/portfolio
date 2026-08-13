import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Billboard, Sparkles, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import eyesNeverSleeps from '../assets/collections/piece-10-eyes-never-sleeps.jpg'

interface EyeSceneProps {
  /** 0 -> two clusters fully separated, 1 -> merged into one resolved form. Derived by
   *  VisionSection from useInView's continuous viewProgress — see that file's comment
   *  for why the mapping isn't a naive linear remap of the full -1..1 range. */
  scrollProgress: number
  /** Pauses the render loop when the section is scrolled off-screen — perf gate. Default true. */
  active?: boolean
}

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1)
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// Scales an image to fit entirely within a square canvas region (letterboxed, not
// cropped) — the artwork's own almond eye-shape outline and lettering run edge-to-edge
// in the source image, so a center-crop (object-fit: cover) sliced them off and left
// only the abstract circular mandala. Contain-fit keeps the whole eye intact.
function drawContainImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, size: number) {
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  if (!w || !h) return
  const scale = Math.min(size / w, size / h)
  const dw = w * scale
  const dh = h * scale
  const dx = (size - dw) / 2
  const dy = (size - dh) / 2
  ctx.drawImage(img, 0, 0, w, h, dx, dy, dw, dh)
}

// Procedurally paints the texture for the RESOLVED/merged form. The real artwork
// ("Eyes Never Sleeps" — a real eye-shaped kaleidoscope mandala Vineet drew) is the
// dominant, clearly legible layer — full eye shape and lettering intact via contain-fit
// — with a soft palette-matched glow behind it and only a faint fiber trim at the very
// edge so the linework doesn't compete with the artwork. This texture only ever lands on
// the merged core, never the two separated clusters — it's the payoff of the
// convergence, not present from frame one.
function buildCoreTexture(artworkImage?: HTMLImageElement | null): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const cx = size / 2
  const cy = size / 2

  if (ctx) {
    const base = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.5)
    base.addColorStop(0, '#F97316')
    base.addColorStop(0.28, '#EC4899')
    base.addColorStop(0.62, '#6B21A8')
    base.addColorStop(1, '#1E1B4B')
    ctx.fillStyle = base
    ctx.fillRect(0, 0, size, size)

    if (artworkImage) {
      ctx.save()
      ctx.globalAlpha = 0.95
      drawContainImage(ctx, artworkImage, size)
      ctx.restore()
    }

    ctx.globalAlpha = 0.12
    const fibers = 96
    for (let i = 0; i < fibers; i++) {
      const angle = (i / fibers) * Math.PI * 2
      const wobble = Math.sin(i * 12.9898) * 5
      const innerR = size * 0.46
      const outerR = size * 0.5 + wobble
      ctx.strokeStyle = i % 2 === 0 ? '#ffffff' : '#2d1b69'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR)
      ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

interface ShardLayout {
  position: [number, number, number]
  scale: number
}

// Deterministic pseudo-scatter (golden-angle spiral, no Math.random) so cluster layout
// is stable across renders/StrictMode double-invoke without needing a seeded RNG dep.
function buildClusterLayout(count: number, spread: number, seedOffset: number): ShardLayout[] {
  const layout: ShardLayout[] = []
  for (let i = 0; i < count; i++) {
    const t = i + seedOffset
    const theta = t * 2.399963 // golden angle
    const r = spread * Math.sqrt((i + 0.5) / count)
    const x = Math.cos(theta) * r
    const y = Math.sin(theta) * r * 0.7
    const z = Math.sin(t * 1.7) * spread * 0.35
    layout.push({
      position: [x, y, z],
      scale: 0.16 + (((t * 37) % 10) / 10) * 0.14,
    })
  }
  return layout
}

// Cool cluster — the AI & Data Science side: icosahedron shards, cosmic-purple/deep-blue.
const CLUSTER_A_COLOR = '#6B46C1'
const CLUSTER_A_EMISSIVE = '#1E1B4B'
// Warm cluster — the Business Analytics side: octahedron shards, tribal-orange/mystic-pink.
const CLUSTER_B_COLOR = '#F97316'
const CLUSTER_B_EMISSIVE = '#EC4899'

const CLUSTER_A_START: [number, number, number] = [-2.5, 0.9, -0.4]
const CLUSTER_B_START: [number, number, number] = [2.5, -0.9, 0.4]

function EyeMesh({ scrollProgress }: EyeSceneProps) {
  const outerGroupRef = useRef<THREE.Group>(null)
  const clusterARef = useRef<THREE.Group>(null)
  const clusterBRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const { pointer } = useThree()

  const artworkTexture = useTexture(eyesNeverSleeps)
  const coreTexture = useMemo(
    () => buildCoreTexture(artworkTexture.image as HTMLImageElement),
    [artworkTexture]
  )

  const clusterALayout = useMemo(() => buildClusterLayout(8, 1.1, 0), [])
  const clusterBLayout = useMemo(() => buildClusterLayout(8, 1.1, 4.2), [])

  useFrame((_, delta) => {
    const outer = outerGroupRef.current
    if (outer) {
      // cursor parallax on the whole construct — same convention as HeroScene
      outer.rotation.y = THREE.MathUtils.lerp(outer.rotation.y, pointer.x * 0.3, 0.05)
      outer.rotation.x = THREE.MathUtils.lerp(outer.rotation.x, -pointer.y * 0.2, 0.05)
    }

    const eased = easeInOutCubic(clamp01(scrollProgress))
    // clusters finish their inward travel by 75% of the scroll range
    const travel = clamp01(eased / 0.75)
    // shards dissolve away over the last 45%, core grows over the last 50% — overlap
    // the two windows so the handoff crossfades instead of popping
    const dissolve = clamp01((eased - 0.55) / 0.45)
    const coreGrow = clamp01((eased - 0.5) / 0.5)

    const a = clusterARef.current
    if (a) {
      a.position.x = THREE.MathUtils.lerp(CLUSTER_A_START[0], 0, travel)
      a.position.y = THREE.MathUtils.lerp(CLUSTER_A_START[1], 0, travel)
      a.position.z = THREE.MathUtils.lerp(CLUSTER_A_START[2], 0, travel)
      a.rotation.y += delta * (1.4 - travel * 1.1)
      a.rotation.z = THREE.MathUtils.lerp(a.rotation.z, travel * Math.PI * 1.5, 0.06)
      a.scale.setScalar(THREE.MathUtils.lerp(1, 0.05, dissolve))
    }

    const b = clusterBRef.current
    if (b) {
      b.position.x = THREE.MathUtils.lerp(CLUSTER_B_START[0], 0, travel)
      b.position.y = THREE.MathUtils.lerp(CLUSTER_B_START[1], 0, travel)
      b.position.z = THREE.MathUtils.lerp(CLUSTER_B_START[2], 0, travel)
      b.rotation.y -= delta * (1.2 - travel * 0.9)
      b.rotation.z = THREE.MathUtils.lerp(b.rotation.z, -travel * Math.PI * 1.3, 0.06)
      b.scale.setScalar(THREE.MathUtils.lerp(1, 0.05, dissolve))
    }

    const core = coreRef.current
    if (core) {
      core.scale.setScalar(THREE.MathUtils.lerp(0.001, 1, coreGrow))
      // in-plane spin only (not rotation.y) — core is a camera-facing Billboard plane
      // now, so a Y-axis rotation would foreshorten/flip the artwork edge-on instead of
      // reading as a gentle spinning medallion
      core.rotation.z += delta * 0.12
    }

    if (ringA.current) {
      ringA.current.rotation.z += delta * 0.15
      ringA.current.scale.setScalar(THREE.MathUtils.lerp(0, 1, coreGrow))
    }
    if (ringB.current) {
      ringB.current.rotation.z -= delta * 0.1
      ringB.current.scale.setScalar(THREE.MathUtils.lerp(0, 1, coreGrow))
    }
  })

  return (
    <group ref={outerGroupRef}>
      {/* Cluster A — AI & Data Science, cool cosmic-purple icosahedron shards */}
      <group ref={clusterARef} position={CLUSTER_A_START}>
        {clusterALayout.map((s, i) => (
          <mesh key={`a-${i}`} position={s.position} scale={s.scale}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={CLUSTER_A_COLOR}
              emissive={CLUSTER_A_EMISSIVE}
              emissiveIntensity={0.45}
              roughness={0.35}
              metalness={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Cluster B — Business Analytics, warm tribal-orange octahedron shards */}
      <group ref={clusterBRef} position={CLUSTER_B_START}>
        {clusterBLayout.map((s, i) => (
          <mesh key={`b-${i}`} position={s.position} scale={s.scale}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={CLUSTER_B_COLOR}
              emissive={CLUSTER_B_EMISSIVE}
              emissiveIntensity={0.45}
              roughness={0.3}
              metalness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Resolved form — the real artwork lands here, grown from nothing as the payoff.
          A camera-facing Billboard plane rather than a wrapped sphere: sphere UV mapping
          put the texture's front-facing point out of sync with its center, cutting the
          eye artwork's seam right across the visible face. A flat plane shows it whole. */}
      <Billboard>
        <mesh ref={coreRef} scale={0.001}>
          <planeGeometry args={[2.3, 2.3]} />
          <meshStandardMaterial
            map={coreTexture}
            roughness={0.35}
            metalness={0.15}
            emissive="#6B21A8"
            emissiveIntensity={0.15}
            transparent
          />
        </mesh>
      </Billboard>

      {/* orbiting rings — echo the "rings" in the hero scene, arrive with the core */}
      <mesh ref={ringA} rotation={[Math.PI / 2.4, 0, 0]} scale={0}>
        <torusGeometry args={[2.0, 0.008, 16, 100]} />
        <meshBasicMaterial color="#EC4899" transparent opacity={0.35} />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 1.8, Math.PI / 6, 0]} scale={0}>
        <torusGeometry args={[2.3, 0.006, 16, 100]} />
        <meshBasicMaterial color="#A855F7" transparent opacity={0.22} />
      </mesh>
    </group>
  )
}

export default function EyeScene({ scrollProgress, active = true }: EyeSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      frameloop={active ? 'always' : 'never'}
    >
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 3, 4]} intensity={1.2} color="#EC4899" />
      <pointLight position={[-3, -2, 2]} intensity={0.6} color="#6B21A8" />
      <Sparkles count={70} scale={6} size={2} speed={0.2} color="#EC4899" opacity={0.35} />
      {/* internal Suspense boundary — useTexture (loading the real artwork onto the
          resolved core) suspends, and R3F needs the boundary inside the Canvas tree to
          catch it, same convention CollectionsRing3D used for its image/video cards. */}
      <Suspense fallback={null}>
        <EyeMesh scrollProgress={scrollProgress} />
      </Suspense>
    </Canvas>
  )
}
