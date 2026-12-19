// Surveyed in-game sites, expressed in world metres and quarter turns from north.
// Never renumber a slot when updating the street data. Save identities use city coordinates + negative ID.
const lotSites = {
  Helsinki: [
    [304, -99, 2, 'Aleksanterinkatu'],
    [-119, -234, 2, 'Eerikinkatu'],
    [426, -94, 2, 'Aleksanterinkatu'],
  ],
  Tampere: [
    [-31, -96, -1, 'Aleksis Kiven katu'],
    [10, 44, 0, 'Keskustan piha'],
    [-210, -247, 0, 'Eteläpiha'],
  ],
  Turku: [
    [23, -41, -1, 'Aurakatu'],
    [360, -12, 1, 'Itäinen Rantakatu'],
    [310, -127, 1, 'Itäinen Rantakatu'],
  ],
  Oulu: [
    [53, 19, -1, 'Kirkkokatu'],
    [-211, -234, -2, 'Sepänkatu'],
    [84, 204, -2, 'Hallituskatu'],
  ],
  Kuopio: [
    [-153, 87, 2, 'Tulliportinkatu'],
    [-159, 229, 1, 'Ajurinkatu'],
    [-376, 192, 1, 'Puistokatu'],
  ],
  Jyväskylä: [
    [-41, 217, 1, 'Yliopistonkatu'],
    [-10, -294, -1, 'Vapaudenkatu'],
    [-299, 345, -1, 'Länsipiha'],
  ],
  Heinola: [
    [-186, -8, -2, 'Lampikatu'],
    [84, -47, 0, 'Rauhankatu'],
    [213, 93, 0, 'Laaksokatu'],
  ],
  Lahti: [
    [-197, 96, -2, 'Aleksanterinkatu'],
    [168, 23, -2, 'Aleksanterinkatu'],
    [105, -304, 0, 'Harjukatu'],
  ],
};
const palaceId = -80004;
function palaceGift() {
  const items = [80,null,101,86,100,65,39,66,70,77,81,98,33,99];
  return {model:65, yard:items.map((id,slot)=>({id,slot,turn:0}))};
}
function lotPlan(p) {
  const plan = housePlans[lotDeed(p)?.model];
  return plan && p.id === palaceId ? {...plan,vip:true,name:'VIP-kartano Infinity',
    wall:0x22203d,roof:0x101530,trim:0xffc457,tone:0x382354,price:0} : plan;
}
function townLots(town) {
  if (!presets.includes(town)) return [];
  const sites = [...(town.lots||lotSites[town.name])];
  if (vipMode && town.name === 'Kultala') {
    const [x,y,t] = sites[0];
    sites.push([x+24,y,t,'Infinity-puisto']);
  }
  return sites.map(([x, y, turns, street], i) => {
    const angle = (turns * PI) / 2;
    return {
      x,
      y,
      angle,
      nx: Math.round(sin(angle)),
      ny: Math.round(cos(angle)),
      street,
      city: town.name,
      lat: town.lat,
      lon: town.lon,
      id: -80001 - i,
      number: i + 1,
      price: [120, 180, 240, 0][i],
    };
  });
}
function lotPoint(p, u, v) {
  return { x: p.x - p.ny * u + p.nx * v, y: p.y + p.nx * u + p.ny * v };
}
const lotDeed = (p) => property.plots.find((o) => nickKey(o) === nickKey(p));
function houseRecord(p, model) {
  return {
    lat: p.lat,
    lon: p.lon,
    city: p.city,
    id: p.id,
    street: (p.id===palaceId?'VIP-kartano Infinity':housePlans[model].name) + ' · ' + p.street + ' / ' + p.number,
  };
}
function restorePlots(saved) {
  property.plots = [];
  property.homes = property.homes.filter((h) => h.id < palaceId || h.id > -80001);
  if (!Array.isArray(saved)) saved=[];
  for (const town of presets)
    for (const p of townLots(town)) {
      const o = saved.find((item) => item && item.lat === p.lat && item.lon === p.lon && item.id === p.id) || (p.id===palaceId ? palaceGift() : null);
      if (!o) continue;
      const model = p.id===palaceId ? 65 : Number.isInteger(o.model) && housePlans[o.model] ? o.model : null;
      const id=o.parkedId||activeId(o.parked);
      const parked=housePlans[model]?.villa&&ownsModel(id,o.parked)&&
        !property.plots.some(d=>d.parkedId===id)?o.parked:null;
      property.plots.push({ lat: p.lat, lon: p.lon, id: p.id, model, dig:housePlans[model]?.villa&&Number.isInteger(o.dig)?clamp(o.dig,0,3):0, parked, parkedId:parked?id:null, hangar:[],luxury:o.luxury!==false,walls:hallWalls(o.walls),hallLayout:o.hallLayout,theme:Number.isInteger(o.theme)?clamp(o.theme,0,3):1,decorBits:Number.isInteger(o.decorBits)?o.decorBits&15:15, yard:readYard(o.yard) });
      if (model !== null) property.homes.push(houseRecord(p, model));
    }
  const used=new Set(property.plots.map(d=>d.parkedId));
  for(const d of property.plots)if(d.dig===3){
    const slots=saved.find(o=>o&&nickKey(o)===nickKey(d))?.hangar;
    if(Array.isArray(slots))slots.slice(0,48).forEach((id,i)=>{
      if(garageKind(id)&&!used.has(id)){const slot=i<20?i:Array.from({length:20},(_,k)=>k).find(k=>!d.hangar[k]);
        if(slot!==undefined){d.hangar[slot]=id;used.add(id);delete property.streetParking[id]}}
    });
  }
}
function lotSign(p) {
  const at = lotPoint(p, 5.9, 7),
    group = new T.Group();
  const c = canvas(512, 256),
    deed = lotDeed(p),
    plan = lotPlan(p);
  c.fillStyle = '#ffedcd';
  c.fillRect(0, 0, 512, 256);
  c.fillStyle = plan ? '#163644' : deed ? '#1e594b' : '#943f2f';
  c.fillRect(7, 7, 498, 242);
  c.textAlign = 'center';
  c.fillStyle = '#fff4db';
  c.font = '700 36px Segoe UI';
  c.fillText('TONTTI  0' + p.number, 256, 61);
  c.font = '700 52px Segoe UI';
  c.fillText(plan ? plan.name : deed ? 'OMA TONTTI' : 'MYYTÄVÄNÄ', 256, 135, 474);
  c.font = '600 34px Segoe UI';
  c.fillText(
    plan?.villa ? 'F  ·  Koti / autotalli' : plan ? 'F  ·  Sisään ovelta' : deed ? 'K  ·  Rakenna' : p.price + ' €   /   K  ·  Kauppa',
    256,
    207,
  );
  mesh(new T.BoxGeometry(1.86, 0.94, 0.085), new T.MeshBasicMaterial({ map: texture(c) }), group).position.y =
    1.38;
  mesh(
    new T.BoxGeometry(0.11, 1.08, 0.12),
    new T.MeshLambertMaterial({ color: col(0x644933) }),
    group,
  ).position.y = 0.54;
  group.rotation.y = PI - p.angle;
  group.position.set(at.x, height(at.x, at.y), -at.y);
  if (p.sign) disposeGroup(p.sign);
  else indexBlock({ ...at, x0: at.x, x1: at.x, y0: at.y, y1: at.y, radius: 0.17 });
  level.add(group);
  p.sign = group;
}
function frontWalk(p,plan){
  const start=plan.d/2;
  let end=start;
  for(let v=start+.25;v<=start+14;v+=.25){
    const q=lotPoint(p,0,v),road=roadAt(q.x,q.y);
    if(v>start+1&&(blocked(q.x,q.y,.81)||lakeDepth(q.x,q.y)>.05||road.d<=road.r.w*.5+.08))break;
    end=v;
  }
  const pos=[],colors=[],indices=[],random=prng(713);
  function tile(l,r,a,b,color,h){
    const i=pos.length/3,ink=col(color);
    for(const [u,v] of [[l,a],[r,a],[r,b],[l,b]]){
      const q=lotPoint(p,u,v);
      pos.push(q.x,height(q.x,q.y)+h,-q.y);colors.push(ink.r,ink.g,ink.b);
    }
    indices.push(i,i+2,i+1,i,i+3,i+2);
  }
  const rows=Math.ceil((end-start)/.41),step=(end-start)/rows;
  for(let i=0;i<rows;i++){
    const a=start+i*step,b=a+step;
    tile(-.9,.9,a,b,0x514f50,.026);
    for(let j=0;j<4;j++){
      const l=max(-.75,-.75+j*.5-(i%2)*.25),r=min(.75,-.25+j*.5-(i%2)*.25);
      if(r>l)tile(l+.008,r-.008,a+.008,b-.008,[0xbdb7ac,0xccc6ba,0xb6b4ae,0xcac1b2][floor(random()*4)],.041);
    }
    for(const side of [-1,1]){
      const x=side*.829;
      tile(x-.067,x+.067,a+.007,b-.007,plan.villa?0x403948:0x716a62,.048);
      if(i%5===2)tile(x-.034,x+.034,a+.095,b-.095,0xffdb8b,.056);
    }
  }
  if(plan.villa){
    const mid=plan.w*.305;
    let last=start;
    for(let i=0;i<56;i++){
      const a=start+i*.25,b=a+.25,q=lotPoint(p,mid,b),road=roadAt(q.x,q.y);
      if(lakeDepth(q.x,q.y)>.05||road.d<road.r.w*.5-.12||(b>start+1.6&&blocked(q.x,q.y,1.3)))break;
      const half=min(mid-1.28,1.78+clamp(2-road.d+road.r.w*.5,0,2)*.14);
      for(let j=0;j<10;j++){
        const l=mid-half+j*half/5,r=l+half/5;
        tile(l,r,a,b,j===0||j===9?0xa9a59e:[0x50545c,0x535760,0x555861][floor(random()*3)],.035);
      }
      last=b;
    }
    p.driveEnd=last;
  }
  const lampGroup=new T.Group();level.add(lampGroup);lampGroup.name='path-lamps-'+p.id;
  const post=new T.MeshPhongMaterial({color:0x26303d}),bulb=new T.MeshBasicMaterial({color:0xffe6aa});
  const light=canvas(128),halo=light.createRadialGradient(64,64,0,64,64,64);
  halo.addColorStop(0,'#ffdea2');halo.addColorStop(.38,'#ffbb6366');halo.addColorStop(1,'#ff9b4200');
  light.fillStyle=halo;light.fillRect(0,0,128,128);
  const glow=new T.MeshBasicMaterial({map:texture(light),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  (level.userData.pathGlows??=[]).push(glow);
  const count=max(1,floor((end-start)/2.1));
  for(let n=0;n<count;n++)for(const side of [-1,1]){
    const v=start+.84+n*max(0,end-start-2.85)/max(1,count-1);
    const q=lotPoint(p,side*1.04,v),h=height(q.x,q.y);
    const lamp=new T.Group();lampGroup.add(lamp);lamp.position.set(q.x,h,-q.y);
    for(const [r,y,len,mat] of [[.126,.04,.12,post],[.077,.29,.45,post],[.091,.582,.15,bulb],[.108,.684,.058,post]]){
      mesh(new T.CylinderGeometry(r,r,len,12),mat,lamp,false).position.y=y;
    }
    const pool=mesh(new T.PlaneGeometry(3.1,3.1),glow,lamp,false);
    pool.rotation.x=-PI/2;pool.position.y=.069;
    const aura=mesh(new T.PlaneGeometry(.88,.88),glow,lamp,false);
    aura.position.y=.58;aura.rotation.y=PI-p.angle;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const path=mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),level,false);
  path.name='front-walk-'+p.id;path.receiveShadow=true;path.userData.end=end;
}
function erectHouse(p, plan) {
  const A = plan.w / 2 + 0.18,
    B = plan.d / 2 + 0.18;
  // Include projecting porch columns in collisions, keep the approach to the door clear.
  const aw = plan.floors===2 ? deckWidth(plan) : [0, 2.9, plan.w * 0.81, 0, plan.w * 0.52, plan.w * 0.91][plan.variant],
    projection = plan.floors===2 ? 2 : [0, 1.38, 1.77, 0, 1.48, 1.71][plan.variant];
  if (aw && !plan.villa && plan.variant!==3)
    for (const side of [-1, 1]) {
      const q = lotPoint(p, side * (aw / 2 - 0.1), plan.d / 2 + projection - 0.11);
      indexBlock({ ...q, x0: q.x, x1: q.x, y0: q.y, y1: q.y, radius: 0.13 });
    }
  const g = [
    [-A, -B],
    [A, -B],
    [A, B],
    [-A, B],
  ].map(([u, v]) => {
    const q = lotPoint(p, u, v);
    return [q.x, q.y];
  });
  const xs = g.map((a) => a[0]),
    ys = g.map((a) => a[1]);
  const b = {
    id: p.id,
    g,
    x0: min(...xs),
    x1: max(...xs),
    y0: min(...ys),
    y1: max(...ys),
    levels: plan.storeys,
    custom: true,
  };
  indexBlock(b);
  let low = Infinity,
    high = -Infinity;
  for (let x = b.x0; x <= b.x1 + 1; x++)
    for (let y = b.y0; y <= b.y1 + 1; y++) {
      const h = height(x, y);
      low = min(low, h);
      high = max(high, h);
    }
  const building = houseModel(plan, high - low + 0.41);
  building.position.set(p.x, high + 0.19, -p.y);
  building.rotation.y = PI - p.angle;
  level.add(building);
  const door = { b, plan, ...lotPoint(p, 0, B + 1.6), name: plan.name, nx: p.nx, ny: p.ny, angle: p.angle };
  door.shell=building;
  p.door = door;
  frontWalk(p,plan);
  doors.push(door);
  lastMap = -1;
}
function equipMansion(p) {
  const decor = book.decor[nickKey(p)] ??= {};
  decor.studio = 3;
  decor.accent ??= 0xffba57;
}
function markDriveway(p){
  const b=p.door.shell;
  if(b.userData.rampMarked)return;
  b.userData.rampMarked=true;
  const c=canvas(512,80);
  c.fillStyle='#102039';c.fillRect(0,0,512,80);
  c.fillStyle='#64ffe1';c.font='bold 46px sans-serif';c.textAlign='center';
  c.fillText('▼  B   /   JÄTTIHALLI',256,57);
  const sign=mesh(new T.PlaneGeometry(3,.45),new T.MeshBasicMaterial({map:texture(c)}),b,false);
  sign.position.set(p.door.plan.w*.305,2.25,p.door.plan.d/2+.24);
}
function placeLots() {
  const lots = (level.userData.lots = townLots(world));
  for (const p of lots) {
    lotSign(p);
    const plan = lotPlan(p);
    if (plan?.villa) equipMansion(p);
    if (plan) {
      erectHouse(p,plan);
      if(lotDeed(p).dig===3)markDriveway(p);
      for(const o of lotDeed(p).yard||[])if(yardAvailable(p,o.slot))installYard(p,o);
    }
  }
}
function lotLock() {
  if (!ready || !paused || $('shop').hidden || inCustody() || player.robbing)
    return 'Toiminto ei ole käytettävissä.';
  if (room || player.inCar) return 'Siirry ulos jalan.';
  if (player.wanted) return 'Odota, että etsintä päättyy.';
  if (book.work) return 'Päätä työ ennen tontille siirtymistä.';
  return '';
}
function buyLot(p) {
  if (lotLock() || !level.userData.lots.includes(p) || lotDeed(p) || player.money < p.price) return false;
  property.plots.push({ lat: p.lat, lon: p.lon, id: p.id, model: null });
  player.money -= p.price;
  lotSign(p);
  shopNote(
    saveGame()
      ? 'Tontti on sinun. Valitse talomalli ja vahvista rakentaminen.'
      : 'Tontti ostettu. Tallennus estetty.',
  );
  return true;
}
function visitLot(p, buildId = null) {
  if (lotLock() || !level.userData.lots.includes(p)) return false;
  const deed = lotDeed(p),
    build = buildId !== null;
  const plan = build ? housePlans[buildId] : p.door?.plan;
  if (build) {
    if (
      !Number.isInteger(buildId) ||
      !plan ||
      !deed ||
      deed.model !== null ||
      p.door ||
      player.money < plan.price
    )
      return false;
    if (cars.some((c) => dist(c, p) < 10.3) || peds.some((c) => dist(c, p) < 8.7)) {
      shopNote('Rakennuspaikalla on ajoneuvo tai jalankulkija. Tarkista tontti ensin.');
      return false;
    }
  }
  const spot = lotPoint(p, 0, plan ? plan.d / 2 + 3.33 : 8);
  if (footBlocked(spot.x, spot.y)) {
    shopNote('Pihalla on este. Yritä hetken päästä uudelleen.');
    return false;
  }
  if (build) {
    erectHouse(p, plan);
    deed.model = plan.id;
    property.homes.push(houseRecord(p, plan.id));
    if (plan.villa) equipMansion(p);
    player.money -= plan.price;
    lotSign(p);
  }
  stopMotion();
  Object.assign(player, spot, { heading: p.angle + PI });
  cam.yaw = player.heading;
  cam.reach = null;
  cam.orbit = 0;
  cam.pitch = plan?.villa ? -0.06 : plan?.floors === 2 ? -0.035 : 0.07;
  cam.dist = plan?.villa ? 11 : plan?.floors === 2 ? 10.6 : 8.5;
  guide = book.pin = null;
  lastMap = -1;
  paintNear(spot.x, spot.y);
  pose(player, 0, 0);
  updateCamera(0);
  resume();
  const ok = saveGame();
  toast(
    (plan ? plan.name + '  ·  F sisään' : 'Tontti ' + p.number + '  ·  K → Tontit ja talot') +
      (ok ? '' : ' · Tallennus estetty'),
    3700,
  );
  return true;
}

// Separate render target keeps the building preview independent of the street and of post-processing.
let closeCatalogue = null;
function disposeCatalogue() {
  if (closeCatalogue) closeCatalogue();
  closeCatalogue = null;
}
function planPreview(canvas,rides=false) {
  const scene2 = new T.Scene(),
    eye = new T.OrthographicCamera(-12, 12, 8.2, -8.2, 0.1, 80);
  const target = new T.WebGLRenderTarget(canvas.width, canvas.height, { encoding: T.sRGBEncoding });
  const ctx = canvas.getContext('2d'),
    pixels = ctx.createImageData(canvas.width, canvas.height);
  const bytes = new Uint8Array(pixels.data.buffer),
    lamp = new T.DirectionalLight(0xffefd6, 1.58);
  lamp.position.set(-5, 9, 5);
  const rim = new T.DirectionalLight(0xc3e6ef, 0.63);
  rim.position.set(6, 5, -4);
  scene2.add(new T.HemisphereLight(0xfffcf8, 0xb5c2ce, 1.43), lamp, rim);
  if(!rides){
  const base = mesh(
    new T.BoxGeometry(15, 0.42, 14),
    new T.MeshLambertMaterial({ color: col(0x779459) }),
    scene2,
  );
  base.position.y = -0.48;
  const pathMat = new T.MeshLambertMaterial({ color: col(0xc8beac) });
  for (let i = 0; i < 6; i++)
    mesh(new T.BoxGeometry(1.7, 0.048, 0.5), pathMat, scene2).position.set(0, -0.262, 6.65 - i * 0.58);
  const shrub = new T.DodecahedronGeometry(0.63, 1);
  for (let i = 0; i < 12; i++) {
    const m = mesh(shrub, new T.MeshLambertMaterial({ color: col(i % 2 ? 0x47632e : 0x35543c) }), scene2);
    m.position.set(i % 2 ? 6.81 : -6.81, 0.08, ((i % 6) - 2) * 1.7 + (i > 5 ? 1.7 : 0));
    m.scale.y = 0.74 + (i % 3) * 0.19;
  }
  }
  let sample = null,
    down = null,
    angle = rides?2.16:0.51;
  function draw() {
    const y = sample.userData.center;
    eye.position.set(25 * sin(angle), y + 9.6, 25 * cos(angle));
    eye.lookAt(0, y, 0);
    const old = renderer.getRenderTarget(),
      color = renderer.getClearColor(new T.Color()),
      alpha = renderer.getClearAlpha();
    try {
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0);
      renderer.render(scene2, eye);
      renderer.readRenderTargetPixels(target, 0, 0, canvas.width, canvas.height, bytes);
      ctx.putImageData(pixels, 0, 0);
    } finally {
      renderer.setRenderTarget(old);
      renderer.setClearColor(color, alpha);
    }
  }
  canvas.onpointerdown = (e) => {
    down = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onlostpointercapture = () => (down = null);
  canvas.onpointermove = (e) => {
    if (down !== null) {
      angle += (e.clientX - down) * 0.014;
      down = e.clientX;
      draw();
    }
  };
  closeCatalogue = () => {
    disposeGroup(scene2);
    target.dispose();
  };
  return {
    rotate(delta) {
      angle += delta;
      draw();
    },
    show(plan) {
      if (sample) disposeGroup(sample);
      if(plan.garment){
        const dummy=person(0,true);
        stylePerson(dummy,plan.garment,plan.garment.dyes[plan.garment.worn.jacket]);
        sample=dummy.g;sample.userData.center=.95;
        eye.zoom=7;eye.updateProjectionMatrix();scene2.add(sample);draw();return;
      }
      if(plan.yard!=null){
        sample=yardModel(plan.yard);
        sample.rotation.y=1.61+plan.turns*PI/2;
        eye.zoom=sample.userData.zoom;
        eye.updateProjectionMatrix();scene2.add(sample);draw();return;
      }
      if(rides){
        const m=plan.ride,bike=m.kind==='bike';
        const c=m.craft?makeCraft(m,0,0,0,plan.paint,true):(bike?motorcycle:vehicle)(0,0,0,'parked',plan.paint,true);
        if(bike)c.rider.g.visible=false;
        if(m.family!=null)fitRide(c,m);
        applyFinish(c,plan.finish||0);
        applyCarStyle(c,plan.styleKit??property.styles?.[m.id]);
        sample=c.g;
        sample.userData.center=m.craft?m.eye*.49:bike ? .65:m.special===4?1.44:.87;
        eye.zoom=m.craft?m.zoom:m.wheels?6.6:bike?9.1:m.special===4||m.bodyNo===4?3.8:4.65;
        eye.updateProjectionMatrix();
        scene2.add(sample);draw();return;
      }
      sample = houseModel(plan);
      eye.zoom = plan.villa ? .74 : 1;
      eye.updateProjectionMatrix();
      sample.userData.center = plan.villa ? 6.85 : plan.floors === 2 ? 3.42 : 2.13;
      scene2.add(sample);
      draw();
    },
  };
}
function plotShop() {
  const lots = level.userData.lots;
  if (!lots.length || !paused || $('shop').hidden) return;
  disposeCatalogue();
  const root = $('offers');
  root.replaceChildren();
  $('dialog').classList.add('reading');
  $('dialog').scrollTop = 0;
  let p =
    lots.find((q) => dist(q, player) < 14) ||
    lots.find((q) => lotDeed(q)?.model === null) ||
    lots.find((q) => !lotDeed(q)) ||
    lots[0];
  let selected = lotDeed(p)?.model ?? 0;
  const head = row(root);
  btn(head, '‹ Kauppaan', () => showOffers()).id = 'back-shop';
  ui(head, 'strong', world.name + '  /  Tontit ja talot');
  palaceLink(root,'vip-lot');
  const list = ui(root, 'div', '', 'lot-grid');
  const grid = ui(root, 'div', '', 'plans');
  const left = ui(grid, 'div', '', 'plan-left');
  const screen = ui(left, 'canvas');
  screen.id = 'blueprint';
  screen.width = 792;
  screen.height = 540;
  screen.setAttribute('aria-label', 'Talon 3D-esikatselu. Käännä vetämällä.');
  const preview = planPreview(screen);
  const turners = row(left);
  btn(turners, '↶', () => preview.rotate(-PI / 4)).title = 'Käännä vasemmalle';
  const label = ui(turners, 'strong');
  btn(turners, '↷', () => preview.rotate(PI / 4)).title = 'Käännä oikealle';
  const info = ui(left, 'p');
  const right = ui(grid, 'div', '', 'plan-right');
  ui(right, 'small', 'TALOSARJA');
  const seriesBox = ui(right, 'div', '', 'plan-options');
  ui(right, 'small', 'POHJA JA JULKISIVU');
  const formBox = ui(right, 'div', '', 'plan-options forms');
  const costs = ui(root, 'div', '', 'lot-cost');
  const actions = row(root);
  const series = houseSeries.map(([name], i) => btn(seriesBox, name, () => select(i * 6 + (selected % 6))));
  const forms = houseForms.map(([name], i) =>
    btn(formBox, name, () => select(selected - (selected % 6) + i)),
  );
  const choices = lots.map((q) =>
    btn(list, '', () => {
      p = q;
      select(lotDeed(p)?.model ?? selected);
    }),
  );
  function select(index, keep = false) {
    selected = index;
    if (!keep) shopNote('');
    const plan = p.id===palaceId ? lotPlan(p) : housePlans[selected],
      deed = lotDeed(p),
      built = !!p.door;
    $('balance').textContent = 'Saldo  ' + player.money.toLocaleString('fi-FI') + ' €';
    choices.forEach((b, i) => {
      const q = lots[i];
      b.replaceChildren();
      ui(b, 'strong', '0' + q.number + ' · ' + q.street);
      ui(b, 'span', q.door ? q.door.name : lotDeed(q) ? 'Oma tontti' : q.price + ' €');
      b.setAttribute('aria-pressed', String(q === p));
      b.id = 'site-' + q.number;
    });
    for (const [items, value] of [
      [series, plan.style],
      [forms, plan.variant],
    ])
      items.forEach((b, i) => {
        b.disabled = built && value !== i;
        b.setAttribute('aria-pressed', String(value === i));
      });
    label.textContent = plan.name + '  ·  ' + (plan.id + 1) + '/' + housePlans.length;
    info.textContent =
      plan.desc +
      ' · ' +
      plan.feature +
      ' · ' +
      plan.area +
      ' m² · ' +
      plan.storeys +
      (plan.floors === 1 ? ' kerros' : ' kerrosta');
    if(plan.villa) info.textContent += ' · F tallin ovella · ' + (deed?.parked ? parkedTitle(deed) : '1 paikka autolle tai moottoripyörälle');
    preview.show(plan);
    const price = deed ? plan.price : p.price,
      missing = price - player.money;
    costs.textContent = built
      ? 'Oma koti · ' + p.street + ' · ' + p.city
      : (deed ? 'Oma tontti' : 'Tontti ' + p.price + ' €') +
        '   +   Talo ' +
        plan.price +
        ' €   ·   ' +
        (deed ? 'Maksettavaa ' : 'Yhteensä ') +
        (plan.price + (deed ? 0 : p.price)) +
        ' €';
    actions.replaceChildren();
    const reason = lotLock();
    if (reason) ui(actions, 'span', reason);
    else {
      btn(actions, built ? 'Mene pihalle' : 'Käy tontilla', () => visitLot(p)).id = 'lot-visit';
      if (!deed)
        btn(
          actions,
          missing > 0 ? 'Tontista puuttuu ' + missing + ' €' : 'Osta tontti · ' + price + ' €',
          () => {
            if (buyLot(p)) select(selected, true);
          },
          missing > 0,
          'buy',
        ).id = 'lot-buy';
      else if (!built)
        btn(
          actions,
          missing > 0 ? 'Talosta puuttuu ' + missing + ' €' : 'Rakenna · ' + price + ' €',
          () => {
            actions.replaceChildren();
            ui(actions, 'strong', plan.name + ' · ' + price + ' €');
            btn(actions, 'Peru', () => select(selected));
            btn(actions, 'Vahvista rakentaminen', () => visitLot(p, plan.id), false, 'buy').id =
              'lot-confirm';
          },
          missing > 0,
          'buy',
        ).id = 'lot-build';
      else
        btn(
          actions,
          'Sisään kotiin',
          () => visitHome(property.homes.find((h) => nickKey(h) === nickKey(p))),
          false,
          'buy',
        ).id = 'lot-enter';
    }
  }
  select(selected);
}

// A villa bay stores one owned ride. The vehicle itself is rebuilt from the garage save.
function villaBay() {
  if(player.inCar?.craft)return null;
  if (room || player.robbing || player.jumpY > 0) return null;
  for (const p of level.userData.lots || []) {
    const plan = p.door?.plan;
    if (!plan?.villa) continue;
    const at = lotPoint(p, plan.w * .305, plan.d / 2);
    const x = player.x - at.x, y = player.y - at.y;
    const side = -x*p.ny+y*p.nx, front = x*p.nx+y*p.ny;
    if (front < 0 || front > (player.inCar ? 6 : 3.8) || abs(side) > (player.inCar ? 2.5 : 1.95)) continue;
    return {p, deed:lotDeed(p), plan};
  }
}
function garageDoor(p){
  const plan=p.door.plan;
  return {garage:true,b:p.door.b,angle:p.angle,name:'Autotalli',bay:{p,plan,deed:lotDeed(p)},
    ...lotPoint(p,plan.w*.305,plan.d/2+1.6)};
}
function garageInterior(bay,box){
  const {deed,plan}=bay,royal=deed.luxury!==false,steel=royal?0x171420:0x293744,accent=royal?0xeabc70:plan.vip?0x53fff2:0xffb13d;
  if(royal){
    for(const s of [-1,1]){
      for(let j=-3;j<=3;j++)box(s*4.89,1.72,j*1.24,.07,3.26,.045,accent,false,true);
      box(s*4.88,3.16,0,.09,.08,8.94,0xffe6bd,false,true);
      box(s*1.78,.008,0,.033,.014,5.6,0xffebce,false,true);
    }
    const crown=mesh(new T.TorusGeometry(1.48,.044,8,64),new T.MeshBasicMaterial({color:0xffdaa1}),roomScene,false);
    crown.rotation.x=PI/2;crown.position.y=3.31;
  }
  for(let i=0;i<10;i++)for(let j=0;j<9;j++)
    box(i-4.5,-.06,j-4,.994,.12,.994,royal?((i+j)%2?0x211e2c:0x302937):(i+j)%2?0x545e68:0x606c76);
  box(0,3.46,0,10,.12,9,steel);
  for(const s of [-1,1]){
    box(s*5,1.7,0,.14,3.4,9,0x8493a0);
    if(s<0||deed.dig!==3)box(0,1.7,s*4.52,10,3.4,.14,steel);
    else{
      box(1.9,1.7,4.52,6.2,3.4,.14,steel);
      box(-4.9,1.7,4.52,.2,3.4,.14,steel);
      for(const x of [-1.24,-4.76])box(x,1.7,4.41,.08,3.4,.08,0xffcf70,false,true);
    }
    box(s*4.91,1.25,0,.06,.12,9,accent);
    box(s*1.65,.008,0,.09,.015,5.6,accent);
    box(s*2.15,3.36,0,.18,.05,6.6,0xe1faff,false,true);
    if(s<0&&deed.dig===3)continue;
    for(let i=0;i<4;i++){
      box(s*(.55+i*1.04),.5,4,.98,1,.8,i%2?(royal?0x611534:0xac3632):steel,true);
      for(let j=0;j<4;j++)box(s*(.55+i*1.04),.21+j*.22,3.58,.73,.038,.06,royal?accent:0xbccace);
    }
    box(s*2.1,1.04,4,4.2,.09,.94,0xaf7949);
    for(let j=0;j<5;j++)box(s*(.65+j*.25),1.25,4,.16,.34,.19,j%2?accent:0xb42626);
  }
  for(let j=0;j<11;j++)box(0,.14+j*.26,-4.4,5.3,.24,.1,royal?(j===8?accent:0x272234):j===8?0x84bfd3:0x637581);
  box(0,3,-4.38,1.2,.09,.14,0x65ffbd,false,true);
  box(deed.dig===3?2:0,2.52,4.42,deed.dig===3?4:8,.08,.08,accent,false,true);
  const lamp=new T.PointLight(0xe4f6ff,1.8,11);
  lamp.position.set(0,3,0);roomScene.add(lamp);
  const ready=deed.dig===3;
  box(-3.43,.017,.4,2.1,.032,2.3,steel);
  for(const s of [-1,1]){
    box(-3.43+s,.04,.4,.06,.025,2.3,ready?0x50ffe0:accent,false,true);
    box(-3.43,.04,.4+s*1.12,2,.025,.05,ready?0x50ffe0:accent,false,true);
  }
  for(let i=0;i<3;i++)box(-3.43,.05,.1+i*.3,.8,.025,.12,i<deed.dig?0x54fbd2:0x958876,false,true);
  garagePassage(box,true,0);
  if(!deed.parked)return;
  const bike=deed.parked==='bike',id=deed.parkedId;
  const c=(bike?motorcycle:vehicle)(0,0,0,'parked',property.collection[id]??property.vehicles[deed.parked],true);
  if(bike)c.rider.g.visible=false;
  fitRide(c,allRides.find(m=>m.id===id));
  applyFinish(c,property.finishes[id]||0);
  applyCarStyle(c,property.styles[id]);
  c.g.rotation.y=PI;c.g.name='garage-ride';roomScene.add(c.g);
  furniture.push({x:0,y:0,w:c.model?.wheels?1.7:bike?.85:2.1,d:c.model?.wheels?2.95:bike?2.3:4.7});
}
function garageKind(id){
  return ownsModel(id,'bike')?'bike':ownsModel(id,'car')?'car':null;
}
function garageCustom(id){
  const kind=garageKind(id);
  if(!kind)return false;
  const model=allRides.find(m=>m.id===id)||modelsForSale[kind];
  return !!property.styles[id]||property.collection[id]!==model.paint||
    (property.finishes[id]||0)!==(model.finish||0);
}
function garageReady(c,retry){
  const id=c.rideId,kind=c.kind;
  if(!c.owned||!id||garageKind(id)!==kind){
    toast('Vain omat autot ja moottoripyörät hyväksytään.');
    return false;
  }
  const model=allRides.find(m=>m.id===id)||modelsForSale[kind];
  if(garageCustom(id))return true;
  openMenu(false);$('guide').hidden=true;$('shop').hidden=false;
  const root=$('offers');root.replaceChildren();shopNote('');
  $('balance').textContent='Oma maalaus · 0 €';
  ui(root,'h2',model.title);
  ui(root,'p','Talliin pääsevät vain itse muokatut autot ja moottoripyörät. Valitse uusi väri tai peruuta.');
  const input=ui(root,'input');input.type='color';input.id='garage-paint';
  input.value=model.paint===0x19deb3?'#ffc547':'#19deb3';
  input.style.cssText='width:100%;height:64px';input.setAttribute('aria-label','Uusi väri');
  btn(root,'Maalaa ja jatka',()=>{
    const paint=parseInt(input.value.slice(1),16);
    if(paint===model.paint)return shopNote('Valitse vakiosävystä poikkeava väri.');
    if(player.inCar!==c||!c.owned||!ownsModel(id,kind))return resume();
    selectOwned(c);repaint(kind,paint);resume();retry();
  },false,'buy').id='garage-confirm';
  btn(root,'Peruuta',resume).id='garage-cancel';
  return false;
}
function useVillaBay(bay,driveOut=false) {
  const {p,plan,deed} = bay, c = player.inCar;
  if(!c&&!driveOut)return interior(garageDoor(p));
  if (c) {
    if (!c.owned) return toast('Talli on omille ajoneuvoille.');
    if (abs(c.speed) > 1) return toast('Pysäytä ensin.');
    if (deed.parked) return toast('Talli on täynnä.');
    if (book.work) return toast('Päätä työ ennen pysäköintiä.');
    const spot = [1.5,2,2.6].map(d=>lotPoint(p,plan.w*.305,plan.d/2+d))
      .find(q=>!blocked(q.x,q.y,.4)&&!cars.some(o=>o!==c&&intersectsCar(o,q.x,q.y,.4)));
    if (!spot) return toast('Tallin edessä on este.');
    if(!garageReady(c,()=>useVillaBay(bay)))return;
    deed.parked = c.kind;
    deed.parkedId=c.rideId||activeId(c.kind);
    player.inCar = null;
    stopMotion();
    cars.splice(cars.indexOf(c),1);
    disposeGroup(c.g);
    Object.assign(player,spot,{heading:p.angle+PI});
    cam.orbit=0;cam.reach=null;cam.yaw=player.heading;
    pose(player,0,0);
  } else {
    const kind = deed.parked;
    if (!kind) return toast('Aja oma auto tai pyörä ovelle ja paina F.');
    const spot = [3.1,3.8,4.6,5.3].map(d=>lotPoint(p,plan.w*.305,plan.d/2+d))
      .find(q=>!hull(q.x,q.y,p.angle,kind==='bike',trailModel(deed.parkedId)) &&
        !cars.some(o=>dist(o,q)<4.8)&&!peds.some(o=>dist(o,q)<2.6));
    if (!spot) return toast('Piha on tukossa. Vapauta ajotie tai kutsu ajoneuvo K-valikosta.');
    if(room?.garage)leaveRoom(false);
    stopMotion();
    const ride=ownedRide(kind,spot.x,spot.y,p.angle,'player',deed.parkedId);
    player.inCar=ride;
    Object.assign(player,spot,{heading:p.angle});
    cam.yaw=p.angle;cam.orbit=0;cam.reach=null;
    placeCar(ride,0);
  }
  updateCamera(0);
  toast(saveGame() ? (c?'Tallissa · F sisään · E aja ulos':'Ajoneuvo pihalla') : 'Tallennus estyi');
}

function changeBase(down){
  const door={...room,bunker:down,name:down?'Jättihalli':'Autotalli'};
  roomScene.remove(player.group);
  disposeGroup(roomScene);
  interior(door,down?null:{x:-3.43,y:.4,heading:PI});
  lastMap=-1;
}
function digBase(){
  const deed=room.bay.deed;
  if(deed.dig===3)return changeBase(true);
  if(!deed.dig){
    if(player.money<1000000)return toast('Tukikohta maksaa 1 000 000 € · Saldo ei riitä');
    if(!confirm('Rakenna 64 × 48 metrin jättihalli ja 20 autopaikkaa hintaan 1 000 000 €?'))return;
    player.money-=1000000;
    deed.hangar=[];
  }
  deed.dig=(deed.dig||0)+1;
  if(deed.dig===3)markDriveway(room.bay.p);
  const pos={x:player.x,y:player.y,heading:player.heading};
  roomScene.remove(player.group);
  disposeGroup(roomScene);
  interior(room,pos);
  toast(['','Lattia avattu · B kaiva syvemmälle','Kallio louhittu · B viimeistele','Tukikohta valmis · B alas'][deed.dig]);
}
// Two facing rows along the west wall. Preserve A01–D05 save indices.
const hallBays=Array.from({length:20},(_,i)=>({
  x:i<10?-26:-13,y:16.65-3.7*(i%10),dir:i<10?-1:1,w:7.6,d:3.6
}));
function hallName(i){
  return 'ABCD'[floor(i/5)]+String(i%5+1).padStart(2,'0');
}
function hallParking(){
  const {deed}=room.bay,slots=deed.hangar??=[];
  openMenu(false);$('guide').hidden=true;$('shop').hidden=false;
  const root=$('offers');root.replaceChildren();shopNote('');
  $('balance').textContent='Jättihalli · '+slots.filter(Boolean).length+' / 20 ajoneuvoa';
  const royal=deed.luxury!==false;
  if(royal)ui(root,'div','∞   INFINITY ROYAL    /    AUTOKOKOELMA','royal-heading');
  else ui(root,'h2','Ajoneuvopaikat');
  const available=id=>garageCustom(id)&&!slots.includes(id)&&
    !cars.some(c=>c.rideId===id&&(!c.owned||c.ctrl!=='parked'));
  const ids=Object.keys(property.collection).filter(available);
  const free=Array.from({length:20},(_,i)=>i).filter(i=>!slots[i]);
  if(ids.length&&free.length){
    ui(root,'strong','Etäsiirto · maksuton kaikista kaupungeista');
    const line=ui(root,'div');
    line.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 15px';
    const pick=ui(line,'select'),place=ui(line,'select');
    pick.id='remote-ride';place.id='remote-slot';
    for(const s of [pick,place])s.style.cssText='max-width:100%;padding:8px;color:white;background:#25394b';
    for(const id of ids){
      const other=property.plots.find(d=>d.parkedId===id||d.hangar?.includes(id));
      const origin=other?(other.parkedId===id?'Ylätalli':'Toinen halli'):property.streetParking[id]||cars.some(c=>c.rideId===id)?'Kadulla':'Kokoelma';
      ui(pick,'option',parkedTitle({parkedId:id,parked:garageKind(id)})+' · '+origin).value=id;
    }
    for(const i of free)ui(place,'option',hallName(i)).value=i;
    btn(line,'Siirrä halliin',()=>{
      const id=pick.value,i=Number(place.value);
      if(!room?.bunker||room.bay.deed!==deed||player.inCar||!free.includes(i)||slots[i]||!available(id))return;
      for(const c of [...cars])if(c.rideId===id){
        stopSkid(c);cars.splice(cars.indexOf(c),1);disposeGroup(c.g);
      }
      delete property.streetParking[id];
      for(const d of property.plots){
        if(d.parkedId===id)d.parkedId=d.parked=null;
        const old=d.hangar?.indexOf(id)??-1;
        if(old>=0)d.hangar[old]=null;
      }
      slots[i]=id;
      const pos={x:player.x,y:player.y,heading:player.heading};
      resume();roomScene.remove(player.group);disposeGroup(roomScene);interior(room,pos);
      lastMap=-1;toast('Siirretty · '+hallName(i));
    },false,'buy').id='remote-transfer';
  }else ui(root,'p',free.length?'Etäsiirtoon tarvitset oman maalatun tai tuunatun auton tai moottoripyörän.':'Hallissa ei ole vapaita paikkoja.');
  if(slots.some(Boolean)){
    const choose=ui(root,'select');choose.id='ramp-pick';
    choose.style.cssText='max-width:100%;padding:8px;color:white;background:#25394b';
    slots.forEach((id,i)=>{if(id)ui(choose,'option',hallName(i)+' · '+parkedTitle({parkedId:id,parked:garageKind(id)})).value=i});
    btn(root,'Aja ramppia pihalle',()=>{resume();startDriveRamp(room.bay,Number(choose.value))},false,'buy').id='ramp-out';
  }
  ui(root,'p',deed.parked?
    'Tallissa '+parkedTitle(deed)+' · Valitse vapaa paikka tai vaihda ajoneuvot keskenään.':
    'Valitse auto tai moottoripyörä siirrettäväksi ylätalliin.');
  const grid=ui(root,'div');
  grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px';
  for(let row=0;row<10;row++)for(let col=0;col<2;col++){
    const index=col*10+row,id=slots[index];
    const b=btn(grid,'',()=>{
      if(!room?.bunker||room.bay.deed!==deed)return;
      slots[index]=deed.parkedId||null;
      deed.parkedId=id||null;deed.parked=garageKind(id);
      const pos={x:player.x,y:player.y,heading:player.heading};
      resume();roomScene.remove(player.group);disposeGroup(roomScene);interior(room,pos);
      lastMap=-1;
    },!id&&!deed.parked);
    b.id='bay-'+index;
    b.style.cssText=royal?'min-height:48px;overflow-wrap:anywhere;border:1px solid '+(id?'#f4cb82;color:#ffe4aa;background:linear-gradient(135deg,#673148,#2a1827)':'#766047;color:#edd5ae;background:#1f1b23'):'padding:6px 2px;overflow-wrap:anywhere;background:'+(id?'#156353':'#25394b');
    ui(b,'strong',hallName(index));
    if(id)ui(b,'div',parkedTitle({parkedId:id,parked:garageKind(id)})).style.fontSize='11px';
  }
  btn(root,'Takaisin halliin',resume);
}
const hallThemes=[
 ['Neonyö',0x32fcdc,0xfe509a,0x26344a],
 ['Kultapalatsi',0xffc64a,0xffedb5,0x33253b],
 ['Jääluola',0x73caff,0xeaffff,0x29435e],
 ['Laavahalli',0xff682a,0xff284a,0x371e26]
];
function hallStyleMenu(){
  const deed=room.bay.deed;
  const layout=hallItems(deed),walls=hallWalls(deed.walls);
  let luxury=deed.luxury!==false,theme=deed.theme??1,bits=deed.decorBits??15,suit=book.look.worn.outfit;
  openMenu(false);$('guide').hidden=true;$('shop').hidden=false;
  const root=$('offers');root.replaceChildren();shopNote('');
  $('balance').textContent='Jättihalli · Maksuton';
  function choices(title,items,active,pick,prefix){
    ui(root,'strong',title);
    const grid=ui(root,'div','','lot-grid');
    items.forEach((name,i)=>{
      const b=btn(grid,(active(i)?'✓ ':'')+name,()=>{pick(i);render()});
      b.id=prefix+i;b.setAttribute('aria-pressed',String(active(i)));
      b.style.cssText='padding:10px 4px; background:'+(luxury?(active(i)?'#865224':'#302332'):active(i)?'#156555':'#233649');
    });
  }
  function render(){
    root.replaceChildren();
    if(luxury)ui(root,'div','∞   INFINITY ROYAL    /    SISUSTUS','royal-heading');
    btn(root,'✥ Sijoita koristeita ja pue mallinuket',()=>editHall(root,layout,render),false,'buy').id='hall-layout';
    btn(root,'▧ Seinäkoristeet',()=>wallEditor(root,walls,render)).id='hall-walls';
    btn(root,luxury?'◆ Infinity Royal · Päällä':'◇ Infinity Royal · Pois',()=>{luxury=!luxury;render()},false,'buy').id='hall-luxury';
    choices('Valaistus',hallThemes.map(t=>t[0]),i=>theme===i,i=>theme=i,'hall-theme-');
    choices('Koristeet',['Palkinnot','Palmut','Lasersäteet','Sohvaryhmät'],i=>bits&(1<<i),i=>bits^=1<<i,'hall-decor-');
    choices('Asut',['Perusasu',...hallSuits.map(s=>s.title)],i=>i?suit===hallSuits[i-1].id:!suit,i=>suit=hallSuits[i-1]?.id,'hall-suit-');
    const actions=row(root);
    btn(actions,'Peruuta',resume);
    btn(actions,'Tallenna',()=>{
      deed.walls=walls;deed.luxury=luxury;deed.hallLayout=layout;deed.theme=theme;deed.decorBits=bits;
      if(suit){
        if(!book.clothes.includes(suit))book.clothes.push(suit);
        book.look.worn.outfit=suit;
      }else delete book.look.worn.outfit;
      const pos={x:player.x,y:player.y,heading:player.heading};
      resume();applyJacket();roomScene.remove(player.group);disposeGroup(roomScene);
      interior(room,pos);lastMap=-1;
    },false,'buy').id='hall-save';
  }
  render();
}
const baseLift={x:19,y:14,w:5,d:7};
function nearBaseLift(){
  return room?.bunker&&!room.rampRide&&abs(player.x-19)<1.55&&player.y>10.25&&player.y<15.2;
}
function liftCab(box,sign,lower){
  const gold=0xf6c572,steel=0x17253b,light=lower?0x75fff1:0xffe6ad;
  box(19,4,15.9,4.6,8,.2,steel,true);
  box(19,1.6,15.77,3.8,.08,.05,gold,false,true);
  box(19,3.6,14,4.6,.18,4,steel);
  box(19,3.47,14,3.7,.05,3,light,false,true);
  box(19,.012,14,4,.024,4,0x44495c);
  const leaves=[];
  for(const s of [-1,1]){
    box(19+s*2.15,4,14,.32,8,4,steel,true);
    box(19+s*2,1.8,11.94,.09,3.6,.08,gold,false,true);
    const leaf=box(19+s*.96,1.7,12,1.91,3.4,.09,0x867355);
    leaves.push(leaf);
    box(19+s*1.93,1.1,14,.08,.09,3.4,gold);
    box(19+s*1.8,.02,11,.05,.04,2,light,false,true);
  }
  box(19,5.75,14,4.5,4.5,3.9,steel);
  sign(multiplayer?'HISSI   /   B':'HISSI   /   L','#ffe6ad',4.2,1,19,4.18,11.93);
  sign(room.deck?'−0'+room.deck:lower?'−02':'−01','#ffffff',2,.65,19,2.4,15.73);
  roomScene.userData.lift={leaves,open:0};
}
function tickBaseLift(dt){
  const water=roomScene.userData.waves;
  if(water)water.offset.set(clock*.033,sin(clock*.5)*.045);
  const lift=roomScene.userData.lift;
  lift.open=clamp(lift.open+(abs(player.x-19)<3.5&&abs(player.y-12)<4?1:-1)*dt*2,0,1);
  lift.leaves.forEach((o,i)=>{
    o.scale.x=max(.001,1-lift.open);
    o.position.x=19+(i?1:-1)*(.96+.96*lift.open);
  });
}
function rideBaseLift(floorNo=room.lower?1:2){
  if(!nearBaseLift()||player.jumpY)return;
  const lower=floorNo>1;
  const dest={...room,lower,deck:floorNo>2?floorNo:0,name:deckNames[floorNo]};
  roomScene.remove(player.group);disposeGroup(roomScene);
  interior(dest,{x:19,y:10.7,heading:PI*.72});
  lastMap=-1;
  const curtain=document.createElement('div');
  curtain.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#101522;color:#ffdf98;font:bold 32px system-ui;z-index:200;pointer-events:none';
  curtain.textContent='−0'+floorNo+'   '+dest.name;
  document.body.append(curtain);
  curtain.animate([{opacity:1},{opacity:1,offset:.55},{opacity:0}],850).finished.then(()=>curtain.remove());
}
function bunkerInterior(box){
  const deed=room.bay.deed,bits=deed.decorBits??15;
  const luxury=deed.luxury!==false,gold=0xe7b455;
  const dark=luxury?0x10111b:0x101626,[,cyan,pink,metal]=hallThemes[deed.theme??1];
  if(luxury&&!room.lower)royalHall(box,cyan);
  box(0,8,0,64,.18,48,dark);
  if(!room.lower)box(0,-.1,0,64,.2,48,metal);
  for(const s of [-1,1]){
    box(s*32,4,0,.15,8,48,dark);
    if(s>0||room.lower)box(0,4,s*24,64,8,.15,metal);
    else{
      for(const k of [-1,1])box(k*16.9,4,-24,30.2,8,.15,metal);
      box(0,6,-24,3.6,4,.15,metal);
    }
    for(const h of [.18,6.8]){
      box(s*31.89,h,0,.06,.09,48,cyan,false,true);
      if(s>0||h>4)box(0,h,s*23.89,64,.09,.06,pink,false,true);
    }
    box(s*4,.014,0,.08,.025,47,cyan,false,true);
    for(let i=0;i<5;i++){
      const x=s*(4+i*6);
      box(x,7.63,0,.38,.55,48,metal);
      box(x,7.31,0,.18,.06,47,luxury?0xffdda0:0xeaffff,false,true);
      for(const t of [-1,1])box(x,4,t*23.7,.45,8,.46,metal);
    }
    if(room.lower)continue;
    for(let i=0;i<5;i++){
      const x=s*(1.55+i*1.14),ink=s>0?pink:cyan;
      box(x,1.14,21,1.09,2.28,1.1,0x101626,true);
      box(x,1.63,20.43,.88,.84,.06,0x26344a);
      box(x,2.14,20.4,1,.12,.08,ink,false,true);
      box(x,1,20.27,1,.12,.43,0x405272,true);
      for(let j=0;j<5;j++)box(x+(j-2)*.15,1.38+((i+j*3)%5)*.11,20.38,.11,.1,.04,j%2?ink:0xffbc41,false,true);
    }
    box(s*1.86,2,-23.84,.12,4,.14,gold,false,true);
  }
  function sign(text,color,w,h,x,y,z){
    const ctx=canvas(512,128);
    ctx.fillStyle='#101626';ctx.fillRect(0,0,512,128);
    if(luxury){ctx.strokeStyle='#e7b455';ctx.lineWidth=3;ctx.strokeRect(4,4,504,120)}
    ctx.font=luxury?'bold 78px Georgia':'bold 86px monospace';ctx.textAlign='center';ctx.fillStyle=color;
    ctx.fillText(text,256,94,488);
    const map=new T.CanvasTexture(ctx.canvas);map.encoding=T.sRGBEncoding;
    const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),roomScene,false);
    o.position.set(x,y,-z);return o;
  }
  liftCab(box,sign,room.lower);
  if(room.lower){
    roomScene.userData.displays=[];
    if(room.deck)buildDeck(box,sign);else spaInterior(box,sign);
    return;
  }
  mountWallArt(hallWalls(deed.walls));
  const layout=roomScene.userData.displays=hallItems(deed);
  function placeItem(i,build){
    for(const item of layout)if(item.source===i)renderPiece(item,build);
  }
  function renderPiece(item,build){
    if(item.hidden)return;
    const r=hallRect(item);
    if(abs(r.x-19)<(5+r.w)/2&&abs(r.y-14)<(7+r.d)/2)return;
    const first=roomScene.children.length,solid=furniture.length;
    build(item);
    const group=new T.Group();
    for(const obj of roomScene.children.slice(first)){
      obj.position.x-=item.ox;obj.position.z+=item.oy;group.add(obj);
    }
    group.position.set(item.x,0,-item.y);group.rotation.y=item.turn*PI/2;roomScene.add(group);
    furniture.length=solid;
    if(item.kind!==2)furniture.push(hallRect(item));
  }
  const hue=n=>'#'+n.toString(16).padStart(6,'0');
  for(const s of [-1,1]){
    const ink=s<0?cyan:pink;
    const start=s<0?0:5;
    if(bits&1)placeItem(start,()=>{
      box(s*5.6,.47,3,1.8,.94,1.8,dark,true);
      box(s*5.6,.95,3,1.85,.06,1.85,ink,false,true);
      box(s*5.6,1.3,3,.26,.7,.26,0xe5a833);
      box(s*5.6,1.85,3,1.04,.51,.91,0xf5bd40);
      box(s*5.6,2.18,3,1.28,.19,1.1,0xffdf75);
      for(const k of [-1,1])box(s*5.6+k*.65,1.98,3,.19,.42,.18,0xffca53);
      sign('★ VIP ★','#ffda67',1.54,.48,s*5.6,.51,2.08);
    });
    if(bits&2)for(const y of [-10,12])placeItem(start+(y<0?1:2),()=>{
      box(s*6,.46,y,1.25,.92,1.25,dark,true);
      box(s*6,.91,y,1.28,.08,1.28,ink,false,true);
      box(s*6,2.16,y,.3,2.45,.3,0x88542d);
      for(let j=0;j<10;j++){
        const a=TAU*j/10;
        const leaf=mesh(new T.SphereGeometry(1,10,6),new T.MeshLambertMaterial({color:col(j%2?0x36bd83:0x16805d)}),roomScene);
        leaf.scale.set(1.34,.12,.34);leaf.position.set(s*6+cos(a),3.35+j%2*.29,-y-sin(a));leaf.rotation.set(0,a,j%2?.32:-.24,'YXZ');
      }
    });
    if(bits&4)for(let j=0;j<7;j++)placeItem(10+j,()=>{
      const beam=box(0,5.8,j*5-15,13,.045,.045,ink,false,true);
      beam.rotation.z=s*.21;
    });
    if(bits&8)for(const y of [-5,7])placeItem(start+(y<0?3:4),()=>{
      box(s*6,.34,y,1.52,.68,4.3,metal,true);
      box(s*6,.18,y,1.56,.07,4.34,ink,false,true);
      box(s*6.59,.94,y,.38,.94,4.3,dark);
      for(let j=-1;j<=1;j++)box(s*5.83,.75,y+j*1.35,1.1,.23,1.28,luxury?0x821539:0x78578f);
      for(const k of [-1,1])box(s*6,.9,y+k*2,.15+1.3,.56,.27,dark);
    });
  }
  for(let i=17;i<23;i++)placeItem(i,item=>{
    const x=item.ox,y=item.oy;
    box(x,.09,y,1.22,.18,1.22,dark);
    box(x,.185,y,1.19,.025,1.19,cyan,false,true);
    if(luxury)box(x,.09,y,1.26,.06,1.26,gold);
    const dummy=person(0,true);
    dummy.parts.hips.position.y=.914;
    dummy.parts.rArm.rotation.z=.14;dummy.parts.lArm.rotation.z=-.14;
    const worn=item.suit==='custom'?item.worn:{outfit:item.suit};
    stylePerson(dummy,{...book.look,...item.accessories,worn,dyes:item.dyes},item.jacket);
    dummy.g.rotation.y=PI;dummy.g.position.set(x,.21,-y);dummy.g.name='hall-mannequin';
    roomScene.add(dummy.g);
  });
  sign(luxury?'INFINITY ROYAL':'NEON ARCADE',hue(luxury?gold:cyan),14,3,0,5,23.36);
  sign('O · 15 PELIÄ',hue(pink),6,1,0,2.8,23.35);
  for(let i=0;i<20;i++){
    const col=floor(i/5),{x,y,dir}=hallBays[i];
    const ink=(luxury?[cyan,0xffe2b6,pink,0xf2bc73]:[cyan,0x91a2ff,pink,0xffbc41])[col];
    box(x,.012,y,6,.024,3.4,dark);
    if(luxury){
      box(x,.032,y+1.68,6,.036,.055,gold);
      box(x+dir*3,.032,y,.06,.036,3.36,gold);
    }
    box(x,.032,y-1.68,6,.036,.055,ink,false,true);
    box(x-dir*3,.032,y,.06,.036,3.36,ink,false,true);
    const label=sign(hallName(i),'#ffffff',1.9,.65,x-dir*3.55,.05,y);
    label.rotation.x=-PI/2;
    if(i%10===0)sign(i?'C  ·  D':'A  ·  B','#'+ink.toString(16).padStart(6,'0'),6,2.6,x,4.7,23.33);
    const id=room.bay.deed.hangar?.[i];
    if(!id||room.rampRide?.slot===i)continue;
    const car=(garageKind(id)==='bike'?motorcycle:vehicle)(0,0,0,'parked',property.collection[id],true);
    if(car.rider)car.rider.g.visible=false;
    fitRide(car,allRides.find(m=>m.id===id));
    applyFinish(car,property.finishes[id]||0);
    applyCarStyle(car,property.styles[id]);
    car.g.position.set(x,.03,-y);car.g.rotation.y=dir*PI/2;car.g.name='stored-'+id;
    roomScene.add(car.g);
    furniture.push({x,y,w:4.7,d:2.2});
  }
}

function hallRect(o){
  const [w,d]=[[1.9,1.9],[1.35,1.35],[13,.5],[1.6,4.35],[1.25,1.25]][o.kind];
  return {x:o.x,y:o.y,w:o.turn%2?d:w,d:o.turn%2?w:d};
}
const hallLimit=100;
function displayAccessories(look){
  const a={pack:!!look?.pack,glasses:!!look?.glasses};
  for(const key of ['hat','pants','shoes','bag'])if(validPaint(look?.[key]))a[key]=look[key];
  return a;
}
function nearDummy(){
  if(!room?.bunker||room.lower)return null;
  let best=null,range=1.85;
  for(const o of roomScene.userData.displays){
    if(o.kind!==4||o.hidden)continue;
    const d=dist(o,player);
    if(d<range){range=d;best=o}
  }
  return best;
}
function swapDummy(){
  const item=nearDummy();
  if(!item||player.jumpY)return;
  const look=book.look;
  const previous={suit:'custom',worn:{...look.worn},dyes:{...look.dyes},
    jacket:book.jacket,accessories:displayAccessories(look)};
  const worn=item.suit==='custom'?{...item.worn}:{outfit:item.suit};
  for(const id of Object.values(worn)){
    if(!book.clothes.includes(id)&&hallSuits.some(m=>m.id===id))book.clothes.push(id);
    if(validPaint(item.dyes[id]))look.dyes[id]=item.dyes[id];
    else delete look.dyes[id];
  }
  for(const key of ['hat','pants','shoes','bag'])delete look[key];
  Object.assign(look,item.accessories,{worn});
  book.jacket=item.jacket;
  Object.assign(item,previous);
  room.bay.deed.hallLayout=roomScene.userData.displays;
  const pos={x:player.x,y:player.y,heading:player.heading};
  applyJacket();roomScene.remove(player.group);disposeGroup(roomScene);
  interior(room,pos);lastMap=-1;
  toast(saveGame()?'Asut vaihdettu · E vaihtaa takaisin':'Asut vaihdettu, mutta tallennus estyi');
}
function hallItems(deed){
  const items=[];
  function add(kind,x,y,source=items.length,src=deed.hallLayout?.[items.length]){
    const o={source,kind,ox:x,oy:y,x,y,turn:0,hidden:kind===4};
    if(src&&Number.isFinite(src.x)&&Number.isFinite(src.y)&&abs(src.x)<32&&abs(src.y)<24){
      Object.assign(o,{x:src.x,y:src.y,turn:src.turn&3,hidden:!!src.hidden});
    }
    if(kind===4){
      const look=cleanLook(src,book.clothes);
      o.accessories=displayAccessories(src?.accessories);
      o.worn=look.worn;o.dyes=look.dyes;o.jacket=validPaint(src?.jacket)?src.jacket:book.jacket;
      o.suit=src?.suit==='custom'||hallSuits.some(m=>m.id===src?.suit)||clothingRack.some(m=>m.slot==='outfit'&&m.id===src?.suit&&book.clothes.includes(m.id))?src.suit:hallSuits[source-17].id;
    }
    items.push(o);
  }
  for(const s of [-1,1]){
    add(0,s*5.6,3);add(1,s*6,-10);add(1,s*6,12);add(3,s*6,-5);add(3,s*6,7);
  }
  for(let i=0;i<7;i++)add(2,0,i*5-15);
  for(const x of [-5,-3,-1,1,3,5])add(4,x,16);
  if(Array.isArray(deed.hallLayout))for(const src of deed.hallLayout.slice(23,hallLimit)){
    if(!Number.isInteger(src?.source)||src.source<0||src.source>=23)continue;
    const base=items[src.source];add(base.kind,base.ox,base.oy,src.source,src);
  }
  return items;
}
function editHall(root,items,back){
  root.replaceChildren();$('dialog').scrollTop=0;
  let index=17;
  const title=ui(root,'strong','Jättihalli · Sijoittelu');
  const menu=ui(root,'select');menu.id='decor-pick';
  const names=['Pokaali','Palmu','Laserpari','Sohva','Mallinukke'],counts=[0,0,0,0,0];
  let labels=[],copying=false;
  function refreshList(){
    menu.replaceChildren();counts.fill(0);
    labels=items.map(o=>names[o.kind]+' '+(++counts[o.kind]));
    items.forEach((o,i)=>ui(menu,'option',labels[i]).value=i);
    menu.value=index;
  }
  refreshList();
  menu.value=index;
  const map=ui(root,'canvas');map.width=768;map.height=576;map.id='decor-map';
  map.style.cssText='display:block;width:100%;margin:8px 0;cursor:crosshair;touch-action:none;border-radius:10px';
  const ctx=map.getContext('2d');
  const note=ui(root,'div');note.style.cssText='font-size:13px;color:#ffdc91;margin-bottom:8px';
  const clothes=ui(root,'select');clothes.id='dummy-suit';
  for(const sel of [menu,clothes])sel.style.cssText='width:100%;padding:9px;background:#223649;color:white;border:1px solid #587488;border-radius:7px;margin:6px 0';
  ui(clothes,'option','Kopioi päällä oleva asu').value='custom';
  for(const m of clothingRack.filter(m=>m.slot==='outfit'&&(m.hall||book.clothes.includes(m.id))))ui(clothes,'option',m.title).value=m.id;
  const actions=row(root);
  const copy=btn(actions,'Monista',()=>{copying=!copying;draw()});
  copy.id='decor-copy';
  const remove=btn(actions,'Poista kopio',()=>{
    if(index<23)return;
    const source=items[index].source;
    items.splice(index,1);index=source;copying=false;refreshList();draw();
  });
  remove.id='decor-remove';
  btn(actions,'↻ 90°',()=>move({turn:(items[index].turn+1)%4})).id='decor-turn';
  const toggle=btn(actions,'',()=>move({hidden:!items[index].hidden}));toggle.id='decor-toggle';
  btn(actions,'Valmis',back,false,'buy').id='decor-done';
  ui(root,'small','Valitse esine ja napauta karttaa. Paina lopuksi Valmis ja Tallenna. Koristeryhmän pitää olla käytössä.');
  const reserved=[{x:0,y:21,w:13,d:3},{x:0,y:-22,w:5,d:4},{x:0,y:-15,w:2,d:2}];
  reserved.push(...hallBays,baseLift);
  const overlap=(a,b)=>abs(a.x-b.x)<(a.w+b.w)/2+.12&&abs(a.y-b.y)<(a.d+b.d)/2+.12;
  function move(change,duplicate=false){
    const o={...items[index],...change},r=hallRect(o);
    if(!o.hidden&&(abs(r.x)+r.w/2>31.5||abs(r.y)+r.d/2>23.5||
      (o.kind!==2&&(reserved.some(b=>overlap(r,b))||overlap(r,{x:player.x,y:player.y,w:1,d:1})))||
      items.some((other,i)=>(duplicate||i!==index)&&!other.hidden&&(other.kind===2)===(o.kind===2)&&overlap(r,hallRect(other))))){
      note.textContent='Paikka on varattu. Valitse vapaata tilaa.';return;
    }
    if(duplicate){
      if(items.length>=hallLimit){note.textContent='Hallin esineraja täynnä. Poista kopio ensin.';return}
      items.push(o);index=items.length-1;refreshList();
    }else Object.assign(items[index],change);
    draw();
  }
  function draw(){
    const current=items[index];clothes.hidden=current.kind!==4;
    clothes.value=current.suit||'custom';
    toggle.textContent=current.hidden?'Aseta esille':'Piilota';
    title.textContent='Sijoittelu · '+items.length+' / '+hallLimit;
    copy.textContent=copying?'Lopeta monistus':'Monista';
    copy.style.background=copying?'#126952':'';
    remove.hidden=index<23;
    note.textContent=copying?'Napauta karttaa jokaiselle uudelle kopiolle · '+labels[index]:labels[index]+(current.hidden?' · Piilossa · Valitse paikka':' · '+current.turn*90+'°');
    ctx.fillStyle='#102334';ctx.fillRect(0,0,768,576);
    function rect(b,color){
      ctx.fillStyle=color;ctx.fillRect(384+12*(b.x-b.w/2),288-12*(b.y+b.d/2),b.w*12,b.d*12);
    }
    reserved.forEach(r=>rect(r,'#344e62'));
    ctx.fillStyle='#fff';ctx.font='bold 20px Arial';ctx.textAlign='center';ctx.fillText('PELIT',384,43);
    ctx.fillText('OVI',384,558);
    for(const i of [...items.keys(),index]){
      const o=items[i],selected=i===index;
      if(o.hidden&&!selected)continue;
      ctx.globalAlpha=selected?1:o.kind===2?.32:.85;
      rect(hallRect(o),selected?'#ffcd58':['#f4a052','#52dda4','#9d83ff','#93cfff','#ff8fcc'][o.kind]);
      if(selected){
        ctx.save();ctx.translate(384+12*o.x,288-12*o.y);ctx.rotate(-o.turn*PI/2);
        ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(-14,-14,28,28);ctx.fillStyle='#fff';ctx.fillText('▼',0,33);ctx.restore();
      }
    }
    ctx.globalAlpha=1;rect({x:player.x,y:player.y,w:.85,d:.85},'#fff');
  }
  menu.onchange=()=>{index=Number(menu.value);copying=false;draw()};
  clothes.onchange=()=>{
    const look=book.look;
    move({suit:clothes.value,accessories:displayAccessories(look),worn:{...look.worn},dyes:{...look.dyes},jacket:book.jacket,hidden:false});
  };
  map.onclick=e=>{
    const b=map.getBoundingClientRect();
    move({x:Math.round(((e.clientX-b.left)/b.width*64-32)*2)/2,y:Math.round((24-(e.clientY-b.top)/b.height*48)*2)/2,hidden:false},copying);
  };
  draw();
}

const wallWorks=['Tyhjä','Katana · Punakuu','Katana · Jääterä','Taulu · Revontulet','Taulu · Kultahuiput','Taulu · Neonlahti','Valokyltti · Infinity','Taulu · Mäntysaari','Akvaario · Koralliriutta'];
function hallWalls(saved){
  const defaults=[3,1,5,6,2,7,4,8,4,7,2,6,5,1,3,0,4,1,2,3,5,6,7,1];
  return defaults.map((v,i)=>Number.isInteger(saved?.[i])&&wallWorks[saved[i]]?saved[i]:v);
}
function reefBackground(c){
  const rand=prng(928),water=c.createLinearGradient(0,0,0,512);
  water.addColorStop(0,'#31d8db');water.addColorStop(.24,'#087eaa');water.addColorStop(1,'#03132f');
  c.fillStyle=water;c.fillRect(0,0,960,512);
  for(let i=0;i<34;i++){
    const x=rand()*1120;
    c.fillStyle='#abffff10';c.beginPath();c.moveTo(x,0);c.lineTo(x+rand()*74,0);c.lineTo(x-265,485);c.lineTo(x-360,485);c.fill();
  }
  for(let i=0;i<460;i++){
    c.fillStyle='#c9ffff65';c.fillRect(rand()*960,rand()*490,rand()*3,2);
  }
  c.lineCap='round';
  for(let i=0;i<75;i++){
    const x=rand()*960,h=45+rand()*(abs(x-480)*.49+45);
    c.strokeStyle=['#084b62','#048883','#2fc79e','#04485d'][i%4];
    c.lineWidth=4+rand()*11;
    c.beginPath();c.moveTo(x,510);c.bezierCurveTo(x-48,480,x+42,480-h*.68,x-4,499-h);c.stroke();
  }
  function coral(x,y,len,a){
    const u=x+len*sin(a),v=y-len*cos(a);
    c.lineWidth=2+len*.17;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    if(len>10)for(const s of [-1,1])coral(u,v,len*.67,a+s*(.28+rand()*.45));
  }
  for(const x of [72,205,623,868,940]){
    c.strokeStyle=x%2?'#ff9576':'#f06180';coral(x,488,39+rand()*32,.1);
  }
  for(let i=0;i<400;i++){
    const x=rand()*960;c.fillStyle=['#0a1c35','#194461','#3a7191','#102e48'][i%4];
    c.beginPath();c.ellipse(x,481+rand()*39+sin(x*.024)*12,6+rand()*30,6+rand()*13,0,0,TAU);c.fill();
  }
}
function reefLife(c,t){
  for(let i=0;i<58;i++){
    const x=[162,504,817][i%3]+18*sin(i+t*2)+i%17,y=485-(i*83+t*(36+i%26))%500;
    c.beginPath();c.arc(x,y,2+i%6,0,TAU);c.lineWidth=1.5;c.strokeStyle='#d5ffffa6';c.stroke();
  }
  for(let i=0;i<14;i++){
    const a=i*2.39+t*(.16+.013*(i%6)),x=480+399*sin(a),y=81+(i*91)%309+20*sin(i+t*1.3);
    const color=['#ffae22','#7fffe5','#ff6942','#ffe76b','#79acff'][i%5];
    c.save();c.translate(x,y);c.scale((.42+i%5*.19)*(cos(a)<0?-1:1),.45+i%5*.18);
    c.fillStyle=color;c.beginPath();c.moveTo(-26,0);c.lineTo(-55,-20+6*sin(8*t+i));c.lineTo(-55,20+6*sin(8*t+i));c.fill();
    c.beginPath();c.ellipse(0,0,38,19+i%3*3,0,0,TAU);c.fill();
    c.save();c.clip();c.fillStyle=i%2?'#162951':'#fff6dc';
    for(const k of [-21,0])c.fillRect(k,-27,8,54);
    c.restore();c.beginPath();c.arc(23,-5,5,0,TAU);c.fillStyle='#06162b';c.fill();c.restore();
  }
}
function tickReef(){
  const tank=roomScene?.userData.reef;
  if(!tank||clock-tank.last<.05)return;
  tank.last=clock;tank.ctx.drawImage(tank.bg.canvas,0,0);reefLife(tank.ctx,clock);tank.map.needsUpdate=true;
}
function wallPainting(ctx,id){
  if(id===8){reefBackground(ctx);reefLife(ctx,0);return}
  const moon=id===1||id===2,city=id===5,night=id===3||id===7;
  const sky=ctx.createLinearGradient(0,0,0,512);
  sky.addColorStop(0,moon?'#080c18':night?'#08122e':city?'#291356':'#652b50');
  sky.addColorStop(.72,moon?'#242437':night?'#3caeaf':city?'#fd5989':'#ffb25d');
  sky.addColorStop(1,'#111b36');ctx.fillStyle=sky;ctx.fillRect(0,0,960,512);
  if(!id)return;
  function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
  if(id===6){
    ctx.shadowColor='#36fbe6';ctx.shadowBlur=30;ctx.strokeStyle='#72fff1';ctx.lineWidth=18;
    ctx.beginPath();for(let j=0;j<=180;j++)ctx.lineTo(480+320*sin(j*TAU/180),256+121*sin(j*TAU/90));
    ctx.stroke();ctx.shadowBlur=0;return;
  }
  if(moon){
    circle(480,256,180,id===1?'#ad273e':'#116792');
    for(let i=0;i<8;i++){ctx.strokeStyle='#eee3ae55';ctx.beginPath();ctx.arc(480,256,190+i*6,0,TAU);ctx.stroke()}
    return;
  }
  const rng=prng(130+id);
  for(let i=0;i<120;i++)circle(rng()*960,rng()*250,rng()*1.9,'#fff7db');
  if(id===3)for(let i=0;i<960;i+=3){
    const y=95+58*sin(i*.009)+i*.09;
    const glow=ctx.createLinearGradient(0,y-90,0,y+65);
    glow.addColorStop(0,'#83ffea00');glow.addColorStop(.8,'#6effcdc9');glow.addColorStop(1,'#84ffe400');
    ctx.fillStyle=glow;ctx.fillRect(i,y-90,3,155);
  }
  circle(id===7?300:640,190,id===4?110:67,'#ffecba');
  if(city){
    for(let x=0;x<960;x+=42){
      const y=120+rng()*210;
      ctx.fillStyle='#181738';ctx.fillRect(x,y,40,385-y);
      for(let j=y+10;j<375;j+=16)for(let k=5;k<36;k+=10)if(rng()>.5){
        ctx.fillStyle=rng()>.5?'#ffcb71':'#5eeaff';ctx.fillRect(x+k,j,5,8);
      }
    }
  }else for(let j=0;j<3;j++){
    ctx.fillStyle=['#54507b','#313559','#141f39'][j];ctx.beginPath();ctx.moveTo(0,390);
    for(let x=0;x<=1000;x+=50)ctx.lineTo(x,205+j*63+65*sin(x*.016+j*2)+rng()*48);
    ctx.lineTo(1000,390);ctx.fill();
  }
  ctx.fillStyle='#142844';ctx.fillRect(0,382,960,130);
  for(let i=0;i<300;i++){
    ctx.fillStyle=i%2?'#ffffff38':city?'#eb699d99':'#63d6ff66';
    ctx.fillRect(rng()*960,385+rng()*127,rng()*74,2);
  }
  if(id===7)for(let i=0;i<33;i++){
    const x=520+rng()*390,h=65+rng()*195;
    ctx.fillStyle='#071426';ctx.beginPath();ctx.moveTo(x,390-h);ctx.lineTo(x-33,410);ctx.lineTo(x+33,410);ctx.fill();
  }
}
function wallEditor(root,walls,back){
  root.replaceChildren();$('dialog').scrollTop=0;
  ui(root,'h2','Seinäkoristeet');
  const label=ui(root,'p');
  let slot=0;
  const grid=ui(root,'div');grid.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:5px';
  const buttons=walls.map((_,i)=>{
    const b=btn(grid,'',()=>{slot=i;draw()});b.id='wall-'+i;
    b.style.cssText='padding:4px;min-width:0;font-size:12px';
    const c=ui(b,'canvas');c.width=180;c.height=96;c.style.width='100%';
    ui(b,'div',['Vasen','Oikea','Oviseinä'][floor(i/8)]+' '+(1+i%8));return b;
  });
  const pick=ui(root,'select');pick.id='wall-art';pick.style.cssText='background:#233649;color:white;padding:10px;width:100%;margin:12px 0';
  wallWorks.forEach((v,i)=>ui(pick,'option',v).value=i);
  pick.onchange=()=>{walls[slot]=Number(pick.value);draw()};
  function draw(){
    label.textContent='Valitse seinäpaikka ja koriste. Sivuseinät alkavat ovelta.';
    buttons.forEach((b,i)=>{
      const ctx=b.firstChild.getContext('2d');ctx.save();ctx.scale(180/960,96/512);
      wallPainting(ctx,walls[i]);
      if([1,2].includes(walls[i])){ctx.font='220px serif';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText('⚔',480,340)}
      ctx.restore();b.style.outline=slot===i?'2px solid #ffd369':'none';
    });
    pick.value=walls[slot];
  }
  btn(root,'Valmis',back,false,'buy').id='wall-done';draw();
}
function mountWallArt(walls){
  walls.forEach((id,i)=>{
    if(!id)return;
    const frame=new T.Group(),side=i<8?-1:1;
    frame.name='wall-art-'+i;roomScene.add(frame);
    if(i<16){frame.position.set(side*31.8,3.3,21-6*(i%8));frame.rotation.y=-side*PI/2}
    else{frame.position.set([-25,-19,-13,-7,7,13,19,25][i-16],3.3,23.78);frame.rotation.y=PI}
    const panel=(parent,x,y,z,w,h,d,c)=>{
      const p=mesh(new T.BoxGeometry(w,h,d),new T.MeshPhongMaterial({color:col(c),shininess:85}),parent,false);
      p.position.set(x,y,z);return p;
    };
    panel(frame,0,0,0,5.08,2.85,.17,0x15141c);
    panel(frame,0,0,.1,4.96,2.73,.05,id===2?0x80eaff:0xe9b968);
    if(id===8){
      if(!roomScene.userData.reef){
        const bg=canvas(960,512),ctx=canvas(960,512);reefBackground(bg);
        const map=texture(ctx);map.generateMipmaps=false;map.minFilter=T.LinearFilter;
        roomScene.userData.reef={bg,ctx,map,last:-1};tickReef();
      }
      const tank=mesh(new T.PlaneGeometry(4.84,2.6),new T.MeshBasicMaterial({map:roomScene.userData.reef.map}),frame,false);
      tank.position.z=.14;tank.name='koralliriutta';
      for(const s of [-1,1]){
        panel(frame,0,s*1.33,.23,5,.099,.24,0x102937);
        panel(frame,s*2.46,0,.23,.09,2.66,.24,0x102937);
      }
      mesh(new T.BoxGeometry(4.82,.032,.05),new T.MeshBasicMaterial({color:0x91ffff}),frame,false).position.set(0,1.27,.31);
      return;
    }
    const ctx=canvas(960,512);wallPainting(ctx,id);
    mesh(new T.PlaneGeometry(4.84,2.6),new T.MeshBasicMaterial({map:texture(ctx)}),frame,false).position.z=.14;
    if(id>2)return;
    for(const s of [-1,1]){
      const sword=new T.Group();frame.add(sword);sword.rotation.z=s*.44;sword.position.z=.29+s*.062;
      const path=new T.QuadraticBezierCurve3(V(-1.07,0,0),V(.7,-.14,0),V(2.07,.15,0));
      for(const k of [0,1]){
        const blade=mesh(new T.TubeGeometry(path,30,k?.018:.059,6,false),new T.MeshBasicMaterial({color:k?0xffffff:0x9cadc5}),sword,false);
        blade.position.set(0,k*.041,k*.04);
      }
      panel(sword,-1.1,0,0,.09,.43,.13,0xecc563);
      panel(sword,-1.64,0,0,1,.115,.115,id===1?0x8e142d:0x2068a1);
      for(let k=0;k<8;k++)panel(sword,-2.06+k*.12,0,.062,.07,.07,.015,0xffdb94).rotation.z=PI/4;
      panel(sword,-2.14,0,0,.08,.14,.14,0xecc563);
    }
  });
}

function royalHall(box,accent){
  const gold=0xe7b455,rng=prng(3321);
  const c=canvas(1024);
  c.fillStyle='#19212e';c.fillRect(0,0,1024,1024);
  for(let i=0;i<65;i++){
    let x=rng()*1400-200,y=0;
    c.beginPath();c.moveTo(x,y);
    for(let k=0;k<110;k++){
      x+=6*sin(k*.15+i)+rng()*28-9;y+=10;c.lineTo(x,y);
    }
    c.strokeStyle='#b9ccdf09';c.lineWidth=28;c.stroke();
    c.strokeStyle=i%6?'#cad9ff30':'#f8cb7d80';c.lineWidth=1+rng()*2;c.stroke();
  }
  c.strokeStyle='#a5814f';c.lineWidth=3;
  for(let x=0;x<1024;x+=512)for(let y=0;y<1024;y+=512)c.strokeRect(x,y,512,512);
  const marble=texture(c,true);marble.repeat.set(8,6);
  const floorMesh=mesh(new T.PlaneGeometry(64,48),new T.MeshPhongMaterial({map:marble,shininess:45,specular:0x575258}),roomScene,false);
  floorMesh.rotation.x=-PI/2;floorMesh.position.y=.006;floorMesh.name='royal-marble';
  const rug=canvas(512,1024);
  const g=rug.createLinearGradient(0,0,512,0);
  g.addColorStop(0,'#460a20');g.addColorStop(.5,'#9b1839');g.addColorStop(1,'#460a20');
  rug.fillStyle=g;rug.fillRect(0,0,512,1024);
  for(const x of [9,40,472,503]){
    rug.fillStyle='#f0c879';rug.fillRect(x,0,3,1024);
  }
  for(const x of [26,487])for(let y=0;y<=1024;y+=32){
    rug.save();rug.translate(x,y);rug.rotate(PI/4);rug.fillRect(-6,-6,12,12);rug.restore();
  }
  rug.textAlign='center';rug.fillStyle='#e2b864';rug.font='bold 220px Georgia';rug.fillText('∞',256,580);
  rug.strokeStyle='#c89c59';rug.lineWidth=3;
  for(let i=0;i<2;i++){rug.beginPath();rug.arc(256,510,147+i*10,0,TAU);rug.stroke()}
  const carpet=texture(rug,true);carpet.repeat.y=5;
  const runner=mesh(new T.PlaneGeometry(4.5,44),new T.MeshBasicMaterial({map:carpet}),roomScene,false);
  runner.position.y=.019;runner.rotation.x=-PI/2;
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const x=s*(4+i*6);
      for(const t of [-1,1]){
        box(x,3.8,t*23.4,.15,7.6,.15,gold);
        for(const y of [.6,6.6])box(x,y,t*23.42,.84,.23,.7,gold);
      }
    }
    for(let j=-3;j<=3;j++)box(s*31.8,3.6,j*6,.2,7.2,.15,gold);
    for(const t of [-1,1])box(s*2.35,.022,0,.045,.02,44,t<0?gold:accent,false,true).position.x+=t*.08;
  }
  const brass=new T.MeshPhongMaterial({color:col(gold),specular:0xffe6aa,shininess:80});
  const jewels=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshPhongMaterial({color:0xffffff,emissive:0x967447,flatShading:true,shininess:120}),5*3*24);
  let count=0;const part=new T.Object3D();
  for(const z of [-18,-9,0,9,18]){
    box(0,7.45,z,.09,1,.09,gold);
    for(let n=0;n<3;n++){
      const r=1.95-n*.6,h=7.04-n*.47;
      const ring=mesh(new T.TorusGeometry(r,.082,8,48),brass,roomScene,false);
      ring.rotation.x=PI/2;ring.position.set(0,h,z);
      for(let j=0;j<24;j++){
        const a=j*TAU/24;
        part.position.set(r*cos(a),h-.29,z+r*sin(a));part.scale.set(.11,j%2?.28:.45,.11);
        part.updateMatrix();jewels.setMatrixAt(count++,part.matrix);
      }
    }
  }
  roomScene.add(jewels);
  // One suspended light and one brass rim per parking space, batched across all bays.
  for(const rim of [false,true]){
    const rings=new T.InstancedMesh(new T.TorusGeometry(1,rim?.026:.048,6,48),
      rim?brass:new T.MeshBasicMaterial({color:0xffe6b9}),20);
    const mount=new T.Object3D();mount.rotation.x=PI/2;
    mount.scale.set(rim?2.77:2.55,rim?1.54:1.35,1);
    let i=0;
    for(const {x,y} of hallBays){
      mount.position.set(x,7.23,-y);mount.updateMatrix();rings.setMatrixAt(i++,mount.matrix);
    }
    roomScene.add(rings);
  }
}

// The garage and hall share the same ramp. Switch coordinate frames on its flat landing.
function rampHeight(y){return clamp((-y-27)/12,0,1)*4}
function rampBlocked(x,y,r){
  const gate=roomScene.userData.gate;
  if(y< -42.1||abs(x)>1.76-r)return true;
  return abs(y+24)<r+.13&&abs(x)+r>1.82*(gate?.open||0);
}
function setHallDoor(value){
  const g=roomScene.userData.gate;
  g.open=value;
  g.leaves.forEach((leaf,i)=>leaf.position.x=(i?1:-1)*(.9+value*1.82));
}
function buildRamp(box,door){
  const top=!door.bunker,dx=top?-3:0,dy=top?46.5:0,dz=top?-4:0;
  const royal=door.bay.deed.luxury!==false;
  const steel=royal?0x180f1c:0x202c40,gold=0xf5c274,ice=royal?hallThemes[door.bay.deed.theme??1][1]:0x67ffed;
  if(royal){
    const c=canvas(512,1024),g=c.createLinearGradient(0,0,512,0);
    for(const [p,v] of [[0,'#170f1b'],[.46,'#602339'],[1,'#190f1c']])g.addColorStop(p,v);
    c.fillStyle=g;c.fillRect(0,0,512,1024);
    c.strokeStyle='#eec484';c.lineWidth=5;
    for(const d of [16,30])c.strokeRect(d,d,512-d*2,1024-d*2);
    for(const dir of [-1,1])for(let i=-5;i<=5;i++){
      c.beginPath();c.moveTo(256+i*39,512+dir*465);c.lineTo(256+i*10,512+dir*106);c.stroke();
    }
    c.beginPath();c.arc(256,512,106,0,TAU);c.stroke();
    c.textAlign='center';c.fillStyle='#ffdf95';c.font='bold 166px Georgia';c.fillText('∞',256,565);
    const art=new T.MeshBasicMaterial({map:texture(c)});
    for(const s of [-1,1]){
      const plaque=mesh(new T.PlaneGeometry(1.49,3.35),art,roomScene,false);
      plaque.position.set(dx+s*1.736,dz+1.93,-dy+25.67);plaque.rotation.y=-s*PI/2;
    }
  }
  function slab(x,h,y,w,b,d,color,lit=false,slope=0){
    const o=box(x+dx,h+dz,y+dy,w,b,d,color,false,lit);
    o.rotation.x=-slope;return o;
  }
  for(const [a,b] of [[-42,-39],[-39,-27],[-27,-24]]){
    const h=(rampHeight(a)+rampHeight(b))/2,y=(a+b)/2;
    const rise=rampHeight(a)-rampHeight(b),len=hypot(b-a,rise),angle=atan2(rise,b-a);
    slab(0,h-.09,y,3.8,.18,len+.02,royal?0x27202a:0x354153,false,angle);
    slab(0,h+3.99,y,3.8,.15,len+.1,steel,false,angle);
    for(const s of [-1,1]){
      slab(s*1.87,h+1.96,y,.14,4.7,len+1.45,steel,false,angle);
      for(const z of [.22,2.96])slab(s*1.78,h+z,y,.05,.058,len+.03,z<1?gold:ice,true,angle);
      slab(s*1.49,h+.012,y,.07,.02,len,gold,true,angle);
    }
  }
  for(let j=0;j<9;j++){
    const y=-41+j*2,h=rampHeight(y);
    slab(0,h+3.65,y,3.48,.06,.12,0xffedc4,true);
    for(const s of [-1,1])slab(s*1.77,h+1.63,y,.06,2.18,.13,royal?gold:0x465269);
    if(j%2===0)for(const s of [-1,1]){
      const mark=slab(s*.23,h+.027,y,.56,.018,.095,ice,true,y> -39&&y< -27?atan2(1,3):0);
      mark.rotation.order='XYZ';mark.rotation.y=-s*.51;
    }
  }
  if(!top)slab(0,5.7,-42.25,3.8,4.4,.15,steel);
  const gate=roomScene.userData.gate={open:0,leaves:[]};
  for(const s of [-1,1]){
    const leaf=new T.Group();roomScene.add(leaf);gate.leaves.push(leaf);
    const panel=(x,h,w,b,d,color,lit=false)=>{
      const o=box(x,h,0,w,b,d,color,false,lit);leaf.add(o);
    };
    leaf.position.set(dx+s*.9,dz,-dy+24);
    panel(0,1.98,1.8,3.96,.14,0x263244);
    panel(0,1.95,1.57,3.58,.16,royal?0x46152c:0x101727);
    if(royal)for(const k of [-1,1]){
      panel(k*.725,1.96,.032,3.32,.19,gold,true);
      panel(0,1.96+k*1.56,1.37,.024,.19,gold,true);
    }
    panel(-s*.82,1.98,.065,3.9,.2,ice,true);
    for(const k of [-1,1])panel(0,1.96+k*1.67,1.55,.055,.19,gold,true);
    for(let i=0;i<3;i++)panel(-s*(.24+i*.18),1.93,.085,.54-i*.13,.2,gold,true);
  }
  slab(0,3.94,-24,3.65,.12,.27,gold,true);
}
function stepRamp(dt){
  const gate=roomScene.userData.gate;
  if(!gate)return false;
  const down=!room.bunker;
  if(room.rampRide)return false;
  if(!down){
    const near=abs(player.y+24)<3.15&&abs(player.x)<2.6;
    setHallDoor(clamp(gate.open+(near?1:-1)*dt*1.65,0,1));
  }
  if(down?player.y<4.2||abs(player.x+3)>1.42:player.y> -42)return false;
  const held={...keys},yaw=cam.yaw,vx=player.vx,vy=player.vyPlanar;
  const pos={x:player.x+(down?3:-3),y:down?-41.85:4.05,heading:player.heading};
  const door={...room,bunker:down,name:down?'Jättihalli':'Autotalli'};
  roomScene.remove(player.group);disposeGroup(roomScene);interior(door,pos);
  Object.assign(keys,held);Object.assign(player,{vx,vyPlanar:vy});
  cam.yaw=yaw;cam.reach=null;lastMap=-1;updateCamera(0);
  return true;
}
function startDriveRamp(bay,slot=-1){
  const {p,plan,deed}=bay,out=slot>=0,slots=deed.hangar??=[];
  if(book.work||inCustody())return toast('Päätä keikka ennen ajoa.');
  const c=player.inCar;
  if(!out){
    if(!c?.owned)return toast('Aja paikalle omalla autolla tai moottoripyörällä.');
    if(abs(c.speed)>1)return toast('Pysäytä ajoneuvo ensin.');
    slot=Array.from({length:20},(_,i)=>i).find(i=>!slots[i]);
    if(slot===undefined)return toast('Jättihalli on täynnä.');
  }
  const id=out?slots[slot]:c.rideId;
  if(!out&&!garageReady(c,()=>startDriveRamp(bay)))return;
  const kind=garageKind(id);
  if(!kind)return;
  const exit=out&&[3.2,4,5,6].map(d=>lotPoint(p,plan.w*.305,plan.d/2+d))
    .find(q=>!hull(q.x,q.y,p.angle,kind==='bike',trailModel(id))&&!cars.some(o=>dist(o,q)<4.8)&&!peds.some(o=>dist(o,q)<2.6));
  if(out&&!exit)return toast('Ajotie on tukossa. Vapauta piha ensin.');
  if(out){roomScene.remove(player.group);disposeGroup(roomScene)}
  else{
    slots[slot]=id;
    stopSkid(c);cars.splice(cars.indexOf(c),1);disposeGroup(c.g);player.inCar=null;
  }
  const heading=out?PI:0,y=out?-19:-39.5;
  interior({...garageDoor(p),bunker:true,name:'Ajoluiska',rampRide:{out,slot,id,exit}},{x:0,y,heading});
  const car=(kind==='bike'?motorcycle:vehicle)(0,y,heading,'player',property.collection[id],true);
  fitRide(car,allRides.find(m=>m.id===id));applyFinish(car,property.finishes[id]||0);
  applyCarStyle(car,property.styles[id]);
  car.owned=true;car.rideId=id;roomScene.add(car.g);
  player.inCar=car;player.group.visible=false;cam.orbit=0;cam.yaw=heading;cam.reach=null;
  placeCar(car,0);updateCamera(0);
}
function driveRamp(dt){
  const {out,id,exit,slot}=room.rampRide,c=player.inCar,p=room.bay.p;
  const dir=out?-1:1;
  c.speed=mix(c.speed,!keys.Space&&driveAxis()>0?5.5*infinityMove():0,damp(keys.Space?22:5,dt));
  const gap=abs(c.y+24);
  const open=clamp(roomScene.userData.gate.open+(gap<6.5?1:-1)*dt*2,0,1);
  setHallDoor(open);
  if(gap<2.8&&open<.85)c.speed=0;
  c.y+=dir*c.speed*dt;player.y=c.y;
  if(out?c.y> -39.5:c.y< -19)return;
  player.inCar=null;player.group.visible=true;stopMotion();
  if(out){
    leaveRoom(false);
    const ride=ownedRide(garageKind(id),exit.x,exit.y,p.angle,'player',id);
    Object.assign(player,exit,{heading:p.angle,inCar:ride});cam.yaw=p.angle;
    placeCar(ride,0);updateCamera(0);saveGame();toast(ride.kind==='bike'?'Moottoripyörä pihalla':'Auto pihalla');
  }else{
    const door={...room,rampRide:null,name:'Jättihalli'};
    roomScene.remove(player.group);disposeGroup(roomScene);
    interior(door,{x:0,y:-20,heading:0});
    toast('Pysäköity · '+hallName(slot)+' · B valitse ajoneuvo');
  }
}
