// Persistent progression. Store points as coordinates only, never scene objects.
const contracts = [
  ['Pakettivuoro', 'Nouda paketti ja toimita toiselle ovelle jalan.', 115, 2, 'walk'],
  ['Pikalähetti', 'Kaksi osoitetta 120 sekunnissa. Vapaa kulkutapa.', 195, 2, 'any'],
  ['Taksivuoro', 'Pysähdy autolla matkustajan luona ja määränpäässä.', 230, 2, 'car'],
  ['Korttelilenkki', 'Juokse kolmen rastin kautta jalan.', 130, 3, 'run'],
  ['Kahdella pyörällä', 'Aja kolmen portin läpi moottoripyörällä.', 245, 3, 'bike'],
  ['Tarkkuusajo', 'Aja autolla kolme rastia törmäämättä.', 290, 3, 'clean'],
  ['Kaupunkikuva', 'Avaa kamera G:llä ja ota kuva P:llä kuvauspaikalla.', 85, 1, 'photo'],
  ['Katutalkoot', 'Kerää roskapussit kolmelta pisteeltä jalan (T).', 155, 3, 'trash'],
  ['Yövuoro', 'Aloita klo 21–05. Käy kahdella yöpostilaatikolla.', 210, 2, 'any'],
  ['Kaupunkikierros', 'Käy neljässä korttelissa haluamallasi tavalla.', 265, 4, 'any'],
  [
    'Striimaaminen',
    'Striimaa missä vain 30 sekunnista tuntiin. Kameran Nähtävyydet-valikosta saat lisäpalkkaa.',
    240,
    0,
    'stream',
  ],
];
const optionDefaults = {
  hour: 16.5,
  freeze: false,
  weather: 'auto',
  volume: 0.18,
  quality: 1,
  sensitivity: 1,
  invert: false,
  shadows: true,
  large: false,
  contrast: false,
  mini: 1,
};
const cityKey = () => world.lat + ',' + world.lon;
const inArea = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && max(abs(p.x), abs(p.y)) <= 490;
const safePoint = (p) => ({ x: p.x, y: p.y });
const activeStop = () => book.work?.points[book.work.index];
const validStat = (v, limit = 1e9) => (Number.isFinite(v) && v >= 0 && v <= limit ? v : 0);
const nickKey = (h) => [h.lat, h.lon, h.id].join('/');
const homeNow = () =>
  room && !room.garage && !room.market && property.homes.find((h) => h.lat === world.lat && h.lon === world.lon && room.b.id === h.id);
let book,
  stamp,
  stage,
  medal,
  autoWalk = false,
  toggleRun = false;
function readBook(src = {}) {
  src = src || {};
  const prefs = { ...optionDefaults };
  for (const k of Object.keys(prefs)) if (typeof src.prefs?.[k] === typeof prefs[k]) prefs[k] = src.prefs[k];
  for (const [k, a, b] of [
    ['hour', 0, 24],
    ['mini', 0.6, 2.4],
    ['volume', 0, 1],
    ['quality', 0.5, 1.5],
    ['sensitivity', 0.25, 2],
  ])
    prefs[k] = Number.isFinite(prefs[k]) ? clamp(prefs[k], a, b) : optionDefaults[k];
  if (!['auto', 'sun', 'rain', 'fog'].includes(prefs.weather)) prefs.weather = 'sun';
  const strings = (k, n) =>
    Array.isArray(src[k]) ? src[k].filter((v) => typeof v === 'string' && v.length < 160).slice(0, n) : [];
  const towns = (k) => [...new Set(strings(k, presets.length).filter((v) => presets.some((m) => m.name === v)))];
  const clothes=clothingRack.filter(x=>Array.isArray(src.clothes)&&src.clothes.includes(x.id)).map(x=>x.id);
  book = {
    season:readSeason(src.season),
    pets:readCompanions(src.pets),
    clothes,
    prefs,
    dispute: readDispute(src.dispute),
    arcade: readArcade(src.arcade),
    tube: readTube(src.tube),
    apps: readApps(src.apps),
    pocket: readPocket(src.pocket),
    market: readMarket(src.market),
    daily:readDaily(src.daily),
    tools:stormRules.toolPrices.map((_,i)=>i).filter(i=>Array.isArray(src.tools)&&src.tools.includes(i)),
    streams: floor(validStat(src.streams)),
    peakViewers: floor(validStat(src.peakViewers)),
    memo: typeof src.memo === 'string' ? src.memo.slice(0, 1200) : '',
    lessons: floor(validStat(src.lessons)),
    sentences: floor(validStat(src.sentences)),
    jailTime: validStat(src.jailTime, 30),
    showPulse: src.showPulse === true,
    brokenLights: (Array.isArray(src.brokenLights) ? src.brokenLights : [])
      .filter(
        (p) =>
          Array.isArray(p) &&
          p.length === 2 &&
          typeof p[0] === 'string' &&
          p[0].length < 96 &&
          Number.isFinite(p[1]),
      )
      .slice(-1000),
    airHits: floor(validStat(src.airHits, 3)),
    airWait: validStat(src.airWait, 90),
    landings: floor(validStat(src.landings)),
    visits: towns('visits'),
    coins: towns('coins'),
    earned: strings('earned', 16),
    log: strings('log', 30),
    favorites: (Array.isArray(src.favorites) ? src.favorites : [])
      .filter((p) => inArea(p) && typeof p.city === 'string' && typeof p.label === 'string')
      .slice(0, 40),
    best: contracts.map((_, i) => validStat(src.best?.[i])),
    perks: strings('perks', 6),
    look: cleanLook(src.look,clothes),
    jacket: validPaint(src.jacket) ? src.jacket : null,
    primary: typeof src.primary === 'string' ? src.primary : '',
    decor: {},
    work: null,
    pin: null,
  };
  for (const k of [
    'xp',
    'done',
    'streak',
    'walk',
    'car',
    'bike',
    'record',
    'wages',
    'gifts',
    'tips',
    'fanPhotos',
    'reports',
    'settled',
    'loot',
    'fines',
    'safe',
    'photos',
  ])
    book[k] = validStat(src[k]);
  for (const h of property.homes) {
    const key = nickKey(h),
      v = src.decor?.[key];
    if (v)
      book.decor[key] = {
        name: typeof v.name === 'string' ? v.name.slice(0, 24) : '',
        fireOff: v.fireOff===true,
        tone: validPaint(v.tone) ? v.tone : null,
        studio: floor(validStat(v.studio, 3)),
        accent: studioColors.some((a) => a[1] === v.accent) ? v.accent : null,
      };
  }
  const w = src.work;
  if (w && Number.isInteger(w.type) && contracts[w.type] && streamJob(w)) {
    // Older builds stored two 5 s stops. Transfer only actual time on air.
    const previous = w.points?.length === 2 && w.index === 1 ? 5 : 0;
    book.work = {
      type: w.type,
      city: w.city,
      index: 0,
      points: [],
      elapsed: validStat(w.elapsed),
      onAir: clamp(previous + validStat(w.onAir), 0, shootSeconds - 1 / 90),
      studioBonus: [40, 80, 120].includes(w.studioBonus) ? w.studioBonus : 0,
      sights: validSights(w.sights),
      tipCount: min(floor(validStat(w.tipCount, regulars.length)), tipCountAt(validStat(w.onAir))),
      engagement: min(30, floor(validStat(w.engagement))),
      chatIndex: min(audienceThreads.length * 2, floor(validStat(w.chatIndex))),
    };
  } else if (
    w &&
    Number.isInteger(w.type) &&
    contracts[w.type] &&
    Array.isArray(w.points) &&
    w.points.length === contracts[w.type][3] &&
    w.points.every(inArea) &&
    Number.isInteger(w.index) &&
    w.index >= 0 &&
    w.index < w.points.length
  )
    book.work = {
      type: w.type,
      city: w.city,
      index: w.index,
      elapsed: validStat(w.elapsed),
      points: w.points.map(safePoint),
    };
  if (inArea(src.pin)) book.pin = { ...safePoint(src.pin), city: src.pin.city };
}
function note(msg) {
  book.log.unshift(world.name + ' · ' + msg);
  book.log.length = min(book.log.length, 30);
}
function workSpot(p, kind = 'task') {
  guide = { kind, target: p };
  lastMap = -1;
}
function mountProgress() {
  const id = cityKey();
  if (book.work?.city !== id) book.work = null;
  if (book.pin?.city !== id) book.pin = null;
  if (presets.includes(world) && !book.visits.includes(world.name)) {
    book.visits.push(world.name);
    note('Uusi kaupunkileima');
  }
  const eligible = doors.filter(
    (d) => !d.plan && dist(d, start) > 30 && dist(d, start) < 175 && inArea(d) && !d.bank && !d.atm,
  );
  stamp = presets.includes(world) ? eligible.sort((a, b) => a.b.id - b.b.id)[0] : null;
  if (stamp && book.coins.includes(world.name)) stamp = null;
  medal = mesh(
    new T.CylinderGeometry(0.39, 0.39, 0.09, 8),
    new T.MeshPhongMaterial({ color: 0xffae26, emissive: 0x9c5c08 }),
    level,
    false,
  );
  const star = mesh(
    new T.OctahedronGeometry(0.26),
    new T.MeshBasicMaterial({ color: 0xfff0a8 }),
    medal,
    false,
  );
  star.scale.y = 0.46;
  stage = mesh(
    new T.RingGeometry(1.75, 1.89, 48),
    new T.MeshBasicMaterial({ color: 0x69ffd0, side: T.DoubleSide, transparent: true, opacity: 0.9 }),
    level,
    false,
  );
  stage.rotation.x = -PI / 2;
  renderedPoint = null;
  objectiveArt = null;
  if (activeStop()) workSpot(activeStop());
  else if (book.pin) workSpot(book.pin, 'pin');
  autoWalk = false;
  toggleRun = false;
  flight = null;
  focusAir = 0;
  setupClimate();
  applyJacket();
}
function updateMarkers() {
  const target = activeStop() || guide?.target;
  refreshWaypoint(target);
  stage.visible = !!target;
  if (target) {
    stage.position.set(target.x, height(target.x, target.y) + 0.038, -target.y);
    stage.material.opacity = 0.72 + 0.24 * sin(clock * 4);
    stage.material.color.setHex(activeStop() ? 0x66ffcb : 0xffc553);
  }
  medal.visible = !!stamp;
  if (stamp) {
    medal.position.set(stamp.x, height(stamp.x, stamp.y) + 1.55 + 0.13 * sin(clock * 3), -stamp.y);
    medal.rotation.set(PI / 2, 0, clock * 2, 'ZXY');
    medal.rotateX(sin(clock) * 0.75);
  }
}
function planWork(type) {
  if (contracts[type][4] === 'stream') return [];
  const mode = contracts[type][4],
    driving = ['car', 'clean', 'bike'].includes(mode);
  let sites = driving
    ? roads.filter((r) => r.w >= 6.5 && r.len > 10 && !hull(r.x, r.y, r.angle, mode === 'bike'))
    : doors.filter((d) => !d.plan && !d.bank && !d.atm);
  sites = sites.filter((p) => inArea(p) && max(abs(p.x), abs(p.y)) < 466 && !blocked(p.x, p.y, 0.45));
  const route = [];
  let from = player;
  for (let i = 0; i < contracts[type][3]; i++) {
    const pool = sites
      .filter((p) => dist(from, p) > (driving ? 38 : 18) && route.every((o) => dist(o, p) > 18))
      .sort((a, b) => dist(from, a) - dist(from, b));
    if (!pool.length) return null;
    const near = pool.filter((p) => dist(from, p) < (driving ? 170 : 94));
    const options = near.length ? near : pool;
    from = options[(book.done * 3 + type + i) % min(6, options.length)];
    route.push(safePoint(from));
  }
  return route;
}
function outsideHours() {
  return book.prefs.hour >= 5 && book.prefs.hour < 21;
}
function startWork(type) {
  if (activeDispute()) {
    resume();
    return;
  }
  const live = contracts[type][4] === 'stream';
  if ((room && !live) || inCustody() || book.work || player.robbing || (type === 8 && outsideHours())) return;
  const points = planWork(type);
  if (!points) return ($('notice').textContent = 'Alueella ei ole tarpeeksi vapaita kohteita.');
  book.work = { type, index: 0, elapsed: 0, points, city: cityKey() };
  if (live) Object.assign(book.work, { onAir: 0, engagement: 0, sights: [], tipCount: 0 });
  book.pin = null;
  if (live) guide = null;
  else workSpot(activeStop());
  autoWalk = false;
  note('Aloitettu · ' + contracts[type][0]);
  saveGame();
  resume();
  if (live) {
    openFinder();
    finderHud();
  } else toast(contracts[type][1]);
}
function stopWork(msg) {
  if (!book.work) return;
  if (streamJob()) closeFinder();
  book.work = null;
  book.streak = 0;
  guide = null;
  lastMap = -1;
  note(msg);
  saveGame();
  toast(msg);
}
function permitTravel() {
  if (inCustody()) return lockedNotice();
  return !book.work || confirm('Käynnissä oleva keikka ja onnistumisputki katkeavat. Jatketaanko?');
}
function objective() {
  const w = book.work,
    c = contracts[w.type];
  if (w.type <= 1) return w.index ? 'Toimita paketti' : 'Nouda paketti';
  if (w.type === 2) return w.index ? 'Jätä matkustaja' : 'Nouda matkustaja';
  return c[0];
}
function workCondition() {
  const w = book.work,
    mode = contracts[w.type][4],
    v = player.inCar;
  if (['walk', 'run', 'trash'].includes(mode) && v) return 'Jatka jalan';
  if (['clean', 'car'].includes(mode) && v?.kind !== 'car') return 'Tarvitset auton';
  if (mode === 'bike' && v?.kind !== 'bike') return 'Tarvitset moottoripyörän';
  if (mode === 'car' && abs(v.speed) > 0.5) return 'Pysähdy';
  if (mode === 'run' && player.speed < 2.6) return 'Juokse rastille';
  return '';
}
function checkStop(action = '') {
  const w = book.work;
  if (
    !w ||
    streamJob(w) ||
    room ||
    player.jumpY ||
    player.robbing ||
    workCondition() ||
    dist(player, activeStop()) > (player.inCar ? 6 : 3.2)
  )
    return;
  if ((w.type === 6 && action !== 'photo') || (w.type === 7 && action !== 'pick')) return;
  if (++w.index < w.points.length) {
    workSpot(activeStop());
    saveGame();
    toast('Rasti ' + w.index + '/' + w.points.length + ' · ' + objective());
    return;
  }
  finishWork(w);
}
function finishWork(w) {
  if (w !== book.work) return;
  const [name, , reward] = contracts[w.type];
  w.elapsed = streamJob(w) ? w.onAir : max(1 / 90, w.elapsed);
  const record = !book.best[w.type] || w.elapsed < book.best[w.type];
  if (record) book.best[w.type] = w.elapsed;
  const bonus = ++book.streak % 3 === 0 ? 90 : 0;
  const extra = sightPay(w);
  const tips = streamTips(w);
  const studio = studioIncome(w);
  const pay = reward + bonus + extra + tips + studio;
  if (streamJob(w)) recordShow(w, pay, tips, extra, studio);
  book.tips += tips;
  book.wages += pay;
  player.money += pay;
  book.done++;
  book.xp += streamJob(w) ? 70 : 50 + 10 * w.points.length;
  guide = null;
  book.work = null;
  lastMap = -1;
  const msg =
    name +
    ' +' +
    pay +
    ' €' +
    (extra ? ' · nähtävyyksistä ' + extra + ' €' : '') +
    (studio ? ' · studio ' + studio + ' €' : '') +
    (tips ? ' · tipit ' + tips + ' €' : '') +
    (bonus ? ' · sisältää 90 € putkibonuksen' : '') +
    (record ? ' · Oma ennätys!' : '');
  note(msg);
  saveGame();
  toast(msg, 3400);
}
const cityGoals=[
  ["Kävele 500 metriä",50,()=>book.walk/500],
  ["Aja autolla 3 km",75,()=>book.car/3000],
  ["Aja pyöräluokassa 1 km",100,()=>book.bike/1000],
  ["Driftaa 100 metriä",125,()=>book.apps.drift/100],
  ["Saavuta 150 km/h",150,()=>book.record/150],
  ["Käy viidessä kaupungissa",175,()=>book.visits.length/5],
  ["Kerää kolme kaupunkimerkkiä",50,()=>book.coins.length/3],
  ["Tallenna kaksi karttasuosikkia",75,()=>book.favorites.length/2],
  ["Ui ulkona 10 metriä",100,()=>book.season.swim/10],
  ["Juokse 250 metriä",125,()=>book.season.run/250],
  ["Suorita kolme työtä",150,()=>book.done/3],
  ["Ansaitse palkkaa 500 €",175,()=>book.wages/500],
  ["Kerää tippejä 50 €",50,()=>book.tips/50],
  ["Saa lahjoja 30 €",75,()=>book.gifts/30],
  ["Suorita kaksi työtä putkeen",100,()=>book.streak/2],
  ["Kerää 600 kokemuspistettä",125,()=>book.xp/600],
  ["Vastaa koulussa oikein kolmesti",150,()=>book.lessons/3],
  ["Sovi yksi riita",175,()=>book.settled],
  ["Tee poliisi-ilmoitus",50,()=>book.reports],
  ["Saavuta 2 000 € saldo",75,()=>player.money/2000],
  ["Osta koti",100,()=>property.homes.length],
  ["Hanki tontti",125,()=>property.plots.length],
  ["Rakenna kartano",150,()=>property.plots.some(d=>housePlans[d.model]?.villa)],
  ["Rakenna jättihalli",175,()=>property.plots.some(d=>d.dig===3)],
  ["Sijoita pihalle kolme esinettä",50,()=>property.plots.reduce((a,d)=>a+(d.yard?.length||0),0)/3],
  ["Hanki lemmikki",75,()=>Object.keys(book.pets.names).length],
  ["Kerää viisi vaatetta",100,()=>book.clothes.length/5],
  ["Tallenna kaksi puhelinkuorta",125,()=>phoneCases.slots.filter(Boolean).length/2],
  ["Omista kolme ajoneuvoa",150,()=>Object.keys(property.collection).length/3],
  ["Tuunaa auto tallissa",175,()=>Object.keys(property.styles||{}).length],
  ["Ota viisi valokuvaa",50,()=>book.photos/5],
  ["Ota kaksi fanikuvaa",75,()=>book.fanPhotos/2],
  ["Pidä striimi",100,()=>book.streams],
  ["Kerää 20 katsojaa",125,()=>book.peakViewers/20],
  ["Tee ennätys kolmessa minipelissä",150,()=>Object.values(book.arcade).filter(v=>v>0).length/3],
  ["Lennä 1 km",175,()=>book.season.air/1000],
  ["Veneile 500 metriä",50,()=>book.season.water/500],
  ["Aja mönkijällä 300 metriä",75,()=>book.season.quad/300],
  ["Aja poliisiautolla 200 metriä",100,()=>book.season.patrol/200],
  ["Aja sateessa 400 metriä",125,()=>book.season.rain/400],
];
function readSeason(s){
  const progress={};
  for(const key of ['run','swim','air','water','quad','patrol','rain'])progress[key]=validStat(s?.[key]);
  return {...progress,paid:cityGoals.map((_,i)=>s?.paid?.[i]===true),
    pin:cityGoals[s?.pin]&&Number.isInteger(s.pin)?s.pin:-1,
    stars:Array.isArray(s?.stars)?[...new Set(s.stars.filter(id=>typeof id==='string'&&id.length<60))].slice(0,500):[]};
}
function trackStep(dt, dx) {
  if(!room&&dx>0&&dx<4){
    const c=player.inCar,s=book.season;
    if(!c){
      if(poolDepth(player.x,player.y)>.75)s.swim+=dx;
      else if(player.speed>4&&!player.jumpY)s.run+=dx;
    }else{
      if(c.craft&&c.model.air&&c.alt>1)s.air+=dx;
      if(c.craft&&!c.model.air)s.water+=dx;
      if(c.model?.wheels>=4&&c.kind==='bike'&&![6,7].includes(c.model.trail))s.quad+=dx;
      if(c.policeCar)s.patrol+=dx;
      if(!c.craft&&weatherNow()==='rain')s.rain+=dx;
    }
  }
  needsTick(book.market,dt,!player.inCar&&!player.flying&&dx>dt*3);
  tickDaily(dt);
  tickTube(dt);
  for (const key in book.market.boost)
    if (book.market.boost[key] > 0) book.market.boost[key] = max(0, book.market.boost[key] - dt);
  if (!room && dx < 2) {
    const k = player.inCar?.kind || 'walk';
    if(!player.inCar?.craft)book[k] += dx;
    if (player.inCar?.drift) book.apps.drift += dx;
    if (player.inCar) book.record = max(book.record, abs(player.inCar.speed) * 3.6);
  }
  if (book.work) {
    book.work.elapsed += dt;
    if (book.work.type === 1 && book.work.elapsed >= 120) stopWork('Pikatoimitus myöhästyi');
    else if (streamJob()) advanceStream(dt);
    else checkStop();
  }
  if (room) return;
  if (stamp && dist(stamp, player) < 2.6 && !player.inCar) {
    book.coins.push(world.name);
    stamp = null;
    book.xp += 45;
    note('Kaupunkimerkki löytyi');
    toast('Kaupunkimerkki · ' + book.coins.length + '/'+presets.length+' · +45 XP');
    saveGame();
  }
  if (guide?.kind === 'pin' && dist(guide.target, player) < 3) {
    book.pin = null;
    guide = null;
    lastMap = -1;
    toast('Saavuit määränpäähän');
    saveGame();
  }
}
const awards = () => [
  ['Ensimmäinen palkka', book.done, 1, 50],
  ['Kestävyys', floor(book.walk), 1000, 90],
  ['Tien päällä', floor(book.bike + book.car), 3000, 120],
  ['Kolme onnistumista', book.streak, 3, 140],
  ['Kotiseutu', property.homes.length, 1, 95],
  ['Matkapassi', book.visits.length, 8, 350],
  ['Koko sarja', book.coins.length, 8, 750],
  ['Kaikki kaupungit',book.visits.length,presets.length,1200],
  ['Merkkimestari',book.coins.length,presets.length,2000],
  ['Jokapaikanhöylä', book.best.filter(Boolean).length, contracts.length, 600],
];
function claim(i) {
  const [name, n, goal, pay] = awards()[i];
  if (n < goal || book.earned.includes(name)) return;
  book.earned.push(name);
  player.money += pay;
  book.xp += 40;
  note(name + ' +' + pay + ' €');
  saveGame();
  showPage('career');
}
function taskHud() {
  const w = book.work;
  $('mission').hidden = !w;
  if (!w) return;
  if (streamJob(w)) {
    $('mission').textContent =
      'Striimaaminen · ' + streamTime(w) + (sightPay(w) ? ' · +' + sightPay(w) + ' €' : '') + ' · G jatkaa';
    return;
  }
  const time = w.type === 1 ? ' · ' + Math.ceil(120 - w.elapsed) + ' s' : '';
  const d = dist(activeStop(), player);
  const need = room
    ? 'Poistu rakennuksesta'
    : workCondition() || (w.type === 7 ? 'T · Kerää' : w.type === 6 ? 'P · Kuvaa' : '');
  $('mission').textContent =
    objective() +
    '  ' +
    (w.index + 1) +
    '/' +
    w.points.length +
    time +
    '  ·  ' +
    (room ? '' : Math.round(d) + ' m') +
    (need ? '  ' + need : '');
}

// Rebuild only on a change of checkpoint. The ring follows the actual terrain triangles.
let objectiveArt = null,
  renderedPoint = null;
function refreshWaypoint(p) {
  if (renderedPoint === p && objectiveArt?.parent === level) return;
  if (objectiveArt?.parent === level) disposeGroup(objectiveArt);
  renderedPoint = p;
  objectiveArt = new T.Group();
  level.add(objectiveArt);
  if (!p) return;
  const pos = stage.geometry.attributes.position,
    y = height(p.x, p.y);
  for (let i = 0; i < pos.count; i++) pos.setZ(i, height(p.x + pos.getX(i), p.y + pos.getY(i)) - y);
  pos.needsUpdate = true;
  if (!book.work) return;
  const w = book.work;
  objectiveArt.position.set(p.x, y, -p.y);
  const road = roadAt(p.x, p.y).r;
  objectiveArt.rotation.y = -road.angle;
  function prop(g, x, h, z, color, glow = false) {
    const o = mesh(
      g,
      glow
        ? new T.MeshBasicMaterial({ color: col(color) })
        : new T.MeshLambertMaterial({ color: col(color) }),
      objectiveArt,
      !glow,
    );
    o.position.set(x, h, z);
    return o;
  }
  const bar = (x, h, z, b, t, d, c, lit) => prop(new T.BoxGeometry(b, t, d), x, h, z, c, lit);
  const mint = 0x75ffd0,
    dark = 0x223946;
  if (w.type <= 1) {
    bar(0, 0.28, 0, 0.75, 0.55, 0.55, 0xc0864e);
    bar(0, 0.283, 0, 0.122, 0.56, 0.56, 0xffd69a);
    bar(0.2, 0.57, 0.08, 0.19, 0.02, 0.25, 0xfff0cc);
  } else if (w.type === 7) {
    for (const s of [-1, 1]) {
      prop(new T.DodecahedronGeometry(0.36), 0.28 * s, 0.34, 0.15 * s, 0x243138).scale.y = 1.2;
      prop(new T.CylinderGeometry(0.15, 0.041, 0.14, 8), s * 0.28, 0.75, 0.15 * s, 0x313e42);
      bar(s * 0.28, 0.682, s * 0.15, 0.18, 0.037, 0.14, mint);
    }
  } else if (w.type === 8) {
    bar(0, 0.56, 0, 0.11, 1.12, 0.12, dark);
    bar(0, 1.18, 0, 0.63, 0.56, 0.4, 0xe56e22);
    for (const s of [-1, 1]) bar(0, 1.23, s * 0.207, 0.42, 0.064, 0.02, dark);
  } else if ([2, 3, 4, 5].includes(w.type)) {
    const width = w.type === 3 ? 1.35 : road.w / 2;
    for (const s of [-1, 1]) {
      bar(s * width, 1.45, 0, 0.12, 3, 0.12, dark);
      bar(s * width, 2, 0, 0.15, 1.64, 0.16, mint, true);
    }
    if (w.type === 2 && w.index === 0) {
      const rider = person(4);
      objectiveArt.add(rider.g);
      rider.g.position.set(width - 0.8, 0, 0.43);
      rider.parts.rArm.rotation.z = 2.3;
    } else
      for (let j = 0; j < 12; j++)
        bar(-width + ((j + 0.5) * width) / 6, 3, 0, width / 6, 0.22, 0.08, j % 2 ? dark : mint, true);
  }
  prop(new T.ConeGeometry(0.31, 0.55, 5), 0, 3.8, 0, mint, true).rotation.x = PI;
}
