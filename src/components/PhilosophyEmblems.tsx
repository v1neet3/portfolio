import { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface PhilosophyEmblemsProps {
  /** Pauses the render loop when the section is scrolled off-screen — perf gate. */
  active: boolean
}

const EMBLEM_COLORS = ['#EC4899', '#A855F7', '#F97316', '#6B46C1'] as const

// Small torus, rotating on two axes — echoes EyeScene's orbiting rings.
function TorusEmblem({ x, color }: { x: number; color: string }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.3
      ref.current.rotation.y += delta * 0.45
    }
  })
  return (
    <mesh ref={ref} position={[x, 0, 0]} rotation={[Math.PI / 3, 0, 0]}>
      <torusGeometry args={[0.2, 0.028, 16, 48]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.3} emissive={color} emissiveIntensity={0.25} />
    </mesh>
  )
}

// Faceted icosahedron — a "faceted sphere" in the same family as the eye construct.
function FacetedEmblem({ x, color }: { x: number; color: string }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.5
      ref.current.rotation.x += delta * 0.22
    }
  })
  return (
    <mesh ref={ref} position={[x, 0, 0]}>
      <icosahedronGeometry args={[0.22, 0]} />
      <meshStandardMaterial
        color={color}
        roughness={0.25}
        metalness={0.5}
        emissive={color}
        emissiveIntensity={0.2}
        flatShading
      />
    </mesh>
  )
}

// Tiny dark sphere + thin ring — a miniature callback to the EyeScene pupil/ring pairing.
function EyeEmblem({ x, color }: { x: number; color: string }) {
  const ringRef = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.5
  })
  return (
    <group position={[x, 0, 0]}>
      <mesh>
        <sphereGeometry args={[0.14, 24, 24]} />
        <meshStandardMaterial color="#05030a" roughness={0.2} metalness={0.5} emissive={color} emissiveIntensity={0.15} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[0.24, 0.008, 12, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} />
      </mesh>
    </group>
  )
}

// Two counter-rotating rings sharing a center — a paired-ring variant of EyeScene's ringA/ringB.
function DoubleRingEmblem({ x, color }: { x: number; color: string }) {
  const groupRef = useRef<THREE.Group>(null)
  const ringB = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.35
    if (ringB.current) ringB.current.rotation.z -= delta * 0.4
  })
  return (
    <group ref={groupRef} position={[x, 0, 0]}>
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[0.2, 0.012, 12, 40]} />
        <meshBasicMaterial color={color} transparent opacity={0.75} />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 1.6, Math.PI / 5, 0]}>
        <torusGeometry args={[0.14, 0.009, 12, 40]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} />
      </mesh>
    </group>
  )
}

// Spaces the four emblems evenly across the canvas's current world width, so they land
// roughly under the 4 cards at the lg breakpoint and just read as ambient drift otherwise.
function EmblemsLayout() {
  const { viewport } = useThree()
  const slot = viewport.width / 4
  const xs = [0, 1, 2, 3].map(i => (i - 1.5) * slot)

  return (
    <>
      <TorusEmblem x={xs[0]} color={EMBLEM_COLORS[0]} />
      <FacetedEmblem x={xs[1]} color={EMBLEM_COLORS[1]} />
      <EyeEmblem x={xs[2]} color={EMBLEM_COLORS[2]} />
      <DoubleRingEmblem x={xs[3]} color={EMBLEM_COLORS[3]} />
    </>
  )
}

// One shared canvas behind the philosophy card grid — four small rotating emblems, one
// loosely associated with each card. Sits at z-0 under the cards (z-10); the cards' existing
// translucent glass-effect (backdrop-blur) lets these read through softly instead of
// competing with the card copy for attention.
export default function PhilosophyEmblems({ active }: PhilosophyEmblemsProps) {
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
      <EmblemsLayout />
    </Canvas>
  )
}
