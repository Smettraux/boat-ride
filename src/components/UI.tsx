import { useEffect, useRef } from 'react'
import { useGameStore } from '../store/gameStore'
import { shallow } from 'zustand/shallow'
import type { Controls } from '../physics/boatPhysics'
import { sections } from '../data/portfolio'
import FishingGame from './FishingGame'
import './UI.css'

function TouchButton({control, label, children}: {control:keyof Controls, label:string, children:string}) {
  const setTouch=useGameStore(state=>state.setTouchControl)
  return <button type="button" aria-label={label} className="touch-button"
    onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);setTouch(control,true)}}
    onPointerUp={e=>{e.preventDefault();setTouch(control,false)}}
    onPointerCancel={()=>setTouch(control,false)}
    onLostPointerCapture={()=>setTouch(control,false)}>{children}</button>
}

export default function UI() {
  const {score, nearbyFish, isFishing, fishes, activeSection, nearbyIsland, visitedIslands, openSection, closeSection, startFishing} =
    useGameStore(state=>({score:state.score,nearbyFish:state.nearbyFish,isFishing:state.isFishing,fishes:state.fishes,activeSection:state.activeSection,nearbyIsland:state.nearbyIsland,visitedIslands:state.visitedIslands,openSection:state.openSection,closeSection:state.closeSection,startFishing:state.startFishing}),shallow)
  const [fishCount, totalFish]=[fishes.filter(f=>f.caught).length,fishes.length]
  const section=sections.find(s=>s.id===activeSection)
  const near=sections.find(s=>s.id===nearbyIsland)
  const closeRef=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(!section)return
    closeRef.current?.focus()
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();closeSection()}}
    window.addEventListener('keydown',escape)
    return()=>window.removeEventListener('keydown',escape)
  },[section,closeSection])
  return (
    <div className="ui-overlay">
      <header className="portfolio-header">
        <div className="identity">
          <span className="eyebrow"><span className="status-dot"/> PORTFOLIO INTERACTIF</span>
          <h1>Steve Mettraux</h1>
          <span className="identity-subtitle">Boat Ride · Carnet de bord</span>
        </div>
        <nav className="quick-nav" aria-label="Navigation du portfolio">
          {sections.slice(0,4).map(s=><button key={s.id} className={activeSection===s.id?'selected':''} type="button" onClick={()=>openSection(s.id)} disabled={isFishing}>{s.title}</button>)}
        </nav>
      </header>

      <aside className="map-card" aria-label="Carte des îles">
        <div className="map-title"><span>CARTE MARINE</span><span>{visitedIslands.length}/{sections.length}</span></div>
        <div className="map-list">
          {sections.map((s,i)=><button key={s.id} type="button" onClick={()=>openSection(s.id)} disabled={isFishing}>
            <span className={'map-marker '+(visitedIslands.includes(s.id)?'visited':'')}>{visitedIslands.includes(s.id)?'✓':String(i+1).padStart(2,'0')}</span>
            <span>{s.title}</span>
            {nearbyIsland===s.id && <span className="near-dot"/>}
          </button>)}
        </div>
        <span className="map-note">Explore ou ouvre directement une escale.</span>
      </aside>

      <div className="controls-card">
        <span className="eyebrow">PILOTAGE</span>
        <div className="control-line"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <span>ou flèches</span></div>
        <div className="control-line"><kbd>⇧</kbd> Boost <kbd>E</kbd> Explorer <kbd>␣</kbd> Saut</div>
      </div>

      <div className="fish-counter" title="Mini-jeu optionnel">
        <span>🎣</span><span>{fishCount}/{totalFish} poissons</span><span className="counter-score">{score} pts</span>
      </div>

      {!isFishing && !section && (near || nearbyFish) && (
        <div className="action-card">
          {near && <button type="button" className="action-primary" onClick={()=>openSection(near.id)}><span>Ouvrir l’escale</span><strong>{near.title}</strong><kbd>E</kbd></button>}
          {nearbyFish && <button type="button" className="action-secondary" onClick={startFishing}>🎣 Pêcher</button>}
        </div>
      )}

      {!isFishing && !section && <div className="touch-controls">
        <div className="touch-steer"><TouchButton control="left" label="Virer à gauche">◀</TouchButton><TouchButton control="right" label="Virer à droite">▶</TouchButton></div>
        <div className="touch-throttle"><TouchButton control="boost" label="Accélération">⚡</TouchButton><TouchButton control="forward" label="Avancer">▲</TouchButton><TouchButton control="backward" label="Reculer">▼</TouchButton></div>
      </div>}

      {section && (
        <div className="modal-backdrop" onClick={closeSection}>
          <section role="dialog" aria-modal="true" aria-labelledby="portfolio-title" className="portfolio-panel" onClick={e=>e.stopPropagation()}>
            <button ref={closeRef} type="button" className="modal-close" aria-label="Fermer" onClick={closeSection}>×</button>
            <span className="eyebrow">ESCALE · {section.subtitle}</span>
            <h2 id="portfolio-title">{section.title}</h2>
            <p>{section.text}</p>
            <ul>{section.highlights.map(item=><li key={item}>{item}</li>)}</ul>
            <button type="button" className="continue-button" onClick={closeSection}>Reprendre la navigation <span>→</span></button>
          </section>
        </div>
      )}

      {isFishing && <FishingGame/>}
      {fishCount===totalFish && !isFishing && !section && <div className="completion-toast">Toutes les prises sont au carnet ! 🌊</div>}
    </div>
  )
}
