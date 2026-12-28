import * as THREE from 'three'

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (1664525 * s + 1013904223) >>> 0
    return s / 4294967296
  }
}
function textureCanvas(size: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas texture unavailable')
  return { canvas, ctx }
}
function asTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

export function createWoodTexture() {
  const size = 256, random = rng(147)
  const { canvas, ctx } = textureCanvas(size)
  const colors = ['#ba8b59', '#c99b67', '#ad7e4f', '#d1a671']
  for (let row = 0; row < 8; row++) {
    const y = row * 32
    ctx.fillStyle = colors[row % colors.length]
    ctx.fillRect(0, y, size, 32)
    for (let i = 0; i < 12; i++) {
      const yy = y + 3 + random() * 26
      ctx.strokeStyle = random() < .5 ? 'rgba(89,48,29,.11)' : 'rgba(255,232,169,.14)'
      ctx.lineWidth = .5 + random()
      ctx.beginPath()
      ctx.moveTo(0, yy)
      ctx.bezierCurveTo(80, yy + random()*5-2.5, 170, yy + random()*5-2.5, size, yy)
      ctx.stroke()
    }
    ctx.fillStyle = 'rgba(76,47,31,.60)'
    ctx.fillRect(0, y, size, 1.5)
    const seam = row % 2 ? 80 : 176
    ctx.fillRect(seam, y, 1.5, 32)
    ctx.fillStyle = 'rgba(255,230,190,.27)'
    ctx.fillRect(0, y+1.5, size, 1)
  }
  const texture = asTexture(canvas)
  texture.repeat.set(.48, .48)
  return texture
}

export function createGroundTexture(color: string, seed: number) {
  const size = 128, random = rng(seed)
  const { canvas, ctx } = textureCanvas(size)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 1800; i++) {
    const x=random()*size, y=random()*size, r=.35+random()*1.25
    ctx.fillStyle = random() > .45 ? 'rgba(255,244,210,.12)' : 'rgba(50,56,35,.09)'
    ctx.beginPath()
    ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fill()
  }
  const texture=asTexture(canvas)
  texture.repeat.set(3,3)
  return texture
}
