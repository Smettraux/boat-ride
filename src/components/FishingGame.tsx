import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '../store/gameStore'

export default function FishingGame() {
  const [indicatorPosition, setIndicatorPosition] = useState(0)
  const [direction, setDirection] = useState(1) // 1 = droite, -1 = gauche
  const [result, setResult] = useState<'pending' | 'success' | 'fail'>('pending')
  const [showResult, setShowResult] = useState(false)

  const nearbyFish = useGameStore((state) => state.nearbyFish)
  const endFishing = useGameStore((state) => state.endFishing)
  const catchFish = useGameStore((state) => state.catchFish)

  // Animation de l'indicateur
  useEffect(() => {
    if (showResult) return

    const speed = 2 // Vitesse de déplacement
    const interval = setInterval(() => {
      setIndicatorPosition((pos) => {
        const newPos = pos + direction * speed

        // Rebondir aux bords
        if (newPos >= 100) {
          setDirection(-1)
          return 100
        }
        if (newPos <= 0) {
          setDirection(1)
          return 0
        }

        return newPos
      })
    }, 16) // ~60fps

    return () => clearInterval(interval)
  }, [direction, showResult])

  // Gestion de la touche espace
  const handleCatch = useCallback(() => {
    if (showResult) return

    // Zone verte : entre 40% et 60%
    const isInGreenZone = indicatorPosition >= 35 && indicatorPosition <= 65

    setResult(isInGreenZone ? 'success' : 'fail')
    setShowResult(true)

    // Attendre un peu puis fermer
    setTimeout(() => {
      if (isInGreenZone && nearbyFish) {
        catchFish(nearbyFish.id)
      }
      endFishing(isInGreenZone)
    }, 1500)
  }, [indicatorPosition, showResult, nearbyFish, catchFish, endFishing])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        handleCatch()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleCatch])

  return (
    <div className="fishing-game">
      <h2>🎣 Pêche en cours !</h2>

      {!showResult ? (
        <>
          <p>Appuyez sur ESPACE quand l'indicateur est dans la zone verte !</p>

          <div className="timing-bar">
            <div
              className="timing-indicator"
              style={{ left: `calc(${indicatorPosition}% - 4px)` }}
            />
          </div>

          <p>Timing : {Math.round(indicatorPosition)}%</p>
        </>
      ) : (
        <div className={`fishing-result ${result}`}>
          {result === 'success' ? (
            <>
              <p>🎉 BRAVO !</p>
              <p>+100 points</p>
            </>
          ) : (
            <>
              <p>😢 Raté !</p>
              <p>Le poisson s'est échappé...</p>
            </>
          )}
        </div>
      )}
    </div>
  )
}
