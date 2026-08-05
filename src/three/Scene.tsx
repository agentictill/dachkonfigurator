import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { House } from './House'
import { HOTSPOTS, VIEWS, type Config, type ViewId } from '../config'

/* -------- Kamerafahrt: dämpft Position + Blickpunkt, gibt danach an OrbitControls zurück -------- */
function CameraRig({ view, controls }: { view: ViewId; controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera } = useThree()
  const flying = useRef(true)
  const goal = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())

  useEffect(() => {
    goal.current.copy(VIEWS[view].pos)
    look.current.copy(VIEWS[view].target)
    flying.current = true
  }, [view])

  useFrame((_, dt) => {
    if (!flying.current || !controls.current) return
    const k = 1 - Math.pow(0.0009, Math.min(dt, 0.05))
    camera.position.lerp(goal.current, k)
    controls.current.target.lerp(look.current, k)
    controls.current.update()
    if (camera.position.distanceTo(goal.current) < 0.04) flying.current = false
  })

  return null
}

/* -------- Klickpunkt am Modell -------- */
function Hotspot({
  pos,
  label,
  active,
  onClick,
}: {
  pos: [number, number, number]
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <Html position={pos} center distanceFactor={12} zIndexRange={[20, 0]}>
      <button className={`hotspot ${active ? 'is-on' : 'is-off'}`} onClick={onClick} tabIndex={active ? 0 : -1}>
        <span className="hotspot__dot" />
        <span className="hotspot__label">{label}</span>
      </button>
    </Html>
  )
}

function Ground() {
  return (
    <group>
      {/* Diorama-Platte: genau EINE Fläche auf y=0 (Deckel), sonst Z-Fighting mit dem Gras */}
      <mesh receiveShadow position={[0, -1, 0]}>
        <cylinderGeometry args={[9.2, 8.5, 2, 72]} />
        <meshStandardMaterial attach="material-0" color="#332b21" roughness={1} />
        <meshStandardMaterial attach="material-1" color="#4e5941" roughness={1} />
        <meshStandardMaterial attach="material-2" color="#1c1814" roughness={1} />
      </mesh>
      {/* Weg — leicht angehoben + PolygonOffset, damit er sauber auf dem Deckel liegt */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 4.9]}>
        <planeGeometry args={[2.2, 3.4]} />
        <meshStandardMaterial color="#6a6459" roughness={1} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      {[
        [-6.2, 2.2, 1.15],
        [6.0, -3.0, 0.95],
        [-5.2, -4.2, 0.8],
      ].map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <mesh castShadow position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.14, 0.2, 1.4, 8]} />
            <meshStandardMaterial color="#5b4632" roughness={1} />
          </mesh>
          <mesh castShadow position={[0, 2.1, 0]}>
            <coneGeometry args={[1.05, 2.6, 10]} />
            <meshStandardMaterial color="#4a6b45" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Scene({
  view,
  cfg,
  onPick,
}: {
  view: ViewId
  cfg: Config
  onPick: (v: ViewId) => void
}) {
  const controls = useRef<OrbitControlsImpl | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 400)
    return () => clearTimeout(t)
  }, [])

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [16, 12, 18], fov: 34 }}
      gl={{ antialias: true }}
      onCreated={({ gl, scene }) => {
        gl.shadowMap.type = THREE.PCFSoftShadowMap
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        scene.fog = new THREE.Fog('#0d1014', 24, 62)
        // Env-Map aus einem Gradienten: Reflexionen für Zink/Kupfer/Glas, ohne externes HDRI
        const c = document.createElement('canvas')
        c.width = 8
        c.height = 128
        const ctx = c.getContext('2d')!
        const g = ctx.createLinearGradient(0, 0, 0, 128)
        g.addColorStop(0, '#dce8f7')
        g.addColorStop(0.48, '#8fa2b8')
        g.addColorStop(0.52, '#4a4f47')
        g.addColorStop(1, '#20241f')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 8, 128)
        const tex = new THREE.CanvasTexture(c)
        tex.mapping = THREE.EquirectangularReflectionMapping
        tex.colorSpace = THREE.SRGBColorSpace
        const pmrem = new THREE.PMREMGenerator(gl)
        scene.environment = pmrem.fromEquirectangular(tex).texture
        scene.environmentIntensity = 0.5
        pmrem.dispose()
        tex.dispose()
      }}
    >
      <color attach="background" args={['#0d1014']} />

      <hemisphereLight args={['#cfe3ff', '#2a2b26', 0.75]} />
      <directionalLight
        position={[9, 14, 7]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0006}
      />
      <directionalLight position={[-10, 6, -8]} intensity={0.55} color="#8fb6ff" />

      <House view={view} cfg={cfg} />
      <Ground />

      {ready &&
        HOTSPOTS.map((h) => (
          <Hotspot key={h.view} pos={h.pos} label={h.label} active={view === 'overview'} onClick={() => onPick(h.view)} />
        ))}

      <CameraRig view={view} controls={controls} />
      <OrbitControls
        ref={controls}
        enablePan={false}
        minDistance={7}
        maxDistance={30}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2.15}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  )
}
