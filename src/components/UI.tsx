import { useGameStore } from '../store/gameStore'
import FishingGame from './FishingGame'
import './UI.css'

export default function UI() {
  const score = useGameStore((state) => state.score)
  const nearbyFish = useGameStore((state) => state.nearbyFish)
  const isFishing = useGameStore((state) => state.isFishing)
  const fishes = useGameStore((state) => state.fishes)

  const remainingFishes = fishes.filter(f => !f.caught).length

  return (
    <div className="ui-overlay">
      {/* Score et progression */}
      <div className="ui-panel top-left">
        <h2>🎣 Boat Ride</h2>
        <p>Score: <span className="score">{score}</span></p>
        <p>Poissons restants: <span className="remaining">{remainingFishes}</span></p>
      </div>

      {/* Contrôles */}
      <div className="ui-panel bottom-left">
        <h3>Contrôles</h3>
        <p>⬆️ W / ↑ : Avancer</p>
        <p>⬇️ S / ↓ : Reculer</p>
        <p>⬅️ A / ← : Tourner gauche</p>
        <p>➡️ D / → : Tourner droite</p>
        <p>⇧ SHIFT : Boost</p>
        <p>⎵ ESPACE : Sauter</p>
        <p>🖱️ CLIC : Pêcher</p>
      </div>

      {/* Indicateur de poisson proche */}
      {nearbyFish && !isFishing && (
        <div className="fish-nearby">
          <div className="pulse-ring"></div>
          <p>🐟 Poisson détecté !</p>
          <p className="action-hint">Cliquez pour pêcher</p>
        </div>
      )}

      {/* Mini-jeu de pêche */}
      {isFishing && <FishingGame />}

      {/* Message de victoire */}
      {remainingFishes === 0 && (
        <div className="victory-screen">
          <h1>🏆 Félicitations !</h1>
          <p>Vous avez pêché tous les poissons !</p>
          <p>Score final: <span className="score">{score}</span></p>
        </div>
      )}
    </div>
  )
}
