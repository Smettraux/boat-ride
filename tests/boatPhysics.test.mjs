import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceFixed, emptyControls, initialBoatState, stepBoat, NORMAL_SPEED, BOOST_SPEED } from '../src/physics/boatPhysics.ts'
import { waterHeight, WATER_LEVEL, WAVES } from '../src/physics/waves.ts'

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
test('arcade jump reaches about two metres and emits two splash events', () => {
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
  assert.ok(max>1.8 && max<2.2, 'peak '+max)
  assert.equal(boat.hop,0)
  assert.equal(boat.hopVelocity,0)
  assert.deepEqual(events.map(e=>e.type),['takeoff','landing'])
})
