import { useMemo, useEffect } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createWoodTexture } from './textures'

function makeHull(depth: number, bevel: number) {
  const shape = new THREE.Shape()
  shape.moveTo(0, 2.85)
  shape.bezierCurveTo(.49, 2.52, .98, 1.48, 1.03, .38)
  shape.lineTo(1.01, -1.65)
  shape.quadraticCurveTo(.99, -2.05, .63, -2.12)
  shape.lineTo(-.63, -2.12)
  shape.quadraticCurveTo(-.99, -2.05, -1.01, -1.65)
  shape.lineTo(-1.03, .38)
  shape.bezierCurveTo(-.98, 1.48, -.49, 2.52, 0, 2.85)
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10, steps: 1 })
}

export default function BoatModel() {
  const hull = useMemo(() => makeHull(.49, .075), [])
  const band = useMemo(() => makeHull(.095, .025), [])
  const deck = useMemo(() => makeHull(.06, .025), [])
  const wood = useMemo(createWoodTexture, [])
  useEffect(() => () => { hull.dispose(); band.dispose(); deck.dispose(); wood.dispose() }, [hull, band, deck, wood])
  return (
    <>
      {/* Painted hull, wide ivory gunwale and timber deck */}
      <mesh geometry={hull} rotation={[-Math.PI/2,0,0]} position={[0,-.27,0]} castShadow receiveShadow>
        <meshStandardMaterial color="#286773" roughness={.58} />
      </mesh>
      <mesh geometry={band} rotation={[-Math.PI/2,0,0]} position={[0,.22,0]} scale={[1.015,1.015,1]} castShadow>
        <meshStandardMaterial color="#f5e7c7" roughness={.67} />
      </mesh>
      <mesh geometry={deck} rotation={[-Math.PI/2,0,0]} position={[0,.315,0]} scale={[.87,.88,1]} receiveShadow>
        <meshStandardMaterial map={wood} roughness={.86} />
      </mesh>

      {/* Wheelhouse: soft edges, large windows and a warm painted roof */}
      <RoundedBox args={[1.24, .86, 1.58]} radius={.065} smoothness={3} position={[0,.83,.25]} castShadow receiveShadow>
        <meshStandardMaterial color="#f4e7c9" roughness={.67} />
      </RoundedBox>
      <RoundedBox args={[1.43,.16,1.78]} radius={.055} smoothness={3} position={[0,1.31,.25]} castShadow>
        <meshStandardMaterial color="#bd6041" roughness={.63}/>
      </RoundedBox>
      {[-1,1].map(side => (
        <group key={side}>
          <mesh position={[side*.625,.97,.09]}>
            <boxGeometry args={[.025,.43,.75]}/>
            <meshStandardMaterial color="#2d5861" roughness={.24} metalness={.16}/>
          </mesh>
          <mesh position={[side*.645,.97,.09]}>
            <boxGeometry args={[.026,.43,.035]}/>
            <meshStandardMaterial color="#eee1bf" roughness={.7}/>
          </mesh>
          <mesh position={[side*.64,.68,.64]} rotation={[0,Math.PI/2,0]}>
            <torusGeometry args={[.18,.055,8,16]}/>
            <meshStandardMaterial color="#e86e46" roughness={.7}/>
          </mesh>
        </group>
      ))}
      <mesh position={[0,.97,-.548]}>
        <boxGeometry args={[.91,.45,.026]}/>
        <meshStandardMaterial color="#2d5861" roughness={.24} metalness={.15}/>
      </mesh>
      <mesh position={[0,.97,-.566]}>
        <boxGeometry args={[.035,.45,.028]}/>
        <meshStandardMaterial color="#eee1bf"/>
      </mesh>
      <mesh position={[0,.78,1.045]}>
        <boxGeometry args={[.46,.62,.026]}/>
        <meshStandardMaterial color="#ad8057" map={wood} roughness={.85}/>
      </mesh>

      {/* Cleats, railings and navigation lights */}
      {[-1,1].map(side => [1.48, .72, -.48].map(z => (
        <mesh key={`${side}-${z}`} position={[side*.89,.45,z]} castShadow>
          <cylinderGeometry args={[.045,.055,.24,8]}/>
          <meshStandardMaterial color="#f3e8d0" roughness={.72}/>
        </mesh>
      )))}
      {[-1,1].map(side => (
        <mesh key={side} position={[side*.885,.57,.48]} castShadow>
          <boxGeometry args={[.055,.055,2.0]}/>
          <meshStandardMaterial color="#f3e8d0" roughness={.72}/>
        </mesh>
      ))}
      <mesh position={[0,.48,-1.86]} castShadow>
        <cylinderGeometry args={[.09,.11,.25,8]}/>
        <meshStandardMaterial color="#4b6567" metalness={.45} roughness={.4}/>
      </mesh>
      <mesh position={[0,1.84,-.77]} castShadow>
        <cylinderGeometry args={[.045,.06,1.65,8]}/>
        <meshStandardMaterial color="#d4b782" roughness={.8}/>
      </mesh>
      <mesh position={[.31,2.42,-.77]} rotation={[0,0,.09]}>
        <planeGeometry args={[.61,.32]}/>
        <meshStandardMaterial color="#d96743" side={THREE.DoubleSide}/>
      </mesh>
      <mesh position={[0,1.54,.24]} castShadow>
        <cylinderGeometry args={[.07,.10,.4,8]}/>
        <meshStandardMaterial color="#3b5357" metalness={.2}/>
      </mesh>
      <mesh position={[0,-.04,2.13]} castShadow>
        <boxGeometry args={[.4,.45,.36]}/>
        <meshStandardMaterial color="#35474c" roughness={.54}/>
      </mesh>
    </>
  )
}
