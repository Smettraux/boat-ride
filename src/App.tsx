import { Canvas } from '@react-three/fiber'
import { Sky, Stats } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import Game from './components/Game'
import UI from './components/UI'

function App() {
  return (
    <>
      <Canvas
        camera={{ position: [0, 15, 15], fov: 50 }}
        shadows
      >
        {/* Lumières */}
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[50, 50, 25]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={100}
          shadow-camera-left={-50}
          shadow-camera-right={50}
          shadow-camera-top={50}
          shadow-camera-bottom={-50}
        />

        {/* Environnement */}
        <Sky sunPosition={[100, 20, 100]} />
        <fog attach="fog" args={['#87CEEB', 50, 150]} />

        {/* Jeu */}
        <Game />

        {/* Post-processing pour le polish */}
        <EffectComposer>
          <Bloom
            intensity={0.3}
            luminanceThreshold={0.8}
            luminanceSmoothing={0.9}
          />
          <Vignette eskil={false} offset={0.1} darkness={0.3} />
        </EffectComposer>

        {/* Debug stats (FPS) */}
        <Stats />
      </Canvas>

      {/* UI HTML par-dessus le canvas 3D */}
      <UI />
    </>
  )
}

export default App
