import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { waterHeight } from '../physics/waves'
import type { Fish } from '../store/gameStore'

export default function FishObjective({ fish }: {fish: Fish}) {
  const root = useRef<THREE.Group>(null)
  const model = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Mesh>(null)
  const halo = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!root.current || !model.current || !halo.current || !tail.current) return
    const t=clock.elapsedTime+fish.position[0]*.1
    root.current.position.y=waterHeight(fish.position[0],fish.position[2],clock.elapsedTime)+.12
    model.current.position.y=.34+Math.sin(t*2)*.10
    model.current.rotation.y=t*.28
    tail.current.rotation.z=Math.sin(t*6)*.28
    const s=1+Math.sin(t*2.6)*.07
    halo.current.scale.setScalar(s)
  })
  return (
    <group ref={root} position={fish.position}>
      <mesh ref={halo} rotation={[-Math.PI/2,0,0]} position={[0,.08,0]}>
        <ringGeometry args={[1.38,1.49,48]}/>
        <meshBasicMaterial color="#f3d890" transparent opacity={.7} depthWrite={false} side={THREE.DoubleSide}/>
      </mesh>
      <group ref={model}>
        <mesh scale={[.72,.66,1.55]} castShadow>
          <sphereGeometry args={[.53,12,8]}/>
          <meshStandardMaterial color="#de8359" roughness={.65} flatShading/>
        </mesh>
        <mesh ref={tail} position={[0,0,.91]} rotation={[-Math.PI/2,0,0]} castShadow>
          <coneGeometry args={[.39,.66,4]}/>
          <meshStandardMaterial color="#c96d4c" roughness={.72} flatShading/>
        </mesh>
        <mesh position={[0,.41,.08]} rotation={[0,0,.2]}>
          <coneGeometry args={[.15,.31,4]}/>
          <meshStandardMaterial color="#c96d4c" flatShading/>
        </mesh>
        {[-1,1].map(side=>(
          <group key={side}>
            <mesh position={[side*.27,.12,-.47]}>
              <sphereGeometry args={[.105,10,8]}/>
              <meshStandardMaterial color="#fff2d9"/>
            </mesh>
            <mesh position={[side*.338,.13,-.51]}>
              <sphereGeometry args={[.045,8,6]}/>
              <meshStandardMaterial color="#293d43"/>
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0,1.45,0]} rotation={[0,.8,0]}>
        <octahedronGeometry args={[.23,0]}/>
        <meshStandardMaterial color="#f5d582" emissive="#d4a44a" emissiveIntensity={.25}/>
      </mesh>
    </group>
  )
}
