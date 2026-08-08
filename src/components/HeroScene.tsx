import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles, useVideoTexture } from '@react-three/drei'
import * as THREE from 'three'
import raatVideo from '../assets/collections/piece-08-raat-motion.m4v'

// Ambient backdrop — the "raat" neon night-street loop composited behind the whole
// hero construct as atmosphere, not a competing focal point. A large BackSide sphere
// wrapped around the camera (same useVideoTexture technique CollectionsRing3D used for
// its video cards) so the glowing cyan/blue eye motifs read as environment, not a framed
// clip. Additive blending + low opacity keeps the wordmark/CTA legible on top.
function applySRGBColorSpace(texture: THREE.Texture) {
  texture.colorSpace = THREE.SRGBColorSpace
}

function VideoBackdrop() {
  const texture = useVideoTexture(raatVideo)
  useEffect(() => {
    applySRGBColorSpace(texture)
  }, [texture])

  return (
    <mesh>
      <sphereGeometry args={[13, 32, 32]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.BackSide}
        transparent
        opacity={0.32}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

interface ShardConfig {
  radius: number
  speed: number
  offset: number
  height: number
  size: number
  color: string
  geo: 'octahedron' | 'tetrahedron' | 'icosahedron'
}

// A single small polyhedron orbiting the core at its own radius/speed/height — self-
// contained (owns its own useFrame) rather than driven by the parent group, so each one
// can spin and drift independently while still riding along with the group's overall
// pointer-parallax/idle-drift rotation.
function Shard({ radius, speed, offset, height, size, color, geo }: ShardConfig) {
  const ref = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    const mesh = ref.current
    if (!mesh) return
    const t = state.clock.elapsedTime * speed + offset
    mesh.position.set(Math.cos(t) * radius, height + Math.sin(t * 1.7) * 0.15, Math.sin(t) * radius)
    mesh.rotation.x += delta * 0.4
    mesh.rotation.y += delta * 0.3
  })

  return (
    <mesh ref={ref}>
      {geo === 'octahedron' && <octahedronGeometry args={[size, 0]} />}
      {geo === 'tetrahedron' && <tetrahedronGeometry args={[size, 0]} />}
      {geo === 'icosahedron' && <icosahedronGeometry args={[size, 0]} />}
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
        roughness={0.3}
        metalness={0.3}
        transparent
        opacity={0.85}
      />
    </mesh>
  )
}

// Abstract particle/geometric hero construct — replaces the earlier eye/iris build.
// A faceted icosahedron core (wireframe shell over a translucent solid) stands in for
// the old iris+pupil, the four orbiting rings and outer glow shell are kept (a generic
// orbital motif, not eye-specific on their own), and a small cluster of orbiting
// polyhedra add particle-like richness. Same pointer-parallax + idle-drift easing on the
// group as before.
function HeroConstruct() {
  const groupRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const coreWireRef = useRef<THREE.Mesh>(null)
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const ringC = useRef<THREE.Mesh>(null)
  const ringD = useRef<THREE.Mesh>(null)
  const { pointer } = useThree()

  const shardConfigs = useMemo<ShardConfig[]>(
    () => [
      { radius: 2.7, speed: 0.18, offset: 0, height: 0.4, size: 0.26, color: '#EC4899', geo: 'octahedron' },
      { radius: 3.3, speed: -0.13, offset: 1.4, height: -0.6, size: 0.2, color: '#A855F7', geo: 'tetrahedron' },
      { radius: 2.9, speed: 0.1, offset: 3.1, height: 0.7, size: 0.22, color: '#F97316', geo: 'icosahedron' },
      { radius: 3.6, speed: -0.09, offset: 4.6, height: -0.3, size: 0.16, color: '#6B46C1', geo: 'octahedron' },
      { radius: 3.1, speed: 0.15, offset: 5.6, height: 0.2, size: 0.18, color: '#EC4899', geo: 'tetrahedron' },
    ],
    []
  )

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const group = groupRef.current
    if (group) {
      // idle drift (the hero has no scroll signal to react to, unlike EyeScene) layered
      // under pointer parallax, eased the same lerp-toward-target way as EyeScene/CollectionsRing3D
      const idleY = Math.sin(t * 0.15) * 0.12
      const idleX = Math.cos(t * 0.12) * 0.05
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, pointer.x * 0.35 + idleY, 0.04)
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, -pointer.y * 0.22 + idleX, 0.04)
      group.position.y = THREE.MathUtils.lerp(group.position.y, Math.sin(t * 0.4) * 0.08, 0.05)
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.1
      coreRef.current.rotation.x += delta * 0.06
    }
    if (coreWireRef.current) {
      coreWireRef.current.rotation.y -= delta * 0.07
      coreWireRef.current.rotation.z += delta * 0.04
    }

    if (ringA.current) ringA.current.rotation.z += delta * 0.12
    if (ringB.current) ringB.current.rotation.z -= delta * 0.08
    if (ringC.current) ringC.current.rotation.y += delta * 0.06
    if (ringD.current) ringD.current.rotation.z += delta * 0.05
  })

  return (
    <group ref={groupRef}>
      {/* core — faceted icosahedron (solid, translucent) plus a slightly larger wireframe
          shell rotating against it, standing in for the old iris/pupil sphere */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial
          color="#2d1b69"
          roughness={0.25}
          metalness={0.4}
          emissive="#A855F7"
          emissiveIntensity={0.35}
          transparent
          opacity={0.55}
        />
      </mesh>
      <mesh ref={coreWireRef}>
        <icosahedronGeometry args={[1.62, 1]} />
        <meshBasicMaterial color="#EC4899" wireframe transparent opacity={0.35} />
      </mesh>

      {/* outer glow shell — soft additive-feeling rim around the whole construct */}
      <mesh>
        <sphereGeometry args={[2.3, 48, 48]} />
        <meshBasicMaterial color="#EC4899" transparent opacity={0.05} side={THREE.BackSide} />
      </mesh>

      {/* four orbiting rings at increasing radii/inclinations — the "rings" motif the
          dead Spline scene was named for, kept since they read as generic orbital motion
          rather than eye-specific on their own */}
      <mesh ref={ringA} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[3.1, 0.01, 16, 120]} />
        <meshBasicMaterial color="#EC4899" transparent opacity={0.4} />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 1.8, Math.PI / 6, 0]}>
        <torusGeometry args={[3.55, 0.008, 16, 120]} />
        <meshBasicMaterial color="#A855F7" transparent opacity={0.28} />
      </mesh>
      <mesh ref={ringC} rotation={[Math.PI / 2.9, Math.PI / 3.5, 0]}>
        <torusGeometry args={[4.0, 0.006, 16, 120]} />
        <meshBasicMaterial color="#F97316" transparent opacity={0.18} />
      </mesh>
      <mesh ref={ringD} rotation={[Math.PI / 2.1, -Math.PI / 4, 0]}>
        <torusGeometry args={[4.45, 0.005, 16, 120]} />
        <meshBasicMaterial color="#6B46C1" transparent opacity={0.14} />
      </mesh>

      {/* orbiting geometric shards — small polyhedra adding particle-like richness around
          the core, each spinning and drifting on its own orbit */}
      {shardConfigs.map((cfg, i) => (
        <Shard key={i} {...cfg} />
      ))}
    </group>
  )
}

// Coded Three.js hero — replaces the dead Spline embed (403s, never rendered anything),
// and later replaced its own eye/iris construct with this abstract geometric build.
// Same lerp-toward-target easing conventions as EyeScene/CollectionsRing3D, plus a
// sparse particle field, since this is the very first thing a visitor sees.
export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.5], fov: 42 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.55} />
      <pointLight position={[4, 3, 5]} intensity={1.3} color="#EC4899" />
      <pointLight position={[-4, -2, 3]} intensity={0.65} color="#6B21A8" />
      <pointLight position={[0, 4, -4]} intensity={0.4} color="#F97316" />
      <Sparkles count={140} scale={11} size={2.2} speed={0.15} color="#EC4899" opacity={0.3} />
      <Suspense fallback={null}>
        <VideoBackdrop />
      </Suspense>
      <HeroConstruct />
    </Canvas>
  )
}
