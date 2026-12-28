import { useMemo, useEffect } from 'react'
import { Html } from '@react-three/drei'
import { sections } from '../data/portfolio'

import { createGroundTexture, createWoodTexture } from './textures'

interface IslandProps {
  id: string
  position: [number, number, number]
  scale?: number
}

function Tree({position, scale=1}: {position: [number,number,number], scale?:number}) {
  return (
        <group position={position} scale={scale}>

      <mesh position={[0,.73,0]} castShadow>
        <cylinderGeometry args={[.12,.18,1.46,7]}/>
        <meshStandardMaterial color="#79583c" roughness={.92}/>
      </mesh>
      {[[0,1.82,0],[-.45,1.65,.12],[.4,1.64,.23]].map((p,i) => (
        <mesh key={i} position={p as [number,number,number]} scale={[.85,1,.85]} castShadow>
          <icosahedronGeometry args={[.84,1]}/>
          <meshStandardMaterial color={i===0?'#3a8260':'#50976c'} roughness={.91} flatShading/>
        </mesh>
      ))}
    </group>
  )
}
function Lighthouse() {
  return (
    <group position={[.2,.72,-.6]}>
      <mesh position={[0,.18,0]} castShadow>
        <cylinderGeometry args={[.73,.90,.36,12]}/>
        <meshStandardMaterial color="#d2bf93"/>
      </mesh>
      {[0,1,2,3].map(i => (
        <mesh key={i} position={[0,.43+i*.61,0]} castShadow>
          <cylinderGeometry args={[.46-i*.035,.50-i*.035,.61,14]}/>
          <meshStandardMaterial color={i%2?'#c7694b':'#f2e6c5'} roughness={.72}/>
        </mesh>
      ))}
      <mesh position={[0,2.65,0]} castShadow>
        <cylinderGeometry args={[.63,.58,.18,12]}/>
        <meshStandardMaterial color="#355e65"/>
      </mesh>
      <mesh position={[0,2.91,0]}>
        <cylinderGeometry args={[.38,.38,.48,12]}/>
        <meshStandardMaterial color="#f9dea2" emissive="#e8a34d" emissiveIntensity={.4} roughness={.26}/>
      </mesh>
      <mesh position={[0,3.25,0]} castShadow>
        <coneGeometry args={[.61,.52,12]}/>
        <meshStandardMaterial color="#355e65" roughness={.65}/>
      </mesh>
    </group>
  )
}
function Cottage() {
  return (
    <group position={[.4,.67,-.5]}>
      <mesh position={[0,.7,0]} castShadow receiveShadow>
        <boxGeometry args={[1.85,1.4,1.65]}/>
        <meshStandardMaterial color="#f1d9ae" roughness={.82}/>
      </mesh>
      <mesh position={[0,1.68,0]} rotation={[0,Math.PI/4,0]} castShadow>
        <coneGeometry args={[1.52,.76,4]}/>
        <meshStandardMaterial color="#b96546" roughness={.78}/>
      </mesh>
      <mesh position={[0,.47,.833]}>
        <boxGeometry args={[.48,.94,.025]}/>
        <meshStandardMaterial color="#806146"/>
      </mesh>
      <mesh position={[.57,.92,.842]}>
        <boxGeometry args={[.36,.35,.026]}/>
        <meshStandardMaterial color="#38646d"/>
      </mesh>
      <mesh position={[-.57,.92,.842]}>
        <boxGeometry args={[.36,.35,.026]}/>
        <meshStandardMaterial color="#38646d"/>
      </mesh>
      <mesh position={[.61,1.95,-.37]} castShadow>
        <boxGeometry args={[.25,.57,.28]}/>
        <meshStandardMaterial color="#b48661"/>
      </mesh>
    </group>
  )
}
function Observatory() {
  return (
    <group position={[.2,.70,-.4]}>
      <mesh position={[0,.53,0]} castShadow>
        <cylinderGeometry args={[.96,1.08,1.06,12]}/>
        <meshStandardMaterial color="#d7ccb3"/>
      </mesh>
      <mesh position={[0,1.05,0]} castShadow>
        <sphereGeometry args={[1,16,10,0,Math.PI*2,0,Math.PI/2]}/>
        <meshStandardMaterial color="#527d88" roughness={.47}/>
      </mesh>
      <mesh position={[0,1.53,.62]} rotation={[.75,0,0]} castShadow>
        <cylinderGeometry args={[.22,.22,1.34,12]}/>
        <meshStandardMaterial color="#43575d" metalness={.28} roughness={.42}/>
      </mesh>
      <mesh position={[0,.37,1.01]}>
        <boxGeometry args={[.47,.65,.03]}/>
        <meshStandardMaterial color="#695747"/>
      </mesh>
    </group>
  )
}
function Workshop() {
  return (
    <group position={[.1,.71,-.45]}>
      <mesh position={[0,.58,0]} castShadow>
        <boxGeometry args={[2.1,1.15,1.8]}/>
        <meshStandardMaterial color="#b1845d" roughness={.86}/>
      </mesh>
      <mesh position={[0,1.28,0]} rotation={[0,Math.PI/4,0]} castShadow>
        <coneGeometry args={[1.65,.64,4]}/>
        <meshStandardMaterial color="#3e7980" roughness={.75}/>
      </mesh>
      <mesh position={[0,.48,.91]}>
        <boxGeometry args={[.9,.88,.03]}/>
        <meshStandardMaterial color="#72543b"/>
      </mesh>
      {[-.68,.68].map(x=><mesh key={x} position={[x,.77,.92]}><boxGeometry args={[.38,.38,.03]}/><meshStandardMaterial color="#d3e3d9"/></mesh>)}
    </group>
  )
}

export default function Island({ id, position, scale = 1 }: IslandProps) {
  const sand = useMemo(() => createGroundTexture('#d9bc82', 64), [])
  const grass = useMemo(() => createGroundTexture('#79a465', 85), [])
  const wood = useMemo(createWoodTexture, [])
  useEffect(() => () => {sand.dispose(); grass.dispose(); wood.dispose()},[sand,grass,wood])
  return (
        <group position={position} scale={scale}>
      <Html center position={[0,4.1,0]} zIndexRange={[15,0]} style={{pointerEvents:'none'}}>
        <span className="island-label">{sections.find(s=>s.id===id)?.title}</span>
      </Html>
      {/* Separate heights avoid the coplanar grass/sand surfaces in the prototype. */}
      <mesh position={[0,-.20,0]} receiveShadow>
        <cylinderGeometry args={[4.32,5,1.35,14]}/>
        <meshStandardMaterial map={sand} roughness={.96} flatShading/>
      </mesh>
      <mesh position={[0,.53,0]} receiveShadow>
        <cylinderGeometry args={[3.65,4.17,.27,14]}/>
        <meshStandardMaterial map={grass} roughness={.98} flatShading/>
      </mesh>
      <mesh position={[0,.682,1.9]} receiveShadow>
        <boxGeometry args={[.64,.03,2.6]}/>
        <meshStandardMaterial color="#cab28b" roughness={1}/>
      </mesh>
      {/* Small landing dock and posts */}
      <mesh position={[0,.27,4.69]} castShadow receiveShadow>
        <boxGeometry args={[1.13,.14,2.55]}/>
        <meshStandardMaterial map={wood} roughness={.87}/>
      </mesh>
      {[-.48,.48].map(x => [3.70,5.65].map(z=>(
        <mesh key={`${x}-${z}`} position={[x,.19,z]} castShadow>
          <cylinderGeometry args={[.085,.11,1.03,7]}/>
          <meshStandardMaterial color="#8d6c4d" roughness={.9}/>
        </mesh>
      )))}

      {id==='island-1'? <Lighthouse/> : id==='island-2'? <Cottage/> : id==='island-3'? <Observatory/> : id==='island-4'? <Workshop/> :
        <group position={[0,.7,-.6]}>
          <mesh position={[0,.28,0]} castShadow><cylinderGeometry args={[.64,.83,.56,10]}/><meshStandardMaterial color="#bbb39b" roughness={.92}/></mesh>
          <mesh position={[0,.72,0]}><dodecahedronGeometry args={[.36,0]}/><meshStandardMaterial color="#e5ae5c" roughness={.72}/></mesh>
        </group>
      }
      <Tree position={[-2.42,.64,-.62]} scale={.86}/>
      <Tree position={[2.05,.64,-1.65]} scale={.70}/>
      {id==='island-5' && <Tree position={[.12,.65,-2.3]} scale={1.02}/>}
      {[[2.7,.42,1.15],[-2.8,.45,1.1],[-.8,.37,-3.7]].map((p,i) => (
        <mesh key={i} position={p as [number,number,number]} rotation={[.1,i*.8,.15]} scale={[.9,.7,1]} castShadow>
          <dodecahedronGeometry args={[.48+i*.1,0]}/>
          <meshStandardMaterial color={i===1?'#9b9e8f':'#b1b0a0'} roughness={.96} flatShading/>
        </mesh>
      ))}
    </group>
  )
}
