import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { boatPosition, boatVelocity } from '../physics/boatTelemetry'
import { WATER_LEVEL, waveGLSL, waterHeight } from '../physics/waves'
import { NORMAL_SPEED } from '../physics/boatPhysics'
import { wakePoint, appendWakePoint, connectWake, MAX_WAKE_POINTS, WAKE_LIFETIME } from '../physics/wakeHistory'
import type { WakePoint } from '../physics/wakeHistory'

const VERTICES=6 // two foam ribbons and a subtle central wash
const vertexShader = `
  uniform float uTime;
  uniform float uWaterLevel;
  attribute float aOpacity;
  attribute float aAcross;
  attribute float aPhase;
  varying float vOpacity;
  varying float vAcross;
  varying float vPhase;
  ${waveGLSL}
  void main() {
    vOpacity=aOpacity;
    vAcross=aAcross;
    vPhase=aPhase;
    vec4 world=modelMatrix*vec4(position,1.);
    world.y=uWaterLevel+surface(world.xz,uTime).x+.045;
    gl_Position=projectionMatrix*viewMatrix*world;
  }
`
const fragmentShader = `
  uniform float uTime;
  varying float vOpacity;
  varying float vAcross;
  varying float vPhase;
  void main(){
    float soft=smoothstep(0.,.43,vAcross)*(1.-smoothstep(.57,1.,vAcross));
    float variation=.76+.24*sin(vPhase*19.-uTime*3.7+vAcross*4.);
    float alpha=soft*vOpacity*variation;
    gl_FragColor=vec4(.83,.97,.96,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

function makeGeometry() {
  const geometry=new THREE.BufferGeometry()
  const dynamic=(size:number,itemSize:number)=>new THREE.BufferAttribute(new Float32Array(size),itemSize).setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('position',dynamic(MAX_WAKE_POINTS*VERTICES*3,3))
  geometry.setAttribute('aOpacity',dynamic(MAX_WAKE_POINTS*VERTICES,1))
  geometry.setAttribute('aAcross',dynamic(MAX_WAKE_POINTS*VERTICES,1))
  geometry.setAttribute('aPhase',dynamic(MAX_WAKE_POINTS*VERTICES,1))
  geometry.setIndex(new THREE.BufferAttribute(new Uint16Array((MAX_WAKE_POINTS-1)*18),1).setUsage(THREE.DynamicDrawUsage))
  geometry.setDrawRange(0,0)
  return geometry
}

export default function Wake() {
  const mesh=useRef<THREE.Mesh>(null)
  const history=useRef<WakePoint[]>([])
  const geometry=useMemo(makeGeometry,[])
  const uniforms=useMemo(()=>({uTime:{value:0},uWaterLevel:{value:WATER_LEVEL}}),[])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  useFrame(({clock})=>{
    const time=clock.elapsedTime
    uniforms.uTime.value=time
    const airborne=boatPosition.y-waterHeight(boatPosition.x,boatPosition.z,time)-.20>.22
    const head=airborne?null:wakePoint(boatPosition.x,boatPosition.z,boatVelocity.x,boatVelocity.z,time)
    appendWakePoint(history.current,head,time)
    const tail=history.current[history.current.length-1]
    // Temporary, interpolated head prevents a stair-step between the real stored samples.
    const points=head&&tail&&head.time>tail.time+1e-5&&Math.hypot(head.x-tail.x,head.z-tail.z)>.018
      ? history.current.concat(head) : history.current
    if(points.length<2){
      geometry.setDrawRange(0,0)
      if(mesh.current)mesh.current.visible=false
      return
    }
    if(mesh.current)mesh.current.visible=true
    const pos=geometry.getAttribute('position') as THREE.BufferAttribute
    const opacity=geometry.getAttribute('aOpacity') as THREE.BufferAttribute
    const across=geometry.getAttribute('aAcross') as THREE.BufferAttribute
    const phase=geometry.getAttribute('aPhase') as THREE.BufferAttribute
    const index=geometry.index!
    const idx=index.array as Uint16Array
    let indexCount=0
    for(let i=0;i<points.length;i++){
      const p=points[i]
      const age=Math.max(0,time-p.time)
      const life=Math.min(1,age/WAKE_LIFETIME)
      const strength=Math.min(p.speed/NORMAL_SPEED,1)
      const fade=(1-life)**1.6*Math.min(1,.20+age/.08)*strength
      const spread=.38+age*1.35
      const band=.10+age*.22
      const center=.11+age*.22
      const nx=-p.dz,nz=p.dx
      const offsets=[-spread-band,-spread+band,-center,center,spread-band,spread+band]
      for(let j=0;j<VERTICES;j++){
        const k=i*VERTICES+j
        pos.setXYZ(k,p.x+nx*offsets[j],0,p.z+nz*offsets[j])
        opacity.setX(k,fade * (j === 2 || j === 3 ? .28 : .73))
        across.setX(k,j%2)
        phase.setX(k,p.time)
      }
      if(i===0||!connectWake(points[i-1],p))continue
      for(let ribbon=0;ribbon<3;ribbon++){
        const a=(i-1)*VERTICES+ribbon*2,b=a+1,c=i*VERTICES+ribbon*2,d=c+1
        idx[indexCount++]=a;idx[indexCount++]=b;idx[indexCount++]=c
        idx[indexCount++]=b;idx[indexCount++]=d;idx[indexCount++]=c
      }
    }
    pos.needsUpdate=opacity.needsUpdate=across.needsUpdate=phase.needsUpdate=index.needsUpdate=true
    geometry.setDrawRange(0,indexCount)
  },-1)
  return <mesh ref={mesh} geometry={geometry} renderOrder={2} frustumCulled={false} visible={false}>
    <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
      transparent depthWrite={false} side={THREE.DoubleSide}/>
  </mesh>
}
