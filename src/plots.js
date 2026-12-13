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
function townLots(town) {
  if (!presets.includes(town)) return [];
  return (town.lots||lotSites[town.name]).map(([x, y, turns, street], i) => {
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
      price: [120, 180, 240][i],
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
    street: housePlans[model].name + ' · ' + p.street + ' / ' + p.number,
  };
}
function restorePlots(saved) {
  property.plots = [];
  property.homes = property.homes.filter((h) => h.id < -80003 || h.id > -80001);
  if (!Array.isArray(saved)) return;
  for (const town of presets)
    for (const p of townLots(town)) {
      const o = saved.find((item) => item && item.lat === p.lat && item.lon === p.lon && item.id === p.id);
      if (!o) continue;
      const model = Number.isInteger(o.model) && housePlans[o.model] ? o.model : null;
      const parked = housePlans[model]?.villa && ['bike','car'].includes(o.parked) &&
        !property.plots.some(d=>d.parked===o.parked) ? o.parked : null;
      property.plots.push({ lat: p.lat, lon: p.lon, id: p.id, model, parked });
      if (model !== null) property.homes.push(houseRecord(p, model));
    }
}
function lotSign(p) {
  const at = lotPoint(p, 5.9, 7),
    group = new T.Group();
  const c = canvas(512, 256),
    deed = lotDeed(p),
    plan = housePlans[deed?.model];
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
  doors.push(door);
  lastMap = -1;
}
function equipMansion(p) {
  const decor = book.decor[nickKey(p)] ??= {};
  decor.studio = 3;
  decor.accent ??= 0xffba57;
}
function placeLots() {
  const lots = (level.userData.lots = townLots(world));
  for (const p of lots) {
    lotSign(p);
    const plan = housePlans[lotDeed(p)?.model];
    if (plan?.villa) equipMansion(p);
    if (plan) erectHouse(p, plan);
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
function planPreview(canvas) {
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
  let sample = null,
    down = null,
    angle = 0.51;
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
    const plan = housePlans[selected],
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
    if(plan.villa) info.textContent += ' · F tallin ovella · ' + (deed?.parked ? modelsForSale[deed.parked].title : '1 paikka autolle tai moottoripyörälle');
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
function useVillaBay(bay) {
  const {p,plan,deed} = bay, c = player.inCar;
  if (c) {
    if (!c.owned) return toast('Talli on omille ajoneuvoille.');
    if (abs(c.speed) > 1) return toast('Pysäytä ensin.');
    if (deed.parked) return toast('Talli on täynnä.');
    if (book.work) return toast('Päätä työ ennen pysäköintiä.');
    const spot = [1.5,2,2.6].map(d=>lotPoint(p,plan.w*.305,plan.d/2+d))
      .find(q=>!blocked(q.x,q.y,.4)&&!cars.some(o=>o!==c&&intersectsCar(o,q.x,q.y,.4)));
    if (!spot) return toast('Tallin edessä on este.');
    deed.parked = c.kind;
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
      .find(q=>!hull(q.x,q.y,p.angle,kind==='bike') &&
        !cars.some(o=>dist(o,q)<4.8)&&!peds.some(o=>dist(o,q)<2.6));
    if (!spot) return toast('Piha on tukossa. Vapauta ajotie tai kutsu ajoneuvo K-valikosta.');
    stopMotion();
    const ride=ownedRide(kind,spot.x,spot.y,p.angle,'player');
    player.inCar=ride;
    Object.assign(player,spot,{heading:p.angle});
    cam.yaw=p.angle;cam.orbit=0;cam.reach=null;
    placeCar(ride,0);
  }
  updateCamera(0);
  toast(saveGame() ? (c?'Tallissa · F ota ajoneuvo ulos':'Ajoneuvo pihalla') : 'Tallennus estyi');
}
