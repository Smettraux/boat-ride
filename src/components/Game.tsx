import Water from './Water'
import Boat from './Boat'
import Wake from './Wake'
import { SmokeTrail, SplashEffects, BoatContactShadow } from './BoatEffects'
import FishObjective from './FishObjective'
import CameraController from './CameraController'
import Island from './Island'
import Buoy from './Buoy'
import { useGameStore } from '../store/gameStore'

export default function Game() {
  const fishes = useGameStore((state) => state.fishes)
  const buoys = useGameStore((state) => state.buoys)
  const islands = useGameStore((state) => state.islands)

  return (
    <>
      {/* Caméra qui suit le bateau */}
      <CameraController />

      {/* Plan d'eau */}
      <Water />

      {/* Bateau pilotable */}
      <Boat />
      <BoatContactShadow />
      <Wake />
      <SmokeTrail />
      <SplashEffects />

      {/* === ÎLES === */}
      {islands.map(island => (
        <Island
          key={island.id}
          id={island.id}
          position={island.position}
          scale={island.scale}
        />
      ))}

      {/* === BOUÉES === */}
      {buoys.map(buoy => (
        <Buoy
          key={buoy.id}
          position={buoy.position}
          color={buoy.color}
          wobbleX={buoy.wobbleX}
          wobbleZ={buoy.wobbleZ}
        />
      ))}

      {/* Objectifs à pêcher */}
      {fishes
        .filter(fish => !fish.caught)
        .map(fish => (
          <FishObjective
            key={fish.id}
            fish={fish}
          />
        ))}
    </>
  )
}
