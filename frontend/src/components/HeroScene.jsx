import { useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

function Baseball() {
  const meshRef  = useRef()
  const groupRef = useRef()

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (meshRef.current) {
      meshRef.current.rotation.x = t * 0.3
      meshRef.current.rotation.y = t * 0.5
    }
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.8) * 0.3
    }
  })

  return (
    <group ref={groupRef}>
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
        <mesh ref={meshRef} castShadow>
          <sphereGeometry args={[1.5, 64, 64]} />
          <meshStandardMaterial color="#f5f0e8" roughness={0.3} metalness={0.05} />
        </mesh>
        {/* Baseball seams */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, Math.PI / 4]}>
            <torusGeometry args={[1.52, 0.03, 8, 60, Math.PI]} />
            <meshStandardMaterial color="#cc2020" roughness={0.8} />
          </mesh>
        ))}
      </Float>
    </group>
  )
}

function StadiumField() {
  return (
    <group position={[0, -4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh receiveShadow>
        <circleGeometry args={[30, 64]} />
        <meshStandardMaterial color="#1a5c28" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <ringGeometry args={[0, 8, 4]} />
        <meshStandardMaterial color="#8b5e3c" roughness={0.95} />
      </mesh>
    </group>
  )
}

function FloatingParticles() {
  const pointsRef = useRef()

  const points = useMemo(() => {
    const positions = new Float32Array(80 * 3)
    for (let i = 0; i < 80; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 30
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const mat = new THREE.PointsMaterial({ size: 0.08, color: '#60aaff', transparent: true, opacity: 0.7, sizeAttenuation: true })
    return new THREE.Points(geo, mat)
  }, [])

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.03
    }
  })

  return <primitive ref={pointsRef} object={points} />
}

function SpotLights() {
  return (
    <>
      <spotLight position={[-10, 15, 5]} angle={0.4} penumbra={0.5} intensity={50} color="#ffffff" castShadow />
      <spotLight position={[10, 15, 5]}  angle={0.4} penumbra={0.5} intensity={50} color="#ffffff" castShadow />
      <spotLight position={[0, 12, -8]}  angle={0.5} penumbra={0.8} intensity={30} color="#90baff" />
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 5, 0]} intensity={10} color="#0060e6" />
    </>
  )
}

function CameraRig() {
  const { camera } = useThree()
  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    camera.position.x = Math.sin(t * 0.08) * 3
    camera.position.y = 2 + Math.sin(t * 0.05) * 0.5
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 2, 8], fov: 60 }}
      shadows
      gl={{ antialias: true, alpha: true }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <CameraRig />
      <SpotLights />
      <Stars radius={100} depth={60} count={3000} factor={4} saturation={0} fade speed={1} />
      <Sparkles count={40} scale={8} size={2} speed={0.4} color="#60aaff" />
      <Baseball />
      <StadiumField />
      <FloatingParticles />
      <fog attach="fog" args={['#050a14', 20, 50]} />
    </Canvas>
  )
}
