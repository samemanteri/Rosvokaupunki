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
  player.wall=null;player.wallKick=0;
  player.flying=player.landing=false;
  release();
  Object.assign(player, { vy: 0, jumpY: 0, vx: 0, vyPlanar: 0, robbing: null, speed: 0 });
}
function intersectsCar(c, x, y, extra = 0.34) {
  if(c.alt>3)return false;
  let dx = x - c.x,
    dy = y - c.y;
  return (
    abs(dx * cos(c.heading) - dy * sin(c.heading)) < (c.craft?c.model.w:c.model?.halfWidth??(c.kind === 'bike' ? 0.38 : 0.96)) + extra &&
    abs(dx * sin(c.heading) + dy * cos(c.heading)) < (c.craft?c.model.l:c.model?.halfLength??(c.kind === 'bike' ? 1.09 : 2.21)) + extra
  );
}
function footBlocked(x, y) {
  return room ? roomBlocked(x, y) : blocked(x, y,.34*max(1,player.visualSize||1)) || cars.some((c) => intersectsCar(c, x, y, 0.26));
}
function hull(x, y, a, bike = false,model=null) {
  if(model?.wheels){
    const r=model.halfWidth,d=model.halfLength-r*.75;
    return [-d,0,d].some(k=>blocked(x+k*sin(a),y+k*cos(a),r));
  }
  for (let d of bike ? [-0.74, 0, 0.74] : [-1.34, 0, 1.34])
    if (blocked(x + d * sin(a), y + d * cos(a), bike ? 0.415 : 1.04)) return true;
  return false;
}
function nearCar() {
  const called = cars.find((c) => c.owned && c.preferred && dist(c, player) < 4.4);
  const patrol=cars.find(c=>c.ctrl==='cop'&&abs(c.speed)<10&&clearReach(c,3.2));
  if(patrol&&(!called||dist(patrol,player)<dist(called,player)))return patrol;
  if (called) return called;
  return cars
    .filter((c) => c.ctrl !== 'cop' && dist(c, player) < 4.4 && abs(c.speed) < 10)
    .sort((a, b) => dist(a, player) - dist(b, player))[0];
}
function lockedCar(c){
  return !c.policeCar && c.kind==='car' && c.ctrl==='parked' && !c.owned && !c.brokenDoor;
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
    if(c.trick)return toast('Laskeudu ensin');
    if(c.alt>0)return toast('Laskeudu ensin · Shift');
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
        c.pilot=null;
        c.beacons=c.siren=false;
        c.ctrl = 'parked';
        if(c.rideId)c.preferred=true;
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
  if(c.ctrl==='cop'){
    c.ctrl='player';c.chasing=c.retiring=false;c.beat=null;c.wait=0;
    c.siren=c.beacons=false;
    wanted(2);
    toast('Poliisiauto varastettu · 1 vilkut · 2 sireeni');
  }else if(lockedCar(c)){
    const side=(player.x-c.x)*cos(c.heading)-(player.y-c.y)*sin(c.heading);
    breakGameDoor(c,side>0?1:-1);
    tone(116,.3,.22,'square');
    tone(2260,.19,.09,'triangle');
    wanted();
    toast('Ovi rikki · Varashälytin käynnistyi!',2400);
  }else if (c.ctrl === 'ai') wanted();
  stopSkid(c);
  player.inCar = c;
  selectOwned(c);
  for (const other of cars) other.preferred = false;
  c.pilot=null;
  c.ctrl = 'player';
  player.group.visible = false;
  cam.yaw = player.heading = c.heading;
  cam.orbit = 0;
  player.x = c.x;
  player.y = c.y;
  saveGame();
}
let policeLead=null;
function rememberScene(){
  const p=room?exitSpot:player;
  policeLead={x:p.x,y:p.y};
  return policeLead;
}
function searchPoint(){return policeLead||rememberScene()}
function wanted(levels = 1) {
  const oldStars = player.wanted;
  player.wanted = min(5, player.wanted + levels);
  if (player.wanted > oldStars) pendingPoster = true;
  lastSeen = clock;rememberScene();
  syncCops();
}
function patrolHidden(pt){
  const origin=room?exitSpot:player;
  const dx=pt.x-origin.x,dy=pt.y-origin.y;
  if(hypot(dx,dy)<60||lakeDepth(pt.x,pt.y)>.12)return false;
  if(room)return true;
  const front=dx*sin(cam.yaw)+dy*cos(cam.yaw);
  if(front< -15)return true;
  for(let t=.15;t<.9;t+=.08){
    const x=origin.x+dx*t,y=origin.y+dy*t;
    if(nearby(x,y).some(b=>b.levels&&inside(b.g,x,y)))return true;
  }
  return false;
}
function retirePatrol(list){
  for(let i=list.length-1;i>=0;i--){
    const o=list[i];
    if(!o.retiring)continue;
    const d=dist(o,player);
    if(d>165||(d>65&&patrolHidden(o))){
      list.splice(i,1);disposeGroup(o.g);continue;
    }
  }
}
function syncCops() {
  for (let [list, k, count] of [
    [cars, 'ctrl', min(player.wanted, 3)],
    [peds, 'type', min(player.wanted, 3)],
  ]) {
    const current = list.filter((o) => o[k] === 'cop');
    const focus=player.wanted?searchPoint():player;
    current.sort((a,b)=>dist(a,focus)-dist(b,focus));
    current.forEach((o,i)=>{
      const chasing=i<count;
      if(o.beat&&o.chasing&&!chasing){
        const r=roads.reduce((best,r)=>r.w>4.8&&r.type!=='pedestrian'&&dist(o,r)<dist(o,best)?r:best,o.beat);
        o.beat=r;o.next=r.b;o.prev=r.a;o.detourUntil=0;
      }
      o.chasing=chasing;o.retiring=!chasing&&!o.beat;
    });
    current.length=min(count,current.length);
    if (current.length < count) {
      for (const r of roads) {
        const d = dist(r, focus);
        if (list === peds) {
          // Sidewalks stay available even when all nearby road centres have cars.
          if (d < 55 || d > 155) continue;
          for (const side of [-1, 1]) {
            const offset = side * (r.w / 2 + 0.9);
            const pt = { x: r.x + offset * cos(r.angle), y: r.y - offset * sin(r.angle) };
            if (
              !patrolHidden(pt)||blocked(pt.x, pt.y, 0.42) ||
              cars.some((c) => intersectsCar(c, pt.x, pt.y, 0.55)) ||
              peds.some((p) => dist(p, pt) < 3)
            )
              continue;
            current.push(Object.assign(spawnPed(pt.x, pt.y, true),{chasing:true}));
            break;
          }
          if (current.length >= count) break;
          continue;
        }
        if (
          d < 43 ||
          d > 155 || !patrolHidden(r) ||
          hull(r.x, r.y, r.angle) ||
          cars.some((c) => dist(c, r) < 6) ||
          peds.some((p) => dist(p, r) < 3)
        )
          continue;
        current.push(Object.assign(vehicle(r.x, r.y, r.angle, 'cop', 0xe8ecf1),{chasing:true}));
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
function infinityMove(){
  return book.look?.worn?.outfit==='infinity'?1.5:1;
}
function stormPower(){
 return !!stormRules.hero(book.look?.worn?.outfit)&&!room&&!player.inCar&&!player.stance&&poolDepth(player.x,player.y)<=0;
}
function updatePlayerFoot(dt) {
  const f = autoWalk ? 1 : driveAxis(),
    s = sideAxis(),
    len = hypot(f, s) || 1;
  const running = toggleRun || keys.ShiftLeft || keys.ShiftRight;
  let speed = poolDepth(player.x, player.y) > 0.2 ? 1.87 : room ? 2.45 : running ? 5.8 : 1.75;
  const water=poolDepth(player.x,player.y);
  if(!room&&water>0)speed=mix(running?5.8:1.75,running?2.16:1.36,min(1,water/.75));
  if (!room&&!water)
    speed *= running ? (book.market.boost.juoksu > 0 ? 1.15 : 1) : book.market.boost.askel > 0 ? 1.2 : 1;
  if (onStairs()) speed = 1.46;
  if(water>.2||jumpRequest>0||onStairs())player.stance=0;
  if(player.stance)speed=player.stance===1?1.22:.65;
  speed *= running&&stormPower()?2:infinityMove();
  if(player.flying&&!stormRules.hero(book.look?.worn?.outfit))player.landing=true;
  const turbo=running&&stormPower()&&!onStairs();
  if(player.flying)speed=running?stormRules.boost:16;
  else if(turbo)speed=stormRules.sprint;
  if(stormEffect(0))speed=max(speed,34);
  if(running&&!player.flying&&!water&&!onStairs()){
    if(book.market.hunger>=80)speed*=.85;
    if(book.market.thirst>=80)speed*=.8;
  }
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
  const wall=running&&f>0&&!player.flying&&!player.stance&&!room&&!water&&!player.robbing&&
    book.look.worn.outfit==='koko'&&!(player.wallKick>clock)&&
    stormRules.wallAt(player,cam.yaw,nearby,floorY(player.x,player.y));
  if(wall&&(player.wall||player.jumpY<.45)&&!jumpRequest&&player.jumpY+dt*6<wall.top){
    player.wall=wall;player.heading=wall.a;
    player.vx=player.vyPlanar=player.vy=0;player.speed=6;
    player.jumpY+=6*dt;return;
  }
  if(player.wall){
    if(!player.flying&&(jumpRequest||wall)){
      player.wallKick=clock+.42;player.wallYaw=player.wall.a+PI;
      player.vy=jumpRequest?7:4;jumpRequest=0;
    }
    player.wall=null;
  }
  const slope = room ? 0 : floorY(player.x + ux, player.y + uy) - floorY(player.x, player.y);
  if(!turbo&&!player.flying)speed *= clamp(1 - slope * 1.35, 0.67, 1.1);
  const factor = damp(player.jumpY ? 4 : water>.55 ? 3.2 : 14, dt);
  player.vx = mix(player.vx, ux * speed, factor);
  player.vyPlanar = mix(player.vyPlanar, uy * speed, factor);
  if(player.flying&&!f&&!s)player.heading=turn(player.heading,cam.yaw,damp(10,dt));
  if (f || s) player.heading = turn(player.heading, atan2(ux, uy), damp(15, dt));
  if(player.wallKick>clock&&!player.flying){
    player.vx=sin(player.wallYaw)*7;player.vyPlanar=cos(player.wallYaw)*7;
    player.heading=player.wallYaw;
  }
  const x = player.x,
    y = player.y,
    nx = x + player.vx * dt,
    ny = y + player.vyPlanar * dt;
  const steps=Math.max(1,Math.ceil(hypot(nx-x,ny-y)/.22));
  for(let n=0;n<steps;n++){
    const dx=player.vx*dt/steps,dy=player.vyPlanar*dt/steps;
    if(!stormBlocked(player.x+dx,player.y))player.x+=dx;else player.vx=0;
    if(!stormBlocked(player.x,player.y+dy))player.y+=dy;else player.vyPlanar=0;
  }
  player.speed = hypot(player.x - x, player.y - y) / dt;
  if(player.emote!=null){
    if(f||s||jumpRequest||player.flying||player.jumpY||player.down||player.stance||player.robbing||activeEntrance||player.speed>.32)player.emote=null;
    else {
      const travel=gestureTravel(player.emote,clock-player.emoteStart,player.heading);
      if(travel){
        const tx=player.x+travel[0]*dt,ty=player.y+travel[1]*dt;
        if(!footBlocked(tx,ty)){player.x=tx;player.y=ty}
      }
    }
  }
  if (room?.plan) homeStep();
  if(player.flying){
    player.z=player.jumpY;
    stormRules.fly(player,flightLift(),dt,stormClearance(player.x,player.y)|| (footBlocked(player.x,player.y)?3:0),running);
    player.jumpY=player.z;delete player.z;delete player.vz;player.vy=jumpRequest=0;return;
  }
  if (jumpRequest > 0 && !player.jumpY && !onStairs() && water<.45 && room?.civic !== 'pool') {
    player.vy = Math.sqrt(stormPower()?3:infinityMove()) * (room ? 3.5 : 4.65 * (book.market.boost.hyppy > 0 ? 1.1 : 1));
    jumpRequest = 0;
  }
  jumpRequest = max(0, jumpRequest - dt);
  if (player.vy || player.jumpY) {
    player.vy -= 11.5 * dt;
    if(stormEffect(7))player.vy=max(-2,player.vy);
    player.jumpY = max(0, player.jumpY + player.vy * dt + floorY(x, y) - floorY(player.x, player.y));
    if (!player.jumpY) player.vy = 0;
  }
}
// Stock top speed on level pavement, in km/h.
function carMaxKmh(m) {
  if(m?.edition||m?.bodyNo!=null)return m.kmh;
  if(m?.infinity)return 500;
  if(m?.hakker)return 390;
  if(m?.special===0)return 225;
  if(m?.special===3)return 240;
  if(m?.id==='north-loiste')return 255;
  if(m?.family===0)return 185+8*m.tier;
  return Math.round(155*(m?.power??1));
}
function pushCar(c,target,path,v,dt){
  if(c.kind!=='car'||target.kind!=='car'||target.craft||keys.Space||abs(v)<.005)return 0;
  const dx=target.x-c.x,dy=target.y-c.y,sign=Math.sign(v);
  const ux=sin(path)*sign,uy=cos(path)*sign;
  if(dx*ux+dy*uy<.35*hypot(dx,dy))return 0;
  const cap=c.lowRange?6:c.model?.offroad?4.6:3.3;
  const speed=min(abs(v),cap),travel=speed*dt;
  const x=target.x+ux*travel,y=target.y+uy*travel,a=target.heading;
  if(hull(x,y,a)||lakeDepth(x,y)>.7)return 0;
  for(const d of [-1.28,0,1.28]){
    const px=x+d*sin(a),py=y+d*cos(a);
    if(cars.some(o=>o!==target&&o!==c&&intersectsCar(o,px,py,.94))||
       peds.some(p=>hypot(px-p.x,py-p.y)<1.17))return 0;
  }
  target.x=x;target.y=y;target.speed=0;target.wait=.7;
  stopSkid(target);
  return sign*speed;
}
function drive(c, dt) {
  const scale=infinityMove();
  if(abs(c.speed)*dt>.95){
    drive(c,dt/2);drive(c,dt/2);return;
  }
  const bike = c.kind === 'bike';
  if(c.stuntRig)tickTrick(c,dt);
  let throttle = c.trick?0:driveAxis(),
    steer = c.trick?0:sideAxis(),
    brake = !c.trick&&keys.Space,
    v = c.speed/scale;
  const opposing = throttle * v < 0;
  const low=c.model?.offroad&&c.lowRange;
  const boost = (hasPart(c, 'engine') ? 1.2 : 1)*(low?1.36:1),
    braking = (hasPart(c, 'brake') ? 1.3 : 1)*(c.model?.brakes??1);
  const power = throttle * v < 0 ? 14 * braking : throttle < 0 ? 4.7 : (bike ? 11.2 : 10.6) * boost * (c.model?.power??1);
  const slope = height(c.x + sin(c.heading), c.y + cos(c.heading)) - height(c.x, c.y);
  const ratedBike=bike&&Number.isFinite(c.model?.kmh);
  const top=low?32/3.6:ratedBike ? c.model.kmh/3.6 : (bike?36:carMaxKmh(c.model)/3.6)*(c.model?.hakker||c.model?.infinity?1:boost);
  const drag=(bike&&!ratedBike||v<0) ? .011 : ((bike?11.2:10.6)*boost*(c.model?.power??1)-.32)*.92/(top*top);
  v += (power * throttle - drag * v * abs(v) - slope * (abs(v) > 0.4 ? (low?1.8:6) : 0)) * dt;
  v = Math.sign(v) * max(0, abs(v) - dt * (brake ? 20 * braking : throttle ? 0.32 : 1.4));
  v = scale*clamp(v, bike ? -3.5 : -8, top);
  v*=Math.exp(-lakeDepth(c.x,c.y)*dt*2.7);
  if (limiter && v > limitKmh / 3.6) v = max(limitKmh / 3.6, c.speed - 13 * dt);
  c.steer = mix(c.steer, (steer * (c.model?.turning??1) * (bike ? 0.46 : 0.57)) / (1 + (bike ? 0.125 : 0.075) * abs(v)), damp(8, dt));
  const rate = c.trick?0:traction(c, v, (v * Math.tan(c.steer)) / (bike ? 1.48 : 2.69), steer, brake, opposing, dt);
  v *= Math.exp(-abs(c.slip) * (v > 0 && c.drift && driftTuned(c) ? 0.30 : 0.56) * dt);
  let a = c.heading + rate * dt;
  c.roll = mix(
    c.roll,
    bike&&!c.model?.wheels&&!c.model?.sideways&&c.model?.lightRide!=='trike' ? -clamp(atan2(rate * v, 12), -0.47, 0.47) : clamp(rate * v * 0.005, -0.07, 0.07),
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
        intersectsCar(o, x + k * sin(a), y + k * cos(a), c.model?.halfWidth??(bike ? 0.39 : 0.91)),
      ),
  );
  const shoreHit=lakeDepth(x,y)>.82&&lakeDepth(x,y)>lakeDepth(c.x,c.y);
  if(shoreHit){c.speed=0;stopSkid(c);return;}
  let impact = hull(x, y, a, bike,c.model);
  const tipped = !hit && impact && abs(v) >= 5 && knockStreetlight(x, y, a, v, bike);
  if (tipped) {
    impactSound(c, abs(v) * 0.52);
    v *= bike ? 0.33 : 0.63;
    impact = hull(x, y, a, bike,c.model);
    if (book.work?.type === 5) stopWork('Tarkkuusajo päättyi törmäykseen');
    else toast('Valotolppa kaatui', 1350);
  }
  if (impact || hit) {
    if(c.trick)c.trick.failed=true;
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
    if(hit){
      hit.wait=.7;
      const pushed=!impact&&pushCar(c,hit,path,v,dt);
      if(pushed){
        c.x+=sin(path)*pushed*dt;c.y+=cos(path)*pushed*dt;
        c.speed=pushed;
      }
    }
  } else {
    c.speed = v;
    c.heading = a;
    c.x = x;
    c.y = y;
    if(!c.trick)tyrePrints(c);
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
function toggleHakker(c){
 if(c.pilot){c.pilot=null;c.speed=0;return toast('Automaattikuski pois')}
 if(abs(c.speed)>16)return toast('Hidasta alle 58 km/h');
 let best=Infinity,route;
 for(const r of roads){
   if(r.type==='pedestrian'||r.len<1)continue;
   const d=segment(c.x,c.y,r.a,r.b);
   if(d>14)continue;
   for(const [prev,next] of [[r.a,r.b],[r.b,r.a]]){
     const dx=next[0]-c.x,dy=next[1]-c.y;
     const score=d+5*(1-cos(atan2(dx,dy)-c.heading))+(hypot(dx,dy)<3?5:0);
     if(score<best){best=score;route={prev,next}}
   }
 }
 if(!route)return toast('Aja ensin kadulle');
 c.pilot=route;stopSkid(c);toast('Automaattikuski · WASD tai jarru ottaa ohjat');
}
function chauffeur(c,dt){
 const p=c.pilot;
 let [x,y]=p.next;
 if(hypot(x-c.x,y-c.y)<3.2){
   const goal=guide?.target;
   const opts=(edges.get(p.next.join())||[]).filter(n=>n.join()!==p.prev.join()&&max(abs(n[0]),abs(n[1]))<496);
   const score=n=>cos(atan2(n[0]-x,n[1]-y)-c.heading)+(goal?1.5*cos(atan2(n[0]-x,n[1]-y)-atan2(goal.x-x,goal.y-y)):0);
   if(!opts.length){c.speed=0;c.pilot=null;toast('Tie päättyy · Ota ohjat');return}
   p.prev=p.next;p.next=opts.sort((a,b)=>score(b)-score(a))[0];
   [x,y]=p.next;
 }
 const heading=atan2(x-c.x,y-c.y),delta=atan2(sin(heading-c.heading),cos(heading-c.heading));
 const a=turn(c.heading,heading,damp(4,dt));
 const goal=guide?.target;
 if(goal&&dist(c,goal)<7){c.speed=0;c.pilot=null;toast('Kohde lähellä');return}
 let target=min(limitKmh/3.6,infinityMove()*min(14,hypot(x-c.x,y-c.y)*.65+3,14/(1+abs(delta)*4)));
 for(let d=.4;d<4+max(0,c.speed)*.9;d+=.8){
   const u=c.x+sin(a)*d,v=c.y+cos(a)*d;
   if(hull(u,v,a)||lakeDepth(u,v)>.1||cars.some(o=>o!==c&&!(o.alt>3)&&hypot(o.x-u,o.y-v)<4.5)||
      peds.some(o=>hypot(o.x-u,o.y-v)<2.8)){
     target=min(target,max(0,(d-1.6)*1.25));break;
   }
 }
 c.speed=clamp(target,max(0,c.speed-13*dt),max(0,c.speed)+4*dt*infinityMove());
 c.steer=clamp(delta,-.5,.5);
 if(c.speed<.05&&target===0){c.speed=0;return}
 const u=c.x+sin(a)*c.speed*dt,v=c.y+cos(a)*c.speed*dt;
 if(hull(u,v,a)||cars.some(o=>o!==c&&!(o.alt>3)&&hypot(o.x-u,o.y-v)<4.45)||peds.some(o=>hypot(o.x-u,o.y-v)<2.65)){
   c.speed=0;return;
 }
 Object.assign(c,{x:u,y:v,heading:a});Object.assign(player,{x:u,y:v,heading:a});
}
function autoStep(c, dt) {
  if(c.iceUntil>clock){c.speed=0;return}
  if (c.wait > 0) {
    c.wait -= dt;
    return;
  }
  const cop = c.ctrl === 'cop' && (c.chasing||c.retiring);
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
  const tx = cop ? searchPoint().x : c.next[0],
    ty = cop ? searchPoint().y : c.next[1];
  const course=atan2(tx-c.x,ty-c.y)+(c.retiring?PI:0);
  let a = turn(c.heading,course,damp(cop?3:6,dt));
  let speed = cop ? (c.retiring?8:11+player.wanted) : c.baseSpeed;
  if(cop&&cos(course-a)<.7)speed=2;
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
    if(cop&&!hull(c.x,c.y,a))c.heading=a;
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
  if(p.zapAim>0&&player.wanted>=2){p.speed=0;return}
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
  const strolling=cop&&p.beat&&!p.chasing;
  if(strolling){
    if(p.wait>0){p.wait-=dt;p.speed=0;return}
    const r=p.beat,length=min(32,r.len*.42);
    const dx=r.x+p.offset*cos(r.angle)+p.along*length*sin(r.angle)-p.x;
    const dy=r.y-p.offset*sin(r.angle)+p.along*length*cos(r.angle)-p.y;
    if(hypot(dx,dy)<.8){p.along*=-1;p.wait=1.2;p.speed=0;return}
    const goal=atan2(dx,dy);
    p.heading=turn(p.heading,goal,damp(5,dt));
    if(cos(goal-p.heading)<.7){p.speed=0;return}
  }
  else if (p.flee > 0) p.flee = max(0, p.flee - dt);
  else if(cop&&p.detourUntil>clock)p.heading+=dt*3;
  else if (cop) {
    const lead=searchPoint();
    if(!p.retiring&&dist(p,lead)<1){p.heading+=dt*1.35;p.speed=0;return}
    p.heading=turn(p.heading,atan2(lead.x-p.x,lead.y-p.y)+(p.retiring?PI:0),damp(7,dt));
  }
  else if (pedDecision(p,dt)) return;
  let speed = strolling?1.46:cop ? 4.25 : p.flee > 0 ? 4.6 : p.mind.pace;
  const x = p.x + sin(p.heading) * speed * dt,
    y = p.y + cos(p.heading) * speed * dt;
  if (
    lakeDepth(x,y)>.14 || blocked(x, y, 0.27) ||
    cars.some((c) => intersectsCar(c, x, y, 0.43)) ||
    hypot(player.x - x, player.y - y) < 0.7
  ) {
    if(strolling){p.along*=-1;p.wait=.45}
    else if(cop)p.detourUntil=clock+.55;
    else p.heading+=1.2;
    p.speed = 0;
  } else {
    p.x = x;
    p.y = y;
    p.speed = speed;
  }
}
function updateWanted(dt) {
  if (!player.wanted){for(const p of peds)p.zapAim=0;return}
  let nearest = Infinity;
  const concealed=room||stormEffect(2)||inBush(player,level.userData.bushes);
  for(const p of peds)if(p.type==='cop'){
    const visible=p.down<=0&&!concealed&&policeSight(p,player,blocked,height,cars);
    policeStun(p,dt,visible);
    if(visible)nearest=min(nearest,dist(p,player));
  }
  for (let c of cars) if (c.ctrl === 'cop'&&!concealed&&policeSight(c,player,blocked,height,cars)) nearest = min(nearest, dist(c, player) - 1.4);
  if (Number.isFinite(nearest)){lastSeen=clock;rememberScene()}
  alertTime = player.jumpY<2 && nearest < 1.8 && abs(player.inCar?.speed || 0) < 2 ? alertTime + dt : 0;
  if (alertTime > 1.3) {
    arrest();
  } else if (clock - lastSeen >= stormRules.starSeconds) {
    player.wanted--;
    syncCops();
    lastSeen = clock;
    saveGame();
  }
}
function zapArc(from,to){
  const points=[];
  for(let i=0;i<=16;i++){
    const t=i/16,x=mix(from.x,to.x,t),y=mix(from.y,to.y,t);
    points.push(V(x+.055*sin(i*9),mix(height(from.x,from.y)+1.2,height(to.x,to.y)+.93,t)+.065*sin(i*5),-y));
  }
  const arc=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),32,.023,4,false),
    new T.MeshBasicMaterial({color:0x84faff}));
  level.add(arc);tone(165,.16,.23,'sawtooth');
  setTimeout(()=>{arc.parent?.remove(arc);arc.geometry.dispose();arc.material.dispose()},220);
}
function useStunner(){
  if(room||player.inCar||player.jumpY||player.robbing||player.down||player.stance||finder.open)
    return toast('Käytä lamautinta seisten kadulla');
  if(player.zapReady>clock)return toast('Lamautin latautuu');
  const target=stunTarget(player,cam.yaw,peds,blocked,height,cars);
  if(!target)return toast('Tähtää kohti hahmoa · enintään 8 m');
  player.heading=cam.yaw;player.zapReady=clock+5;
  zapArc(player,target);target.down=3;target.speed=0;target.zapAim=0;
  wanted(1);toast('Lamautettu 3 s · +1 tähti');
}
function policeStun(p,dt,visible){
  const d=dist(p,player);
  if(!visible||stormEffect(1)||player.wanted<2||player.inCar||player.jumpY||player.safeUntil>clock||
     p.zapReady>clock||d<2||d>7){p.zapAim=0;return}
  p.zapAim=(p.zapAim||0)+dt;
  if(p.zapAim<.55)return;
  p.zapAim=0;p.zapReady=clock+9;player.safeUntil=clock+7;
  zapArc(p,player);stopMotion();jumpRequest=0;player.down=1.6;
  player.stance=0;player.strikePending=false;autoWalk=false;
  toast('Poliisi lamautti sinut');
}
function canStrike(){
  return ready&&!player.down&&!paused&&!room&&!player.inCar&&!player.robbing&&!finder.open&&!tour.site&&
    !player.jumpY&&poolDepth(player.x,player.y)<.2&&clock-(player.strikeAt??-1)>.48;
}
function strikeStep(){
  if(!player.strikePending)return;
  if(room||player.inCar||player.robbing||finder.open||tour.site||player.jumpY){
    player.strikePending=false;return;
  }
  if(clock-player.strikeAt<.15)return;
  player.strikePending=false;
  const hit=peds.filter(p=>{
    if(p.down||!clearReach(p,1.42))return false;
    const dx=p.x-player.x,dy=p.y-player.y;
    if(dx*sin(player.heading)+dy*cos(player.heading)<.64*hypot(dx,dy))return false;
    return !cars.some(c=>intersectsCar(c,player.x+dx*.5,player.y+dy*.5,.04));
  }).sort((a,b)=>dist(a,player)-dist(b,player))[0];
  if(!hit)return;
  hit.down=.85;
  if(hit.type==='ped'){
    hit.flee=4;hit.heading=atan2(hit.x-player.x,hit.y-player.y);
  }
  player.punchHits=((player.punchHits||0)+1)%7;
  if(player.punchHits)toast('Osumat · '+player.punchHits+' / 7');
  else {wanted(1);toast('7 / 7 · Etsintäkuulutus '+player.wanted+' / 5 ★')}
}
function step(dt) {
  clock += dt;
  player.down=max(0,(player.down||0)-dt);
  if(player.inCar)player.stance=player.low=player.flat=0;
  strikeStep();
  disputeStep(dt);
  if (!book.prefs.freeze) book.prefs.hour = (book.prefs.hour + dt / 120) % 24;
  const px = player.x,
    py = player.y;
  if(room?.rampRide){driveRamp(dt);return}
  if(player.inCar?.pilot&&(driveAxis()||sideAxis()||keys.Space))player.inCar.pilot=null;
  if(player.inCar?.pilot)chauffeur(player.inCar,dt);
  else if(player.inCar?.craft)pilotCraft(player.inCar,dt);
  else if (player.inCar) drive(player.inCar, dt);
  else if(!player.down)updatePlayerFoot(dt);
  if(room?.garage&&room.bay.deed.dig===3&&stepRamp(dt))return;
  trackStep(dt, hypot(player.x - px, player.y - py));
  if (room) {
    if (room.civic) civicStep(dt);
    return;
  }
  for(const c of cars)if(c.flashers)tickAlarm(c);
  for (let c of cars) if (c.ctrl === 'ai' || c.ctrl === 'cop') autoStep(c, dt);
  for (let p of peds) walkPed(p, dt);
  retirePatrol(cars);retirePatrol(peds);
  updateWanted(dt);
  if (room) return;
  dispatch(dt);
  animateStreetlights(dt);
}
function updateCamera(dt) {
  if(!player.flying&&!room)cam.pitch=clamp(cam.pitch,-.06,.78);
  if (player.inCar) cam.yaw = turn(cam.yaw, player.heading + cam.orbit, damp(7, dt));
  const craft=player.inCar?.craft?player.inCar:null;
  const balcony=onBalcony();
  const bodySize=player.inCar||room?1:player.visualSize||1;
  const zoomScale=min(1,bodySize/.45);
  const clip=.055*zoomScale;
  if(camera.near!==clip){camera.near=clip;camera.updateProjectionMatrix()}
  const d = player.wall?3.15*max(.7,bodySize)*zoomScale:room?.rampRide?5.4:balcony && viewMode()===1 ? cam.dist*1.65 : craft?cam.dist+craft.model.l*1.6:room && !room.bunker && !balcony ? min(cam.dist, 3.8) : cam.dist*max(.65,bodySize)*zoomScale + (player.inCar ? 2 : 0);
  let look = V(
    player.x,
    (room && !room.plan && !room.bunker ? 0 : floorY(player.x, player.y)) +
      (room?.civic ? 1.3 : player.inCar ? 1.18 : bodySize*(1.17-.78*stanceDrop(player))) +
      player.jumpY * (bodySize<.45||player.flying||player.jumpY>2?1:.62) + (!room&&!player.inCar?lakeDepth(player.x,player.y)*.25:0),
    -player.y,
  );
  if(craft)look.y+=craft.alt+craft.model.eye*.42-.5;
  if(player.inCar?.trick)look.y+=trickHeight(player.inCar.trick)*.5;
  const mode = player.inCar?.trick?0:viewMode();
  const viewYaw = player.wall&&mode!==2?player.heading-.96:mode === 1 ? player.heading + PI + (player.inCar ? cam.orbit : 0) : cam.yaw;
  const pitch = room?.rampRide?(room.rampRide.out?.09:.31):room && !balcony ? max(room.civic ? 0.31 : 0.41, cam.pitch) : cam.pitch,
    v = V(-sin(viewYaw) * cos(pitch), sin(pitch), cos(viewYaw) * cos(pitch));
  let reach = d;
  for (let i = 0.18; i <= d; i += 0.14) {
    let x = look.x + v.x * i,
      y = -look.z - v.z * i;
    const z = look.y + v.y * i;
    if(room?.bunker&&y< -24&&z>rampHeight(y)+3.6){reach=max(.16,i-.22);break}
    if (
      room?.plan
        ? homeCameraHit(layoutNow(), x, y, z)
        : (room ? roomBlockedCamera(x, y) : craft?.alt>3||player.flying?airGround(x,y)>z:blocked(x, y, 0.46)) || floorY(x, y) + 0.32*zoomScale > z
    ) {
      reach = max(0.16, i - 0.22);
      break;
    }
  }
  cam.reach = zoomScale<1?reach:min(reach, mix(cam.reach ?? reach, reach, damp(9, dt)));
  camera.position.copy(look).addScaledVector(v, cam.reach);
  if (room && !balcony) camera.position.y = min(room.plan ? room.plan.floors * homeRise - 0.19 : room.bunker?7.6:3.21, camera.position.y);
  if(balcony && mode===1)look.y-=min(3,cam.reach*.2);
  camera.lookAt(look);
  player.group.visible = !player.inCar && cam.reach > (balcony?2:1.47*zoomScale);
  const ride = player.inCar;
  const bikeEyes = mode === 2 && ride?.kind === 'bike';
  const carEyes = mode === 2 && ride?.kind === 'car';
  const fov = stormEffect(10)?30:bikeEyes ? 85 : carEyes ? 72 : 60;
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  if (ride?.kind === 'bike') ride.helmet.visible = !bikeEyes;
  if(craft&&mode===2){
    camera.position.set(0,craft.model.eye,craft.model.air?-2.06:craft.kind==='yacht'?-.65:-.16);
    craft.body.localToWorld(camera.position);
    camera.rotation.set(-.12,-craft.heading-cam.orbit,craft.roll*.5,'YXZ');
  } else if (bikeEyes) {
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
    camera.position.set(player.x, floorY(player.x,player.y) + player.jumpY + bodySize*(1.62 - stanceDrop(player)*1.12 - (player.flat||0)*.47) - (room?0:lakeDepth(player.x,player.y)), -player.y);
    camera.rotation.set(-(finder.open ? finder.pitch : cam.eyePitch || 0), -cam.yaw, 0, 'YXZ');
  }
  sky.position.copy(camera.position);
  sun.target.position.copy(look);
  sun.position.copy(look).add(V(-54, 54, 33));
}
function roomBlockedCamera(x, y) {
  if(room?.lower&&y< -23.6)return true;
  if(room?.bunker&&abs(x-19)<2.5&&y>11.8&&y<16.2)return roomBlocked(x,y,.16);
  if(room?.bunker&&y< -23.6)return rampBlocked(x,y,.19);
  if(room?.bunker)return abs(x)>31.6||abs(y)>23.6;
  return abs(x) > 4.67 || abs(y) > 4.19;
}
