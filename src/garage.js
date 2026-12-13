// The wallet, homes, garage and current ride live in the same versioned save.
const modelsForSale = {
  bike: { title: 'Moottoripyörä', price: 420, paint: 0xe54626 },
  car: { title: 'Henkilöauto', price: 850, paint: 0x1680ce },
};
const housePrice = 650;
const crowbarPrice = 75;
let property = { homes: [], plots: [], driftKit: {}, vehicles: {}, wear: {}, crowbar: false };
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
function ownedRide(kind, x, y, a, ctrl) {
  const paint = property.vehicles[kind];
  const c = kind === 'bike' ? motorcycle(x, y, a, ctrl, paint) : vehicle(x, y, a, ctrl, paint);
  for (const d of property.plots) if (d.parked===kind) d.parked=null;
  c.owned = true;
  c.kind = kind;
  return c;
}
function repaint(kind, paint) {
  if (!validPaint(paint) || !Object.hasOwn(property.vehicles, kind)) return;
  property.vehicles[kind] = paint;
  for (const c of cars)
    if (c.kind === kind && c.owned) {
      c.paint = paint;
      for (const panel of c.panels) panel.material.color.copy(col(paint));
    }
  saveGame();
}
function parkingSpot(kind) {
  const bike = kind === 'bike';
  for (let r of [2.4, 3.35, 4, 5.7, 7.5, 10, 14])
    for (let i = 0; i < 16; i++) {
      const a = cam.yaw + (i * PI) / 8;
      const x = player.x + r * sin(a),
        y = player.y + r * cos(a);
      for (const heading of [cam.yaw + PI / 2, cam.yaw, a + PI / 2]) {
        const test = { x, y, heading, kind };
        if (intersectsCar(test, player.x, player.y, 0.65) || hull(x, y, heading, bike)) continue;
        if (cars.some((c) => !(c.owned && c.kind === kind) && dist(c, test) < (bike ? 3.7 : 4.95))) continue;
        if (peds.some((p) => intersectsCar(test, p.x, p.y, 0.5))) continue;
        if (doors.some((d) => intersectsCar(test, d.x, d.y, 0.65))) continue;
        if (!clearReach(test, r + 0.01)) continue;
        return test;
      }
    }
}
function summon(kind) {
  if (room || player.inCar || !Object.hasOwn(property.vehicles, kind)) return shopNote('Siirry ulos jalan.');
  const spot = parkingSpot(kind);
  if (!spot) return shopNote('Ei vapaata tilaa. Siirry lähemmäs katua ja kutsu uudelleen.');
  const old = cars.find((c) => c.owned && c.kind === kind);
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
  toast(modelsForSale[kind].title + ' · ' + Math.round(dist(c, player)) + ' m · E kyytiin');
}
function buyRide(kind, paint) {
  const m = modelsForSale[kind];
  if (Object.hasOwn(property.vehicles, kind) || player.money < m.price || !validPaint(paint)) return;
  player.money -= m.price;
  property.vehicles[kind] = paint;
  property.wear[kind] = newRideCondition();
  saveGame();
  showOffers(m.title + ' ostettu. Kutsu se ulkona jalan.');
}
function shopNote(s) {
  $('shopmsg').textContent = s;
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
  button(root, 'Lähikauppa · Ruoka ja eväät', marketPage, 'buy').id = 'grocery';
  button(root,'Vaatekauppa · Sovita ja osta',()=>{resume();openFitting(true)},'buy').id='clothes-shop';
  button(root,'Lemmikkikauppa · Koira, kissa ja kani',()=>petShop(),'buy').id='pet-shop';
  if (homeNow()) studioCard(article);
  const areas = level.userData.lots;
  const plots = article(
    'Tontit ja talot',
    areas.length ? world.name + ' · ' + areas.filter((p) => lotDeed(p)).length + '/3' : 'Kaupunkikohteet',
  );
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
    const card = article(m.title, owned ? 'Omistuksessa' : m.price + ' €');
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
      const bay = property.plots.find(d=>d.parked===kind);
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
