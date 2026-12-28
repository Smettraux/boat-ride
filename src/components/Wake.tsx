import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { boatPosition, boatRotation, boatVelocity } from './Boat'
import { WATER_LEVEL, waveGLSL } from '../physics/waves'
import { NORMAL_SPEED } from '../physics/boatPhysics'

const vertexShader = `
  uniform float uTime;
  uniform float uWaterLevel;
  varying vec2 vUv;
  ${waveGLSL}
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.);
    world.y = uWaterLevel + surface(world.xz, uTime).x + .035;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`
const fragmentShader = `
  uniform float uTime;
  uniform float uSpeed;
  varying vec2 vUv;
  void main() {
    float t = 1. - vUv.y;
    float distanceToLine = abs(abs(vUv.x - .5) - (.075 + t * .32));
    float edge = 1. - smoothstep(.008, .032 + t * .035, distanceToLine);
    float center = (1. - smoothstep(.035, .11 + t*.085, abs(vUv.x-.5))) * (1.-t) * .48;
    float pattern = .75 + .25 * sin(t*24. - uTime*5. + vUv.x*32.);
    float fade = smoothstep(0., .07, t) * pow(1. - t, .85);
    float alpha = (edge + center) * fade * pattern * uSpeed * .75;
    gl_FragColor = vec4(.83, .97, .96, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export default function Wake() {
  const group = useRef<THREE.Group>(null)
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uSpeed: { value: 0 }, uWaterLevel: { value: WATER_LEVEL },
  }), [])
  useFrame(({ clock }, delta) => {
    if (!group.current) return
    const speed = boatVelocity.length()
    const forwardSpeed = -boatVelocity.x * Math.sin(boatRotation.y) - boatVelocity.z * Math.cos(boatRotation.y)
    uniforms.uSpeed.value = THREE.MathUtils.lerp(uniforms.uSpeed.value,
      THREE.MathUtils.clamp(forwardSpeed / NORMAL_SPEED, 0, 1), 1 - Math.exp(-6 * delta))
    uniforms.uTime.value = clock.elapsedTime
    group.current.position.set(boatPosition.x, 0, boatPosition.z)
    group.current.rotation.y = boatRotation.y
    group.current.scale.z = .4 + Math.min(speed / NORMAL_SPEED, 1.3) * .6
  }, -1)
  return (
    <group ref={group}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6.3]} renderOrder={2}>
        <planeGeometry args={[6, 8, 18, 26]} />
        <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
          transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
