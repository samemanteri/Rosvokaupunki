// A fictional arcade encounter. The pulse is an energy orb with a timed hit effect.
let flight = null,
  focusAir = 0;

// Only the player's hand owns this prop. Pedestrians and bike riders share
// the source rig, so never decorate the GLB template itself.
let pulseProp;
function createPulseProp() {
  const root = new T.Group();
  root.name = 'Valopulssi';
  player.parts.rElbow.add(root);
  root.position.set(0, -0.322, 0);
  const shell = new T.MeshPhongMaterial({ color: col(0xe4eff5), shininess: 72 }),
    blue = new T.MeshPhongMaterial({ color: col(0x133b57), shininess: 48 }),
    orange = new T.MeshPhongMaterial({ color: col(0xff8731) }),
    light = new T.MeshBasicMaterial({ color: col(0x59fbff) }),
    pearl = new T.MeshBasicMaterial({ color: col(0xe4ffff) });
  const oval = new T.SphereGeometry(1, 16, 12);
  function pod(mat, x, y, z, w, h, d) {
    const m = mesh(oval, mat, root, false);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    return m;
  }
  pod(blue, 0, 0, -0.008, 0.038, 0.109, 0.043).rotation.x = -0.26;
  pod(orange, 0, -0.087, 0.015, 0.04, 0.023, 0.045);
  pod(blue, 0, 0.082, -0.064, 0.064, 0.073, 0.166);
  pod(shell, 0, 0.108, -0.056, 0.069, 0.062, 0.161);
  pod(orange, 0, 0.122, 0.052, 0.059, 0.038, 0.069);
  for (const s of [-1, 1]) {
    pod(blue, s * 0.058, 0.1, -0.058, 0.016, 0.035, 0.09);
    pod(light, s * 0.069, 0.104, -0.058, 0.008, 0.012, 0.061);
  }
  const rings = [blue, light, shell, light].map((mat, i) => {
    const m = mesh(new T.TorusGeometry(0.073 - i * 0.009, i % 2 ? 0.008 : 0.014, 8, 24), mat, root, false);
    m.position.set(0, 0.092, -0.177 - i * 0.039);
    return m;
  });
  const orb = pod(pearl, 0, 0.092, -0.286, 0.03, 0.03, 0.035);
  return { root, orb, rings, lift: 0 };
}
function posePulse(dt) {
  if(gestureItems.has(player.emote)){
    if(pulseProp){pulseProp.root.visible=false;pulseProp.lift=0}
    return;
  }
  const active = !room && flight?.mode === 'fly' && flight.aim > 0;
  if (!book.showPulse && !active && !pulseProp) return;
  const prop = (pulseProp ??= createPulseProp());
  const shown = !room?.civic && (book.showPulse || active) && !player.inCar && !player.robbing;
  prop.lift = mix(prop.lift, shown ? 1 : 0, damp(16, dt));
  prop.root.visible = prop.lift > 0.04;
  if (!prop.root.visible) return;
  const { chest, rArm, rElbow } = player.parts;
  const k = prop.lift;
  rArm.rotation.x = mix(rArm.rotation.x, active ? 0.96 : 0.31 + sin(player.phase) * player.stride * 0.12, k);
  rArm.rotation.z = mix(rArm.rotation.z, 0.21, k);
  rElbow.rotation.x = mix(rElbow.rotation.x, active ? 1.06 : 1.16, k);
  prop.root.rotation.x = -(chest.rotation.x + rArm.rotation.x + rElbow.rotation.x) + (active ? 0.49 : -0.14);
  prop.root.scale.setScalar(min(1, k * 2));
  const wave = clock * (active ? 18 : 5);
  prop.orb.position.z = -0.286 - 0.012 * sin(wave);
  prop.rings.forEach((m, i) => {
    m.rotation.y = 0.1 * sin(wave - i * 0.7);
  });
}

function buildPatrol(civilPaint=null,panels=null) {
  const root = new T.Group(),
    body = new T.Group(),
    rotor = new T.Group(),
    tailRotor = new T.Group();
  if(civilPaint===null)level.add(root);
  root.add(body);
  body.add(rotor, tailRotor);
  const blue = panels?null:civilPaint??0x155299,
    white = 0xe6edf2,
    ink = 0x152637,
    windowTint = 0x203e52,
    yellow = 0xffd350;
  const part = (geom, color, x, y, z, parent = body, lit = false) => {
    const mat = lit
      ? new T.MeshBasicMaterial({ color: col(color) })
      : new T.MeshPhongMaterial({ color: col(color??civilPaint), shininess: 54, specular: 0x303542 });
    const m = mesh(geom, mat, parent, !lit);
    if(color===null)panels.push(m);
    m.position.set(x, y, z);
    return m;
  };
  function cube(x, y, z, w, h, d, c, par = body, glow = false) {
    return part(new T.BoxGeometry(w, h, d), c, x, y, z, par, glow);
  }
  function shell(x, y, z, w, h, d, c) {
    const o = part(new T.SphereGeometry(1, 32, 18), c, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function strut(p, q, r, color) {
    const a = V(...p),
      b = V(...q),
      v = b.sub(a);
    const m = part(new T.CylinderGeometry(r, r, v.length(), 10), color, 0, 0, 0);
    m.position.copy(a.addScaledVector(v, 0.5));
    m.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
  }
  shell(0, 0, 0, 1.37, 1.33, 2.77, white);
  shell(0, -0.45, -0.09, 1.39, 1.01, 2.58, blue);
  shell(0, 0.25, -1.15, 1.34, 1.03, 1.72, windowTint);
  shell(0, 1.14, 0.58, 0.92, 0.55, 1.48, blue);
  const boom = part(new T.CylinderGeometry(0.19, 0.71, 5.9, 14), white, 0, 0.52, 4.27);
  boom.rotation.x = 1.425;
  cube(0, 1.34, 6.99, 0.22, 2.37, 0.72, blue).rotation.x = 0.25;
  cube(0, 2.46, 7.27, 0.26, 0.19, 0.74, yellow);
  cube(0, 0.86, 5.69, 3.33, 0.135, 0.51, blue);
  strut([0, 0.95, 0], [0, 2.04, 0], 0.125, ink);
  strut([0, -0.33, -2.74], [0, 0.6, -2.77], 0.048, white);
  strut([0, 0.6, -2.77], [0, 1.2, -1.6], 0.048, white);
  const sign = canvas(256, 64);
  sign.fillStyle = civilPaint===null?'#155299':'#182d39';
  sign.fillRect(0, 0, 256, 64);
  sign.font = 'bold 54px Segoe UI';
  sign.fillStyle = 'white';
  sign.textAlign = 'center';
  sign.fillText(civilPaint===null?'POLIISI':'AERO', 128, 51);
  const label = new T.MeshBasicMaterial({ map: texture(sign) });
  const lights = [];
  for (const k of [-1, 1]) {
    const x = k * 1.1;
    strut([x, -1.63, -1.92], [x, -1.63, 1.88], 0.075, ink);
    strut([x, -1.63, -1.92], [x, -1.44, -2.22], 0.075, ink);
    for (const z of [-1.12, 1.02]) strut([x, -1.63, z], [k * 0.68, -0.75, z], 0.069, ink);
    cube(k * 1.308, 0.29, 0.61, 0.085, 0.74, 0.86, windowTint);
    cube(k * 1.336, 0.3, -0.23, 0.053, 1, 0.1, white);
    cube(k * 1.357, -0.37, 0.42, 0.08, 0.48, 1.81, blue);
    const text = mesh(new T.PlaneGeometry(1.71, 0.425), label, body, false);
    text.rotation.y = (k * PI) / 2;
    text.position.set(k * 1.403, -0.37, 0.42);
    for (let n = 0; n < 6; n++)
      cube(k * 1.16, -0.73, -1.22 + n * 0.43, 0.19, 0.16, 0.41, n % 2 ? white : blue);
    lights.push(cube(k * 0.87, 0.91, -1.21, 0.32, 0.17, 0.36, civilPaint===null?0x24adff:yellow, body, true));
  }
  cube(0, -0.63, -2.63, 0.58, 0.18, 0.16, 0xfff3ab, body, true);
  for (const s of [-1, 1]) {
    cube(s * 1.14, 0.12, -1.92, 0.11, 0.99, 0.13, white).rotation.x = 0.25;
    cube(s * 1.39, -0.61, 0.48, 0.07, 0.062, 1.94, yellow);
    cube(s * 1.66, 0.86, 5.69, 0.12, 0.16, 0.27, s < 0 ? 0xff3939 : 0x5fffb0, body, true);
  }
  rotor.position.y = 2.06;
  tailRotor.position.set(0.26, 1.4, 7.07);
  for (let i = 0; i < 4; i++) {
    const group = new T.Group();
    rotor.add(group);
    group.rotation.y = (i * PI) / 2;
    cube(3.13, 0, 0, 6.24, 0.056, 0.23, ink, group);
    cube(6.14, 0, 0, 0.32, 0.064, 0.24, yellow, group);
  }
  for (let i = 0; i < 3; i++) cube(0, 0, 0, 0.052, 1.96, 0.102, ink, tailRotor).rotation.x = (i * PI) / 3;
  if(civilPaint!==null)return {root,body,rotor,tailRotor};
  const orb = part(new T.SphereGeometry(0.25, 14, 12), 0x6bffef, 0, 0, 0, level, true);
  const flash = part(new T.IcosahedronGeometry(1, 1), 0x7affff, 0, 0, 0, level, true);
  flash.material.wireframe = true;
  flash.material.transparent = true;
  const ring = part(new T.RingGeometry(1.22, 1.35, 40), 0xb9edff, 0, 0, 0, level, true);
  ring.rotation.x = -PI / 2;
  ring.material.transparent = true;
  ring.material.opacity = 0.6;
  const beam=new T.Mesh(new T.ConeGeometry(1,1,32,1,true),
    new T.MeshBasicMaterial({color:0xfff5bf,transparent:true,opacity:.08,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
  const c=canvas(128),g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#fffada');g.addColorStop(.68,'#fff2b480');g.addColorStop(1,'#fff2b400');
  c.fillStyle=g;c.fillRect(0,0,128,128);
  const pool=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:texture(c),transparent:true,opacity:.56,depthWrite:false,blending:T.AdditiveBlending}));
  level.add(beam,pool);beam.visible=pool.visible=false;
  root.visible = orb.visible = flash.visible = ring.visible = false;
  return {
    root,
    body,
    rotor,
    tailRotor,
    lights,
    orb,
    flash,
    ring,beam,pool,
    mode: 'off',
    time: 0,
    velocity: V(0, 0, 0),
    cool: 0,
    life: 0,
    hit: 0,
    aim: 0,
  };
}
function searchLight(f,x,y,locked){
  const p=f.root.position,r=locked?3:5;
  const h=height(x,y);
  const n=V(height(x-.5,y)-height(x+.5,y),1,height(x,y+.5)-height(x,y-.5)).normalize();
  const end=V(x,h+.1,-y),delta=p.clone().sub(end);
  f.pool.visible=f.beam.visible=true;
  f.pool.position.copy(end);f.pool.quaternion.setFromUnitVectors(V(0,0,1),n);
  f.pool.scale.set(2*r,2*r,1);
  f.beam.position.lerpVectors(end,p,.5);
  f.beam.scale.set(r,delta.length(),r);
  f.beam.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());
  f.beam.material.opacity=locked?.12:.065;
  f.ring.visible=locked;f.ring.position.copy(end);
  f.ring.quaternion.copy(f.pool.quaternion);
}
function airGround(x, y) {
  let h = height(x, y);
  for (const b of nearby(x, y))
    if (b.levels && (inside(b.g, x, y) || boundary(b, x, y) < 3)) h = max(h, b.roofTop + 0.12);
  return h;
}
function chooseHover(player=searchPoint()) {
  // Prefer an open corridor near the character, circling over rooftops if needed.
  let best = -Infinity,
    spot;
  for (let i = 0; i < 18; i++) {
    const a = cam.yaw + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU) / 18;
    const x = player.x + sin(a) * 21,
      y = player.y + cos(a) * 21;
    if (max(abs(x), abs(y)) > 490) continue;
    const h = airGround(x, y),
      alt = max(h + 9, height(player.x, player.y) + 10.8);
    let score = cos(a - cam.yaw) * 12 - (alt - h) * 0.05 - (h - height(x, y)) * 0.45;
    for (let j = 1; j < 10; j++) {
      const k = j / 10;
      if (
        airGround(mix(player.x, x, k), mix(player.y, y, k)) >
        mix(height(player.x, player.y) + 1.4, alt, k) + 1
      )
        score -= 6;
    }
    if (score > best) {
      best = score;
      spot = V(x, alt, -y);
    }
  }
  return spot || V(player.x, height(player.x, player.y) + 17, -player.y);
}
function dispatch(dt) {
  book.airWait = max(0, book.airWait - dt);
  if (!flight && player.wanted >= 3 && !book.airWait) flight = buildPatrol();
  const f = flight;
  if (!f) return;
  const on = player.wanted >= 3 && !book.airWait;
  if (f.mode === 'off' && on) {
    f.mode = 'fly';
    f.time = 0;
    f.dest = chooseHover();
    const x=searchPoint().x-100*sin(cam.yaw),y=searchPoint().y-100*cos(cam.yaw);
    f.root.position.set(x,max(f.dest.y+26,airGround(x,y)+14),-y);
    f.velocity.set(0, 0, 0);
    f.root.visible = true;
    f.cool = 0;
    f.scan = 2;
    f.life = 0;
  }
  if (f.mode === 'fly' && !on) {
    f.mode = 'leave';
    f.aim = 0;
    f.life = 0;
    f.time = 0;
    book.airHits = 0;
  }
  if (f.mode === 'off') return;
  f.beam.visible=f.pool.visible=f.ring.visible=false;
  f.time += dt;
  const p = f.root.position;
  f.cool = max(0, f.cool - dt);
  f.aim = max(0, f.aim - dt);
  if (f.mode === 'fly') {
    if ((f.scan -= dt) <= 0) {
      f.dest = chooseHover();
      f.scan = 1.65;
    }
    const velocity = f.dest.clone().sub(p).multiplyScalar(1.65).clampLength(0, 31);
    f.velocity.lerp(velocity, damp(3, dt));
    const nx=p.x+f.velocity.x*dt,nz=p.z+f.velocity.z*dt;
    const clearance=airGround(nx,-nz)+4;
    if(clearance<=p.y+15*dt){
      p.x=nx;p.z=nz;p.y=max(clearance,p.y+f.velocity.y*dt);
    }else p.y+=15*dt;
    const lead=searchPoint();
    const sx=lead.x+sin(f.time*1.25)*8,sy=lead.y+sin(f.time*1.93)*6;
    const close=hypot(player.x-lead.x,player.y-lead.y)<(f.locked?6:3);
    f.locked=false;
    if((close||hypot(player.x-sx,player.y-sy)<5)&&!room&&!stormEffect(2)&&!inBush(player,level.userData.bushes)&&policeSight({x:p.x,y:-p.z},player,
      (x,y,r,h)=>nearby(x,y).some(b=>b.levels&&b.roofTop>=h&&inside(b.g,x,y)),height,cars,p.y)){
      lastSeen=clock;rememberScene();f.locked=true;
    }
    searchLight(f,f.locked?player.x:sx,f.locked?player.y:sy,f.locked);
    const course = atan2(searchPoint().x - p.x, searchPoint().y + p.z);
    f.root.rotation.y = turn(f.root.rotation.y, -course + 0.72 + 0.26 * sin(clock * 0.65), damp(4, dt));
    f.body.rotation.z = 0.07 * sin(clock * 1.5);
    f.body.position.y = sin(clock * 1.7) * 0.32;
    if (keys.KeyZ && !player.inCar?.stuntRig && f.cool <= 0 && !f.life && !player.robbing) {
      f.life = 0.36;
      f.cool = 0.67;
      f.aim = 1.4;
      f.orb.visible = true;
      f.origin =
        !player.inCar && pulseProp?.root.visible
          ? pulseProp.orb.getWorldPosition(V())
          : V(player.x, floorY(player.x, player.y) + (player.inCar ? 1.72 : 1.28) + player.jumpY, -player.y);
      tone(580, 0.22, 0.27, 'triangle');
    }
    if (f.life) {
      f.life = max(0, f.life - dt);
      f.orb.position.lerpVectors(f.origin, p, 1 - f.life / 0.36);
      if (!f.life) {
        f.orb.visible = false;
        f.hit = 0.35;
        book.airHits++;
        tone(135, 0.25, 0.43);
        if (book.airHits >= 4) {
          book.airHits = 0;
          book.airWait = 90;
          book.landings++;
          f.mode = 'land';
          f.time = 0;
          f.initialY = p.y;
          f.touchdown = airGround(p.x, -p.z) + 1.72;
          note('Ilmapartio laskeutui');
          toast('Kopteri pakkolaskussa · Maapartio jatkaa', 2500);
        }
        saveGame();
      }
    }
  } else if (f.mode === 'land') {
    const t = min(1, f.time / 3.6);
    p.y = mix(f.initialY, f.touchdown, t * t * (3 - 2 * t));
    f.body.rotation.z = sin(t * PI) * 0.32 * sin(clock * 4);
    f.body.position.y = 0;
    f.aim = 1;
  } else {
    p.y += 12 * dt;
    f.orb.visible = false;
  }
  if ((f.mode === 'land' && f.time > 5.3) || (f.mode === 'leave' && f.time > 2.6)) {
    f.mode = 'off';
    f.root.visible = f.ring.visible = f.flash.visible = false;
    f.aim = 0;
    return;
  }
  f.hit = max(0, f.hit - dt);
  f.flash.visible = f.hit > 0;
  if (f.hit) {
    f.flash.position.copy(p);
    f.flash.scale.setScalar(1 + (0.35 - f.hit) * 9);
    f.flash.material.opacity = f.hit * 2;
  }
  if(f.mode!=='fly')f.locked=f.beam.visible=f.pool.visible=f.ring.visible=false;
  f.lights.forEach((v, i) => (v.visible = f.mode === 'fly' && floor(clock * 6) % 2 === i));
  const spin = dt * 24 * (f.mode === 'land' ? max(0, 1 - f.time / 4.5) : 1);
  f.rotor.rotation.y += spin;
  f.tailRotor.rotation.x += spin * 1.6;
}
function watchPatrol(dt) {
  const f = flight,
    active = f && !room && ['fly', 'land'].includes(f.mode);
  const label = $('airwatch');
  label.hidden = !active;
  focusAir = mix(focusAir, active && f.aim > 0 ? 1 : 0, damp(6, dt));
  if (!active) return;
  const p = f.root.position;
  // Match the source to the animated hand on the first rendered frame.
  if (!player.inCar && pulseProp?.root.visible && f.life > 0.25) {
    pulseProp.orb.getWorldPosition(f.origin);
    f.orb.position.lerpVectors(f.origin, p, 1 - f.life / 0.36);
  }
  if (focusAir > 0.01) {
    const eye = camera.position,
      delta = p.clone().sub(eye);
    const forward = camera.getWorldDirection(V()).multiplyScalar(delta.length());
    camera.lookAt(eye.clone().add(forward.lerp(delta, focusAir * 0.83)));
  }
  label.textContent =
    f.mode === 'land'
      ? 'POLIISI  ·  Pakkolasku'
      : (f.locked?'Ilmapartio n\u00e4kee sinut  ':'Ilmapartio etsii  ') + ('◆'.repeat(4 - book.airHits) + '◇'.repeat(book.airHits)) + ' · Pidä Z pohjassa';
}
