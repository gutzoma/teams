import { useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

// Generates the two characteristic sinusoidal seam curves of a baseball
function useBaseballSeams(radius = 1.52) {
  return useMemo(() => {
    const R   = radius
    const N   = 300
    const mat = new THREE.MeshStandardMaterial({ color: '#cc1515', roughness: 0.65, metalness: 0.0 })

    const makeSeam = (offsetAngle = 0) => {
      const pts = []
      for (let i = 0; i <= N; i++) {
        const t   = (i / N) * Math.PI * 2
        // sinusoidal latitude oscillation — this matches the real baseball seam path
        const phi   = t + offsetAngle
        const theta = Math.PI / 2 + 0.58 * Math.sin(2 * t)
        pts.push(new THREE.Vector3(
          R * Math.sin(theta) * Math.cos(phi),
          R * Math.cos(theta),
          R * Math.sin(theta) * Math.sin(phi),
        ))
      }
      const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5)
      const geo   = new THREE.TubeGeometry(curve, 300, 0.028, 8, true)
      return new THREE.Mesh(geo, mat)
    }

    return [makeSeam(0), makeSeam(Math.PI)] // two seams 180° apart
  }, [radius])
}

function Baseball() {
  const meshRef  = useRef()
  const groupRef = useRef()
  const seams    = useBaseballSeams(1.505)

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (meshRef.current) {
      meshRef.current.rotation.x = t * 0.25
      meshRef.current.rotation.y = t * 0.4
    }
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.7) * 0.25
    }
  })

  return (
    <group ref={groupRef}>
      <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.4}>
        <group ref={meshRef}>
          {/* Ball body */}
          <mesh castShadow>
            <sphereGeometry args={[1.5, 128, 128]} />
            <meshStandardMaterial
              color="#f4ede0"
              roughness={0.35}
              metalness={0.0}
              envMapIntensity={0.6}
            />
          </mesh>

          {/* Seam stitches */}
          {seams.map((seam, i) => (
            <primitive key={i} object={seam} />
          ))}

          {/* Fine stitching dots along each seam */}
          <StitchDots radius={1.51} />
        </group>
      </Float>
    </group>
  )
}

// Small raised dots to simulate thread texture on the seams
function StitchDots({ radius = 1.51 }) {
  const dots = useMemo(() => {
    const R     = radius
    const count = 80
    const mat   = new THREE.MeshStandardMaterial({ color: '#aa0f0f', roughness: 0.8 })
    const geo   = new THREE.SphereGeometry(0.018, 6, 6)
    const group = new THREE.Group()

    for (let s = 0; s < 2; s++) {
      const offset = s === 0 ? 0 : Math.PI
      for (let i = 0; i < count; i++) {
        const t     = (i / count) * Math.PI * 2
        const phi   = t + offset
        const theta = Math.PI / 2 + 0.58 * Math.sin(2 * t)
        const mesh  = new THREE.Mesh(geo, mat)
        mesh.position.set(
          R * Math.sin(theta) * Math.cos(phi),
          R * Math.cos(theta),
          R * Math.sin(theta) * Math.sin(phi),
        )
        group.add(mesh)
      }
    }
    return group
  }, [radius])

  return <primitive object={dots} />
}

function StadiumField() {
  return (
    <group position={[0, -3.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Grass */}
      <mesh receiveShadow>
        <circleGeometry args={[28, 64]} />
        <meshStandardMaterial color="#1e6b2e" roughness={0.95} metalness={0} />
      </mesh>
      {/* Dirt infield */}
      <mesh position={[0, 0, 0.01]}>
        <ringGeometry args={[0, 7, 4]} />
        <meshStandardMaterial color="#7a4f2e" roughness={1} />
      </mesh>
      {/* Pitcher's mound */}
      <mesh position={[0, 0, 0.02]}>
        <circleGeometry args={[1.2, 32]} />
        <meshStandardMaterial color="#6e4428" roughness={1} />
      </mesh>
      {/* Foul lines */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 14, 14, 0.015]} rotation={[0, 0, side * Math.PI / 4]}>
          <planeGeometry args={[0.12, 28]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} opacity={0.6} transparent />
        </mesh>
      ))}
    </group>
  )
}

function FloatingParticles() {
  const pointsRef = useRef()

  const points = useMemo(() => {
    const positions = new Float32Array(120 * 3)
    for (let i = 0; i < 120; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 32
      positions[i * 3 + 1] = (Math.random() - 0.5) * 22
      positions[i * 3 + 2] = (Math.random() - 0.5) * 22
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const mat = new THREE.PointsMaterial({
      size: 0.07, color: '#80c0ff',
      transparent: true, opacity: 0.6, sizeAttenuation: true,
    })
    return new THREE.Points(geo, mat)
  }, [])

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.025
    }
  })

  return <primitive ref={pointsRef} object={points} />
}

function Lights() {
  return (
    <>
      {/* Strong ambient so nothing is pitch-black */}
      <ambientLight intensity={1.8} color="#d8eaff" />

      {/* Main key light — warm white from upper-front-left */}
      <directionalLight
        position={[-6, 10, 8]}
        intensity={3.5}
        color="#fff8f0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Fill light — soft blue from right */}
      <directionalLight position={[8, 4, 2]} intensity={1.5} color="#aad4ff" />

      {/* Rim / back light — cool blue from behind */}
      <directionalLight position={[0, 3, -10]} intensity={1.2} color="#6699ff" />

      {/* Stadium-style spot lights from above */}
      <spotLight
        position={[-8, 14, 4]}
        angle={0.35} penumbra={0.6}
        intensity={80} color="#fff5e0"
        castShadow
      />
      <spotLight
        position={[8, 14, 4]}
        angle={0.35} penumbra={0.6}
        intensity={80} color="#fff5e0"
        castShadow
      />

      {/* Subtle blue accent below the ball */}
      <pointLight position={[0, -2, 4]} intensity={6} color="#3366ff" />
    </>
  )
}

function CameraRig() {
  const { camera } = useThree()
  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    camera.position.x = Math.sin(t * 0.07) * 2.5
    camera.position.y = 2 + Math.sin(t * 0.05) * 0.4
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 2, 8], fov: 58 }}
      shadows
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.4 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <CameraRig />
      <Lights />
      <Stars radius={120} depth={60} count={4000} factor={4} saturation={0} fade speed={0.8} />
      <Sparkles count={50} scale={10} size={1.5} speed={0.3} color="#80c0ff" opacity={0.6} />
      <Baseball />
      <StadiumField />
      <FloatingParticles />
      {/* Lighter fog so field is visible but scene has depth */}
      <fog attach="fog" args={['#08102a', 25, 60]} />
    </Canvas>
  )
}
