import { useState, useEffect, useRef, useCallback } from 'react'
import { useGameStore } from '../store/gameStore'

export default function FishingGame() {
  const [position, setPosition] = useState(0)
  const [result, setResult] = useState<'pending'|'success'|'fail'>('pending')
  const currentPosition = useRef(0)
  const finished = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(()=>{
    let start:number|undefined
    let frame=0
    const tick=(now:number)=>{
      if(finished.current)return
      start??=now
      const cycle=((now-start)*.11)%200
      currentPosition.current=cycle<=100?cycle:200-cycle
      setPosition(currentPosition.current)
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    closeRef.current?.focus()
    return()=>{cancelAnimationFrame(frame);if(timer.current)clearTimeout(timer.current)}
  },[])

  const catchNow=useCallback(()=>{
    if(finished.current)return
    finished.current=true
    const success=currentPosition.current>=35 && currentPosition.current<=65
    setResult(success?'success':'fail')
    timer.current=setTimeout(()=>{
      const store=useGameStore.getState()
      if(success && store.nearbyFish)store.catchFish(store.nearbyFish.id)
      store.endFishing(success)
    },1200)
  },[])
  const cancel=useCallback(()=>{
    if(finished.current)return
    finished.current=true
    useGameStore.getState().endFishing(false)
  },[])
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)catchNow()}
      if(e.key==='Escape'){e.preventDefault();cancel()}
    }
    window.addEventListener('keydown',key)
    return()=>window.removeEventListener('keydown',key)
  },[catchNow,cancel])
  return(
    <section className="fishing-game" role="dialog" aria-modal="true" aria-labelledby="fishing-title">
      <button ref={closeRef} className="modal-close" type="button" aria-label="Annuler la pêche" onClick={cancel} disabled={result!=='pending'}>×</button>
      <h2 id="fishing-title">Une prise !</h2>
      {result==='pending'?<>
        <p>Appuie dans la zone verte.</p>
        <div className="timing-bar" aria-label="Indicateur de pêche"><div className="timing-indicator" style={{left:`calc(${position}% - 3px)`}}/></div>
        <button type="button" className="catch-button" onClick={catchNow}>Attraper · Espace</button>
      </>:<div className={`fishing-result ${result}`} role="status">{result==='success'?'Bravo ! +100 points':'Raté, prochaine tentative !'}</div>}
    </section>
  )
}
