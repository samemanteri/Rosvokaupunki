// All gameplay integration uses a 1/90 s step. Heading 0 is north.
const driveAxis = () => Number(!!(keys.KeyW || keys.ArrowUp)) - Number(!!(keys.KeyS || keys.ArrowDown));
const sideAxis = () => Number(!!(keys.KeyD || keys.ArrowRight)) - Number(!!(keys.KeyA || keys.ArrowLeft));
let jumpRequest = 0,
  lastSeen = 0,
  alertTime = 0;
function release() {
  autoWalk = false;
  for (let k in keys) keys[k] = false;
  jumpRequest = 0;
}
function stopMotion() {
  release();
  Object.assign(player, { vy: 0, jumpY: 0, vx: 0, vyPlanar: 0, robbing: null, speed: 0 });
}
function intersectsCar(c, x, y, extra = 0.34) {
  let dx = x - c.x,
    dy = y - c.y;
  return (
    abs(dx * cos(c.heading) - dy * sin(c.heading)) < (c.kind === 'bike' ? 0.38 : 0.96) + extra &&
    abs(dx * sin(c.heading) + dy * cos(c.heading)) < (c.kind === 'bike' ? 1.09 : 2.21) + extra
  );
}
function footBlocked(x, y) {
  return room ? roomBlocked(x, y) : blocked(x, y) || cars.some((c) => intersectsCar(c, x, y, 0.26));
}
function hull(x, y, a, bike = false) {
  for (let d of bike ? [-0.74, 0, 0.74] : [-1.34, 0, 1.34])
    if (blocked(x + d * sin(a), y + d * cos(a), bike ? 0.415 : 1.04)) return true;
  return false;
}
function nearCar() {
  const called = cars.find((c) => c.owned && c.preferred && dist(c, player) < 4.4);
  if (called) return called;
  return cars
    .filter((c) => c.ctrl !== 'cop' && dist(c, player) < 4.4 && abs(c.speed) < 10)
    .sort((a, b) => dist(a, player) - dist(b, player))[0];
}
function lockedCar(c){
  return c.kind==='car' && c.ctrl==='parked' && !c.owned && !c.brokenDoor;
}
function breakGameDoor(c,side,seconds=12){
  c.brokenDoor=side;
  c.alarmUntil=clock+seconds;
  c.alarmBeat=-1;
  const detail=(x,y,z,w,h,d,color)=>{
    const part=mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:col(color)}),c.body,false);
    part.position.set(x,y,z);
    return part;
  };
  // Tilt the fracture pattern with the side glass.
  const glass=new T.Group();
  c.body.add(glass);
  glass.position.set(side*.806,1.116,-.246);
  glass.rotation.z=side*.28;
  for(let i=0;i<9;i++){
    const angle=i*TAU/9, length=.12+.08*(i%3)/2;
    const line=detail(0,0,0,.009,length,.009,0xc0e4ea);
    glass.add(line);
    line.position.set(0,cos(angle)*length/2,sin(angle)*length/2);
    line.rotation.x=angle;
  }
  detail(side*.959,.706,.082,.046,.048,.22,0x292a30).rotation.x=.46;
  c.flashers=[];
  for(const s of [-1,1])for(const end of [-1,1]){
    const lamp=detail(s*.79,.698,end*2.206,.17,.106,.065,0xffac20);
    lamp.visible=false;
    c.flashers.push(lamp);
  }
}
function tickAlarm(c){
  if(!c.flashers)return;
  const left=c.alarmUntil-clock;
  const beat=floor((12-left)*4);
  if(left>0&&beat===c.alarmBeat)return;
  c.alarmBeat=beat;
  for(const lamp of c.flashers)lamp.visible=left>0&&beat%2===0;
  if(left<=0){c.flashers=null;return;}
  const gain=clamp(1-dist(c,player)/50,0,1);
  if(gain>0)tone(beat%2?730:980,.34,.105*gain,'triangle');
}
function enterExitCar() {
  if (room || player.jumpY > 0.01 || player.robbing) return;
  let c = player.inCar;
  if (c) {
    if (abs(c.speed) > 2.6) return toast('Pysäytä ajoneuvo ensin');
    for (let s of [-1, 1, -1.45, 1.45])
      for (let t of [0, 1, -1, 2, -2]) {
        const x = c.x + s * cos(c.heading) * 1.84 + t * sin(c.heading),
          y = c.y - s * sin(c.heading) * 1.84 + t * cos(c.heading);
        if (footBlocked(x, y)) continue;
        stopMotion();
        c.speed = 0;
        c.steer = c.roll = 0;
        stopSkid(c);
        c.ctrl = 'parked';
        player.inCar = null;
        player.group.visible = true;
        player.x = x;
        player.y = y;
        cam.orbit = 0;
        saveGame();
        return;
      }
    return toast('Siirrä ajoneuvoa. Vieressä ei ole tilaa.');
  }
  c = nearCar();
  if (!c) return toast('Siirry lähemmäs ajoneuvoa');
  stopMotion();
  if(lockedCar(c)){
    const side=(player.x-c.x)*cos(c.heading)-(player.y-c.y)*sin(c.heading);
    breakGameDoor(c,side>0?1:-1);
    tone(116,.3,.22,'square');
    tone(2260,.19,.09,'triangle');
    wanted();
    toast('Ovi rikki · Varashälytin käynnistyi!',2400);
  }else if (c.ctrl === 'ai') wanted();
  stopSkid(c);
  player.inCar = c;
  for (const other of cars) other.preferred = false;
  c.ctrl = 'player';
  player.group.visible = false;
  cam.yaw = player.heading = c.heading;
  cam.orbit = 0;
  player.x = c.x;
  player.y = c.y;
  saveGame();
}
function wanted(levels = 1) {
  const oldStars = player.wanted;
  player.wanted = min(5, player.wanted + levels);
  if (player.wanted > oldStars) pendingPoster = true;
  lastSeen = clock;
  syncCops();
}
function syncCops() {
  for (let [list, k, count] of [
    [cars, 'ctrl', min(player.wanted, 3)],
    [peds, 'type', min(player.wanted, 3)],
  ]) {
    const current = list.filter((o) => o[k] === 'cop');
    while (current.length > count) {
      const o = current.pop();
      list.splice(list.indexOf(o), 1);
      o.g.removeFromParent ? o.g.removeFromParent() : level.remove(o.g);
      disposeGroup(o.g);
    }
    if (current.length < count) {
      for (const r of roads) {
        const d = dist(r, room ? exitSpot : player);
        if (list === peds) {
          // Sidewalks stay available even when all nearby road centres have cars.
          if (d < 48 || d > 105) continue;
          for (const side of [-1, 1]) {
            const offset = side * (r.w / 2 + 0.9);
            const pt = { x: r.x + offset * cos(r.angle), y: r.y - offset * sin(r.angle) };
            if (
              blocked(pt.x, pt.y, 0.42) ||
              cars.some((c) => intersectsCar(c, pt.x, pt.y, 0.55)) ||
              peds.some((p) => dist(p, pt) < 3)
            )
              continue;
            current.push(spawnPed(pt.x, pt.y, true));
            break;
          }
          if (current.length >= count) break;
          continue;
        }
        if (
          d < 43 ||
          d > 95 ||
          hull(r.x, r.y, r.angle) ||
          cars.some((c) => dist(c, r) < 6) ||
          peds.some((p) => dist(p, r) < 3)
        )
          continue;
        current.push(vehicle(r.x, r.y, r.angle, 'cop', 0xe8ecf1));
        if (current.length >= count) break;
      }
    }
  }
}
function lootKey(b) {
  return world.lat + ',' + world.lon + ':' + b.id;
}
function robTarget() {
  if (room?.civic || room?.market) return null;
  if (room) return room.bank ? (atCounter() ? room.bank : null) : ownsHome(room.b) ? null : room.b;
  const atm = doors.find((d) => d.atm && inFront(d.atm, 1.52))?.atm;
  if (atm) return atm;
  const ped = peds
    .filter((p) => p.type === 'ped' && p.down <= 0 && clearReach(p, 1.95))
    .sort((a, b) => dist(player, a) - dist(player, b))[0];
  if (ped) return ped;
  const house = nearestBuilding();
  return house?.market || house?.bank || house?.civic || ownsHome(house) || entrance()?.bank ? null : house;
}
function waitSeconds(b) {
  return Math.max(0, Math.ceil(((cooldowns[lootKey(b)] || 0) - Date.now()) / 1000));
}
function available(b) {
  return b && !waitSeconds(b);
}
function missingCrowbar(target) {
  return !property.crowbar && (target?.kind === 'bank' || target?.kind === 'atm');
}
function startRob() {
  if (activeDispute()) return;
  if (player.inCar || player.jumpY || player.robbing) return;
  let b = robTarget();
  if (!b && room && ownsHome(room.b)) return toast('Olet omassa kodissasi');
  if (!b)
    return toast(
      room?.bank
        ? 'Siirry pankkitiskin eteen'
        : entrance()?.bank
          ? 'Mene ensin pankkiin (F)'
          : 'Siirry kohteen viereen · B näyttää suunnan',
    );
  if (!available(b)) return toast('Kohde on tyhjennetty · odota ' + waitSeconds(b) + ' s');
  if (missingCrowbar(b)) return toast('Tarvitset sorkkaraudan. Avaa kauppa painamalla K.');
  const job =
    b.kind === 'ped'
      ? { dur: 1.35, gain: b.cash, heat: 1, delay: 120, label: 'Ohikulkijan ryöstö' }
      : b.kind === 'bank'
        ? { dur: 4.2, gain: 1200, heat: 3, delay: 180, label: 'Pankkiryöstö' }
        : b.kind === 'atm'
          ? { dur: 2.4, gain: 240, heat: 1, delay: 90, label: 'Automaatin ryöstö' }
          : {
              dur: 2.2,
              gain: Math.round((room ? 98 : 47) + b.levels * 17),
              heat: 1,
              delay: 60,
              label: room ? 'Etsitään saalista' : 'Murtaudutaan',
            };
  player.robbing = { b, t: 0, ...job };
  player.vx = player.vyPlanar = 0;
}
function updatePlayerFoot(dt) {
  const f = autoWalk ? 1 : driveAxis(),
    s = sideAxis(),
    len = hypot(f, s) || 1;
  const running = toggleRun || keys.ShiftLeft || keys.ShiftRight;
  let speed = poolDepth(player.x, player.y) > 0.2 ? 1.87 : room ? 2.45 : running ? 5.8 : 1.75;
  if (!room)
    speed *= running ? (book.market.boost.juoksu > 0 ? 1.15 : 1) : book.market.boost.askel > 0 ? 1.2 : 1;
  if (onStairs()) speed = 1.46;
  if (player.robbing) {
    const a = player.robbing;
    a.t += dt;
    if (f || s || jumpRequest > 0) {
      player.robbing = null;
      toast('Keskeytetty', 1100);
    } else if (a.t >= a.dur) {
      player.robbing = null;
      if (
        (a.b.kind === 'ped' ? a.b.down <= 0 && clearReach(a.b, 1.95) : robTarget() === a.b) &&
        available(a.b) &&
        !missingCrowbar(a.b)
      ) {
        if (a.b.kind === 'ped') {
          a.b.flee = 5;
          a.b.heading = atan2(a.b.x - player.x, a.b.y - player.y);
        }
        book.loot += a.gain;
        note(a.label + ' +' + a.gain + ' €');
        player.money += a.gain;
        cooldowns[lootKey(a.b)] = Date.now() + a.delay * 1000;
        if (guide?.target === a.b) guide = null;
        wanted(a.heat);
        saveGame();
        toast('Saalis +' + a.gain.toLocaleString('fi-FI') + ' €');
      }
    }
  }
  const ux = (sin(cam.yaw) * f + cos(cam.yaw) * s) / len,
    uy = (cos(cam.yaw) * f - sin(cam.yaw) * s) / len;
  const slope = room ? 0 : floorY(player.x + ux, player.y + uy) - floorY(player.x, player.y);
  speed *= clamp(1 - slope * 1.35, 0.67, 1.1);
  const factor = damp(player.jumpY ? 4 : 14, dt);
  player.vx = mix(player.vx, ux * speed, factor);
  player.vyPlanar = mix(player.vyPlanar, uy * speed, factor);
  if (f || s) player.heading = turn(player.heading, atan2(ux, uy), damp(15, dt));
  const x = player.x,
    y = player.y,
    nx = x + player.vx * dt,
    ny = y + player.vyPlanar * dt;
  if (!footBlocked(nx, y)) player.x = nx;
  else player.vx = 0;
  if (!footBlocked(player.x, ny)) player.y = ny;
  else player.vyPlanar = 0;
  if (room?.plan) homeStep();
  player.speed = hypot(player.x - x, player.y - y) / dt;
  if (jumpRequest > 0 && !player.jumpY && !onStairs() && room?.civic !== 'pool') {
    player.vy = room ? 3.5 : 4.65 * (book.market.boost.hyppy > 0 ? 1.1 : 1);
    jumpRequest = 0;
  }
  jumpRequest = max(0, jumpRequest - dt);
  if (player.vy || player.jumpY) {
    player.vy -= 11.5 * dt;
    player.jumpY = max(0, player.jumpY + player.vy * dt + floorY(x, y) - floorY(player.x, player.y));
    if (!player.jumpY) player.vy = 0;
  }
}
function drive(c, dt) {
  const bike = c.kind === 'bike';
  let throttle = driveAxis(),
    steer = sideAxis(),
    brake = keys.Space,
    v = c.speed;
  const opposing = throttle * v < 0;
  const boost = hasPart(c, 'engine') ? 1.2 : 1,
    braking = hasPart(c, 'brake') ? 1.3 : 1;
  const power = throttle * v < 0 ? 14 * braking : throttle < 0 ? 4.7 : (bike ? 11.2 : 8.1) * boost;
  const slope = height(c.x + sin(c.heading), c.y + cos(c.heading)) - height(c.x, c.y);
  v += (power * throttle - 0.011 * v * abs(v) - slope * (abs(v) > 0.4 ? 6 : 0)) * dt;
  v = Math.sign(v) * max(0, abs(v) - dt * (brake ? 20 * braking : throttle ? 0.32 : 1.4));
  v = clamp(v, bike ? -3.5 : -8, (bike ? 36 : 30) * boost);
  if (limiter && v > limitKmh / 3.6) v = max(limitKmh / 3.6, v - 13 * dt);
  c.steer = mix(c.steer, (steer * (bike ? 0.46 : 0.57)) / (1 + (bike ? 0.125 : 0.075) * abs(v)), damp(8, dt));
  const rate = traction(c, v, (v * Math.tan(c.steer)) / (bike ? 1.48 : 2.69), steer, brake, opposing, dt);
  v *= Math.exp(-abs(c.slip) * (v > 0 && c.drift && driftTuned(c) ? 0.30 : 0.56) * dt);
  let a = c.heading + rate * dt;
  c.roll = mix(
    c.roll,
    bike ? -clamp(atan2(rate * v, 12), -0.47, 0.47) : clamp(rate * v * 0.005, -0.07, 0.07),
    damp(5, dt),
  );
  const path = a + c.slip;
  const x = c.x + sin(path) * v * dt,
    y = c.y + cos(path) * v * dt;
  const hit = cars.find(
    (o) =>
      o !== c &&
      hypot(o.x - x, o.y - y) < 4.9 &&
      (bike ? [-0.74, 0, 0.74] : [-1.28, 0, 1.28]).some((k) =>
        intersectsCar(o, x + k * sin(a), y + k * cos(a), bike ? 0.39 : 0.91),
      ),
  );
  let impact = hull(x, y, a, bike);
  const tipped = !hit && impact && abs(v) >= 5 && knockStreetlight(x, y, a, v, bike);
  if (tipped) {
    impactSound(c, abs(v) * 0.52);
    v *= bike ? 0.33 : 0.63;
    impact = hull(x, y, a, bike);
    if (book.work?.type === 5) stopWork('Tarkkuusajo päättyi törmäykseen');
    else toast('Valotolppa kaatui', 1350);
  }
  if (impact || hit) {
    if (book.work?.type === 5 && abs(v) > 0.05) stopWork('Tarkkuusajo päättyi törmäykseen');
    c.speed = -v * 0.16;
    stopSkid(c);
    // Only the closing component transfers energy in car-to-car impacts.
    const impactSpeed = hit
      ? max(
          0,
          ((x - hit.x) * (sin(hit.heading) * hit.speed - sin(path) * v) +
            (y - hit.y) * (cos(hit.heading) * hit.speed - cos(path) * v)) /
            max(0.01, hypot(x - hit.x, y - hit.y)),
        )
      : abs(v);
    impactSound(c, impactSpeed);
    if (hit) hit.wait = 0.7;
  } else {
    c.speed = v;
    c.heading = a;
    c.x = x;
    c.y = y;
    tyrePrints(c);
  }
  player.x = c.x;
  player.y = c.y;
  player.heading = c.heading;
  if (tipped) saveGame();
  for (const p of peds)
    if (!p.down && abs(v) > 5 && intersectsCar(c, p.x, p.y, 0.1)) {
      if (book.work?.type === 5) stopWork('Tarkkuusajo päättyi törmäykseen');
      p.down = 3;
      c.speed *= 0.68;
      wanted();
      break;
    }
}
function autoStep(c, dt) {
  if (c.wait > 0) {
    c.wait -= dt;
    return;
  }
  const cop = c.ctrl === 'cop';
  if (!cop) {
    let n = c.next;
    if (!n) return;
    if (hypot(n[0] - c.x, n[1] - c.y) < 1.9) {
      let opts = edges.get(n.join()) || [],
        valid = opts.filter((a) => a !== c.prev && a.join() !== c.prev?.join());
      c.prev = n;
      c.next = n = pick(valid.length ? valid : opts);
      if (!n) return;
    }
  }
  const tx = cop ? player.x : c.next[0],
    ty = cop ? player.y : c.next[1];
  let a = turn(c.heading, atan2(tx - c.x, ty - c.y), damp(6, dt));
  let speed = cop ? 11 + player.wanted : c.baseSpeed;
  const u = c.x + sin(a) * 3.4,
    v = c.y + cos(a) * 3.4;
  if (
    !cop &&
    ((!player.inCar && hypot(u - player.x, v - player.y) < 2.7) ||
      cars.some((o) => o !== c && hypot(u - o.x, v - o.y) < 3.15))
  )
    speed = 0;
  c.speed = mix(c.speed, speed, damp(speed ? 3 : 12, dt));
  let nx = c.x + sin(a) * dt * c.speed,
    ny = c.y + cos(a) * dt * c.speed;
  if (
    hull(nx, ny, a) ||
    (!player.inCar && hypot(nx - player.x, ny - player.y) < 2.65) ||
    cars.some((o) => o !== c && hypot(nx - o.x, ny - o.y) < 4.45)
  ) {
    c.speed = 0;
    if (!cop && c.prev) {
      c.wait = 0.35;
      let old = c.next;
      c.next = c.prev;
      c.prev = old;
    }
  } else {
    c.x = nx;
    c.y = ny;
    c.heading = a;
  }
}
function spawnPed(x, y, cop = false, guest = false) {
  const p = {
    ...person(guest ? 0 : cop ? 7 : 1 + floor(rand() * 6)),
    type: cop ? 'cop' : 'ped',
    x,
    y,
    heading: range(-PI, PI),
    speed: 0,
    wait: 0,
    down: 0,
  };
  if (!cop) {
    p.kind = 'ped';
    p.id = 'ped-' + peds.length;
    p.mind = newPedMind(p,peds.length);
    p.cash = 35 + ((peds.length * 31 + 17) % 78);
    p.flee = 0;
  }
  peds.push(p);
  return p;
}
function walkPed(p, dt) {
  if (p.down > 0) {
    p.down = max(0, p.down - dt);
    return;
  }
  let cop = p.type === 'cop';
  if (
    (p.fan !== undefined && p.stayUntil > clock && !p.flee && !player.wanted && dist(p, player) < 7) ||
    player.robbing?.b === p ||
    (!cop && !p.flee && p.chatUntil > clock && conversation?.friend === p && !player.robbing)
  ) {
    p.speed = 0;
    p.heading = turn(p.heading, atan2(player.x - p.x, player.y - p.y), damp(7, dt));
    return;
  }
  if (p.flee > 0) p.flee = max(0, p.flee - dt);
  else if (cop) p.heading = turn(p.heading, atan2(player.x - p.x, player.y - p.y), damp(7, dt));
  else if (pedDecision(p,dt)) return;
  let speed = cop ? 4.25 : p.flee > 0 ? 4.6 : p.mind.pace;
  const x = p.x + sin(p.heading) * speed * dt,
    y = p.y + cos(p.heading) * speed * dt;
  if (
    blocked(x, y, 0.27) ||
    cars.some((c) => intersectsCar(c, x, y, 0.43)) ||
    hypot(player.x - x, player.y - y) < 0.7
  ) {
    p.heading += 1.2;
    p.speed = 0;
  } else {
    p.x = x;
    p.y = y;
    p.speed = speed;
  }
}
function updateWanted(dt) {
  if (!player.wanted) return;
  let nearest = Infinity;
  for (let p of peds) if (p.type === 'cop' && p.down <= 0) nearest = min(nearest, dist(p, player));
  for (let c of cars) if (c.ctrl === 'cop') nearest = min(nearest, dist(c, player) - 1.4);
  if (nearest < 32) lastSeen = clock;
  alertTime = nearest < 1.8 && abs(player.inCar?.speed || 0) < 2 ? alertTime + dt : 0;
  if (alertTime > 1.3) {
    arrest();
  } else if (clock - lastSeen > 15) {
    player.wanted--;
    syncCops();
    lastSeen = clock;
    saveGame();
  }
}
function step(dt) {
  clock += dt;
  disputeStep(dt);
  if (!book.prefs.freeze) book.prefs.hour = (book.prefs.hour + dt / 120) % 24;
  const px = player.x,
    py = player.y;
  if (player.inCar) drive(player.inCar, dt);
  else updatePlayerFoot(dt);
  trackStep(dt, hypot(player.x - px, player.y - py));
  if (room) {
    if (room.civic) civicStep(dt);
    return;
  }
  for(const c of cars)if(c.flashers)tickAlarm(c);
  for (let c of cars) if (c.ctrl === 'ai' || c.ctrl === 'cop') autoStep(c, dt);
  for (let p of peds) walkPed(p, dt);
  updateWanted(dt);
  if (room) return;
  dispatch(dt);
  animateStreetlights(dt);
}
function updateCamera(dt) {
  if (player.inCar) cam.yaw = turn(cam.yaw, player.heading + cam.orbit, damp(7, dt));
  const d = room ? min(cam.dist, 3.8) : cam.dist + (player.inCar ? 2 : 0);
  let look = V(
    player.x,
    (room && !room.plan ? 0 : floorY(player.x, player.y)) +
      (room?.civic ? 1.3 : player.inCar ? 1.18 : 1.17) +
      player.jumpY * 0.62,
    -player.y,
  );
  const mode = viewMode();
  const viewYaw = mode === 1 ? player.heading + PI + (player.inCar ? cam.orbit : 0) : cam.yaw;
  const pitch = room ? max(room.civic ? 0.31 : 0.41, cam.pitch) : cam.pitch,
    v = V(-sin(viewYaw) * cos(pitch), sin(pitch), cos(viewYaw) * cos(pitch));
  let reach = d;
  for (let i = 0.18; i <= d; i += 0.14) {
    let x = look.x + v.x * i,
      y = -look.z - v.z * i;
    const z = look.y + v.y * i;
    if (
      room?.plan
        ? homeCameraHit(layoutNow(), x, y, z)
        : (room ? roomBlockedCamera(x, y) : blocked(x, y, 0.46)) || floorY(x, y) + 0.32 > z
    ) {
      reach = max(0.16, i - 0.22);
      break;
    }
  }
  cam.reach = min(reach, mix(cam.reach ?? reach, reach, damp(9, dt)));
  camera.position.copy(look).addScaledVector(v, cam.reach);
  if (room) camera.position.y = min(room.plan ? room.plan.floors * homeRise - 0.19 : 3.21, camera.position.y);
  camera.lookAt(look);
  player.group.visible = !player.inCar && cam.reach > 1.47;
  const ride = player.inCar;
  const bikeEyes = mode === 2 && ride?.kind === 'bike';
  const carEyes = mode === 2 && ride?.kind === 'car';
  const fov = bikeEyes ? 85 : carEyes ? 72 : 60;
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  if (ride?.kind === 'bike') ride.helmet.visible = !bikeEyes;
  if (bikeEyes) {
    // Follow the seated rig, with reduced roll so the horizon stays readable.
    ride.helmet.getWorldPosition(camera.position);
    const tilt = finder.open ? finder.pitch - 0.025 : cam.eyePitch || 0;
    camera.rotation.set(ride.body.rotation.x - 0.235 - clamp(tilt,-1,0.82),
      -ride.heading - cam.orbit, ride.body.rotation.z * 0.38, 'YXZ');
  } else if (carEyes) {
    camera.position.set(-0.355,1.22,-0.12);
    ride.body.localToWorld(camera.position);
    const tilt = finder.open ? finder.pitch - 0.025 : cam.eyePitch || 0;
    camera.rotation.set(ride.body.rotation.x - 0.13 - clamp(tilt,-.45,.38),
      -ride.heading - cam.orbit,ride.body.rotation.z*.4,'YXZ');
  } else if (mode === 2) {
    player.group.visible = false;
    camera.position.set(player.x, floorY(player.x,player.y) + player.jumpY + 1.62, -player.y);
    camera.rotation.set(-(finder.open ? finder.pitch : cam.eyePitch || 0), -cam.yaw, 0, 'YXZ');
  }
  sky.position.copy(camera.position);
  sun.target.position.copy(look);
  sun.position.copy(look).add(V(-54, 54, 33));
}
function roomBlockedCamera(x, y) {
  return abs(x) > 4.67 || abs(y) > 4.19;
}
