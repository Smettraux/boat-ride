import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Water() {
  const meshRef = useRef<THREE.Mesh>(null)

  // Shader style Wind Waker simplifié - Clean et lisible
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    // Palette Wind Waker épurée
    uDeepColor: { value: new THREE.Color('#1E90FF') },    // Bleu vif
    uShallowColor: { value: new THREE.Color('#40C4FF') }, // Bleu clair
    uFoamColor: { value: new THREE.Color('#FFFFFF') },    // Mousse blanche
  }), [])

  const vertexShader = `
    uniform float uTime;
    varying vec2 vUv;
    varying float vElevation;

    void main() {
      vUv = uv;
      vec3 pos = position;

      // Vagues douces et lentes - moins de bruit
      float wave1 = sin(pos.x * 0.15 + uTime * 0.5) * 0.6;
      float wave2 = sin(pos.y * 0.2 + uTime * 0.4) * 0.4;
      float wave3 = cos((pos.x + pos.y) * 0.1 + uTime * 0.3) * 0.3;

      float elevation = wave1 + wave2 + wave3;
      pos.z = elevation;
      vElevation = elevation;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `

  const fragmentShader = `
    uniform float uTime;
    uniform vec3 uDeepColor;
    uniform vec3 uShallowColor;
    uniform vec3 uFoamColor;

    varying vec2 vUv;
    varying float vElevation;

    void main() {
      // Dégradé simple basé sur l'élévation (2 bandes seulement)
      float band = step(0.3, vElevation);
      vec3 baseColor = mix(uDeepColor, uShallowColor, band);

      // Mousse subtile uniquement sur les hautes crêtes
      float foam = smoothstep(0.8, 1.1, vElevation);
      baseColor = mix(baseColor, uFoamColor, foam * 0.6);

      gl_FragColor = vec4(baseColor, 1.0);
    }
  `

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.5, 0]}
      receiveShadow
    >
      <planeGeometry args={[100, 100, 64, 64]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
