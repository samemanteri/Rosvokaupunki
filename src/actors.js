// Blender hierarchy + analytic two-link leg solver. Distances are in metres.
let variants, blobTex;
function makePeople() {
  variants = [GLB.actor];
  for (let color of [0x29495a, 0x843d39, 0x3e7660, 0x8493a3, 0xd1bb93, 0x51384b, 0x193455]) {
    let root = GLB.actor.clone(true);
    const parts = {};
    root.traverse(o => { if (o.isMesh) parts[o.name] = o; });
    const i = variants.length - 1;
    // Bake shared outfits once per pedestrian type, keeping the leg solver unchanged.
    const rig = {parts};
    stylePerson(rig, {
      cut: ['short','tail','bun','cap','short','curly','cap'][i],
      pack: i === 0 || i === 3,
      glasses: i === 2 || i === 4,
      skin: [0xb87854,0xe5ac85,0x854d34,0xd19670,0xc58b6a,0x995e42,0xd49b77][i],
      hair: [0x34241c,0x9c5030,0x271e20,0x73432a,0xb9a892,0x33231f,0x423629][i],
      pants: [0x374155,0x232334,0x414442,0x314866,0x584236,0x242b37,0x172638][i],
      shoes: [0x292931,0xd4cabc,0x713925,0x262733,0x452a24,0xc0ad8e,0x141820][i],
      bag: i ? 0x7d4835 : 0x233440,
    },color);
    // Vary the torso and jaw without scaling the feet or changing leg lengths.
    const build = [1.08,.88,.95,1.04,1.14,.91,1.07][i];
    const stature = [1.03,.96,1.01,1.08,.95,.94,1.02][i];
    parts.chest.scale.set(build,stature,.45+.55*build);
    parts.head.scale.set((.9+.1*build)/build,1/stature,1/(.45+.55*build));
    const pos = parts.head.geometry.attributes.position;
    for(let k=0;k<pos.count;k++){
      const jaw = clamp(-pos.getY(k)*11,0,1);
      pos.setX(k,pos.getX(k)*(1+(build-1)*jaw));
    }
    for(const items of Object.values(rig.style.extras))
      for(const item of items) if(!item.visible) item.parent.remove(item);
    variants.push(root);
  }
  const c = canvas(128),
    gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, '#130e0acc');
  gr.addColorStop(0.55, '#1d19164d');
  gr.addColorStop(1, '#24141000');
  c.fillStyle = gr;
  c.fillRect(0, 0, 128, 128);
  blobTex = texture(c);
}
function blob(root, w, l) {
  const m = mesh(
    new T.PlaneGeometry(w, l),
    new T.MeshBasicMaterial({
      map: blobTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    root,
    false,
  );
  m.rotation.x = -PI / 2;
  m.position.y = 0.019;
  return m;
}
function person(n, detached = false) {
  const g = new T.Group(),
    body = variants[n].clone(true),
    parts = {};
  g.add(body);
  body.traverse((o) => {
    if (o.isMesh) {
      if (o.name) parts[o.name] = o;
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  if (!detached) level?.add(g);
  let footShadow = blob(g, 1.15, 0.85);
  return { g, group: g, parts, body, footShadow, phase: 0, stride: 0 };
}
function pose(p, speed, dt) {
  const b = p.parts,
    h = p === player ? floorY : height,
    y = h(p.x, p.y),
    jump = p.jumpY || 0;
  p.g.position.set(p.x, y + 0.002, -p.y);
  p.g.rotation.y = -p.heading;
  if (p.down > 0) {
    p.body.rotation.x = PI / 2;
    p.body.position.y = 0.25;
    return;
  }
  p.body.rotation.x = 0;
  p.body.position.y = jump;
  const pace = clamp(speed / 2.1, 0, 1),
    run = clamp((speed - 2.2) / 3.3, 0, 1);
  p.stride = mix(p.stride, pace, damp(13, dt));
  const stride = p.stride,
    cycle = mix(1.48, 2.77, run);
  p.phase = (p.phase + (TAU * speed * dt) / cycle) % TAU;
  let t = p.phase,
    sway = sin(t),
    air = clamp(jump * 5, 0, 1);
  let hipY =
    0.915 - stride * (0.055 + 0.036 * cos(t * 2)) + run * 0.015 - 0.06 * air + 0.003 * sin(clock * 3);
  b.hips.position.x = 0.022 * stride * sway;
  b.chest.rotation.x = -0.04 - 0.16 * run - 0.09 * air;
  b.chest.rotation.y = -sway * stride * 0.13;
  b.head.rotation.x = 0.06 + 0.135 * run;
  b.head.rotation.y = -b.chest.rotation.y * 0.7;
  let targets = [];
  for (let side of ['l', 'r']) {
    const sign = side === 'l' ? -1 : 1,
      phase = (t / TAU + (sign === 1 ? 0.5 : 0)) % 1;
    const stance = mix(0.59, 0.36, run),
      lift = clamp((phase - stance) / (1 - stance), 0, 1);
    const step = cycle * stance * 0.5 * stride;
    let forward = phase < stance ? step * (1 - (2 * phase) / stance) : -step * cos(PI * lift);
    forward = mix(forward, sign * 0.205, air);
    const raised = stride * (0.135 + 0.24 * run) * sin(PI * lift) ** 1.4 + air * (sign === 1 ? 0.32 : 0.12);
    const ax = p.x + sin(p.heading) * forward + sign * 0.094 * cos(p.heading),
      ay = p.y + cos(p.heading) * forward - sign * 0.094 * sin(p.heading);
    const stair = p === player && layoutNow()?.levels === 2 && player.x < layoutNow().rail && player.y >= -layoutNow().Y;
    const grade = stair
      ? 0
      : atan2(
          h(ax + 0.12 * sin(p.heading), ay + 0.12 * cos(p.heading)) -
            h(ax - 0.12 * sin(p.heading), ay - 0.12 * cos(p.heading)),
          0.24,
        );
    const footY =
      (stair ? homeFootHeight(layoutNow(), ay, p.heading) : h(ax, ay)) -
      y +
      0.081 +
      raised +
      0.1 * abs(grade);
    if (!air) hipY = min(hipY, footY + sqrt(max(0.1, 0.866 ** 2 - forward ** 2)));
    targets.push({ side, sign, forward, footY, phase, grade, lift });
  }
  b.hips.position.y = hipY;
  for (let { side, sign, forward, footY, phase, grade, lift } of targets) {
    const down = hipY - footY,
      L = 0.437,
      M = 0.432,
      d = clamp(hypot(forward, down), 0.1, L + M - 0.00001);
    const knee = -Math.acos(clamp((d * d - L * L - M * M) / (2 * L * M), -1, 1));
    const angle = atan2(forward, down) + Math.acos(clamp((L * L + d * d - M * M) / (2 * L * d), -1, 1));
    b[side + 'Leg'].rotation.x = angle;
    b[side + 'Knee'].rotation.x = knee;
    b[side + 'Foot'].rotation.x = grade - knee - angle - stride * 0.26 * sin(PI * lift * 2) - 0.29 * air;
    const arm = b[side + 'Arm'];
    arm.rotation.z = sign * (0.095 + air * 0.45);
    arm.rotation.x = -cos(phase * TAU) * stride * (0.44 + 0.4 * run) - 0.14 - 0.35 * run;
    b[side + 'Elbow'].rotation.x = 0.23 + run * 0.99 + 0.23 * stride + 0.4 * air;
  }
  if (p === player) {
    posePulse(dt);
    const age=clock-(p.strikeAt??-1);
    if(age>=0&&age<.4&&!room&&!player.inCar){
      const reach=sin(PI/2*clamp(age<.15?age/.15:(.4-age)/.25,0,1));
      b.chest.rotation.y-=.32*reach;
      b.rArm.rotation.x=mix(b.rArm.rotation.x,1.58,reach);
      b.rElbow.rotation.x=mix(b.rElbow.rotation.x,.09,reach)+.86*sin(reach*PI);
      b.lArm.rotation.x+=.45*reach;b.lElbow.rotation.x+=1.36*reach;
    }
    if(p.style?.cape){
      const cape=p.style.cape;
      cape.visible=p.style.capeActive&&poolDepth(p.x,p.y)<.45;
      if(cape.visible)waveCape(cape,clock,speed,jump);
    }
    if (poolDepth(p.x, p.y) > 0) {
      if(!room)p.body.position.y-=lakeDepth(p.x,p.y);
      poolPose(p);
      return;
    }
  }
  // Align contact shadow with the local grade.
  const grad = (dx, dy) => h(p.x + dx, p.y + dy) - h(p.x - dx, p.y - dy);
  const f = sin(p.heading) * 0.5,
    r = cos(p.heading) * 0.5;
  p.footShadow.rotation.set(-PI / 2 + atan2(grad(f, r), 1), -atan2(grad(r, -f), 1), 0, 'YXZ');
  p.footShadow.material.opacity = 1 - air * 0.6;
}
function prism(w, l, rows, color) {
  const g = new T.BufferGeometry(),
    pts = [],
    idx = [];
  for (let [y, half, back, front, round] of rows) {
    const ring = [
      [half, -front + round],
      [half, back - round],
      [half - round, back],
      [-half + round, back],
      [-half, back - round],
      [-half, -front + round],
      [-half + round, -front],
      [half - round, -front],
    ];
    const k = pts.length / 3;
    for (let [x, z] of ring) pts.push(x * w, y, z * l);
    if (k)
      for (let j = 0; j < 8; j++) {
        const a = k + j,
          b = k + ((j + 1) % 8);
        idx.push(a - 8, a, b, b, b - 8, a - 8);
      }
  }
  const last = pts.length / 3 - 8;
  for (let i = 1; i < 7; i++) idx.push(last, last + i + 1, last + i);
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new T.Mesh(
    g,
    new T.MeshPhongMaterial({ color: col(color), specular: 0x17181a, shininess: 58, side: T.DoubleSide }),
  );
}
const paints = [0x752d2a, 0x233d52, 0xb6b8b2, 0x2e3336, 0xcac7bb, 0x486558, 0x244d68, 0x974422];
function vehicle(x, y, heading, ctrl, paint = pick(paints),preview=false) {
  const g = new T.Group(),
    body = new T.Group(),
    tires = [],
    cop = ctrl === 'cop';
  if(!preview)level.add(g);
  g.add(body);
  const shade = blob(g, 3.6, 6.1);
  shade.position.y = 0.045;
  const box = (x, y, z, w, h, d, c, lit = false) => {
    let obj = mesh(
      new T.BoxGeometry(w, h, d),
      lit ? new T.MeshBasicMaterial({ color: col(c) }) : new T.MeshPhongMaterial({ color: col(c) }),
      body,
    );
    obj.position.set(x, y, z);
    return obj;
  };
  body.add(
    prism(
      1,
      1,
      [
        [0.19, 0.84, 2.13, 2.19, 0.21],
        [0.38, 0.94, 2.19, 2.25, 0.18],
        [0.72, 0.92, 2.12, 2.18, 0.18],
        [0.86, 0.87, 2.1, 1.47, 0.15],
        [0.93, 0.84, 1.68, 1.22, 0.13],
      ],
      paint,
    ),
  );
  body.add(
    prism(
      1,
      1,
      [
        [0.88, 0.84, 1.81, 1.24, 0.14],
        [1.37, 0.7, 1.24, 0.53, 0.18],
        [1.42, 0.66, 1.18, 0.44, 0.17],
      ],
      0x1d3240,
    ),
  );
  body.add(
    prism(
      1,
      1,
      [
        [1.36, 0.715, 1.26, 0.55, 0.18],
        [1.46, 0.65, 1.16, 0.45, 0.2],
      ],
      paint,
    ),
  );
  const panels = [body.children[0], body.children[2]];
  for (let k of [-1, 1]) {
    box(k * 0.761, 1.14, 0.28, 0.078, 0.52, 0.11, 0x141d23).rotation.z = k * 0.26;
    panels.push(box(k * 0.955, 0.98, -0.84, 0.22, 0.11, 0.21, paint));
    box(k * 0.93, 0.48, 0, 0.032, 0.045, 2.15, 0x171d24);
    box(k * 0.612, 0.68, -2.16, 0.46, 0.104, 0.09, 0xffefc6, true);
    box(k * 0.62, 0.692, 2.117, 0.426, 0.116, 0.085, 0xc32616, true);
    box(k * 0.605, 0.71, 2.165, 0.36, 0.025, 0.02, 0xff6a44, true);
    for (let end of [-1, 1]) {
      let hub = new T.Group();
      body.add(hub);
      hub.position.set(k * 0.88, 0.337, end * 1.39);
      const wheel = mesh(
        new T.CylinderGeometry(0.343, 0.343, 0.234, 24),
        new T.MeshPhongMaterial({ color: 0x020303, specular: 0x080808 }),
        hub,
      );
      wheel.rotation.z = PI / 2;
      const rim = mesh(
        new T.CylinderGeometry(0.22, 0.22, 0.245, 20),
        new T.MeshPhongMaterial({ color: 0x151718 }),
        hub,
      );
      rim.rotation.z = PI / 2;
      for (let a = 0; a < 3; a++) {
        let bar = mesh(
          new T.BoxGeometry(0.02, 0.38, 0.04),
          new T.MeshPhongMaterial({ color: 0xcbc8bb }),
          hub,
        );
        bar.position.x = k * 0.126;
        bar.rotation.x = (a * PI) / 3;
      }
      tires.push(hub);
    }
  }
  box(0, 0.444, -2.23, 1.04, 0.22, 0.047, 0x171b1e);
  // Window seals, belt line, inset lamps, handles, front grille and rear trim.
  for (let s of [-1, 1]) {
    box(0.921 * s, 0.805, 0.17, 0.025, 0.034, 3.55, 0xb7b9b9);
    for (let z of [0.08, 1.13]) box(0.934 * s, 0.713, z, 0.042, 0.044, 0.19, 0xa7a8a6);
    box(0.93 * s, 0.563, 0.26, 0.018, 0.455, 0.014, 0x161b22);
    box(0.632 * s, 0.696, 2.12, 0.53, 0.178, 0.065, 0x581d1e);
    box(0.632 * s, 0.692, 2.17, 0.48, 0.054, 0.04, 0xff3d1c, true);
    box(0.705 * s, 0.338, 2.215, 0.32, 0.052, 0.04, 0x90150d);
    box(0.724 * s, 0.22, 2.21, 0.194, 0.09, 0.071, 0x262625);
  }
  for (let z = 0; z < 6; z++) box(0, 0.988 + z * 0.051, 1.696 - z * 0.057, 1.27, 0.008, 0.01, 0x485054);
  box(0, 0.833, 2.078, 1.67, 0.032, 0.093, 0x1b2533);
  box(0, 0.678, 2.164, 0.79, 0.023, 0.07, 0xc5c6c6);
  box(0, 0.562, 2.173, 0.55, 0.172, 0.028, 0x161817);
  box(0, 0.562, 2.197, 0.48, 0.112, 0.028, 0xfff8d7);
  for (let i = 0; i < 6; i++) box((i - 2.5) * 0.064, 0.562, 2.214, 0.028, 0.058, 0.005, 0x363839);
  box(0, 0.305, 2.182, 1.58, 0.11, 0.064, 0x1d2329);
  let lights = cop
    ? [
        box(-0.26, 1.55, 0, 0.46, 0.13, 0.22, 0x2383ff, true),
        box(0.26, 1.55, 0, 0.46, 0.13, 0.22, 0xff3434, true),
      ]
    : null;
  body.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  let c = {
    panels,
    ...newRideCondition(),
    kind: 'car',
    g,
    body,
    shade,
    tires,
    paint,
    lights,
    policeCar:cop,
    x,
    y,
    heading,
    speed: 0,
    steer: 0,
    ctrl,
    roll: 0,
    baseSpeed: range(5, 9),
    spin: 0,
  };
  if(!preview)cars.push(c);
  return c;
}
function placeCar(c, dt) {
  if(c.neon)c.neon.material.opacity=.7+.18*sin(clock*3);
  if(c.craft)return placeCraft(c,dt);
  const sx = sin(c.heading),
    sy = cos(c.heading);
  const bike = c.kind === 'bike',
    axle = bike ? 0.74 : 1.4;
  if (bike) c.rider.g.visible = c.ctrl === 'player';
  const ground=room?.rampRide&&c===player.inCar?floorY:height;
  const front = ground(c.x + sx * axle, c.y + sy * axle),
    back = ground(c.x - sx * axle, c.y - sy * axle);
  const left = ground(c.x - sy * 0.88, c.y + sx * 0.88),
    right = ground(c.x + sy * 0.88, c.y - sx * 0.88);
  c.g.position.set(c.x, (front + back) * 0.5 + 0.012, -c.y);
  c.g.rotation.y = -c.heading;
  c.body.rotation.x = atan2(front - back, axle * 2);
  c.body.rotation.z = atan2(right - left, 1.76) + c.roll;
  c.shade.rotation.set(-PI / 2 + c.body.rotation.x, 0, c.body.rotation.z, 'ZXY');
  const radius=c.model?.offroad?.43:bike?.34:.343;
  c.spin -= (c.speed * dt) / radius;
  const hubPoint=V(0,0,0);
  c.tires.forEach((o, i) => {
    // Solve the hub height in the tilted chassis frame, including body roll.
    const local=o.position;
    for(let pass=0;pass<2;pass++){
      const point=hubPoint.copy(local).applyEuler(c.body.rotation);
      const ground=(room?.rampRide&&c===player.inCar?floorY:height)(c.x+point.x*sy-point.z*sx,c.y-point.x*sx-point.z*sy);
      local.y+=(ground+radius-c.g.position.y-point.y)/(cos(c.body.rotation.x)*cos(c.body.rotation.z));
    }
    o.rotation.order = 'YXZ';
    o.rotation.y = c.model?.wheels?(local.z<-.4?-c.steer:0):i % 2 ? 0 : -c.steer;
    o.rotation.x = c.spin;
  });
  if (c.lights) c.lights.forEach((o, i) => (o.visible = (c.ctrl==='cop'?!!c.chasing:c===player.inCar&&!!c.beacons) && floor(clock * 7) % 2 === i));
  c.g.visible = dist(c, player) < (c.ctrl==='cop'?165:145);
}
