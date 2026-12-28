export const WAKE_LIFETIME = 1.25
export const MAX_WAKE_POINTS = 64

export interface WakePoint {
  x:number
  z:number
  time:number
  speed:number
  dx:number
  dz:number
}

// The emitter trails the actual velocity vector, not the model's yaw.
// This handles sideways drift and reverse, and the stored points stay in world space.
export function wakePoint(x:number,z:number,vx:number,vz:number,time:number): WakePoint | null {
  const speed=Math.hypot(vx,vz)
  if(speed<.45)return null
  const dx=vx/speed,dz=vz/speed
  return {x:x-dx*1.8,z:z-dz*1.8,time,speed,dx,dz}
}

export function appendWakePoint(history:WakePoint[],point:WakePoint|null,time:number) {
  while(history.length && time-history[0].time>WAKE_LIFETIME)history.shift()
  if(point){
    const last=history[history.length-1]
    const distance=last?Math.hypot(point.x-last.x,point.z-last.z):Infinity
    if(!last || (distance>.045 && (point.time-last.time>=.027||distance>.38))){
      history.push(point)
    }
  }
  while(history.length>MAX_WAKE_POINTS-1)history.shift()
}

export function connectWake(a:WakePoint,b:WakePoint) {
  return b.time-a.time<.20 && Math.hypot(a.x-b.x,a.z-b.z)<2.8
}
