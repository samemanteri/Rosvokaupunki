const normalSlot = 'rosvokaupunki.v2', testSlot = normalSlot + '.test';
const vipSlot=normalSlot+'.vip', comboSlot=normalSlot+'.test-vip';
function modeEnabled(slot){
  if(window.NET_ACCOUNT)return false;
  try{return sessionStorage.getItem(slot)==='on' && !!validateSave(read(slot))}
  catch{return false}
}
const testMode=modeEnabled(testSlot), vipMode=modeEnabled(vipSlot);
const SLOT=testMode&&vipMode?comboSlot:testMode?testSlot:vipMode?vipSlot:normalSlot;
function toggleMode(slot,active){
  if(window.NET_ACCOUNT)return toast('Vain yksinpelissä');
  if(!saveGame())throw Error();
  if(active){
    sessionStorage.removeItem(slot);
  }else{
    // Keep individual saves independent even when joining from the other mode.
    function seed(target,source){
      if(validateSave(read(target)))return;
      const data=read(source), map=read(source+'.map');
      if(!validateSave(data)||(map&&!store(target+'.map',map))||!store(target,data))throw Error();
    }
    seed(slot,normalSlot);
    if(testMode||vipMode)seed(comboSlot,SLOT);
    sessionStorage.setItem(slot,'on');
  }
  restoring=true;
  location.reload();
}
$('vip-code').hidden=vipMode;
$('vip-code').required=!vipMode;
if(vipMode)$('vip-switch').textContent=testMode?'Poista VIP · jatka testitilassa':'Palaa tavalliseen peliin';
$('vip-form').onsubmit=async e=>{
  e.preventDefault();
  const button=$('vip-switch'),code=$('vip-code'),note=$('vip-note');
  if(button.disabled||!paused||$('guide').hidden)return;
  button.disabled=true;
  try{
    if(!vipMode){
      const bytes=new TextEncoder().encode(code.value);
      code.value='';
      const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      if(Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('')!=='66c08a283a1d52f99b4baf87195743cebcea889524d667f144e4ee0808428a04'){
        note.textContent='Väärä VIP-koodi. Yritä uudelleen.';code.focus();return;
      }
    }
    if(!paused||$('guide').hidden)return;
    toggleMode(vipSlot,vipMode);
  }catch{note.textContent='Vaihto epäonnistui. Tarkista selaimen tallennusoikeus.'}
  finally{button.disabled=false}
};
function unlockVip(){
  for(const m of vipModels){
    if(!Object.hasOwn(property.collection,m.id)){
      property.collection[m.id]=m.paint;
      property.finishes[m.id]=m.finish||0;
    }
    if(!m.craft&&!Object.hasOwn(property.vehicles,m.kind)){
      property.activeRide[m.kind]=m.id;
      property.vehicles[m.kind]=property.collection[m.id];
      property.wear[m.kind]=newRideCondition();
    }
  }
  for(const id of ['infinity',...capeRack.map(m=>m.id)])if(!book.clothes.includes(id))book.clothes.push(id);
}
const testForm = $('test-form'), testCode = $('test-code'), testNote = $('test-note');
testCode.hidden = testMode;
testCode.required = !testMode;
$('test-switch').textContent = testMode ? (vipMode?'Poista testitila · jatka VIP-tilassa':'Palaa tavalliseen peliin') : 'Avaa testaustila';
$('test-badge').hidden = !testMode&&!vipMode;
if(vipMode)$('test-badge').textContent=testMode?'◆ VIP + TESTI':'◆ VIP';
testForm.onsubmit = async e => {
  e.preventDefault();
  const button = $('test-switch');
  if (button.disabled || !paused || $('guide').hidden) return;
  button.disabled = true;
  try {
    if (!testMode) {
      const bytes = new TextEncoder().encode(testCode.value);
      testCode.value = '';
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      if (Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('') !==
          'f8c998a5cf9720074aa6b2ce5a7f02e7e1078e6f09f0c86cf9f8975718a8e71e') {
        testNote.textContent='Väärä koodi. Yritä uudelleen.';
        testCode.focus();
        return;
      }
    }
    if (!paused || $('guide').hidden) return;
    toggleMode(testSlot,testMode);
  } catch {
    testNote.textContent='Vaihto epäonnistui. Tarkista selaimen tallennusoikeus.';
  } finally { button.disabled=false; }
};
let lastQuery = 0,
  requestId = 0,
  job = null;
function store(k, value) {
  try {
    localStorage.setItem(window.NET_ACCOUNT?'net.'+window.NET_ACCOUNT.id+'.'+k:k, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(window.NET_ACCOUNT?'net.'+window.NET_ACCOUNT.id+'.'+k:k));
  } catch {
    return null;
  }
}
function saveGame() {
  if(window.NET_ACCOUNT)return true;
  if (!ready || restoring) return;
  const c = player.inCar;
  rememberParking();
  const data = {
    v: 2,
    city: world.name,
    lat: world.lat,
    lon: world.lon,
    x: player.x,
    y: player.y,
    heading: player.heading,
    money: testMode ? 150 : player.money,
    wanted: player.wanted,
    phoneCases,
    punchHits: player.punchHits,
    viewMode: cam.mode,
    yaw: cam.yaw,
    zoom: cam.dist,
    pitch: cam.pitch,
    car: c&&!room?.rampRide ? { policeCar:!!c.policeCar,beacons:!!c.beacons,siren:!!c.siren,alt:c.alt,modelId:c.model?.id, paint: c.paint, kind: c.kind, owned: !!c.owned, brokenDoor:c.brokenDoor, alarmLeft:max(0,(c.alarmUntil||0)-clock), ...newRideCondition() } : null,
    deck:room?.deck||0,
    lower: !!room?.lower,
    bunker: !!room?.bunker,
    garage: !!room?.garage,
    door: room?.b.id ?? null,
    shopId: room?.shopId,
    market: !!room?.market,
    storey: (layoutNow()?.penthouse ? 3 : 1) + Number(!!layoutNow()?.upper),
    property,
    book,
    cooldowns: Object.fromEntries(Object.entries(cooldowns).filter(([k, t]) => t > Date.now())),
    at: Date.now(),
  };
  const ok = multiplayer ? multiplayer.queue(data) : store(SLOT, data);
  if (ok && !multiplayer && SLOT===normalSlot) store('rosvo_money', player.money);
  $('status').textContent = ok ? (multiplayer?'Verkkotallennus':'✓  Tallennettu') : 'Tallennus estetty';
  return ok;
}
function snapshot() {
  return multiplayer ? multiplayer.snapshot() : validateSave(read(SLOT));
}
function validateSave(s) {
  if (
    s?.v === 2 &&
    [s.x, s.y, s.heading, s.money, s.wanted, s.yaw, s.zoom, s.pitch, s.lat, s.lon].every(Number.isFinite) &&
    max(abs(s.x), abs(s.y)) <= 510 &&
    Number.isInteger(s.wanted) &&
    s.wanted >= 0 &&
    s.wanted <= 5 &&
    s.money >= 0
  )
    return s;
  return null;
}
function disposeGroup(group) {
  group.parent?.remove(group);
  const used = new Set();
  function drop(o) {
    if (o && !used.has(o) && !o.userData?.keep) {
      o.dispose();
      used.add(o);
    }
  }
  group.traverse((o) => {
    if (o.isInstancedMesh) drop(o);
    if(o.isSprite&&o.userData.streetGlow){drop(o.material.map);drop(o.material);return}
    if (!o.isMesh) return;
    drop(o.geometry);
    for (const m of [].concat(o.material)) {
      if (m.map !== blobTex) drop(m.map);
      drop(m.userData.shore);
      drop(m.userData.detail);
      drop(m.userData.near);
      drop(m);
    }
  });
}
function spawnPoint() {
  let candidates = roads.filter((r) => r.w >= 6.5 && r.len > 13).sort((a, b) => score(a) - score(b));
  function score(r) {
    return hypot(r.x, r.y) - min(r.len, 55) * 0.32 + (r.name ? 0 : 45) + (r.type === 'residential' ? 0 : 5);
  }
  for (let r of [...candidates, ...roads]) {
    if (hypot(r.x, r.y) > 425 || blocked(r.x, r.y, 1.3)) continue;
    for (let sign of [1, -1]) {
      let a = r.angle + (sign < 0 ? PI : 0);
      let x = r.x,
        y = r.y;
      if ([1, 4, 7, -2, -5].some((d) => blocked(x + sin(a) * d, y + cos(a) * d, 0.55))) continue;
      return { x, y, heading: a };
    }
  }
  return { x: 0, y: 0, heading: 0 };
}
function streetModel(c,id) {
  const model=allRides.find(m=>m.id===id&&m.kind==='car');
  if(model){
    fitRide(c,model);
    if(model.finish)applyFinish(c,model.finish);
  }
  return c;
}
function entryLane(s){
  if(!s?.crossing||!s.car||s.car.kind==='heli')return ()=>false;
  const dir=s.entrySpeed<0?-1:1,ux=sin(s.heading)*dir,uy=cos(s.heading)*dir;
  const length=max(16,abs(s.entrySpeed||0)*1.5);
  return p=>{
    const x=p.x-s.x,y=p.y-s.y,d=x*ux+y*uy;
    return d>=-4&&d<=length&&abs(x*uy-y*ux)<4.8;
  };
}
function blocksEntrance(x,y){
  if(doors.some(d=>hypot(x-d.x,y-d.y)<4.5))return true;
  return level.userData.lots.some(p=>{
    const plan=p.door?.plan;
    if(!plan)return hypot(x-p.x,y-p.y)<10.5;
    const dx=x-p.x,dy=y-p.y;
    const side=dy*p.nx-dx*p.ny,front=dx*p.nx+dy*p.ny-plan.d/2;
    return front>=-2.5&&front<8.5&&(abs(side)<3.6||
      (plan.villa&&abs(side-plan.w*.305)<4.6));
  });
}
function populate(reserved=()=>false) {
  const near = roads
    .filter((r) => r.len > 8 && r.w > 4.8 && hypot(r.x, r.y) < 490)
    .sort((a, b) => dist(a, player) - dist(b, player));
  for (let d of [3.3, 4, -3.3, -4]) {
    const a = player.heading,
      x = player.x + d * cos(a) + 1.2 * sin(a),
      y = player.y - d * sin(a) + 1.2 * cos(a);
    // Never auto-park the starter car on a construction site after a reload.
    if (blocksEntrance(x,y)) continue;
    if (!hull(x, y, a) && !cars.some((c) => hypot(x - c.x, y - c.y) < 5)) {
      streetModel(vehicle(x, y, a, 'parked', 0x245065),specials[0].id);
      break;
    }
  }
  // Permanent patrols start on separate streets before commuter traffic is placed.
  const beats=[];
  for(const r of near){
    if(beats.length>=2)break;
    if(dist(player,r)<22||r.type==='pedestrian'||reserved(r)||blocksEntrance(r.x,r.y)||
       beats.some(b=>dist(b,r)<34)||cars.some(c=>dist(c,r)<8)||hull(r.x,r.y,r.angle)||lakeDepth(r.x,r.y)>.1)continue;
    for(const side of [-1,1]){
      const offset=side*(r.w/2+.92),x=r.x+offset*cos(r.angle),y=r.y-offset*sin(r.angle);
      if(footBlocked(x,y)||lakeDepth(x,y)>.1||reserved({x,y}))continue;
      const car=vehicle(r.x,r.y,r.angle,'cop',0xe8ecf1);
      Object.assign(car,{beat:r,prev:r.a,next:r.b,baseSpeed:7});
      const officer=spawnPed(x,y,true);
      Object.assign(officer,{beat:r,heading:r.angle,offset,along:1});
      beats.push(r);break;
    }
  }
  const trafficCap=34+cars.filter(c=>c.rideId).length;
  let trafficIndex=0;
  for (let r of near) {
    if (cars.length >= trafficCap) break;
    if (
      reserved(r) || dist(r, player) < 13 || blocksEntrance(r.x,r.y) ||
      hull(r.x, r.y, r.angle) ||
      cars.some((c) => dist(c, r) < 9) ||
      r.type === 'pedestrian'
    )
      continue;
    const c = vehicle(r.x, r.y, r.angle, 'ai');
    const i=trafficIndex++;
    if(i%6===0)streetModel(c,specials[(1+i/6)%specials.length].id);
    else if(i%2)streetModel(c,fleet[(i*7+Math.floor(i/6))%30].id);
    c.prev = r.a;
    c.next = r.b;
  }
  for (let r of near)
    for (let k of [-1, 1]) {
      if (peds.length >= 48) break;
      let x = r.x + k * (r.w / 2 + 1.15) * cos(r.angle),
        y = r.y - k * (r.w / 2 + 1.15) * sin(r.angle);
      if (
        reserved({x,y}) || footBlocked(x, y) ||
        hypot(x - player.x, y - player.y) < 5 ||
        peds.some((p) => hypot(p.x - x, p.y - y) < 5)
      )
        continue;
      let p = spawnPed(x, y);
      p.heading = r.angle + (k < 0 ? PI : 0);
    }
  syncCops();
}
function mount(data, s = null) {
  closeFinder();
  const old = {
    level,
    world,
    roads,
    edges,
    grid,
    groundGrid,
    buildings,
    doors,
    minimap,
    start,
    rand,
    paintNear,
    cars,
  };
  cars=[];
  level = new T.Group();
  scene.add(level);
  world = data;
  rand = prng(floor(data.lat * 1e5) + floor(data.lon * 1e4));
  try {
    buildRelief();
    planStreets();
    footprints();
    level.userData.bushes=coverBushes();
    surface();
    buildings3D();
    scenery();
    findDoors();
    start = spawnPoint();
    placeTargets();
    placeCivic();
    streetFronts();
    streetExtras();
    restoreStreetlights();
    placeLots();
    placeMarket(s);
    plantParks();
    if (s?.crossing) {
      districtEntry(s);
      if (s.car && s.car.kind!=='heli' && hull(s.x, s.y, s.heading,s.car.kind==='bike',trailModel(s.car.modelId))) throw Error('Ei turvallista tietä');
    }
    if (blocked(start.x, start.y)) throw Error('Ei turvallista lähtöpaikkaa');
  } catch (e) {
    disposeGroup(level);
    ({ level, world, roads, edges, grid, groundGrid, buildings, doors, minimap, start, rand, paintNear, cars } =
      old);
    throw e;
  }
  if (room) {
    roomScene.remove(player.group);
    disposeGroup(roomScene);
    room = roomScene = null;
  }
  guide = null;
  level.add(player.group);
  if (old.level) disposeGroup(old.level);
  peds = [];
  stopMotion();
  player.inCar = null;
  alertTime = 0;
  lastSeen = clock;policeLead=null;
  Object.assign(player, start);
  const craft=allRides.find(m=>m.craft&&m.id===s?.car?.modelId&&Object.hasOwn(property.collection,m.id));
  const altitude=craft?.air&&Number.isFinite(s.car.alt)?clamp(s.car.alt,0,110):0;
  const owned =
    s?.car?.owned && ['car', 'bike'].includes(s.car.kind) && Object.hasOwn(property.vehicles, s.car.kind);
  if (
    s &&
    s.door == null &&
    !book.jailTime &&
    (craft?craftClear(craft,s.x,s.y,s.heading,altitude):!blocked(s.x,s.y)&&
      (!s.car||!hull(s.x,s.y,s.heading,owned&&s.car.kind==='bike',trailModel(s.car.modelId))))
  ) {
    player.x = s.x;
    player.y = s.y;
    player.heading = s.heading;
    if(craft){
      player.inCar=makeCraft(craft,s.x,s.y,s.heading,property.collection[craft.id]);
      player.inCar.alt=altitude;
    }else if (s.car)
      player.inCar = owned
        ? ownedRide(s.car.kind, s.x, s.y, s.heading, 'player')
        : vehicle(s.x, s.y, s.heading, s.car.policeCar===true?'cop':'player', validPaint(s.car.paint) ? s.car.paint : paints[0]);
  }
  if(player.inCar?.policeCar&&!owned)Object.assign(player.inCar,{ctrl:'player',beacons:s.car.beacons===true,siren:s.car.siren===true});
  else if(player.inCar&&!craft&&!owned)streetModel(player.inCar,s.car.modelId);
  if(player.inCar&&!owned&&[1,-1].includes(s?.car?.brokenDoor)){
    breakGameDoor(player.inCar,s.car.brokenDoor,Number.isFinite(s.car.alarmLeft)?clamp(s.car.alarmLeft,0,12):0);
  }
  cam.yaw = s?.yaw ?? player.heading;
  cam.dist = clamp(s?.zoom ?? 5.25, 2.4, 11);
  cam.pitch = clamp(s?.pitch ?? 0.195, -0.06, 0.78);
  cam.orbit = 0;
  cam.reach = null;
  const door =
    book.jailTime > 0
      ? level.userData.civic.find((d) => d.civic === 'prison')
      : s?.shopId ? level.userData.shops.find(d=>d.shopId===s.shopId)
      : s?.door != null && doors.find((d) => d.b.id === s.door);
  if (!door) book.jailTime = 0;
  if (door) {
    player.x = door.x;
    player.y = door.y;
    player.heading = door.angle;
  }
  if(!multiplayer){restoreParking();populate(entryLane(s))}
  paintNear(player.x, player.y);
  lastMap = -1;
  $('locname').textContent = world.name;
  $('source').textContent = world.fictional ? 'Kuvitteellinen kaupunki · Automaattinen tallennus' : world.h
    ? 'OpenStreetMap · Mapzen-korkeusmalli · Automaattinen tallennus'
    : 'OpenStreetMap · Laskennallinen maasto · Automaattinen tallennus';
  ready = true;
  if ((!s || s.crossing) && book.work) {
    book.work = null;
    book.streak = 0;
  }
  mountProgress();
  const garageLot=s?.garage&&door?.plan?.villa&&level.userData.lots.find(p=>p.door===door);
  if (door) interior(garageLot?{...garageDoor(garageLot),deck:s.lower&&s.bunker&&[3,4,5].includes(s.deck)?s.deck:0,lower:!!s.lower&&!!s.bunker&&lotDeed(garageLot).dig===3,name:s.lower?'Alahalli':s.bunker?'Jättihalli':'Autotalli',bunker:!!s.bunker&&lotDeed(garageLot).dig===3}:door, s);
  else if (s && !s.crossing) resumeDispute();
  // Publish a fully placed character even before the first animation frame.
  if (!player.inCar) pose(player, 0, 0);
  else placeCar(player.inCar, 0);
  updateCamera(0);
  if (!world.h) store(SLOT + '.map', world);
  saveGame();
}
// Coordinates are local to the loaded district. North is positive Y.
// Fictional districts use stable save keys, never sent to map services.
const newDistricts=[
  'Lumivaara','Kuusirinne','Kaarila','Tunturila','Hallala','Kivikoski','Saarentaus',
  'Kultala','Rautala','Kallioharju','Metsälä','Vesilinna','Ruukki','Koivula',
  'Harjula','Tiililä','Länsikallio','Pajala','Merituuli','Aaltola','Aurinkola','Majakka','Satamala'
];
function makeDistrict(name,index){
  const rand=prng(718203+index*7919),streets=[],houses=[],trees=[],water=[],lots=[],h=[];
  const terrain=index%5, density=[.58,.71,.87,.94,.65][terrain];
  const phase=rand()*6.28, amplitude=[17,10,5,3,7][terrain];
  for(let j=-30;j<=30;j++)for(let i=-30;i<=30;i++)
    h.push(amplitude*(sin(i*.139+phase)*cos(j*.158)+.24*sin(.27*j+.11*i+phase)));
  const count=8+2*(index%3),mid=count/2;
  const nodes=Array.from({length:count+1},(_,x)=>Array.from({length:count+1},(_,y)=>{
    const bend=(i,j)=>i===0||i===count||i===mid?0:Math.round(15*sin(j*.64+i*.19+phase)+rand()*12-6);
    return [Math.round((x-mid)*1040/count)+bend(x,y),Math.round((y-mid)*1040/count)+bend(y,x)];
  }));
  const names=['Pihlaja','Puro','Aamu','Tähti','Koulu','Kirkko','Kauppa','Ranta','Paja','Kivi','Puisto','Asema','Torni'];
  for(let i=0;i<=count;i++)for(const north of [true,false]){
    const line=north?nodes[i]:nodes.map(col=>col[i]);
    streets.push([i===mid?'primary':i%3?'residential':'secondary',
      i===mid?(north?'Keskuskatu':'Valtatie'):names[(i+index)%names.length]+(north?'tie':'katu'),line]);
  }
  const slots=[[mid,mid],[mid-2,mid+1],[mid+1,mid-2]];
  let id=700000000+index*10000;
  for(let i=0;i<count;i++)for(let j=0;j<count;j++){
    const a=nodes[i][j],b=nodes[i+1][j],c=nodes[i+1][j+1],d=nodes[i][j+1];
    const point=(u,v)=>[0,1].map(k=>mix(mix(a[k],b[k],u),mix(d[k],c[k],u),v));
    const lot=slots.findIndex(([x,y])=>x===i&&y===j);
    if(lot>=0){
      lots[lot]=[...point(.5,.5),2,streets[2*j+1][1]];
      continue;
    }
    const park=rand()>density;
    if(park){
      if(rand()<(terrain===4 ? .78:.27)){
        const pool=Array.from({length:18},(_,t)=>point(.5+.32*cos(t*TAU/18),.5+.29*sin(t*TAU/18)));
        water.push([...pool,pool[0]]);
      }
      for(let t=0;t<22;t++)trees.push(point(.13+rand()*.74,rand()<.5 ? .14:.86));
      continue;
    }
    const inset=12*count/1040;
    for(const east of [false,true])for(const north of [false,true]){
      const w=.13+rand()*.18,depth=.13+rand()*.17;
      const x=east?1-inset-w:inset,y=north?1-inset-depth:inset;
      const floors=1+floor(rand()*(terrain===3?14:terrain===0?3:7));
      houses.push([id++,String(floors),[point(x,y),point(x+w,y),point(x+w,y+depth),point(x,y+depth)]]);
    }
    trees.push(point(.5,.5));
  }
  return {name,fictional:true,lat:-71-index*.01,lon:-151-index*.01,h,streets,houses,trees,water,lots};
}
presets.push(...newDistricts.map(makeDistrict));
const districtCols=5,districtRows=7;
const districtOrder=[
  null,8,9,10,null,
  11,12,3,4,13,
  14,15,5,6,16,
  17,18,1,7,19,
  20,21,2,0,22,
  23,24,25,26,27,
  null,28,29,30,null
];
function neighbour(dx,dy){
  const i=districtOrder.indexOf(presets.indexOf(world));
  if(i<0)return null;
  // Continue around the same row or column, skipping unoccupied corners.
  const col=i%districtCols,row=floor(i/districtCols);
  for(let n=1;n<(dx?districtCols:districtRows);n++){
    const x=(col+dx*n+districtCols)%districtCols;
    const y=(row-dy*n+districtRows)%districtRows;
    const id=districtOrder[y*districtCols+x];
    if(id!=null)return presets[id];
  }
  return null;
}

function districtEntry(s) {
  const {dx,dy,offset,speed=0,heading=0,yaw=heading}=s.crossing;
  const bike=s.car?.kind==='bike';
  if(s.car?.kind==='heli'){
    const model=allRides.find(m=>m.id===s.car.modelId);
    for(let d=450;d>=0;d-=10){
      const x=dx?-dx*d:clamp(offset,-450,450),y=dy?-dy*d:clamp(offset,-450,450);
      if(model&&craftClear(model,x,y,heading,s.car.alt)){
        Object.assign(s,{x,y,heading,yaw,entrySpeed:speed});return;
      }
    }
    throw Error('Ei vapaata lentoreittiä');
  }
  const parked=Object.values(property.streetParking||{}).filter(p=>p.lat===world.lat&&p.lon===world.lon);
  let best=Infinity,entry=start;
  for(const r of roads){
    if(r.type==='pedestrian'||r.w<4||r.len<4)continue;
    const dot=dx*sin(r.angle)+dy*cos(r.angle);
    const a=r.angle+(dot<0?PI:0),ux=sin(a),uy=cos(a);
    // Sample long streets near their incoming end as well as the midpoint.
    const along=dx*r.x+dy*r.y;
    const edgeShift=clamp((along+454)/max(.01,abs(dot)),2-r.len/2,r.len/2-2);
    for(const shift of [edgeShift,r.len/2-2,0]){
      const x=r.x-ux*shift,y=r.y-uy*shift;
      if(max(abs(x),abs(y))>458)continue;
      const base=abs((dx?y:x)-offset)+(458+dx*x+dy*y)*1.5+130*(1-abs(dot));
      if(base>=best)continue;
      let clear=0;
      for(;clear<=min(150,max(10,abs(speed)*1.2));clear+=2){
        const u=x+ux*clear,v=y+uy*clear;
        if(hull(u,v,a,bike,trailModel(s.car?.modelId))||lakeDepth(u,v)>.18||parked.some(p=>hypot(p.x-u,p.y-v)<5))break;
      }
      if(clear<10)continue;
      const safe=min(abs(speed),max(9,(clear-2)/1.2));
      const score=base+(abs(speed)-safe)*3;
      if(score>=best)continue;
      best=score;
      const facing=a+(speed<0?PI:0);
      entry={x,y,heading:facing,entrySpeed:Math.sign(speed)*safe};
    }
  }
  if(best===Infinity)throw Error('Ei vapaata tulotietä');
  Object.assign(s,entry,{yaw:entry.heading+yaw-heading});
}
function crossDistrict() {
  const dx = abs(player.x) >= abs(player.y) ? Math.sign(player.x) : 0;
  const dy = dx ? 0 : Math.sign(player.y);
  const target = neighbour(dx, dy);
  if (!target) return false;
  edgeReady = false;
  waitingForJob=!!(inCustody()||book.work);
  if(waitingForJob){
    if(player.inCar)player.inCar.speed=0;
    toast('Päätä keikka tai suorita tuomio ennen rajanylitystä.');
    return true;
  }
  rememberParking();
  const car = player.inCar, held = {...keys};
  const s = {crossing: {dx, dy, offset: dx ? player.y : player.x,speed:car?.speed??0,heading:player.heading,yaw:cam.yaw}, zoom: cam.dist, pitch: cam.pitch,
    car: car && {policeCar:!!car.policeCar,beacons:!!car.beacons,siren:!!car.siren,alt:car.alt,modelId:car.model?.id,kind: car.kind, owned: !!car.owned, paint: car.paint,brokenDoor:car.brokenDoor,alarmLeft:max(0,(car.alarmUntil||0)-clock)}};
  try {
    mount(target, s);
    if(player.inCar){
      player.inCar.speed=s.entrySpeed??0;
      if(car.model?.air)player.inCar.climb=car.climb;
    }
    Object.assign(keys, held);
    edgeReady = true;
    toast('Saavuit · ' + target.name);
  } catch (e) {
    release();
    toast('Alueen lataus epäonnistui. Palaa tielle ja yritä uudelleen.');
    console.error(e);
  }
  return true;
}
function drawDistricts() {
  const canvas = $('districts'), c = canvas.getContext('2d');
  c.fillStyle = '#12242e';
  c.fillRect(0,0,canvas.width,canvas.height);
  $('atlas-count').textContent=world.name+' · Vierailtu '+book.visits.length+' / '+presets.length;
  districtOrder.forEach((id,i) => {
    if(id===null)return;
    const m = presets[id], active = world === m;
    c.save();
    c.translate(i%districtCols*400+200, floor(i/districtCols)*400+200);
    c.beginPath(); c.rect(-198,-198,396,396); c.clip();
    c.fillStyle = active ? '#34665b' : !m.fictional?'#295067':['#28463d','#384747','#454c3f','#48424b','#22444c'][id%5];
    c.fillRect(-200,-200,400,400);
    c.save(); c.scale(0.4,-0.4);
    for (const g of m.water || []) {
      canvasLine(c,g,1,'#224c70'); c.fillStyle='#224c70'; c.fill();
    }
    for (const [type,,g] of m.streets) canvasLine(c,g,roadWidth(type)*0.82,'#a1bcc588');
    c.restore();
    c.fillStyle='#081522dc'; c.fillRect(-198,92,396,106);
    c.textAlign='center'; c.font='bold 55px system-ui';
    c.fillStyle=active?'#84ffce':'#f1f7fa'; c.fillText(m.name,0,164,374);
    if (active) {
      c.strokeStyle='#80ffca'; c.lineWidth=10; c.strokeRect(-195,-195,390,390);
      c.beginPath(); c.arc(clamp(player.x*.4,-178,178),clamp(-player.y*.4,-178,178),14,0,2*PI);
      c.fillStyle='#ffb637'; c.fill(); c.strokeStyle='white'; c.lineWidth=5; c.stroke();
    }
    c.restore();
  });
}
$('districts').onclick = e => {
  const r = e.currentTarget.getBoundingClientRect();
  const i = floor(districtCols*(e.clientX-r.left)/r.width)+districtCols*floor(districtRows*(e.clientY-r.top)/r.height);
  const target = presets[districtOrder[i]];
  if (target === world) resume();
  else if (target) travel(target.name);
};
function openMenu(dest) {
  stopEntrance();
  closeFinder();
  if (dest && inCustody()) return lockedNotice();
  dragging = false;
  if (!ready) return;
  release();
  paused = true;
  silence();
  $('dialog').classList.remove('reading');
  $('journal').hidden = true;
  $('dialog').scrollTop = 0;
  $('toast').hidden = true;
  saveGame();
  $('modal').hidden = false;
  $('shop').hidden = true;
  $('dest').hidden = !dest;
  $('guide').hidden = dest;
  testCode.value = '';
  testNote.textContent = '';
  $('error').textContent = '';
  if (dest) {
    drawDistricts();
    $('place').value = '';
    $('place').focus();
  }
}
function resume() {
  $('home-activity').hidden=true;
  $('lift-panel').hidden=true;
  hideGallery();
  closeComputer();
  $('speech-form').hidden = true;
  hidePhone();
  disposeFitting();
  disposeCatalogue();
  job?.abort();
  job = null;
  requestId++;
  $('go').disabled = false;
  $('modal').hidden = true;
  $('dialog').classList.remove('reading');
  $('journal').hidden = true;
  $('shop').hidden = true;
  document.activeElement?.blur();
  paused = false;
  lastMap = -1;
  release();
}
function onlineMap(d, name, lat, lon) {
  const coords = new Map(),
    streets = [],
    houses = [],
    trees = [],
    water = [];
  for (let e of d.elements)
    if (e.type === 'node') {
      let p = [(e.lon - lon) * 111320 * cos(lat * toRad), (e.lat - lat) * 111320];
      coords.set(e.id, p);
      if (e.tags?.natural === 'tree') trees.push(p);
    }
  for (let e of d.elements) {
    if (e.type !== 'way' || !e.tags) continue;
    let g = e.nodes.map((id) => coords.get(id)).filter(Boolean);
    if (g.length < 2) continue;
    let t = e.tags;
    if (t.building && g.length > 3 && g[0] === g.at(-1))
      houses.push([e.id, t['building:levels'] || '', g.slice(0, -1)]);
    else if (
      t.highway &&
      /^(residential|service|trunk|primary|secondary|living_street|pedestrian|unclassified|tertiary)$/.test(
        t.highway,
      ) &&
      t.area !== 'yes' &&
      t.tunnel !== 'yes'
    )
      streets.push([t.highway, t.name || '', g]);
    else if (t.natural === 'water') water.push(g);
  }
  if (!streets.length) throw Error('Täältä ei löytynyt katuja. Kokeile keskustan osoitetta.');
  return { name, lat, lon, streets, houses, trees, water, shops: readShopSigns(d.elements, coords) };
}
async function loadArea(lat, lon, name, signal) {
  if(multiplayer)throw Error('Valitse pelin oma kaupunki');
  let y = 506 / 111320,
    x = y / cos(lat * toRad);
  let box = [lon - x, lat - y, lon + x, lat + y].map((n) => n.toFixed(6)).join(',');
  const res = await fetch('https://api.openstreetmap.org/api/0.6/map.json?bbox=' + box, { signal });
  if (!res.ok) throw Error('Kartta ei latautunut. Kokeile toista aluetta.');
  return onlineMap(await res.json(), name, lat, lon);
}
async function travel(q, coords = null) {
  if (!permitTravel()) return;
  const id = ++requestId;
  job?.abort();
  job = new AbortController();
  const active = job,
    signal = job.signal,
    t = setTimeout(() => active.abort(), 18000);
  $('go').disabled = true;
  $('error').textContent = 'Valmistellaan matkaa…';
  try {
    let data = !coords && presets.find((m) => m.name.toLowerCase() === q.trim().toLowerCase());
    if (!data) {
      if (!coords) {
        if (Date.now() - lastQuery < 1200) throw Error('Odota hetki ennen seuraavaa hakua.');
        lastQuery = Date.now();
        const r = await fetch(
          'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=' + encodeURIComponent(q),
          { signal },
        );
        if (!r.ok) throw Error('Paikkahaku ei vastaa. Valitse valmis kaupunki.');
        const p = (await r.json())[0];
        if (!p) throw Error('Paikkaa ei löytynyt. Tarkista nimi.');
        coords = [Number(p.lat), Number(p.lon)];
        q = p.display_name
          .split(',')
          .slice(0, 2)
          .map((s) => s.trim())
          .join(', ');
      }
      data = await loadArea(...coords, q, signal);
    }
    if (id !== requestId) return;
    await new Promise((resolve) => requestAnimationFrame(resolve));
    if (id !== requestId) return;
    mount(data);
    resume();
    toast('Saavuit kaupunkiin  ·  ' + data.name);
  } catch (e) {
    if (id === requestId)
      $('error').textContent = signal.aborted
        ? 'Haku aikakatkaistiin. Nykyinen peli säilyi.'
        : e instanceof TypeError
          ? 'Verkkohaku epäonnistui. Valitse valmis kaupunki.'
          : e.message;
  } finally {
    clearTimeout(t);
    if (id === requestId) $('go').disabled = false;
  }
}
for (const m of presets) {
  let b = document.createElement('button');
  b.textContent = m.name;
  b.onclick = () => travel(m.name);
  $('cities').append(b);
}
$('search').onsubmit = (e) => {
  e.preventDefault();
  let q = $('place').value.trim();
  if (q) travel(q);
};
$('travel').onclick = () => openMenu(true);
$('help').onclick = () => openMenu(false);
$('close').onclick = resume;
$('home').onclick = () => {
  if (!permitTravel()) return;
  mount(world);
  resume();
};
$('save').onclick = () => {
  const ok = saveGame();
  resume();
  toast(ok ? (multiplayer?'Tallennus lähetetään palvelimelle':'Peli tallennettu') : 'Tallennus estetty');
};
addEventListener('pagehide', saveGame);
addEventListener('visibilitychange', () => {
  if (document.hidden) {
    release();
    player.robbing = null;
    saveGame();
  }
});
