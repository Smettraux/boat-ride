// Shared physical and visual water surface. The units and coordinates are world-space.
export const WATER_LEVEL = -0.15
export const WAVES = [
  { x: 0.26, z: 0.13, amplitude: 0.20, speed: 0.85, phase: 0 },
  { x: -0.19, z: 0.34, amplitude: 0.11, speed: 1.15, phase: 1.4 },
  { x: 0.64, z: -0.36, amplitude: 0.035, speed: 1.6, phase: 0.8 },
] as const

export function waterHeight(x: number, z: number, time: number) {
  return WATER_LEVEL + WAVES.reduce((height, wave) =>
    height + Math.sin(x * wave.x + z * wave.z + time * wave.speed + wave.phase) * wave.amplitude, 0)
}

// Generate the GLSL from the same wave constants, preventing physics/shader drift.
export const waveGLSL = `
  vec3 surface(vec2 p, float time) {
    vec3 result = vec3(0.);
    ${WAVES.map(w => {
      const f = (v: number) => v.toFixed(6)
      const phase = `(p.x * ${f(w.x)} + p.y * ${f(w.z)} + time * ${f(w.speed)} + ${f(w.phase)})`
      return `result += vec3(sin(${phase}) * ${f(w.amplitude)}, cos(${phase}) * ${f(w.amplitude * w.x)}, cos(${phase}) * ${f(w.amplitude * w.z)});`
    }).join('\n')}
    return result;
  }
`
