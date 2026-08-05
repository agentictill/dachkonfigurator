import * as THREE from 'three'

export type ViewId = 'overview' | 'ziegel' | 'daemmung' | 'fenster' | 'rinne'

export type StepId = Exclude<ViewId, 'overview'>

export type Config = {
  ziegel: string
  daemmung: string
  fenster: number
  rinne: string
}

export const DEFAULT_CONFIG: Config = {
  ziegel: 'anthrazit',
  daemmung: 'mineral',
  fenster: 1,
  rinne: 'titanzink',
}

/* ---------- Kamera-Views ---------- */

export type View = {
  id: ViewId
  label: string
  kicker: string
  headline: string
  sub: string
  pos: THREE.Vector3
  target: THREE.Vector3
  /** Dach abheben + Schichten auffächern */
  explode: boolean
}

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

export const VIEWS: Record<ViewId, View> = {
  overview: {
    id: 'overview',
    label: 'Übersicht',
    kicker: 'Ihr Dach',
    headline: 'Wählen Sie einen Bereich',
    sub: 'Klicken Sie einen Punkt am Haus an, um ihn zu konfigurieren.',
    pos: v(15.5, 11, 18.5),
    target: v(0, 2.6, 0),
    explode: false,
  },
  ziegel: {
    id: 'ziegel',
    label: 'Dacheindeckung',
    kicker: 'Schritt 1',
    headline: 'Dacheindeckung',
    sub: 'Material und Farbton der Ziegel — live am Modell.',
    pos: v(8.5, 10.5, 12.5),
    target: v(0, 4.3, 1.0),
    explode: false,
  },
  daemmung: {
    id: 'daemmung',
    label: 'Dämmung',
    kicker: 'Schritt 2',
    headline: 'Aufsparren-Dämmung',
    sub: 'Das Dach hebt sich — Sie sehen den Aufbau Schicht für Schicht.',
    pos: v(14, 8.8, 14),
    target: v(0, 5.2, 0),
    explode: true,
  },
  fenster: {
    id: 'fenster',
    label: 'Dachfenster',
    kicker: 'Schritt 3',
    headline: 'Dachfenster',
    sub: 'Mehr Tageslicht unterm Dach.',
    pos: v(6, 8.6, 13),
    target: v(1.2, 4.2, 2.0),
    explode: false,
  },
  rinne: {
    id: 'rinne',
    label: 'Dachrinne',
    kicker: 'Schritt 4',
    headline: 'Dachrinne & Fallrohr',
    sub: 'Entwässerung, die zum Haus passt.',
    pos: v(4.5, 4.4, 11.5),
    target: v(0, 2.9, 3.2),
    explode: false,
  },
}

export const STEP_ORDER: StepId[] = ['ziegel', 'daemmung', 'fenster', 'rinne']

/* ---------- Optionen ---------- */

export type Option = {
  id: string
  name: string
  desc: string
  color: string
  /** nur Dämmung */
  thickness?: number
  meta?: string
}

export const ZIEGEL: Option[] = [
  { id: 'anthrazit', name: 'Flachziegel Anthrazit', desc: 'Matt engobiert', color: '#2e3237', meta: 'Beton' },
  { id: 'ziegelrot', name: 'Tondachziegel Naturrot', desc: 'Klassisch gebrannt', color: '#a8452b', meta: 'Ton' },
  { id: 'schiefer', name: 'Schiefer Grau', desc: 'Naturstein, Altdeutsche Deckung', color: '#565d66', meta: 'Naturstein' },
  { id: 'braun', name: 'Tondachziegel Edelbraun', desc: 'Glasiert', color: '#4a342a', meta: 'Ton' },
]

export const DAEMMUNG: Option[] = [
  { id: 'keine', name: 'Keine Dämmung', desc: 'Bestand bleibt', color: '#3a3f46', thickness: 0.0, meta: 'U ≈ 1,4 W/m²K' },
  { id: 'mineral', name: 'Mineralwolle 180 mm', desc: 'Bewährter Standard', color: '#d8cfa6', thickness: 0.2, meta: 'U ≈ 0,20 W/m²K' },
  { id: 'holzfaser', name: 'Holzfaser 220 mm', desc: 'Ökologisch, sehr guter Hitzeschutz', color: '#b8894f', thickness: 0.26, meta: 'U ≈ 0,16 W/m²K' },
  { id: 'pur', name: 'PUR-Aufsparren 140 mm', desc: 'Schlank, höchste Dämmleistung', color: '#e9dfc6', thickness: 0.16, meta: 'U ≈ 0,15 W/m²K' },
]

export const FENSTER: Option[] = [
  { id: '0', name: 'Ohne Dachfenster', desc: 'Geschlossene Fläche', color: '#3a3f46' },
  { id: '1', name: '1 Dachfenster', desc: '78 × 118 cm, Holz-Kunststoff', color: '#8fb3c9' },
  { id: '2', name: '2 Dachfenster', desc: 'Symmetrisch gesetzt', color: '#8fb3c9' },
  { id: '3', name: '3 Dachfenster', desc: 'Maximaler Lichteinfall', color: '#8fb3c9' },
]

export const RINNE: Option[] = [
  { id: 'titanzink', name: 'Titanzink', desc: 'Standard, langlebig', color: '#9aa3ab' },
  { id: 'kupfer', name: 'Kupfer', desc: 'Edel, patiniert mit den Jahren', color: '#b4703c' },
  { id: 'anthrazit', name: 'Anthrazit beschichtet', desc: 'Passend zur dunklen Deckung', color: '#33363b' },
]

export const GROUPS: Record<StepId, Option[]> = {
  ziegel: ZIEGEL,
  daemmung: DAEMMUNG,
  fenster: FENSTER,
  rinne: RINNE,
}

export function optionOf(view: StepId, cfg: Config): Option {
  const id = view === 'fenster' ? String(cfg.fenster) : (cfg[view] as string)
  return GROUPS[view].find((o) => o.id === id) ?? GROUPS[view][0]
}

/* ---------- Hotspots am Modell ---------- */

export const HOTSPOTS: { view: StepId; label: string; pos: [number, number, number] }[] = [
  { view: 'ziegel', label: 'Dacheindeckung', pos: [-1.6, 4.7, 1.4] },
  { view: 'daemmung', label: 'Dämmung', pos: [4.5, 4.3, -0.9] },
  { view: 'fenster', label: 'Dachfenster', pos: [2.2, 3.95, 2.6] },
  { view: 'rinne', label: 'Dachrinne', pos: [-3.0, 2.95, 3.45] },
]
