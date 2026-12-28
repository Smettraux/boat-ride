import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { WATER_LEVEL, waveGLSL } from '../physics/waves'
import { useGameStore } from '../store/gameStore'

const vertexShader = `
  uniform float uTime;
  varying vec3 vWorld;
  varying vec3 vSurface;
  ${waveGLSL}
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.);
    vSurface = surface(world.xz, uTime);
    world.y += vSurface.x;
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragmentShader = `
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFoamColor;
  uniform vec3 uIslands[5];
  varying vec3 vWorld;
  varying vec3 vSurface;

  void main() {
    vec2 p = vWorld.xz;
    float coast = 100.;
    for (int i=0;i<5;i++) {
      coast = min(coast, length(p - uIslands[i].xy) - uIslands[i].z);
    }
    float shallow = 1. - smoothstep(0., 7., coast);
    vec3 base = mix(uDeepColor, uShallowColor, shallow * .83);
    float bands = smoothstep(-.16, .19, vSurface.x);
    base *= .86 + bands * .22;
    vec3 normal = normalize(vec3(-vSurface.y, 1., -vSurface.z));
    vec3 light = normalize(vec3(-.5, 1., .65));
    vec3 eye = normalize(cameraPosition - vWorld);
    float glint = pow(max(dot(normal, normalize(light + eye)), 0.), 36.);
        base += vec3(.10, .18, .16) * glint;
    float ripple = sin(p.x * 1.25 + p.y * .64 + sin(p.y * .55 + uTime * .3) * .8 - uTime * .9);
    float rippleMask = smoothstep(.94, 1., ripple) * smoothstep(-.11,.22,vSurface.x);
    base = mix(base, uFoamColor, rippleMask * smoothstep(.15,.75,sin(p.x*2.7-p.y*1.9+uTime*.23)) * .075);
    float line = sin(coast * 3.4 - uTime * 1.6 + sin(p.x * .7 + p.y * .5) * .5);
    float shoreFoam = 1. - smoothstep(.4, 1.3, abs(coast - .45));
    shoreFoam *= smoothstep(.05, .95, line);
    float crest = smoothstep(.27, .34, vSurface.x);
    base = mix(base, uFoamColor, max(shoreFoam * .48, crest * .13));
    // Tint the distance to keep the horizon visually separate from the foreground.
    float haze = smoothstep(65., 130., length(cameraPosition - vWorld));
    base = mix(base, vec3(.31,.54,.63), haze * .7);
    gl_FragColor = vec4(base, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export default function Water() {
  const meshRef = useRef<THREE.Mesh>(null)
  const islands = useGameStore(state => state.islands)
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uDeepColor: { value: new THREE.Color('#176987') },
    uShallowColor: { value: new THREE.Color('#58c6b7') },
    uFoamColor: { value: new THREE.Color('#e9f7e7') },
    uIslands: { value: islands.slice(0, 5).map(i => new THREE.Vector3(i.position[0], i.position[2], i.radius)) },
  }), [islands])
  useFrame(({ clock }) => { uniforms.uTime.value = clock.elapsedTime })
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER_LEVEL, 0]}>
      <planeGeometry args={[170, 170, 96, 96]} />
      <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} side={THREE.DoubleSide} />
    </mesh>
  )
}
