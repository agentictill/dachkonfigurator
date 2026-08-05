import { useState } from 'react'
import { Scene } from './three/Scene'
import { DEFAULT_CONFIG, GROUPS, STEP_ORDER, VIEWS, optionOf, type Config, type StepId, type ViewId } from './config'

export default function App() {
  const [view, setViewState] = useState<ViewId>('overview')
  const [cfg, setCfg] = useState<Config>(DEFAULT_CONFIG)
  /* Besuchte Schritte — auf Mobile erscheint die Auswahl erst, wenn alle durch sind */
  const [seen, setSeen] = useState<StepId[]>([])
  const meta = VIEWS[view]
  const stepIdx = STEP_ORDER.indexOf(view as StepId)
  const done = STEP_ORDER.every((s) => seen.includes(s))

  const setView = (v: ViewId) => {
    setViewState(v)
    if (v !== 'overview') setSeen((prev) => (prev.includes(v) ? prev : [...prev, v]))
  }

  const set = (v: StepId, id: string) =>
    setCfg((c) => ({ ...c, [v]: v === 'fenster' ? Number(id) : id }))

  return (
    <div className="app">
      <div className="stage">
        <Scene view={view} cfg={cfg} onPick={setView} />

        <header className="brand">
          <span className="brand__mark" />
          <span>Dachkonfigurator</span>
        </header>

        <div className={`stage__caption ${view === 'overview' ? '' : 'is-step'}`} key={view}>
          <span className="kicker">{meta.kicker}</span>
          <h2>{meta.headline}</h2>
          <p>{meta.sub}</p>
        </div>

        {view !== 'overview' && (
          <button className="ghost stage__back" onClick={() => setView('overview')}>
            ← Übersicht
          </button>
        )}
        <span className="stage__hint">Ziehen zum Drehen · Scrollen zum Zoomen</span>
      </div>

      <aside className="panel">
        <div className="panel__scroll">
          {view === 'overview' ? (
            <>
              <div className="panel__head">
                <h1>Ihr Dach, Ihre Wahl</h1>
                <p>Vier Entscheidungen — alles sofort am Modell sichtbar.</p>
              </div>
              <ul className="steps">
                {STEP_ORDER.map((s, i) => {
                  const o = optionOf(s, cfg)
                  return (
                    <li key={s}>
                      <button className="step" onClick={() => setView(s)}>
                        <span className="step__no">{i + 1}</span>
                        <span className="swatch" style={{ background: o.color }} />
                        <span className="step__text">
                          <strong>{VIEWS[s].label}</strong>
                          <em>{o.name}</em>
                        </span>
                        <span className="step__go" aria-hidden="true">
                          →
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          ) : (
            <>
              <div className="panel__head">
                <button className="ghost" onClick={() => setView('overview')}>
                  ← Alle Bereiche
                </button>
                <h1>{meta.headline}</h1>
                <p>{meta.sub}</p>
              </div>

              <ul className="options">
                {GROUPS[view].map((o) => {
                  const active = optionOf(view, cfg).id === o.id
                  return (
                    <li key={o.id}>
                      <button
                        className={`option ${active ? 'is-active' : ''}`}
                        onClick={() => set(view, o.id)}
                        aria-pressed={active}
                      >
                        <span className="swatch swatch--lg" style={{ background: o.color }} />
                        <span className="option__text">
                          <strong>{o.name}</strong>
                          <em>{o.desc}</em>
                          {o.meta && <span className="tag">{o.meta}</span>}
                        </span>
                        <span className="option__check" aria-hidden="true">
                          {active ? '✓' : ''}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>

              <nav className="stepnav">
                <button className="ghost" disabled={stepIdx <= 0} onClick={() => setView(STEP_ORDER[stepIdx - 1])}>
                  Zurück
                </button>
                <span>
                  {stepIdx + 1} / {STEP_ORDER.length}
                </span>
                <button
                  className="ghost"
                  disabled={stepIdx >= STEP_ORDER.length - 1}
                  onClick={() => setView(STEP_ORDER[stepIdx + 1])}
                >
                  Weiter
                </button>
              </nav>
            </>
          )}
        </div>

        <footer className={`summary ${done ? 'is-done' : ''}`}>
          {view !== 'overview' && (
            <div className="summary__list">
              <span className="summary__label">Ihre Auswahl</span>
              {STEP_ORDER.map((s) => (
                <div className={`summary__row ${s === view ? 'is-current' : ''}`} key={s}>
                  <span>{VIEWS[s].label}</span>
                  <span>{optionOf(s, cfg).name}</span>
                </div>
              ))}
            </div>
          )}
          <button className="cta">Angebot anfordern</button>
          <small>Wir melden uns mit einem Angebot für Ihr Dach.</small>
        </footer>
      </aside>
    </div>
  )
}
