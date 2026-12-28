import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { boatPosition, boatRotation, boatVelocity, jumpEvents } from '../physics/boatTelemetry'
import { waterHeight, waveGLSL, WATER_LEVEL } from '../physics/waves'

const SMOKE_COUNT=24
const SPLASH_COUNT=100
const RING_COUNT=6

function createSmokeTexture() {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d')
  if(!ctx)throw new Error('Smoke texture unavailable')
  const gradient=ctx.createRadialGradient(32,32,1,32,32,31)
  gradient.addColorStop(0,'rgba(255,255,255,.80)')
  gradient.addColorStop(.38,'rgba(255,255,255,.53)')
  gradient.addColorStop(.74,'rgba(255,255,255,.16)')
  gradient.addColorStop(1,'rgba(255,255,255,0)')
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,64,64)
  const texture=new THREE.CanvasTexture(canvas)
  texture.colorSpace=THREE.SRGBColorSpace
  return texture
}

interface SmokeParticle {
  age:number
  life:number
  x:number
  y:number
  z:number
  vx:number
  vz:number
  phase:number
}
export function SmokeTrail() {
  const sprites=useRef<THREE.Sprite[]>([])
  const particles=useRef<SmokeParticle[]>(Array.from({length:SMOKE_COUNT},()=>({age:10,life:1,x:0,y:0,z:0,vx:0,vz:0,phase:0})))
  const cursor=useRef(0)
  const emission=useRef(0)
  const chimney=useMemo(()=>new THREE.Vector3(),[])
  const texture=useMemo(createSmokeTexture,[])
  useEffect(()=>()=>texture.dispose(),[texture])
  useFrame((_,delta)=>{
    const dt=Math.min(delta,.08)
    const speed=boatVelocity.length()
    emission.current+=dt*(4.8+Math.min(speed,19)*.18)
    while(emission.current>=1){
      emission.current-=1
      const i=cursor.current++%SMOKE_COUNT
      chimney.set(0,1.77,.24).applyEuler(boatRotation).add(boatPosition)
      Object.assign(particles.current[i],{
        age:0,life:1.25+Math.random()*.5,x:chimney.x,y:chimney.y,z:chimney.z,
        vx:.47+(Math.random()-.5)*.18+boatVelocity.x*.06,
        vz:.31+(Math.random()-.5)*.18+boatVelocity.z*.06,phase:Math.random()*Math.PI*2,
      })
    }
    particles.current.forEach((p,i)=>{
      const sprite=sprites.current[i]
      if(!sprite)return
      p.age+=dt
      if(p.age>=p.life){sprite.visible=false;return}
      sprite.visible=true
      const u=p.age/p.life
      p.x+=p.vx*dt
      p.y+=(.76+.2*(1-u))*dt
      p.z+=p.vz*dt
      sprite.position.set(p.x+Math.sin(p.phase+u*5)*u*.14,p.y,p.z+Math.cos(p.phase+u*4)*u*.1)
      const size=.16+u*.77
      sprite.scale.set(size,size*.82,1)
      const material=sprite.material as THREE.SpriteMaterial
      material.opacity=(.35+.06*Math.min(speed/19,1))*Math.sin(Math.PI*Math.min(u*1.25,.99))
      material.rotation=p.phase+u*.9
    })
  },-1)
  return <group>
    {Array.from({length:SMOKE_COUNT},(_,i)=>
      <sprite key={i} ref={s=>{if(s)sprites.current[i]=s}} visible={false} renderOrder={4}>
        <spriteMaterial map={texture} color="#d9e2dc" transparent opacity={0} depthWrite={false} alphaTest={.005}/>
      </sprite>)}
  </group>
}

interface Drop {active:boolean;age:number;life:number;x:number;y:number;z:number;vx:number;vy:number;vz:number;size:number}
interface Ripple {age:number;life:number;x:number;z:number;power:number}
export function SplashEffects() {
  const mesh=useRef<THREE.InstancedMesh>(null)
  const ringMeshes=useRef<THREE.Mesh[]>([])
  const drops=useRef<Drop[]>(Array.from({length:SPLASH_COUNT},()=>({active:false,age:0,life:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:0})))
  const rings=useRef<Ripple[]>(Array.from({length:RING_COUNT},()=>({age:10,life:1,x:0,z:0,power:1})))
  const dropCursor=useRef(0)
  const ringCursor=useRef(0)
  const transform=useMemo(()=>new THREE.Object3D(),[])
  useFrame(({clock},delta)=>{
    const dt=Math.min(delta,.06),time=clock.elapsedTime
    if(!mesh.current)return
    while(jumpEvents.length){
      const event=jumpEvents.shift()!
      const landing=event.type==='landing'
      const count=landing?40:26
      const power=landing?1.25:1
      const fx=-Math.sin(event.yaw),fz=-Math.cos(event.yaw)
      for(let j=0;j<count;j++){
        const angle=j/count*Math.PI*2+Math.random()*.3
        const radius=.75+Math.random()*.75
        const x=event.x+Math.cos(angle)*radius+fx*(Math.random()-.5)*1.3
        const z=event.z+Math.sin(angle)*radius+fz*(Math.random()-.5)*1.3
        const speed=(1.9+Math.random()*2.0)*power
        Object.assign(drops.current[dropCursor.current++%SPLASH_COUNT],{
          active:true,age:0,life:.50+Math.random()*.45,
          x,y:waterHeight(x,z,time)+.05,z,vx:Math.cos(angle)*speed+fx*event.speed*.045,
          vy:(2.0+Math.random()*2.65)*power,vz:Math.sin(angle)*speed+fz*event.speed*.045,
          size:.075+Math.random()*.10,
        })
      }
      Object.assign(rings.current[ringCursor.current++%RING_COUNT],{
        age:0,life:landing?1.05:.85,x:event.x,z:event.z,power,
      })
    }
    const hasDrops=drops.current.some(p=>p.active)
    mesh.current.visible=hasDrops
    if(hasDrops) drops.current.forEach((p,i)=>{
      if(p.active){
        p.age+=dt
        p.vy-=11*dt
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
        if(p.age>=p.life||p.y<waterHeight(p.x,p.z,time)-.02)p.active=false
      }
      const fade=p.active?Math.max(0,1-p.age/p.life):0
      transform.position.set(p.x,p.y,p.z)
      transform.scale.set(p.size*fade,p.size*fade*(1+Math.abs(p.vy)*.20),p.size*fade)
      transform.rotation.set(0,0,0);transform.updateMatrix()
      mesh.current!.setMatrixAt(i,transform.matrix)
    })
    if(hasDrops) mesh.current.instanceMatrix.needsUpdate=true
    rings.current.forEach((r,i)=>{
      const ring=ringMeshes.current[i]
      if(!ring)return
      r.age+=dt
      if(r.age>=r.life){ring.visible=false;return}
      ring.visible=true
      const u=r.age/r.life
      const radius=(.9+u*3.9)*r.power
      ring.position.set(r.x,waterHeight(r.x,r.z,time)+.065,r.z)
      ring.scale.set(radius,radius,1)
      ;(ring.material as THREE.MeshBasicMaterial).opacity=(1-u)**1.5*.64
    })
  },-1)
  return <group>
    <instancedMesh ref={mesh} args={[undefined,undefined,SPLASH_COUNT]} frustumCulled={false} visible={false}>
      <icosahedronGeometry args={[1,0]}/>
      <meshStandardMaterial color="#d9f8f5" roughness={.3} emissive="#467f85" emissiveIntensity={.18}/>
    </instancedMesh>
    {Array.from({length:RING_COUNT},(_,i)=><mesh key={i} ref={r=>{if(r)ringMeshes.current[i]=r}} rotation={[-Math.PI/2,0,0]} visible={false} renderOrder={3}>
      <ringGeometry args={[.82,1,48]}/>
      <meshBasicMaterial color="#e1f6ed" transparent depthWrite={false} opacity={0} side={THREE.DoubleSide}/>
    </mesh>)}
  </group>
}

const shadowVertex=`
  uniform float uTime;
  uniform float uLevel;
  varying vec2 vUv;
  ${waveGLSL}
  void main(){
    vUv=uv;
    vec4 w=modelMatrix*vec4(position,1.);
    w.y=uLevel+surface(w.xz,uTime).x+.025;
    gl_Position=projectionMatrix*viewMatrix*w;
  }
`
const shadowFragment=`
  uniform float uOpacity;
  varying vec2 vUv;
  void main(){
    float d=length((vUv-.5)*2.);
    float a=(1.-smoothstep(.15,1.,d))*uOpacity;
    gl_FragColor=vec4(.012,.09,.12,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
export function BoatContactShadow(){
  const group=useRef<THREE.Group>(null)
  const uniforms=useMemo(()=>({uTime:{value:0},uLevel:{value:WATER_LEVEL},uOpacity:{value:.26}}),[])
  useFrame(({clock})=>{
    if(!group.current)return
    const t=clock.elapsedTime
    const height=Math.max(0,boatPosition.y-waterHeight(boatPosition.x,boatPosition.z,t)-.20)
    group.current.position.set(boatPosition.x,0,boatPosition.z)
    group.current.rotation.y=boatRotation.y
    group.current.scale.setScalar(1+height*.10)
    uniforms.uTime.value=t
    uniforms.uOpacity.value=.31/(1+height*1.8)
  },-1)
  return <group ref={group}>
    <mesh rotation={[-Math.PI/2,0,0]} renderOrder={1}>
      <planeGeometry args={[3.5,6.2,14,20]}/>
      <shaderMaterial uniforms={uniforms} vertexShader={shadowVertex} fragmentShader={shadowFragment}
        transparent depthWrite={false} side={THREE.DoubleSide}/>
    </mesh>
  </group>
}
