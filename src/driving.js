// The steering angle changes the chassis first. The tyre contact patch recovers grip over time.
function driftTuned(c) {
  return !!c.owned && property.driftKit[c.kind] === true;
}
function traction(c, v, turnRate, steer, brake, opposing, dt) {
  const bike = c.kind === 'bike',
    speed = abs(v);
  const slide = (keys.ShiftLeft || keys.ShiftRight || brake) && steer && speed > 4;
  const tuned = driftTuned(c) && v > 0;
  const wet = weatherNow() === 'rain';
  const slidingGrip = tuned ? (bike ? 1.68 : 1.14) : (bike ? 2.45 : 1.75);
  const grip = (slide ? slidingGrip : speed < 3 ? 22 : 13) * (wet ? 0.76 : 1) * (c.lowRange?1.85:1);
  const yaw = turnRate * (slide ? (tuned ? 1.46 : 1.32) : 1);
  const limit = tuned ? (bike ? 0.65 : 0.94) : (bike ? 0.53 : 0.76);
  c.slip = clamp(((c.slip || 0) - yaw * dt) * Math.exp(-grip * dt), -limit, limit) * min(1, speed / 3);
  c.drift = abs(c.slip) > 0.145 && speed > 3;
  c.skid = c.drift || (speed > 2.8 && (brake || opposing));
  return yaw;
}
// A single ring buffer per city. The strips follow the actual terrain under the rear tyres.
function rubberLayer() {
  const capacity = 4608,
    geometry = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(capacity * 18), 3);
  pos.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position', pos);
  const uv = new T.BufferAttribute(new Float32Array(capacity * 12), 2);
  for (let i = 0; i < capacity; i++) uv.array.set([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1], i * 12);
  geometry.setAttribute('uv', uv);
  const ink = canvas(64, 32);
  ink.fillStyle = '#0c0c10';
  ink.fillRect(1, 0, 62, 32);
  for (const x of [3, 14, 30, 48, 59]) ink.clearRect(x, 0, 2, 32);
  const marks = mesh(
    geometry,
    new T.MeshBasicMaterial({
      map: texture(ink),
      transparent: true,
      opacity: 0.73,
      side: T.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    level,
    false,
  );
  marks.frustumCulled = false;
  marks.name = 'rengasjaljet';
  marks.receiveShadow = false;
  return { pos, geometry, capacity, count: 0, head: 0 };
}
function tyrePrints(c) {
  if (!c.skid) {
    c.lastAxle = null;
    return;
  }
  const bike = c.kind === 'bike',
    axle = bike ? 0.74 : 1.39,
    w = bike ? 0.095 : 0.126;
  const x = c.x - sin(c.heading) * axle,
    y = c.y - cos(c.heading) * axle,
    dx = cos(c.heading),
    dy = -sin(c.heading);
  const prev = c.lastAxle;
  if (prev && hypot(prev.x - x, prev.y - y) < 0.18) return;
  c.lastAxle = { x, y, dx, dy };
  if (!prev || hypot(prev.x - x, prev.y - y) > 1.1) return;
  const m = (level.userData.rubber ??= rubberLayer());
  for (const side of c.model?.wheels&&c.model.trail!==5?[-.54,.54]:bike ? [0] : [-0.88, 0.88]) {
    let i = m.head * 6;
    function vertex(pt, offset) {
      const a = pt.x + pt.dx * (side + offset),
        b = pt.y + pt.dy * (side + offset);
      m.pos.setXYZ(i++, a, height(a, b) + 0.012, -b);
    }
    vertex(prev, -w);
    vertex(prev, w);
    vertex(c.lastAxle, -w);
    vertex(prev, w);
    vertex(c.lastAxle, w);
    vertex(c.lastAxle, -w);
    m.head = (m.head + 1) % m.capacity;
    m.count = min(m.capacity, m.count + 1);
  }
  m.geometry.setDrawRange(0, m.count * 6);
  m.pos.needsUpdate = true;
}
// Keep the old v2 save shape. All rides start intact, including former wrecks.
function newRideCondition() {
  return { damage: 0, fire: 0 };
}
function stopSkid(c) {
  c.slip = 0;
  c.drift = c.skid = false;
  c.lastAxle = null;
}
function impactSound(c, impact) {
  if (c !== player.inCar || impact <= 5) return;
  tone(75, 0.28, 0.27, 'triangle');
  if (book.work?.type !== 5) toast('Törmäys', 850);
}
// Drifting produces tyre smoke only. The effect disappears as soon as traction returns.
function makePlume(c) {
  const g = new T.Group();
  c.g.add(g);
  g.name = 'rengassavu';
  const ctx = canvas(64),
    f = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  f.addColorStop(0, '#fff');
  f.addColorStop(0.38, '#ffffffcd');
  f.addColorStop(1, '#ffffff00');
  ctx.fillStyle = f;
  ctx.fillRect(0, 0, 64, 64);
  const map = texture(ctx),
    geo = new T.PlaneGeometry(1, 1);
  for (let i = 0; i < 24; i++) {
    const o = mesh(
      geo,
      new T.MeshBasicMaterial({ map, color: 0xd4d8df, transparent: true, depthWrite: false }),
      g,
      false,
    );
    o.receiveShadow = false;
    o.renderOrder = 2;
  }
  return g;
}
function showTyreSmoke(c) {
  if (!c.g.visible || !c.drift) {
    if (c.plume) c.plume.visible = false;
    return;
  }
  const group = (c.plume ??= makePlume(c));
  group.visible = true;
  const bike = c.kind === 'bike',
    size = bike ? 0.72 : 1;
  const spin = group.getWorldQuaternion(new T.Quaternion()).invert().multiply(camera.quaternion);
  for (let i = 0; i < group.children.length; i++) {
    const o = group.children[i],
      side = i % 2 ? 1 : -1;
    const life = (clock * 1.13 + i * 0.38197) % 1;
    const phase = i * 22.71 + clock * 2;
    const radius = size * (0.3 + 1.26 * life) * 0.78;
    const drift = life * (1.14 + clamp(c.speed * 0.55, -1, 6));
    o.position.set(
      side * (bike ? 0 : 0.88) + life * (0.14 + 0.27 * sin(phase)) * size,
      0.08 + life * size * 0.64,
      (bike ? 0.74 : 1.39) + drift + cos(phase) * life * 0.14,
    );
    o.quaternion.copy(spin);
    o.scale.set(radius, radius, 1);
    o.material.opacity = (1 - life) * 0.38 * min(1, life * 10);
  }
}
