// The wallet, homes, garage and current ride live in the same versioned save.
const modelsForSale = {
  bike: { title: 'Moottoripyörä', price: 420, paint: 0xe54626 },
  car: { title: 'Henkilöauto', price: 850, paint: 0x1680ce },
};
const housePrice = 650;
const crowbarPrice = 75;
let property = { finishes:{},collection:{},activeRide:{}, homes: [], plots: [], driftKit: {}, vehicles: {}, wear: {}, crowbar: false };
const validPaint = (p) => Number.isInteger(p) && p >= 0 && p <= 0xffffff;
function restoreProperty(saved) {
  property = { homes: [], driftKit: {}, vehicles: {}, wear: {}, crowbar: saved?.crowbar === true };
  if (Array.isArray(saved?.homes))
    property.homes = saved.homes.filter(
      (h) =>
        h &&
        Number.isFinite(h.lat) &&
        Number.isFinite(h.lon) &&
        Number.isSafeInteger(h.id) &&
        typeof h.city === 'string' &&
        typeof h.street === 'string',
    );

  for (const kind of Object.keys(modelsForSale)) {
    const paint = saved?.vehicles?.[kind];
    if (validPaint(paint)) {
      property.vehicles[kind] = paint;
      property.driftKit[kind] = saved?.driftKit?.[kind] === true;
      property.wear[kind] = newRideCondition();
    }
  }
  restoreFleet(saved);
  property.styles={};
  for(const id of Object.keys(property.collection)){
    const style=saved?.styles?.[id];
    if(ownsModel(id,'car')&&style)property.styles[id]=cleanCarStyle(style);
  }
  property.streetParking={};
  for(const [id,p] of Object.entries(saved?.streetParking||{})){
    if(p&&ownsModel(id,p.kind)&&[p.x,p.y,p.lat,p.lon,p.heading].every(Number.isFinite)&&max(abs(p.x),abs(p.y))<=502)
      property.streetParking[id]={x:p.x,y:p.y,lat:p.lat,lon:p.lon,heading:p.heading,kind:p.kind};
  }
  restorePlots(saved?.plots);
  for (const d of property.plots) if (!Object.hasOwn(property.vehicles,d.parked)) d.parked=null;
}
function ownsHome(b) {
  return !!b && property.homes.some((h) => h.lat === world.lat && h.lon === world.lon && h.id === b.id);
}
function visitHome(h) {
  if (inCustody()) return lockedNotice();
  if (player.wanted) return shopNote('Kotimatka onnistuu vasta kun etsintä päättyy.');
  if (!permitTravel()) return shopNote('Kotimatka peruttu.');
  const town = [world, ...presets, read(SLOT + '.map')].find((m) => m && m.lat === h.lat && m.lon === h.lon);
  if (!town) return shopNote('Hae ensin kotikaupunkisi Matkusta-valikosta.');
  if (town !== world) {
    try {
      mount(town);
    } catch {
      return shopNote('Kotikaupunki ei latautunut.');
    }
  }
  const d = doors.find((d) => d.b.id === h.id && !d.bank);
  if (!d) return shopNote('Sisäänkäyntiä ei löytynyt.');
  if (book.work) stopWork('Työ keskeytetty');
  if (room) leaveRoom();
  if (player.inCar) {
    const c = player.inCar;
    c.speed = c.steer = c.roll = 0;
    c.ctrl = 'parked';
    player.inCar = null;
  }
  guide = null;
  book.pin = null;
  interior(d);
  lastMap = -1;
  resume();
  toast('Tervetuloa kotiin');
}
function buyCrowbar() {
  if (property.crowbar || player.money < crowbarPrice) return;
  player.money -= crowbarPrice;
  property.crowbar = true;
  const saved = saveGame();
  showOffers(
    saved ? 'Sorkkarauta ostettu. Sulje kauppa painamalla K.' : 'Sorkkarauta ostettu, mutta tallennus estyi.',
  );
}
function buyHouse() {
  if (!room || room.market || room.bank || room.civic || ownsHome(room.b) || player.money < housePrice)
    return;
  property.homes.push({ lat: world.lat, lon: world.lon, city: world.name, street: room.name, id: room.b.id });
  player.money -= housePrice;
  guide = null;
  lastMap = -1;
  saveGame();
  showOffers('Talo ostettu · ' + room.name);
}
function activeId(kind){
  return property.activeRide[kind]||'base-'+kind;
}
function ownsModel(id,kind){
  return ['car','bike'].includes(kind)&&Object.hasOwn(property.collection,id)&&
    (id==='base-'+kind||allRides.some(m=>m.id===id&&m.kind===kind));
}
function selectOwned(c){
  if(!c.rideId)return;
  property.activeRide[c.kind]=c.rideId;
  property.vehicles[c.kind]=property.collection[c.rideId];
}
function parkedTitle(d){
  return (allRides.find(m=>m.id===d.parkedId)||modelsForSale[d.parked])?.title;
}
function rememberParking(){
  const spots=property.streetParking??={};
  for(const [id,p] of Object.entries(spots))if(p.lat===world.lat&&p.lon===world.lon)delete spots[id];
  for(const c of cars)if(c.rideId&&c.owned){
    delete spots[c.rideId];
    if(c.ctrl==='parked')spots[c.rideId]={lat:world.lat,lon:world.lon,x:c.x,y:c.y,heading:c.heading,kind:c.kind};
  }
}
function restoreParking(){
  for(const [id,p] of Object.entries(property.streetParking||{})){
    if(world.lat!==p.lat||world.lon!==p.lon||cars.some(c=>c.rideId===id||dist(c,p)<4.8)||
       property.plots.some(d=>d.parkedId===id||d.hangar?.includes(id))||hull(p.x,p.y,p.heading,p.kind==='bike',trailModel(id))||
       lakeDepth(p.x,p.y)>.82||intersectsCar(p,player.x,player.y,.3))continue;
    ownedRide(p.kind,p.x,p.y,p.heading,'parked',id);
  }
}
function ownedRide(kind, x, y, a, ctrl,id=activeId(kind)) {
  const paint = property.collection[id]??property.vehicles[kind];
  const c = kind === 'bike' ? motorcycle(x, y, a, ctrl, paint) : vehicle(x, y, a, ctrl, paint);
  c.rideId=id;
  for (const d of property.plots){
    if(d.parkedId===id)d.parked=d.parkedId=null;
    const slot=d.hangar?.indexOf(id)??-1;
    if(slot>=0)d.hangar[slot]=null;
  }
  fitRide(c,allRides.find(m=>m.id===id));
  applyFinish(c,property.finishes[id]||0);
  applyCarStyle(c,property.styles[id]);
  if(ctrl==='player')selectOwned(c);
  c.owned = true;
  c.kind = kind;
  return c;
}
function repaint(kind, paint) {
  if (!validPaint(paint) || !Object.hasOwn(property.vehicles, kind)) return;
  property.vehicles[kind] = paint;
  property.finishes[property.activeRide[kind]||'base-'+kind]=0;
  property.collection[property.activeRide[kind]||'base-'+kind]=paint;
  for (const c of cars)
    if (c.rideId===activeId(kind) && c.owned) {
      c.paint = paint;
      applyFinish(c,0);
      for (const panel of c.panels) panel.material.color.copy(col(paint));
    }
  saveGame();
}
function parkingSpot(kind,id=activeId(kind)) {
  const bike = kind === 'bike';
  const model=urbanRides.find(m=>m.id===id)||trailModel(id);
  for (let r of [2.4, 3.35, 4, 5.7, 7.5, 10, 14])
    for (let i = 0; i < 16; i++) {
      const a = cam.yaw + (i * PI) / 8;
      const x = player.x + r * sin(a),
        y = player.y + r * cos(a);
      for (const heading of [cam.yaw + PI / 2, cam.yaw, a + PI / 2]) {
        const test = { x, y, heading, kind,model };
        if(model?.lightRide&&hull(x+.65*sin(heading),y+.65*cos(heading),heading,true,model))continue;
        if (lakeDepth(x,y)>.05 || intersectsCar(test, player.x, player.y, 0.65) || hull(x, y, heading, bike,test.model)) continue;
        if (cars.some((c) => c.rideId!==id && dist(c, test) < (bike ? 3.7 : 4.95))) continue;
        if (peds.some((p) => intersectsCar(test, p.x, p.y, 0.5))) continue;
        if (doors.some((d) => intersectsCar(test, d.x, d.y, 0.65))) continue;
        if (!clearReach(test, r + 0.01)) continue;
        return test;
      }
    }
}
function summon(kind,modelId,paint,finish=0) {
  if (room || player.inCar || !Object.hasOwn(property.vehicles, kind)) return shopNote('Siirry ulos jalan.');
  const id=modelId||activeId(kind);
  if(!ownsModel(id,kind))return shopNote('Ajoneuvo ei ole omistuksessasi.');
  const spot = parkingSpot(kind,id);
  if (!spot) return shopNote('Ei vapaata tilaa. Siirry lähemmäs katua ja kutsu uudelleen.');
  if(modelId&&Object.hasOwn(property.collection,modelId)){
    property.finishes[modelId]=finish;
    property.activeRide[kind]=modelId;
    property.vehicles[kind]=property.collection[modelId]=paint;
  }
  const old = cars.find((c) => c.owned && c.rideId===id);
  if (old) {
    cars.splice(cars.indexOf(old), 1);
    disposeGroup(old.g);
  }
  const c = ownedRide(kind, spot.x, spot.y, spot.heading, 'parked');
  for (const other of cars) other.preferred = other === c;
  cam.yaw = atan2(c.x - player.x, c.y - player.y);
  cam.reach = null;
  if (!book.work) guide = null;
  lastMap = -1;
  saveGame();
  resume();
  toast((c.model||modelsForSale[kind]).title + ' · ' + Math.round(dist(c, player)) + ' m · E kyytiin');
}
function buyRide(kind, paint) {
  const m = modelsForSale[kind];
  if (Object.hasOwn(property.vehicles, kind) || player.money < m.price || !validPaint(paint)) return;
  player.money -= m.price;
  property.collection['base-'+kind]=paint;
  property.vehicles[kind] = paint;
  property.wear[kind] = newRideCondition();
  saveGame();
  showOffers(m.title + ' ostettu. Kutsu se ulkona jalan.');
}
function shopNote(s) {
  $('shopmsg').textContent = s;
}
function palaceLink(root,id){
  const palace=vipMode && property.homes.find(h=>h.id===palaceId);
  const palaceButton=btn(root,'◆ VIP-kartano Infinity · Kultala 04 · 0 € · '+(palace?'Mene kotiin':'Avaa VIP-koodilla'),()=>{
    if(palace)return visitHome(palace);
    disposeCatalogue();
    openMenu(false);
    const settings=$('vip-settings');
    settings.open=true;
    settings.scrollIntoView({block:'center'});
    $('vip-code').focus();
  });
  palaceButton.id=id;
  palaceButton.style.cssText='display:block;width:100%;margin:8px 0 14px;padding:14px;background:#281a41;color:#ffdd85;border:2px solid #e4b75e;border-radius:12px;font-weight:bold';
  return palaceButton;
}
function showOffers(message = '') {
  disposeCatalogue();
  $('dialog').classList.remove('reading');
  $('dialog').scrollTop = 0;
  $('balance').textContent = 'Saldo  ' + player.money.toLocaleString('fi-FI') + ' €';
  shopNote(message);
  const root = $('offers');
  root.replaceChildren();
  function el(parent, tag, text = '', cls = '') {
    const n = document.createElement(tag);
    n.textContent = text;
    n.className = cls;
    parent.append(n);
    return n;
  }
  function button(parent, text, cb, cls = '', disabled = false) {
    const b = el(parent, 'button', text, cls);
    b.onclick = cb;
    b.disabled = disabled;
    return b;
  }
  function article(name, price) {
    const card = el(root, 'article'),
      header = el(card, 'header');
    el(header, 'strong', name);
    el(header, 'span', price);
    return card;
  }
  button(root,'Ajoneuvokauppa · Tie, vesi ja ilma',fleetShop,'buy').id='fleet-shop';
  button(root,'◆ VIP · Kulta ja timantit',()=>fleetShop('VIP'),'buy').id='vip-shop';
  const palaceButton=palaceLink(root,'vip-home');
  root.prepend(palaceButton);
  const count=Object.keys(property.collection).filter(id=>ownsModel(id,'car')).length;
  if(count)button(root,'Omat autot · '+count,()=>fleetShop(true),'buy').id='my-cars';
  button(root,'Esinekauppa · 102 käyttöesinettä',()=>{resume();openInventory('Esineet')},'buy').id='tool-shop';
  button(root, 'Lähikauppa · Ruoka ja eväät', marketPage, 'buy').id = 'grocery';
  button(root,'Vaatekauppa · Sovita ja osta',()=>{resume();openFitting(true)},'buy').id='clothes-shop';
  button(root,'Lemmikkikauppa · Koira, kissa ja kani',()=>petShop(),'buy').id='pet-shop';

  button(root,'Pihapuoti · Kalusteet, leikit ja kasvit',yardShop,'buy').id='yard-shop';
  if (homeNow()) studioCard(article);
  const areas = level.userData.lots;
  const plots = article(
    'Tontit ja talot',
    areas.length ? world.name + ' · ' + areas.filter((p) => lotDeed(p)).length + '/' + areas.length : 'Kaupunkikohteet',
  );
  palaceLink(plots,'vip-property');
  if (areas.length) {
    el(plots, 'p', 'Osta tontti alkaen 120 € ja valitse 66 talomallista. Luksus · kuusi nelikerroksista jättikartanoa, joissa on autotalli ja valmis striimaamo.');
    button(plots, 'Selaa tontteja ja taloja', plotShop, 'buy').id = 'lot-shop';
  } else el(plots, 'p', 'Tontteja voi ostaa kaikissa 31 kaupungissa.');
  const gear = article('Sorkkarauta', property.crowbar ? '✓ Omistuksessa' : crowbarPrice + ' €');
  gear.id = 'crowbar';
  if (!property.crowbar) {
    el(gear, 'p', 'Tarvitaan pankin ja käteisautomaatin ryöstöön. Yksi ostos riittää.');
    const missing = crowbarPrice - player.money;
    button(
      gear,
      missing > 0 ? 'Puuttuu ' + missing + ' €' : 'Osta sorkkarauta',
      buyCrowbar,
      'buy',
      missing > 0,
    ).id = 'buy-crowbar';
  }
  const home = article(
    'Oma koti',
    room && ownsHome(room.b)
      ? 'Omistuksessa'
      : property.homes.length && (!room || room.market || room.bank || room.civic)
        ? 'Omia koteja · ' + property.homes.length
        : housePrice + ' €',
  );
  if (room && !room.market && !room.bank && !room.civic && !ownsHome(room.b)) {
    el(home, 'p', room.name + ' · ' + world.name);
    button(
      home,
      player.money >= housePrice ? 'Osta tämä talo' : 'Puuttuu ' + (housePrice - player.money) + ' €',
      buyHouse,
      'buy',
      player.money < housePrice,
    ).id = 'buy-home';
  } else if ((!room || room.market || room.bank || room.civic) && !property.homes.length)
    el(home, 'p', 'Mene tavalliseen taloon (F) ja avaa tämä valikko ostaaksesi sen.');
  if (property.homes.length) {
    const list = el(home, 'div', '', 'offer');
    for (const h of property.homes
      .slice()
      .sort((a, b) => Number(nickKey(b) === book.primary) - Number(nickKey(a) === book.primary)))
      button(
        list,
        (nickKey(h) === book.primary ? '★ ' : '') + 'Kotiin · ' + h.city + ' / ' + homeLabel(h),
        () => visitHome(h),
        'visit',
        !!room && room.b.id === h.id && world.lat === h.lat && world.lon === h.lon,
      );
  }
  if (!homeNow()) studioCard(article);
  for (const [kind, m] of Object.entries(modelsForSale)) {
    const owned = Object.hasOwn(property.vehicles, kind);
    const card = article(allRides.find(x=>x.id===property.activeRide[kind])?.title||m.title, owned ? 'Omistuksessa' : m.price + ' €');
    const line = el(card, 'div', '', 'paintrow');
    const colors = [
      [0xe54626, 'Punainen'],
      [0xffac20, 'Keltainen'],
      [0x1680ce, 'Sininen'],
      [0x12876a, 'Vihreä'],
      [0xb253ee, 'Violetti'],
      [0xecebe0, 'Valkoinen'],
      [0x222934, 'Musta'],
    ];
    let selected = owned ? property.vehicles[kind] : m.paint;
    const swatches = [],
      hex = (p) => '#' + p.toString(16).padStart(6, '0');
    function preview(p) {
      selected = p;
      custom.value = hex(p);
      swatches.forEach((b, i) => b.setAttribute('aria-pressed', String(colors[i][0] === p)));
      if (owned && p !== property.vehicles[kind]) repaint(kind, p);
    }
    for (const [paint, name] of colors) {
      const b = button(line, '', () => preview(paint), 'swatch');
      b.title = name;
      b.setAttribute('aria-label', m.title + ' · ' + name);
      b.style.background = hex(paint);
      swatches.push(b);
    }
    const custom = el(line, 'input');
    custom.type = 'color';
    custom.title = 'Valitse oma väri';
    custom.setAttribute('aria-label', m.title + ' · oma väri');
    custom.oninput = () => preview(parseInt(custom.value.slice(1), 16));
    preview(selected);
    if (!owned) {
      button(
        card,
        player.money >= m.price
          ? 'Osta ' + m.title.toLowerCase()
          : 'Puuttuu ' + (m.price - player.money) + ' €',
        () => buyRide(kind, selected),
        'buy',
        player.money < m.price,
      ).id = 'buy-' + kind;
    } else {
      el(card, 'p', 'Kestää kolarit · Ei korjauskuluja');
      const bay = property.plots.find(d=>d.parkedId===activeId(kind));
      if (bay) el(card,'p','Tallissa · '+property.homes.find(h=>nickKey(h)===nickKey(bay))?.street);
      driftSwitch(card, kind);
      el(card, 'p', 'Shift + A/D vauhdissa · Pidempi luisto, vähemmän vauhtihäviötä. Vapauta Shift oikaistaksesi.');
      const noRide = room || player.inCar;
      button(card, noRide ? 'Kutsu ulkona jalan' : 'Kutsu viereen', () => summon(kind), 'buy', !!noRide).id =
        'summon-' + kind;
    }
  }
}
function driftSwitch(parent, kind) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'buy';
  b.dataset.drift = kind;
  function refresh() {
    const on = !!property.driftKit[kind];
    b.textContent = 'Drift-viritys · ' + (on ? 'Päällä ✓' : 'Pois');
    b.setAttribute('aria-pressed', String(on));
  }
  b.onclick = () => {
    if (!Object.hasOwn(property.vehicles, kind)) return;
    property.driftKit[kind] = !property.driftKit[kind];
    refresh();
    if (!saveGame()) toast('Viritys vaihtui, mutta tallennus estyi.');
  };
  refresh();
  parent.appendChild(b);
}
function openShop() {
  $('shop').querySelector('h1').textContent='Kauppa, koti ja talli';
  if (inCustody()) return lockedNotice();
  if (!ready || paused) return;
  if (player.robbing) return toast('Keskeytä toiminto liikkumalla ensin');
  openMenu(false);
  $('guide').hidden = true;
  $('shop').hidden = false;
  $('dialog').scrollTop = 0;
  showOffers();
}
$('garage').onclick = openShop;
$('route').onclick = guideNext;

function cleanCarStyle(s){
  const out={};
  if(validPrint(s.print))out.print=s.print;
  for(const key of ['rim','rubber','door','stripe','light'])if(validPaint(s[key]))out[key]=s[key];
  out.coats={};
  for(const key of ['rim','rubber','door','stripe','light']){
    const n=s.coats?.[key];
    if(out[key]!=null&&Number.isInteger(n)&&n>0&&n<finishes.length)out.coats[key]=n;
  }
  out.spokes=[5,8,12].includes(s.spokes)?s.spokes:5;
  out.sidewall=['white','sport'].includes(s.sidewall)?s.sidewall:'plain';
  return out;
}
function applyCarStyle(c,s){
  if(!s||c.kind!=='car')return;
  const part=(parent,g,color,x,y,z,lit=false)=>{
    const key=typeof color==='string'?color:null;
    const coat=key&&s.coats?.[key];
    if(key)color=s[key];
    const mat=lit&&!coat?new T.MeshBasicMaterial({color:col(color)}):new T.MeshPhongMaterial({color:col(color),shininess:85});
    const o=mesh(g,mat,parent,false);
    if(coat){
      applyFinish({panels:[o],paint:color},coat);
      if(lit)mat.emissive.copy(col(finishes[coat][2])).multiplyScalar(.48);
    }
    o.position.set(x,y,z);o.name='garage-style';return o;
  };
  const box=(...v)=>new T.BoxGeometry(...v);
  for(const hub of c.tires){
    const side=Math.sign(hub.position.x);
    if(s.rubber!=null)applyFinish({panels:[hub.children[0]],paint:s.rubber},s.coats?.rubber||0);
    if(s.rim!=null){
      part(hub,new T.CylinderGeometry(.224,.224,.018,32),0x11151c,side*.164,0,0).rotation.z=PI/2;
      for(let j=0;j<s.spokes;j++){
        const a=TAU*j/s.spokes;
        part(hub,box(.024,.199,.037),'rim',side*.18,.105*cos(a),.105*sin(a)).rotation.x=a;
      }
      part(hub,new T.TorusGeometry(.216,.015,8,36),'rim',side*.18,0,0).rotation.y=PI/2;
      part(hub,new T.CylinderGeometry(.059,.059,.03,16),'rim',side*.196,0,0).rotation.z=PI/2;
    }
    if(s.sidewall!=='plain')part(hub,new T.TorusGeometry(.284,s.sidewall==='white'?.033:.012,8,40),
      s.sidewall==='white'?0xfff8dc:0xff3434,side*.12,0,0).rotation.y=PI/2;
  }
  const scale=c.model?.scale||1;
  for(const side of [-1,1]){
    if(validPrint(s.print)){
      const logo=printMesh(c.body,s.print,.4*scale);
      logo.position.set(side*.998,.603*scale,-.45);logo.rotation.y=side*PI/2;
    }
    if(s.door!=null){
      for(const z of [-.47,.47]){
        part(c.body,box(.032,.5*scale,.918),'door',side*.949,.608*scale,z);
        part(c.body,box(.04,.04,.17),0x252a30,side*.97,.78*scale,z+.27);
      }
    }
    if(s.stripe!=null)part(c.body,box(.028,.079*scale,1.92),'stripe',side*.981,.531*scale,0);
    if(s.light!=null)part(c.body,box(.047,.042,1.93),'light',side*.843,.213*scale,0,true);
  }
}
function garageStyleMenu(){
  const deed=room.bay.deed,id=deed.parkedId;
  if(deed.parked!=='car')return toast('Pysäköi oma auto talliin ensin.');
  const model=allRides.find(m=>m.id===id)||{kind:'car',id};
  openMenu(false);$('guide').hidden=true;$('shop').hidden=false;
  const root=$('offers');root.replaceChildren();shopNote('');
  $('balance').textContent='Autotalli · Maksuton';
  ui(root,'strong',parkedTitle(deed)+' · Koristele auto');
  const canvas=ui(root,'canvas');canvas.width=800;canvas.height=380;
  canvas.style.cssText='display:block;width:100%;max-height:34vh;object-fit:contain;transform:scaleY(-1);touch-action:none;background:#172739;border-radius:12px;margin:10px 0';
  const preview=planPreview(canvas,true);
  let paint=property.collection[id],finish=property.finishes[id]||0,kit=cleanCarStyle(property.styles[id]||{});
  const draw=()=>preview.show({ride:model,paint,finish,styleKit:kit});
  const grid=ui(root,'div');
  grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px';
  const defaults={body:paint,door:paint,rim:0xe9bb52,rubber:0x17181c,stripe:0xffffff,light:0x42fff5};
  const inputs={},coats={};
  for(const [key,name] of Object.entries({body:'Kori',door:'Ovet',rim:'Vanteet',rubber:'Renkaat',stripe:'Kylkiraita',light:'Helmavalot'})){
    const tile=ui(grid,'div');
    tile.style.cssText='padding:5px;background:#233749;border-radius:9px;min-width:0';
    const label=ui(tile,'label',name);
    label.style.cssText='display:flex;align-items:center;justify-content:space-between;padding:6px;background:#233749;border-radius:8px';
    const input=inputs[key]=ui(label,'input');input.type='color';input.id='style-'+key;
    input.style.cssText='width:48px;height:32px;padding:1px;cursor:pointer';
    const select=coats[key]=ui(tile,'select');
    select.id='coat-'+key;select.setAttribute('aria-label',name+' · Erikoisväri');
    select.style.cssText='width:100%;padding:7px;background:#102433;color:#ffe1a3;border:1px solid #486071;border-radius:6px';
    finishes.forEach(([title],i)=>ui(select,'option',title).value=i);
    select.onchange=()=>{
      const n=Number(select.value);
      if(key==='body')finish=n;
      else{kit[key]??=defaults[key];kit.coats[key]=n}
      draw();
    };
    input.oninput=()=>{
      select.value='0';
      delete kit.coats[key];
      const v=parseInt(input.value.slice(1),16);
      if(key==='body'){paint=v;finish=0}else kit[key]=v;
      draw();
    };
  }
  for(const [key,name,options] of [['spokes','Vanteet',[[5,'5 puolaa'],[8,'8 puolaa'],[12,'12 puolaa']]],['sidewall','Rengaskylki',[['plain','Sileä'],['white','Valkosivu'],['sport','Punainen raita']]]]){
    const label=ui(grid,'label',name+' ');
    const select=inputs[key]=ui(label,'select');select.id='style-'+key;
    select.style.cssText='padding:7px;background:#233749;color:white;border-radius:6px';
    for(const [value,title] of options)ui(select,'option',title).value=value;
    select.onchange=()=>{
      if(key==='spokes'){kit.rim??=defaults.rim;kit.spokes=Number(select.value)}
      else kit.sidewall=select.value;
      draw();
    };
  }
  function sync(){
    for(const [k,v] of Object.entries(defaults))inputs[k].value='#'+(kit[k]??v).toString(16).padStart(6,'0');
    for(const k in coats)coats[k].value=k==='body'?finish:kit.coats[k]||0;
    for(const k of ['spokes','sidewall'])inputs[k].value=kit[k];
    draw();
  }
  const actions=row(root);
  btn(actions,'↶',()=>preview.rotate(-.8));
  btn(actions,'↷',()=>preview.rotate(.8));
  btn(actions,'Poista koristeet',()=>{kit=cleanCarStyle({});finish=0;defaults.body=paint;sync()});
  btn(actions,'Peruuta',resume);
  btn(actions,'Tallenna',()=>{
    property.styles[id]=kit;property.collection[id]=paint;property.finishes[id]=finish;
    if(activeId('car')===id)property.vehicles.car=paint;
    const saved={x:player.x,y:player.y,heading:player.heading},door=room;
    resume();roomScene.remove(player.group);disposeGroup(roomScene);
    interior(door,saved);
    toast(saveGame()?'Auton tyyli tallennettu':'Tallennus estyi');
  },false,'buy').id='style-save';
  sync();
}
