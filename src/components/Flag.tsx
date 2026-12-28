import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { boatRotation, boatVelocity } from '../physics/boatTelemetry'

const WIDTH = .84
const HEIGHT = .43
export default function Flag() {
  const pole = useRef<THREE.Group>(null)
  const geometry = useMemo(()=>{
    const g = new THREE.PlaneGeometry(WIDTH,HEIGHT,20,8)
    g.translate(WIDTH/2,0,0)
    return g
  },[])
  const rest = useMemo(()=>Float32Array.from(geometry.attributes.position.array),[geometry])
  const angle=useRef(0)
  const phase=useRef(0)
  useEffect(()=>()=>geometry.dispose(),[geometry])
  useFrame((_,delta)=>{
    if(!pole.current)return
    const dt=Math.min(delta,.08)
    const speed=boatVelocity.length()
    // Apparent wind = ambient wind minus boat movement, in the hull's local frame.
    const wx=1.1-boatVelocity.x*.15,wz=.65-boatVelocity.z*.15
    const c=Math.cos(boatRotation.y),s=Math.sin(boatRotation.y)
    const lx=c*wx-s*wz,lz=s*wx+c*wz
    const target=Math.atan2(-lz,lx)
    const diff=Math.atan2(Math.sin(target-angle.current),Math.cos(target-angle.current))
    angle.current+=diff*(1-Math.exp(-5*dt))
    pole.current.rotation.y=angle.current
    phase.current+=dt*(4.7+speed*.20)
    const force=THREE.MathUtils.clamp(Math.hypot(wx,wz)/3,0,1)
    const attr=geometry.attributes.position
    for(let i=0;i<attr.count;i++){
      const x=rest[i*3],y=rest[i*3+1],ratio=x/WIDTH
      // The edge attached to the mast stays fixed; the free edge follows wind waves.
      const bend=Math.pow(ratio,1.5)
      const w=(.035+.105*force)*bend
      const z=Math.sin(phase.current-x*12+y*3)*w+
        Math.sin(phase.current*1.38-x*20+y*8)*w*.28
      const droop=-ratio*ratio*(.15-.105*force)
      attr.setXYZ(i,x,y+droop+Math.sin(phase.current-x*8)*w*.30,z)
    }
    attr.needsUpdate=true
    geometry.computeVertexNormals()
  })
  return(
    <group ref={pole} position={[0,2.42,-.77]}>
      <mesh geometry={geometry} frustumCulled={false}>
        <meshStandardMaterial color="#dc6241" roughness={.86} side={THREE.DoubleSide}/>
      </mesh>
    </group>
  )
}
