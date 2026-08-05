import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { type Config, type ViewId, DAEMMUNG, FENSTER, RINNE, ZIEGEL, VIEWS } from '../config'

/* Haus-Maße */
const W = 8 // Breite (x)
const D = 6 // Tiefe (z)
const H = 3 // Traufhöhe
const OVER_Z = 0.4 // Überstand Traufe
const OVER_X = 0.3 // Überstand Ortgang
const RISE = 2.4 // Firsthöhe über Traufe

const HALF_D = D / 2 + OVER_Z // 3.4
const SLOPE = Math.hypot(HALF_D, RISE) // Sparrenlänge
const ANGLE = Math.atan2(RISE, HALF_D)
const ROOF_W = W + OVER_X * 2

/* Ortgang: Ziegel + Lattung enden vor dem Brett, das Brett kappt die Stirnseiten */
const VERGE_T = 0.14
const DECK_W = ROOF_W - VERGE_T * 2 + 0.04 // 0.02 Überlappung je Seite, kein Haarriss
/* Wie hoch die Dachebene an der Giebelwand über der Traufhöhe liegt.
   Ohne das klafft zwischen Wand und Dachfläche ein Keil. */
const GABLE_RISE = RISE * (1 - D / 2 / HALF_D)

const pick = <T extends { id: string }>(arr: T[], id: string) => arr.find((o) => o.id === id) ?? arr[0]
const damp = (cur: number, to: number, dt: number, s = 4) => THREE.MathUtils.damp(cur, to, s, dt)

/* ---------------- Dachseite (eine Fläche) ---------------- */

function RoofSide({
  side,
  cfg,
  eRef,
  skylights,
}: {
  side: 1 | -1
  cfg: Config
  eRef: React.MutableRefObject<number>
  skylights: number
}) {
  const covering = useRef<THREE.Group>(null!)
  const insulation = useRef<THREE.Group>(null!)

  const ziegel = pick(ZIEGEL, cfg.ziegel)
  const daemm = pick(DAEMMUNG, cfg.daemmung)
  const t = daemm.thickness ?? 0
  const thick = useRef(t)

  const rows = 13
  const rowPitch = SLOPE / rows

  useFrame((_, dt) => {
    const e = eRef.current
    thick.current = damp(thick.current, t, dt, 5)
    const th = thick.current
    covering.current.position.y = 0.2 + th + 1.5 * e
    insulation.current.position.y = 0.1 + th / 2 + 0.55 * e
    insulation.current.scale.y = Math.max(th, 0.001) / 0.2
    const m = insulation.current.children[0] as THREE.Mesh
    ;(m.material as THREE.MeshStandardMaterial).opacity = th < 0.02 ? 0 : 1
  })

  return (
    <group position={[0, H + RISE / 2, (side * (HALF_D / 2)) as number]} rotation={[side * ANGLE, 0, 0]}>
      {/* Sparren — enden hinter dem Traufbrett, sonst stecken die Köpfe in der Rinne */}
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} castShadow position={[-W / 2 + 0.4 + i * ((W - 0.8) / 8), -0.12, -0.11]}>
          <boxGeometry args={[0.11, 0.24, SLOPE - 0.22]} />
          <meshStandardMaterial color="#8a6a48" roughness={0.9} />
        </mesh>
      ))}

      {/* Traufbrett: kappt die Sparrenköpfe */}
      <mesh castShadow position={[0, -0.09, SLOPE / 2 - 0.06]}>
        <boxGeometry args={[DECK_W, 0.34, 0.12]} />
        <meshStandardMaterial color="#ded8cd" roughness={0.9} />
      </mesh>

      {/* Ortgang-Blende: bleibt beim Tragwerk und schließt den Spalt zur Giebelwand.
          Steckt im Normalzustand im Ortgangbrett, beim Abheben trennen sich beide sichtbar. */}
      {[1, -1].map((x) => (
        <mesh key={`b${x}`} castShadow position={[x * (ROOF_W / 2 - VERGE_T / 2 - 0.005), 0.1, 0]}>
          <boxGeometry args={[VERGE_T - 0.04, 0.34, SLOPE]} />
          <meshStandardMaterial color="#ded8cd" roughness={0.9} />
        </mesh>
      ))}

      {/* Dämmschicht (skaliert in y) */}
      <group ref={insulation}>
        <mesh castShadow>
          <boxGeometry args={[W - 0.2, 0.2, SLOPE - 0.15]} />
          <meshStandardMaterial color={daemm.color} roughness={1} transparent />
        </mesh>
      </group>

      {/* Eindeckung: Lattung + Ziegelreihen + Dachfenster */}
      <group ref={covering}>
        {/* Ortgangbrett: kappt die Stirnseiten von Ziegeln und Lattung */}
        {[1, -1].map((x) => (
          <mesh key={`o${x}`} castShadow position={[x * (ROOF_W / 2 - VERGE_T / 2), -0.075, 0]}>
            <boxGeometry args={[VERGE_T, 0.34, SLOPE]} />
            <meshStandardMaterial color="#e0dacf" roughness={0.9} />
          </mesh>
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={`l${i}`} position={[0, -0.06, -SLOPE / 2 + 0.35 + i * ((SLOPE - 0.7) / 5)]}>
            <boxGeometry args={[DECK_W - 0.08, 0.06, 0.09]} />
            <meshStandardMaterial color="#c2a377" roughness={1} />
          </mesh>
        ))}
        {Array.from({ length: rows }).map((_, i) => (
          <mesh key={`t${i}`} castShadow receiveShadow position={[0, 0, SLOPE / 2 - (i + 0.5) * rowPitch]}>
            <boxGeometry args={[DECK_W, 0.085, rowPitch * 0.94]} />
            <meshStandardMaterial
              color={ziegel.color}
              roughness={ziegel.id === 'schiefer' ? 0.45 : 0.78}
              metalness={ziegel.id === 'schiefer' ? 0.25 : 0.05}
            />
          </mesh>
        ))}

        {side === 1 &&
          Array.from({ length: skylights }).map((_, i) => {
            const spread = skylights === 1 ? [0] : skylights === 2 ? [-1.5, 1.5] : [-2.6, 0, 2.6]
            return (
              <group key={`sk${i}`} position={[spread[i], 0.1, 0.25]}>
                <mesh castShadow>
                  <boxGeometry args={[1.05, 0.14, 1.35]} />
                  <meshStandardMaterial color="#20242a" roughness={0.5} metalness={0.4} />
                </mesh>
                <mesh position={[0, 0.09, 0]}>
                  <boxGeometry args={[0.85, 0.06, 1.15]} />
                  <meshStandardMaterial
                    color="#9ec7de"
                    roughness={0.08}
                    metalness={0.1}
                    transparent
                    opacity={0.85}
                    emissive="#3d6d88"
                    emissiveIntensity={0.35}
                  />
                </mesh>
              </group>
            )
          })}
      </group>
    </group>
  )
}

/* ---------------- Haus ---------------- */

export function House({ view, cfg }: { view: ViewId; cfg: Config }) {
  const eRef = useRef(0)
  const ridge = useRef<THREE.Mesh>(null!)
  const rinne = pick(RINNE, cfg.rinne)
  const skylights = Number(pick(FENSTER, String(cfg.fenster)).id)

  /* Fünfeck statt Dreieck: die Oberkanten liegen exakt auf der Dachebene,
     dadurch schließt die Wand fugenlos an die Sparrenlage an. */
  const gable = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-D / 2, 0)
    s.lineTo(D / 2, 0)
    s.lineTo(D / 2, GABLE_RISE)
    s.lineTo(0, RISE)
    s.lineTo(-D / 2, GABLE_RISE)
    s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false })
  }, [])

  useFrame((_, dt) => {
    eRef.current = damp(eRef.current, VIEWS[view].explode ? 1 : 0, dt, 3.2)
    ridge.current.position.y = H + RISE + 0.06 + 1.5 * eRef.current
  })

  return (
    <group>
      {/* Baukörper */}
      <mesh castShadow receiveShadow position={[0, H / 2, 0]}>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial color="#e7e2d9" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[W + 0.12, 0.24, D + 0.12]} />
        <meshStandardMaterial color="#b9b3a8" roughness={1} />
      </mesh>

      {/* Giebel */}
      {[1, -1].map((s) => (
        <mesh key={s} geometry={gable} castShadow position={[s * (W / 2) - (s === 1 ? 0 : 0.22), H, 0]} rotation={[0, Math.PI / 2, 0]}>
          <meshStandardMaterial color="#ded8cd" roughness={0.95} />
        </mesh>
      ))}

      {/* Fenster + Tür */}
      {[-2.6, 2.6].map((x) => (
        <group key={x} position={[x, 1.75, D / 2 + 0.02]}>
          <mesh>
            <boxGeometry args={[1.3, 1.15, 0.08]} />
            <meshStandardMaterial color="#2c3035" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[1.12, 0.97, 0.04]} />
            <meshStandardMaterial color="#8fb6cc" roughness={0.1} metalness={0.2} emissive="#2b4d61" emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.05, D / 2 + 0.03]}>
        <boxGeometry args={[1.05, 2.1, 0.1]} />
        <meshStandardMaterial color="#4a3b30" roughness={0.7} />
      </mesh>
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, 1.75, -D / 2 - 0.02]}>
          <boxGeometry args={[1.1, 1.0, 0.08]} />
          <meshStandardMaterial color="#2c3035" roughness={0.6} />
        </mesh>
      ))}

      {/* Dachflächen */}
      <RoofSide side={1} cfg={cfg} eRef={eRef} skylights={skylights} />
      <RoofSide side={-1} cfg={cfg} eRef={eRef} skylights={0} />

      {/* First */}
      <mesh ref={ridge} castShadow position={[0, H + RISE + 0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.13, 0.13, ROOF_W, 12]} />
        <meshStandardMaterial color={pick(ZIEGEL, cfg.ziegel).color} roughness={0.7} />
      </mesh>

      {/* Schornstein */}
      <mesh castShadow position={[-2.5, 4.6, -1.1]}>
        <boxGeometry args={[0.7, 2.6, 0.7]} />
        <meshStandardMaterial color="#a8402f" roughness={0.95} />
      </mesh>
      <mesh position={[-2.5, 5.95, -1.1]}>
        <boxGeometry args={[0.86, 0.14, 0.86]} />
        <meshStandardMaterial color="#5c5c60" roughness={0.9} />
      </mesh>

      {/* Dachrinne + Fallrohre */}
      {[1, -1].map((s) => (
        <mesh key={s} castShadow position={[0, H - 0.05, s * (HALF_D + 0.05)]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, ROOF_W - 0.1, 16, 1, true]} />
          <meshStandardMaterial color={rinne.color} roughness={0.35} metalness={0.75} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {[
        [W / 2 - 0.2, HALF_D + 0.05],
        [-W / 2 + 0.2, HALF_D + 0.05],
      ].map(([x, z], i) => (
        <mesh key={i} castShadow position={[x, (H - 0.1) / 2, z]}>
          <cylinderGeometry args={[0.08, 0.08, H - 0.1, 12]} />
          <meshStandardMaterial color={rinne.color} roughness={0.35} metalness={0.75} />
        </mesh>
      ))}
    </group>
  )
}

export { HALF_D, H, ROOF_W }
