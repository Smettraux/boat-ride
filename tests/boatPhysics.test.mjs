import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceFixed, emptyControls, initialBoatState, stepBoat, NORMAL_SPEED, BOOST_SPEED, interpolateBoatPose } from '../src/physics/boatPhysics.ts'
import { waterHeight, WATER_LEVEL, WAVES } from '../src/physics/waves.ts'
import {wakePoint,appendWakePoint,connectWake} from '../src/physics/wakeHistory.ts'

function simulate(fps, seconds, input, boat = initialBoatState(), islands = [], buoys = [], onContact = () => {}) {
  let accumulator = 0
  const contacts = new Set()
  for (let frame = 0; frame < Math.round(fps * seconds); frame++) {
    accumulator = advanceFixed(accumulator, 1 / fps, dt =>
      stepBoat(boat, input, dt, islands, buoys, contacts, onContact))
  }
  return boat
}

test('navigation is identical whether rendered at 30, 60 or 144 fps', () => {
  const input = { ...emptyControls(), forward: true, right: true }
  const a = simulate(30, 3, input)
  const b = simulate(60, 3, input)
  const c = simulate(144, 3, input)
  for (const key of ['x', 'z', 'yaw', 'vx', 'vz', 'yawVelocity']) {
    assert.ok(Math.abs(a[key] - b[key]) < 1e-8, key)
    assert.ok(Math.abs(a[key] - c[key]) < 1e-8, key)
  }
  assert.ok(Math.hypot(a.x, a.z) > 1)
})

test('forward speed is measured in units per second, and boost is faster', () => {
  const normal = simulate(60, 2, { ...emptyControls(), forward: true })
  const boost = simulate(60, 2, { ...emptyControls(), forward: true, boost: true })
  assert.ok(Math.abs(Math.hypot(normal.vx, normal.vz) - NORMAL_SPEED) < 1e-6)
  assert.ok(Math.abs(Math.hypot(boost.vx, boost.vz) - BOOST_SPEED) < 1e-6)
  assert.ok(boost.z < normal.z)
  const stopped = simulate(60, 2, emptyControls(), normal)
  assert.ok(Math.hypot(stopped.vx, stopped.vz) < 1e-6)
})

test('island contact resolves penetration and a glancing contact keeps tangential motion', () => {
  const boat = initialBoatState()
  boat.x = 5.4
  boat.z = 0
  boat.vx = -8
  boat.vz = -4
  stepBoat(boat, emptyControls(), 1/120, [{id:'island', position:[0,0,0],radius:3.5}], [], new Set(), () => {})
  assert.ok(Math.hypot(boat.x, boat.z) >= 5.65 - 1e-8)
  assert.ok(boat.vz < -1)
  const zero = initialBoatState()
  stepBoat(zero, emptyControls(), 1/120, [{id:'island', position:[0,0,0],radius:3.5}], [], new Set(), () => {})
  assert.ok(Number.isFinite(zero.x) && Number.isFinite(zero.z))
})

test('buoy impact fires once per sustained contact', () => {
  const boat = initialBoatState()
  boat.z = -1
  boat.vz = -8
  const buoy = {id:'buoy',position:[0,0,-3],radius:.65}
  const contacts = new Set()
  const hits = []
  stepBoat(boat, emptyControls(), 1/120, [], [buoy], contacts, (...args) => hits.push(args))
  assert.equal(hits.length, 1)
  boat.vz = -1
  stepBoat(boat, emptyControls(), 1/120, [], [buoy], contacts, (...args) => hits.push(args))
  assert.equal(hits.length, 1)
})

test('a delayed frame cannot produce an unbounded step', () => {
  let elapsed = 0
  advanceFixed(0, 2, dt => { elapsed += dt })
  assert.ok(elapsed <= .100001)
})

test('shared water height is bounded and varies over time', () => {
  const max = WAVES.reduce((sum,w) => sum + w.amplitude,0)
  for (let i=0;i<40;i++) assert.ok(Math.abs(waterHeight(i, -i*.4, i*.3)-WATER_LEVEL) <= max+1e-8)
  assert.notEqual(waterHeight(1, 2, 0), waterHeight(1, 2, 2))
})

// A jump generates exactly one splash at takeoff and one at water landing.
test('arcade jump reaches about 2.7 metres and emits two splash events', () => {
  const boat=initialBoatState()
  const keys=emptyControls()
  const contacts=new Set()
  const events=[]
  keys.jump=true
  let max=0
  for(let i=0;i<180;i++){
    stepBoat(boat,keys,1/120,[],[],contacts,()=>{},e=>events.push(e))
    keys.jump=false
    max=Math.max(max,boat.hop)
  }
  assert.ok(max>2.6 && max<2.8, 'peak '+max)
  assert.equal(boat.hop,0)
  assert.equal(boat.hopVelocity,0)
  assert.deepEqual(events.map(e=>e.type),['takeoff','landing'])
})


test('interpolated high-speed movement is continuous at 144, 165 and 240 Hz', () => {
  for (const fps of [144,165,240]) {
    const boat=initialBoatState()
    boat.vz=-BOOST_SPEED
    const previous={...boat}
    const pose={...boat}
    let accumulator=0,lastZ=0
    for(let frame=0;frame<fps;frame++){
      accumulator=advanceFixed(accumulator,1/fps,dt=>{
        Object.assign(previous,boat)
        stepBoat(boat,{...emptyControls(),forward:true,boost:true},dt,[],[],new Set(),()=>{})
      })
      interpolateBoatPose(pose,previous,boat,accumulator)
      if(frame>4) assert.ok(Math.abs(lastZ-pose.z-BOOST_SPEED/fps)<1e-7,`fps=${fps},frame=${frame},displacement=${lastZ-pose.z}`)
      lastZ=pose.z
    }
  }
})

test('wake emitter follows lateral and reverse velocity, not the model heading', () => {
  assert.deepEqual(wakePoint(10,20,8,0,1),{x:8.2,z:20,time:1,speed:8,dx:1,dz:0})
  assert.deepEqual(wakePoint(10,20,-5,0,1),{x:11.8,z:20,time:1,speed:5,dx:-1,dz:0})
  assert.equal(wakePoint(1,2,0,0,1),null)
})

test('wake history preserves old world points and breaks gaps after a stop or jump', () => {
  const history=[]
  const first=wakePoint(0,0,0,-10,0)
  appendWakePoint(history,first,0)
  const old={...history[0]}
  const next=wakePoint(.3,-.4,6,-8,.04)
  appendWakePoint(history,next,.04)
  assert.deepEqual(history[0],old)
  assert.equal(connectWake(first,next),true)
  const restarted=wakePoint(1,-2,1,-10,.8)
  appendWakePoint(history,restarted,.8)
  assert.equal(connectWake(next,restarted),false)
  appendWakePoint(history,null,2.1)
  assert.equal(history.length,0)
})


test('a timed jump passes over a buoy without collision, while an island stays solid', () => {
  const start=initialBoatState()
  start.vz=-BOOST_SPEED
  const buoy={id:'buoy',position:[0,0,-8],radius:.65}
  const contacts=new Set(),keys={...emptyControls(),forward:true,boost:true,jump:true}
  const hits=[]
  for(let i=0;i<120;i++){
    stepBoat(start,keys,1/120,[],[buoy],contacts,(id)=>hits.push(id))
    keys.jump=false
  }
  assert.ok(start.z < -15,`jump reached ${start.z}`)
  assert.equal(hits.length,0)

  const grounded=initialBoatState()
  grounded.vz=-BOOST_SPEED
  const groundHits=[]
  for(let i=0;i<120;i++)stepBoat(grounded,{...emptyControls(),forward:true,boost:true},1/120,[],[buoy],new Set(),id=>groundHits.push(id))
  assert.ok(grounded.z > -8)
  assert.ok(groundHits.length>0)

  const islandBoat=initialBoatState()
  islandBoat.vz=-BOOST_SPEED
  const island={id:'island',position:[0,0,-8],radius:3.5}
  const hop={...emptyControls(),forward:true,boost:true,jump:true}
  for(let i=0;i<120;i++){
    stepBoat(islandBoat,hop,1/120,[island],[],new Set(),()=>{})
    hop.jump=false
  }
  assert.ok(islandBoat.z > -3, 'island must remain solid at any jump height')
})
