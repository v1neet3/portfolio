import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Billboard, Sparkles, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import eyesNeverSleeps from '../assets/collections/piece-10-eyes-never-sleeps.jpg'

interface EyeSceneProps {
  /** Pauses the render loop when the section is scrolled off-screen — perf gate. Default true. */
  active?: boolean
}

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

// The real artwork ("Eyes Never Sleeps" — a real eye-shaped kaleidoscope mandala Vineet
// drew) is the dominant, clearly legible layer — full eye shape and lettering intact via
// contain-fit — with a soft palette-matched glow behind it and only a faint fiber trim at
// the very edge so the linework doesn't compete with the artwork.
function buildEyeTexture(artworkImage?: HTMLImageElement | null): THREE.CanvasTexture {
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

interface AccentConfig {
  radius: number
  speed: number
  offset: number
  height: number
  size: number
  color: string
  geo: 'octahedron' | 'icosahedron'
}

// A handful of small orbiting shards for visual texture around the eye — no narrative
// tie to scroll, just idle ambient motion. Cosmic-purple (AI & Data Science) and
// tribal-orange (Business Analytics) nod to Vision's dual-degree throughline without
// needing a convergence/split story to carry it.
const ACCENTS: AccentConfig[] = [
  { radius: 1.9, speed: 0.22, offset: 0, height: 0.5, size: 0.1, color: '#6B46C1', geo: 'icosahedron' },
  { radius: 2.15, speed: -0.17, offset: 2.1, height: -0.4, size: 0.08, color: '#F97316', geo: 'octahedron' },
  { radius: 2.3, speed: 0.14, offset: 4.0, height: 0.2, size: 0.09, color: '#EC4899', geo: 'icosahedron' },
]

function EyeAccent({ radius, speed, offset, height, size, color, geo }: AccentConfig) {
  const ref = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    const mesh = ref.current
    if (!mesh) return
    const t = state.clock.elapsedTime * speed + offset
    mesh.position.set(Math.cos(t) * radius, height + Math.sin(t * 1.6) * 0.12, Math.sin(t) * radius)
    mesh.rotation.x += delta * 0.5
    mesh.rotation.y += delta * 0.35
  })

  return (
    <mesh ref={ref}>
      {geo === 'octahedron' && <octahedronGeometry args={[size, 0]} />}
      {geo === 'icosahedron' && <icosahedronGeometry args={[size, 0]} />}
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} roughness={0.3} metalness={0.3} transparent opacity={0.8} />
    </mesh>
  )
}

// Blink cycle: mostly open, a quick close-and-reopen every ~5s — same visual idea as
// CustomCursor's SVG eye, giving the construct a sense of being alive rather than a
// static image, without any dependency on scroll position.
function blinkScaleY(t: number): number {
  const cycle = 5.2
  const phase = t % cycle
  const closeStart = cycle - 0.3
  if (phase < closeStart) return 1
  const p = (phase - closeStart) / 0.3
  return p < 0.5 ? 1 - p * 2 * 0.94 : 0.06 + (p - 0.5) * 2 * 0.94
}

function EyeMesh() {
  const outerRef = useRef<THREE.Group>(null)
  const lidRef = useRef<THREE.Group>(null)
  const scleraRef = useRef<THREE.Mesh>(null)
  const irisRef = useRef<THREE.Mesh>(null)
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const { pointer } = useThree()

  const artworkTexture = useTexture(eyesNeverSleeps)
  const eyeTexture = useMemo(() => buildEyeTexture(artworkTexture.image as HTMLImageElement), [artworkTexture])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    const outer = outerRef.current
    if (outer) {
      // cursor parallax on the whole construct — same convention as HeroScene
      outer.rotation.y = THREE.MathUtils.lerp(outer.rotation.y, pointer.x * 0.25, 0.05)
      outer.rotation.x = THREE.MathUtils.lerp(outer.rotation.x, -pointer.y * 0.15, 0.05)
      outer.position.y = THREE.MathUtils.lerp(outer.position.y, Math.sin(t * 0.35) * 0.07, 0.05)
    }

    if (lidRef.current) {
      lidRef.current.scale.y = blinkScaleY(t)
    }

    if (scleraRef.current) {
      scleraRef.current.rotation.y += delta * 0.05
    }

    if (irisRef.current) {
      // gentle breathing pulse — subtle, not a pupil dilation narrative, just "alive"
      const breathe = 1 + Math.sin(t * 0.9) * 0.03
      irisRef.current.scale.setScalar(breathe)
      irisRef.current.rotation.z += delta * 0.05
    }

    if (ringA.current) ringA.current.rotation.z += delta * 0.12
    if (ringB.current) ringB.current.rotation.z -= delta * 0.08
  })

  return (
    <group ref={outerRef}>
      <group ref={lidRef}>
        {/* Sclera — soft glowing eyeball shell behind the artwork */}
        <mesh ref={scleraRef}>
          <sphereGeometry args={[1.3, 48, 48]} />
          <meshStandardMaterial color="#2d1b69" roughness={0.5} metalness={0.15} emissive="#6B21A8" emissiveIntensity={0.2} />
        </mesh>

        {/* Iris — the real "Eyes Never Sleeps" artwork, camera-facing so it always reads
            whole (sphere UV wrap would put its front-facing point out of sync with the
            texture's center and cut a seam across it). Positioned just outside the
            sclera sphere's radius (1.3) so it isn't occluded by the sclera's own surface. */}
        <Billboard position={[0, 0, 1.38]}>
          <mesh ref={irisRef}>
            <planeGeometry args={[2.2, 2.2]} />
            <meshStandardMaterial map={eyeTexture} roughness={0.35} metalness={0.15} emissive="#6B21A8" emissiveIntensity={0.15} transparent />
          </mesh>
        </Billboard>
      </group>

      {/* orbiting rings — echo the "rings" motif in the hero scene */}
      <mesh ref={ringA} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[1.85, 0.008, 16, 100]} />
        <meshBasicMaterial color="#EC4899" transparent opacity={0.35} />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 1.8, Math.PI / 6, 0]}>
        <torusGeometry args={[2.1, 0.006, 16, 100]} />
        <meshBasicMaterial color="#A855F7" transparent opacity={0.22} />
      </mesh>

      {ACCENTS.map((cfg, i) => (
        <EyeAccent key={i} {...cfg} />
      ))}
    </group>
  )
}

export default function EyeScene({ active = true }: EyeSceneProps) {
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
      {/* internal Suspense boundary — useTexture (loading the real artwork) suspends,
          and R3F needs the boundary inside the Canvas tree to catch it, same convention
          CollectionsRing3D used for its image/video cards. */}
      <Suspense fallback={null}>
        <EyeMesh />
      </Suspense>
    </Canvas>
  )
}
