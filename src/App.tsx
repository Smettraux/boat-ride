import { useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Stats } from '@react-three/drei'
import Game from './components/Game'
import UI from './components/UI'

function ContextMonitor({onLost}: {onLost: (lost:boolean)=>void}) {
  const { gl } = useThree()
  useEffect(()=>{
    const canvas=gl.domElement
    const lost=(event: Event)=>{event.preventDefault(); onLost(true)}
    const restored=()=>onLost(false)
    canvas.addEventListener('webglcontextlost',lost)
    canvas.addEventListener('webglcontextrestored',restored)
    return()=>{
      canvas.removeEventListener('webglcontextlost',lost)
      canvas.removeEventListener('webglcontextrestored',restored)
    }
  },[gl,onLost])
  return null
}

function App() {
  const [contextLost,setContextLost]=useState(false)
  const params = new URLSearchParams(window.location.search)
  // Keep the default render path single-pass, avoiding driver-specific FBO/MSAA
  // issues from postprocessing and large shadow maps on some GPUs.
  const highQuality = params.get('quality') === 'high'
  return (
    <>
      <Canvas
        camera={{ position: [9, 17, 17], fov: 48 }}
        dpr={highQuality ? [1,1.5] : 1}
        shadows={highQuality}
        gl={{antialias:true,alpha:false,powerPreference:'default',stencil:false}}
        fallback={<div className="graphics-fallback">Le mode 3D est indisponible. Tu peux toujours consulter le portfolio via le menu.</div>}
      >
        <color attach="background" args={['#609da8']}/>
        <hemisphereLight args={['#cae7ef','#8b795c',1.35]}/>
        <directionalLight position={[-32,45,28]} intensity={2}
          castShadow={highQuality} shadow-mapSize-width={1024} shadow-mapSize-height={1024}
          shadow-camera-far={100} shadow-camera-left={-50} shadow-camera-right={50}
          shadow-camera-top={50} shadow-camera-bottom={-50}/>
        <fog attach="fog" args={['#609da8',65,145]}/>
        <Game/>
        <ContextMonitor onLost={setContextLost}/>
        {import.meta.env.DEV && params.has('debug') && <Stats/>}
      </Canvas>
      <UI/>
      {contextLost && <div className="graphics-fallback" role="status">Le navigateur a perdu le contexte graphique. Recharge la page pour reprendre la navigation.</div>}
    </>
  )
}
export default App
