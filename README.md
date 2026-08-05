# Dachkonfigurator — MVP

Interaktiver 3D-Dachkonfigurator. Links das Haus, rechts die Optionen.
Klickbare Punkte am Modell fliegen die Kamera weich in den jeweiligen Detail-View;
Materialwechsel sind sofort am Modell sichtbar.

```bash
npm install
npm run dev
```

## Was drin ist

| Bereich | Live am Modell |
|---|---|
| Dacheindeckung | Ziegelfarbe/-material inkl. First |
| Dämmung | Dach hebt sich, Schichten fächern auf (Ziegel → Dämmung → Sparren), Dämmstärke animiert mit |
| Dachfenster | 0–3 Fenster erscheinen auf der Dachfläche |
| Dachrinne | Rinne + Fallrohre wechseln Material (Titanzink/Kupfer/Anthrazit) |

Keine Preise im UI — der Footer zeigt die getroffene Auswahl und den CTA.

## Aufbau

```
src/
  config.ts          Views (Kamerapositionen), Optionen, Hotspot-Positionen
  three/House.tsx    Prozedurales Haus + Dachaufbau, Explode-Animation
  three/Scene.tsx    Canvas, Licht, Env-Map, Kamerafahrt (CameraRig), Hotspots, Boden
  App.tsx            Layout + Konfigurations-Panel
  index.css          Styles
```

**Kamerafahrt:** `CameraRig` dämpft Position und Blickpunkt pro Frame auf das Ziel des
aktiven Views und übergibt danach an OrbitControls — der Nutzer kann jederzeit
weiterdrehen, ohne dass die Animation dagegenhält.

**Explode:** `House` dämpft einen Faktor `e` (0→1) und verschiebt Eindeckung und
Dämmschicht entlang der Dachnormalen. Die Dämmstärke wird separat gedämpft, dadurch
wächst die Schicht beim Wechsel sichtbar.

**Env-Map:** aus einem Canvas-Gradienten via PMREM erzeugt — keine externen HDRIs,
funktioniert offline. Wichtig: `three/examples/jsm/...` nicht importieren, das zieht
eine zweite Three-Instanz und killt den Render-Loop.

## Bewusst noch nicht drin (für die Live-Version)

- Echte Geometrie/Dachformen (Walm, Gauben, reale m²) statt Beispielhaus
- Texturen statt Flächenfarben, Ambient Occlusion
- Lead-Übergabe hinter „Angebot anfordern"
- Mobile: Panel liegt unter der Bühne, aber ohne eigene Touch-Optimierung
