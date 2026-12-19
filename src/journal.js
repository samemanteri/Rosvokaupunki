// Journal runs under the same pause and input lock as travel and shopping.
const pages = {
  jobs: 'Työt',
  atlas: 'Kartta',
  career: 'Ura',
  stuff: 'Omat',
  prefs: 'Asetukset',
  saves: 'Tallennus',
};
let pageName = 'jobs';
function ui(parent, tag, text = '', cls = '') {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  parent.append(e);
  return e;
}
function btn(parent, title, func, disabled = false, cls = '') {
  const e = ui(parent, 'button', title, cls);
  e.type = 'button';
  e.disabled = disabled;
  e.onclick = func;
  return e;
}
const row = (parent) => ui(parent, 'div', '', 'jrow');
function panel(parent, title, desc) {
  const el = ui(parent, 'section', '', 'jpanel');
  ui(el, 'h2', title);
  if (desc) ui(el, 'p', desc);
  return el;
}
function openBook(name = pageName) {
  if (inCustody()) return lockedNotice();
  if (!ready || paused) return;
  openMenu(false);
  $('guide').hidden = true;
  $('dialog').classList.add('reading');
  $('journal').hidden = false;
  showPage(name);
}
function updateJournalBalance() {
  $('jstats').textContent =
    (book.look.name ? book.look.name + '   ·   ' : '') +
    world.name + '   ·   ' + player.money.toLocaleString('fi-FI') +
    ' €   ·   Taso ' + (1 + floor(book.xp / 200));
}
function showPage(name) {
  disposeFitting();
  pageName = name;
  const tabs = $('tabs'),
    root = $('sheet');
  tabs.replaceChildren();
  root.replaceChildren();
  $('notice').textContent = '';
  for (const [k, v] of Object.entries(pages)) {
    const b = btn(tabs, v, () => showPage(k));
    b.setAttribute('aria-pressed', String(k === name));
    b.id = 'tab-' + k;
  }
  updateJournalBalance();
  ({
    jobs: workPage,
    atlas: atlasPage,
    career: careerPage,
    stuff: stuffPage,
    prefs: settingsPage,
    saves: savePage,
  })[name](root);
  $('dialog').scrollTop = 0;
}
function workPage(root) {
  const w = book.work;
  const top = panel(
    root,
    w
      ? objective() + ' · ' + (streamJob(w) ? streamTime(w) : w.index + 1 + '/' + w.points.length)
      : 'Keikkataulu',
    w
      ? contracts[w.type][1]
      : 'Voit striimata missä vain. Aloita muut työt ulkona. Kolme onnistumista putkeen tuo 90 € bonuksen. Putki nyt ' +
          book.streak +
          '.',
  );
  if (w) {
    const actions = row(top);
    if (streamJob(w))
      btn(
        actions,
        'Jatka striimiä',
        () => {
          resume();
          openFinder();
        },
        false,
        'positive',
      );
    else {
      btn(actions, 'Näytä kartalla', () => showPage('atlas'));
      btn(
        actions,
        'Jatka opastusta',
        () => {
          workSpot(activeStop());
          resume();
        },
        false,
        'positive',
      );
    }
    btn(actions, 'Keskeytä työ', () => {
      stopWork('Työ keskeytetty');
      showPage('jobs');
    });
  } else if (player.robbing) ui(top, 'strong', 'Päätä keskeneräinen toiminto.');
  const list = ui(root, 'div', '', 'jgrid');
  contracts.forEach(([title, desc, pay, , mode], i) => {
    const card = panel(list, title, desc);
    if (mode === 'stream') {
      list.prepend(card);
      ui(
        card,
        'p',
        streamJob(w)
          ? 'Lähetysaika ' +
              streamTime(w) +
              ' · Nähtävyydet +' +
              sightPay(w) +
              ' € · Tipit +' +
              streamTips(w) +
              ' €'
          : 'Simuloidut katsojat. Näytä kohdetta 3 s ja saat 120 € lisää.',
      );
    }
    const bottom = row(card);
    ui(bottom, 'b', pay + ' €', 'gold');
    if (book.best[i]) ui(bottom, 'span', 'Ennätys ' + book.best[i].toFixed(1) + ' s');
    const late = i === 8 && outsideHours();
    const b = btn(
      bottom,
      late ? 'Klo 21–05' : w?.type === i ? 'Käynnissä' : 'Aloita',
      () => startWork(i),
      !!(late || (room && mode !== 'stream') || w || player.robbing),
      'positive',
    );
    b.id = 'work-' + i;
  });
}
function careerPage(root) {
  const lvl = 1 + floor(book.xp / 200);
  const title = ['Tulokas', 'Katujen tuntija', 'Korttelikonkari', 'Kaupungin kasvatti', 'Kaupunkilegenda'][
    min(4, lvl - 1)
  ];
  const top = panel(
    root,
    title + ' · Taso ' + lvl,
    book.xp + ' XP · Seuraavalle tasolle ' + (200 - (book.xp % 200)) + ' XP',
  );
  const bar = ui(top, 'progress');
  bar.max = 200;
  bar.value = book.xp % 200;
  const grid = ui(root, 'div', '', 'jgrid');
  const intro = panel(grid, 'Ensiaskeleet');
  for (const [label, ok] of [
    ['Kävele 10 m', book.walk >= 10],
    ['Kokeile keikkaa', book.work || book.done],
    ['Ota pelikuva (P)', book.photos],
    ['Käy toisessa kaupungissa (M)', book.visits.length >= 2],
    ['Hanki oma koti (K)', property.homes.length],
  ])
    ui(intro, 'div', (ok ? '✓  ' : '○  ') + label, ok ? 'mint' : '');
  const stats = panel(grid, 'Tilastot');
  for (const [label, value] of [
    ['Työt', book.done + ' kpl  ·  ' + book.wages + ' €'],
    [
      'Fanit',
      fanCount() +
        ' / ' +
        regulars.length +
        ' · ' +
        book.fanPhotos +
        (book.fanPhotos === 1 ? ' fanikuva' : ' fanikuvaa'),
    ],
    ['Lahjat', book.gifts + ' € kadulta · ' + book.tips + ' € tippejä töissä'],
    ['Riidat', book.settled + ' sovittu · ' + book.reports + ' ilmoitettu'],
    ['Striimit', book.streams + ' kpl · katsojaennätys ' + book.peakViewers],
    ['Saaliit', book.loot + ' €'],
    ['Sakot', book.fines + ' €'],
    ['Jalan', Math.round(book.walk) + ' m'],
    ['Ajoneuvot', 'auto ' + Math.round(book.car) + ' m · pyörä ' + Math.round(book.bike) + ' m'],
    ['Huippunopeus', Math.round(book.record) + ' km/h'],
  ]) {
    const r = row(stats);
    ui(r, 'span', label);
    ui(r, 'b', value);
  }
  const pass = panel(
    root,
    'Kaupunkipassi',
    '✓ vierailtu   ·   ◆ kerätty merkki   ·   Etsi keltainen vinoneliö jalan.',
  );
  const towns = row(pass);
  for (const m of presets)
    ui(
      towns,
      'span',
      (book.visits.includes(m.name) ? '✓ ' : '') + m.name + (book.coins.includes(m.name) ? ' ◆' : ''),
      book.coins.includes(m.name) ? 'gold' : '',
    );
  const rewards = panel(root, 'Saavutukset');
  awards().forEach(([name, n, total, pay], i) => {
    const r = row(rewards),
      paid = book.earned.includes(name);
    ui(r, 'span', name + ' · ' + min(n, total) + ' / ' + total);
    btn(r, paid ? 'Lunastettu' : 'Lunasta ' + pay + ' €', () => claim(i), paid || n < total, 'positive').id =
      'award-' + i;
  });
  const log = panel(root, 'Viime tapahtumat');
  for (const item of book.log) ui(log, 'div', item);
}
function atlasPage(root) {
  const here = room ? exitSpot : player;
  const tools = row(root),
    q = ui(tools, 'input');
  q.type = 'search';
  q.placeholder = 'Etsi katu tästä kaupungista';
  q.setAttribute('aria-label', q.placeholder);
  const wrap = ui(root, 'div', '', 'mapwrap'),
    view = ui(wrap, 'canvas');
  view.id = 'atlas';
  view.width = 1120;
  view.height = 700;
  const c = view.getContext('2d');
  const info = ui(root, 'p', 'Napsauta määränpäätä. Vedä karttaa ja zoomaa rullalla. Pohjoinen on ylhäällä.');
  const filters = row(root),
    actions = row(root),
    links = row(root);
  const layers = new Set(['Pankit', 'Automaatit', 'Kodit', 'Tavoitteet', 'Palvelut']);
  let z = 0.68,
    cx = 0,
    cy = 0,
    point = null,
    drag = null;
  const spots = [];
  for (const d of doors) {
    if (d.bank) spots.push([d, 'bank', 'Pankit']);
    if (d.atm) spots.push([d.atm, 'atm', 'Automaatit']);
    if (d.civic) spots.push([d, d.civic, 'Palvelut']);
    else if (d.market) spots.push([d, 'market', 'Palvelut']);
    else if (!d.bank) spots.push([d, 'home', ownsHome(d.b) ? 'Kodit' : 'Ovet']);
  }
  for (const v of cars) if (v.owned && player.inCar !== v) spots.push([v, 'vehicle', 'Tavoitteet']);
  if (stamp) spots.push([stamp, 'stamp', 'Tavoitteet']);
  if (activeStop()) spots.push([activeStop(), 'task', 'Tavoitteet']);
  const X = (p) => 560 + (p.x - cx) * z,
    Y = (p) => 350 + (cy - p.y) * z;
  function render() {
    c.fillStyle = '#0c191f';
    c.fillRect(0, 0, 1120, 700);
    c.save();
    c.translate(560 - cx * z, 350 + cy * z);
    c.scale(z, z);
    c.drawImage(minimap.canvas, -600, -600, 1200, 1200);
    c.fillStyle = '#44555d';
    for (const b of buildings) {
      c.beginPath();
      for (const [x, y] of b.g) c.lineTo(x, -y);
      c.fill();
    }
    c.restore();
    if (activeStop()) {
      c.beginPath();
      c.moveTo(X(here), Y(here));
      for (const p of book.work.points.slice(book.work.index)) c.lineTo(X(p), Y(p));
      c.setLineDash([6, 7]);
      c.strokeStyle = '#7affa9';
      c.lineWidth = 3;
      c.stroke();
      c.setLineDash([]);
    }
    if (z > 1.3) {
      c.font = '600 17px Segoe UI';
      c.fillStyle = '#edf5ee';
      c.textAlign = 'center';
      const labels = [];
      for (const p of roads)
        if (
          p.name &&
          X(p) > 30 &&
          X(p) < 1090 &&
          Y(p) > 24 &&
          Y(p) < 676 &&
          !labels.some((r) => dist(r, p) * z < 123 || r.name === p.name)
        ) {
          c.fillText(p.name, X(p), Y(p));
          labels.push(p);
        }
    }
    for (const [p, kind, layer] of spots) if (layers.has(layer)) drawPoi(c, X(p), Y(p), kind);
    for (const p of book.favorites) if (p.city === cityKey()) drawPoi(c, X(p), Y(p), 'star');
    if (guide) drawPoi(c, X(guide.target), Y(guide.target), 'pin');
    drawPoi(c, X(here), Y(here), 'self');
    if (point) {
      c.strokeStyle = '#ffae44';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(X(point), Y(point), 21, 0, TAU);
      c.stroke();
    }
    c.fillStyle = 'white';
    c.font = 'bold 20px Segoe UI';
    c.textAlign = 'left';
    c.fillText('N ↑', 18, 33);
  }
  function zoom(mult) {
    z = clamp(z * mult, 0.68, 6);
    render();
  }
  function select(p, title, focus = true) {
    point = safePoint(p);
    doorJump.hidden = !p.civic;
    doorJump.onclick = () => visitSite(p);
    point.label = title || roadAt(p.x, p.y).r?.name || world.name;
    if (focus) {
      cx = p.x;
      cy = p.y;
      z = max(z, 2.1);
    }
    const meters = Math.round(dist(p, here));
    info.textContent =
      point.label +
      '  ·  ' +
      meters +
      ' m  ·  noin ' +
      Math.ceil(meters / (player.inCar ? 9 : toggleRun ? 5.8 : 1.75)) +
      ' s linnuntietä';
    set.disabled = keep.disabled = false;
    render();
  }
  function pickPoint(x, y) {
    let near,
      range = 21 / z;
    for (const [p, k, l] of spots)
      if (layers.has(l) && dist({ x, y }, p) < range) {
        near = [p, k];
        range = dist({ x, y }, p);
      }
    if (near) return select(near[0], destinations[near[1]].name, false);
    for (let r = 0; r <= 60; r += 1.25)
      for (let a = 0; a < TAU; a += 0.31) {
        const p = { x: x + r * cos(a), y: y + r * sin(a) };
        if (inArea(p) && !blocked(p.x, p.y, 0.6)) return select(p, null, false);
      }
    info.textContent = 'Valitse kohde pelialueelta.';
    point = null;
    set.disabled = keep.disabled = true;
    render();
  }
  const search = () => {
    const value = q.value.trim().toLocaleLowerCase('fi');
    const p =
      value &&
      roads
        .filter((r) => r.name?.toLocaleLowerCase('fi').includes(value) && inArea(r) && !blocked(r.x, r.y))
        .sort((a, b) => dist(here, a) - dist(here, b))[0];
    if (p) select(p, p.name);
    else info.textContent = 'Katua ei löytynyt tästä keskustasta.';
  };
  btn(tools, 'Hae katu', search);
  q.onkeydown = (e) => {
    if (e.key === 'Enter') search();
  };
  btn(tools, '−', () => zoom(0.65));
  btn(tools, '+', () => zoom(1.5));
  btn(tools, 'Oma sijainti', () => {
    cx = here.x;
    cy = here.y;
    z = 2.3;
    render();
  });
  for (const name of ['Pankit', 'Automaatit', 'Ovet', 'Kodit', 'Tavoitteet', 'Palvelut']) {
    const b = btn(filters, name, () => {
      if (layers.has(name)) layers.delete(name);
      else layers.add(name);
      b.setAttribute('aria-pressed', String(layers.has(name)));
      render();
    });
    b.setAttribute('aria-pressed', String(layers.has(name)));
  }
  const set = btn(
    actions,
    'Opasta',
    () => {
      if (!point) return;
      book.pin = { ...safePoint(point), city: cityKey() };
      workSpot(book.pin, 'pin');
      saveGame();
      resume();
      if (room) toast('Opastus näkyy ulkona');
    },
    true,
    'positive',
  );
  set.id = 'navigate';
  const keep = btn(
    actions,
    '★ Tallenna paikka',
    () => {
      if (!point) return;
      if (!book.favorites.some((p) => p.city === cityKey() && dist(p, point) < 2))
        book.favorites.unshift({ ...point, city: cityKey() });
      book.favorites.length = min(book.favorites.length, 40);
      saveGame();
      showPage('atlas');
    },
    true,
  );
  btn(
    actions,
    'Lopeta opastus',
    () => {
      book.pin = guide = null;
      lastMap = -1;
      saveGame();
      resume();
    },
    !guide,
  );
  const doorJump = btn(
    actions,
    'Mene ovelle',
    () => {},
    !!(room || player.inCar || player.wanted || book.work || player.robbing),
    'positive',
  );
  doorJump.hidden = true;
  const services = row(root);
  for (const key of ['pool', 'school', 'station', 'prison']) {
    const d = level.userData.civic.find((p) => p.civic === key);
    if (d) btn(services, publicSites[key].name, () => select(d, publicSites[key].name));
  }
  const nearest = doors.filter((d) => ownsHome(d.b)).sort((a, b) => dist(here, a) - dist(here, b))[0];
  if (nearest) btn(links, 'Lähin koti', () => select(nearest, 'Oma koti'));
  if (stamp) btn(links, '◆ Kaupunkimerkki', () => select(stamp, 'Kaupunkimerkki'));
  if (activeStop()) btn(links, 'Työrasti', () => select(activeStop(), objective()));
  for (const v of cars)
    if (v.owned && v !== player.inCar)
      btn(links, (v.model||modelsForSale[v.kind]).title, () => select(v, (v.model||modelsForSale[v.kind]).title));
  for (const p of book.favorites)
    if (p.city === cityKey()) {
      const line = row(root);
      btn(line, '★ ' + p.label, () => select(p, p.label));
      btn(line, 'Poista', () => {
        book.favorites = book.favorites.filter((v) => v !== p);
        saveGame();
        showPage('atlas');
      });
    }
  view.onwheel = (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.18 : 0.84);
  };
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, cx, cy };
  };
  view.onpointermove = (e) => {
    if (!drag) return;
    const k = 1120 / view.clientWidth / z;
    cx = clamp(drag.cx - (e.clientX - drag.x) * k, -500, 500);
    cy = clamp(drag.cy + (e.clientY - drag.y) * k, -500, 500);
    render();
  };
  view.onpointerup = (e) => {
    if (drag && hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) {
      const rect = view.getBoundingClientRect();
      pickPoint(
        cx + (((e.clientX - rect.left) / rect.width - 0.5) * 1120) / z,
        cy - (((e.clientY - rect.top) / rect.height - 0.5) * 700) / z,
      );
    }
    drag = null;
  };
  view.onlostpointercapture = () => (drag = null);
  render();
}

function homeLabel(h) {
  return book.decor[nickKey(h)]?.name || h.street;
}
function stash(amount) {
  if (!homeNow() || !Number.isSafeInteger(amount) || !amount || amount > player.money || -amount > book.safe)
    return false;
  player.money -= amount;
  book.safe += amount;
  note((amount > 0 ? 'Talletettu ' : 'Nostettu ') + abs(amount) + ' €');
  saveGame();
  showPage('stuff');
  return true;
}
function hasPart(c, part) {
  return c?.owned && book.perks.includes(c.kind + '-' + part);
}
function stuffPage(root) {
  const avatar = row(root);
  ui(avatar, 'strong', book.look.name || 'Oma hahmo');
  btn(avatar, 'Muokkaa hahmoa', openFitting, false, 'positive').id = 'edit-look';
  btn(avatar, 'Poseeraukset · 2', poseMenu).id = 'pose-menu';
  const home = homeNow();
  if (home) {
    const key = nickKey(home),
      deco = (book.decor[key] ??= {});
    const vault = panel(
      root,
      'Kassakaappi · ' + book.safe + ' €',
      'Yhteinen kaikille kodeillesi. Sakko veloitetaan vain mukana olevasta rahasta.',
    );
    const line = row(vault),
      amount = ui(line, 'input');
    amount.id = 'amount';
    amount.type = 'number';
    amount.min = '1';
    amount.value = '50';
    amount.setAttribute('aria-label', 'Summa euroina');
    for (const [txt, sign] of [
      ['Talleta', 1],
      ['Nosta', -1],
    ]) {
      btn(line, txt, () => {
        if (!(Number(amount.value) > 0 && stash(sign * Number(amount.value))))
          $('notice').textContent = 'Valitse käytettävissä oleva summa kokonaisina euroina.';
      });
    }
    const card = panel(root, homeLabel(home), home.city + ' · ' + home.street);
    const rename = row(card),
      input = ui(rename, 'input');
    input.maxLength = 24;
    input.placeholder = 'Kodin nimi';
    input.value = deco.name || '';
    btn(rename, 'Nimeä', () => {
      deco.name = input.value.trim().slice(0, 24);
      saveGame();
      lastMap = -1;
      showPage('stuff');
    });
    const decor = row(card);
    ui(decor, 'span', 'Sisustus');
    for (const [name, value] of [
      ['Meri', 0x26445d],
      ['Sammal', 0x36594a],
      ['Savi', 0x984838],
      ['Luumu', 0x673d60],
    ]) {
      const b = btn(decor, name, () => {
        deco.tone = value;
        roomScene.traverse((o) => {
          if (o.userData.decor) o.material.color.copy(col(value));
        });
        saveGame();
        resume();
      });
      b.style.background = '#' + value.toString(16);
    }
    btn(
      card,
      'Nuku aamuun',
      () => {
        book.prefs.hour = 7.5;
        saveGame();
        resume();
        toast('Hyvää huomenta!');
      },
      !!player.wanted || !!book.work,
    );
  } else
    panel(
      root,
      'Kotona',
      'Osta talo K-valikosta. Kotona voit säästää rahaa, levätä, nimetä talon ja sisustaa.',
    );
  for (const h of property.homes) {
    const line = row(root);
    ui(line, 'strong', homeLabel(h) + ' · ' + h.city);
    btn(line, book.primary === nickKey(h) ? '★ Suosikkikoti' : 'Valitse suosikiksi', () => {
      book.primary = nickKey(h);
      saveGame();
      showPage('stuff');
    });
  }
  const wardrobe = panel(root, 'Vaatekaappi', 'Vaihtaa myös moottoripyörän kuljettajan takin.');
  const line = row(wardrobe),
    jacket = ui(line, 'input');
  jacket.type = 'color';
  jacket.id = 'jacket';
  jacket.title = 'Takin väri';
  jacket.value = '#' + (book.jacket ?? 0xff9218).toString(16).padStart(6, '0');
  function dress(color) {
    book.jacket = color;
    applyJacket();
    saveGame();
    resume();
  }
  btn(line, 'Käytä väriä', () => dress(parseInt(jacket.value.slice(1), 16)), false, 'positive');
  btn(line, 'Alkuperäinen takki', () => dress(null));
  const garage = panel(
    root,
    'Virityspaja',
    'Päivitys kuuluu omalle ajoneuvollesi. Ajoneuvot voit ostaa K-valikosta.',
  );
  for (const kind of Object.keys(property.vehicles)) {
    const r = row(garage);
    ui(r, 'b', modelsForSale[kind].title);
    for (const [key, name, price] of [
      ['engine', 'Moottori +20 %', 240],
      ['brake', 'Jarrut +30 %', 160],
    ]) {
      const id = kind + '-' + key,
        installed = book.perks.includes(id);
      btn(
        r,
        name + (installed ? ' ✓' : ' · ' + price + ' €'),
        () => {
          if (!Object.hasOwn(property.vehicles, kind) || book.perks.includes(id) || player.money < price)
            return;
          player.money -= price;
          book.perks.push(id);
          note(name + ' −' + price + ' €');
          saveGame();
          showPage('stuff');
        },
        installed || player.money < price,
      ).id = id;
    }
    driftSwitch(r, kind);
    const parked = cars.find((c) => c.rideId===activeId(kind) && c.owned && c !== player.inCar);
    if (parked)
      btn(r, 'Talliin', () => {
        cars.splice(cars.indexOf(parked), 1);
        disposeGroup(parked.g);
        lastMap = -1;
        saveGame();
        showPage('stuff');
      });
  }
}
function settingsPage(root) {
  const prefs = book.prefs;
  function slider(p, label, k, a, b, step, suffix = '') {
    const r = row(p);
    const text = ui(r, 'label', label);
    const input = ui(r, 'input'),
      val = ui(r, 'b');
    input.id = 'option-' + k;
    text.htmlFor = input.id;
    input.type = 'range';
    input.min = a;
    input.max = b;
    input.step = step;
    input.value = prefs[k];
    const refresh = () => (val.textContent = k === 'hour' ? hourText() : Math.round(prefs[k] * 100) + suffix);
    input.oninput = () => {
      prefs[k] = +input.value;
      refresh();
    };
    input.onchange = () => {
      configure();
      saveGame();
    };
    refresh();
  }
  function toggle(p, label, k) {
    const r = row(p);
    const t = ui(r, 'label', label),
      v = ui(r, 'input');
    v.type = 'checkbox';
    v.id = 'option-' + k;
    t.htmlFor = v.id;
    v.checked = prefs[k];
    v.onchange = () => {
      prefs[k] = v.checked;
      configure();
      saveGame();
    };
  }
  const time = panel(root, 'Vuorokausi', 'Yksi pelitunti kestää kaksi minuuttia.');
  slider(time, 'Kellonaika', 'hour', 0, 23.99, 0.25);
  toggle(time, 'Pysäytä kello', 'freeze');
  const weather = row(time);
  for (const [k, v] of Object.entries({ auto: 'Vaihteleva', sun: 'Pouta', fog: 'Sumu', rain: 'Sade' })) {
    btn(weather, v, () => {
      prefs.weather = k;
      saveGame();
      showPage('prefs');
    }).setAttribute('aria-pressed', String(k === prefs.weather));
  }
  const grid = ui(root, 'div', '', 'jgrid'),
    picture = panel(grid, 'Kuva ja tekstit'),
    controller = panel(grid, 'Ohjaus ja ääni');
  slider(picture, 'Piirtotarkkuus', 'quality', 0.5, 1.5, 0.25, '%');
  toggle(picture, 'Varjot', 'shadows');
  toggle(picture, 'Suuret vihjeet', 'large');
  toggle(picture, 'Vahva kontrasti', 'contrast');
  slider(controller, 'Hiiren herkkyys', 'sensitivity', 0.25, 2, 0.05, '%');
  toggle(controller, 'Käänteinen pystyakseli', 'invert');
  slider(controller, 'Ääni', 'volume', 0, 1, 0.05, '%');
  ui(controller, 'p', '0 % mykistää pelin kokonaan.');
  const memoryPanel=panel(root,'Hahmojen muisti','Viimeiset viestit ja muistot säilyvät tässä selaimessa. Paikallinen Qwen käyttää niitä vain tällä koneella. Käynnistä NPC.cmd ennen pelaamista.');
  btn(memoryPanel,npcEnabled?'Poista Qwen käytöstä':'Ota Qwen käyttöön',()=>{
    npcEnabled=!npcEnabled;
    store(npcPrefix+'enabled',npcEnabled);
    showPage('prefs');
  });
  btn(memoryPanel,'Tyhjennä hahmojen muistit',()=>{
    if(!confirm('Poistetaanko kaikki hahmojen keskustelumuistot ja Mun Tuben chatit tästä selaimesta?'))return;
    npcSessions.clear();
    closeTubeChat();
    tubeTalk.threads.clear();
    for(const p of peds)if(p.mind)p.mind.state={spoken:0,turns:{}};
    channelChat.people={};
    channelChat.lastTalk=null;
    try{
      for(const k of Object.keys(localStorage))if(k.startsWith((window.NET_ACCOUNT?'net.'+window.NET_ACCOUNT.id+'.':'')+npcPrefix)&&!k.endsWith(npcPrefix+'enabled'))localStorage.removeItem(k);
      $('notice').textContent='Hahmojen muistit tyhjennetty.';
    }catch{$('notice').textContent='Selaimen tallennustilaa ei voitu tyhjentää.';}
  }).id='erase-npc';
}
function downloadFile(blob, name) {
  const link = document.createElement('a');
  link.download = name;
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
function savePage(root) {
  const current = snapshot();
  const header = panel(
    root,
    'Paikallinen tallennus',
    current
      ? $('status').textContent + ' · ' + new Date(current.at).toLocaleString('fi-FI')
      : 'Selaintallennusta ei löytynyt',
  );
  const dl = btn(
    header,
    'Lataa varmuuskopio',
    () => {
      if (!saveGame()) return ($('notice').textContent = 'Tallennus estetty selaimessa.');
      downloadFile(
        new Blob([JSON.stringify(snapshot())], { type: 'application/json' }),
        'Rosvokaupunki-' + Date.now() + '.json',
      );
    },
    !current,
    'positive',
  );
  dl.id = 'export-save';
  if(multiplayer)return;
  const restore = panel(
    root,
    'Palauta pelitilanne',
    'Valitse pelistä ladattu JSON-tiedosto. Palautus korvaa nykyisen pelitilanteen. Verkkokaupungin pitää olla selaimen muistissa.',
  );
  const input = ui(restore, 'input');
  input.type = 'file';
  input.accept = '.json';
  input.id = 'import-save';
  const status = ui(restore, 'p');
  const buttons = row(restore);
  input.onchange = async () => {
    buttons.replaceChildren();
    const f = input.files[0];
    if (!f) return;
    try {
      if (f.size > 1500000) throw Error();
      const data = JSON.parse(await f.text());
      if (input.files[0] !== f) return;
      if (
        !validateSave(data) ||
        !Number.isSafeInteger(data.money) ||
        data.money > 1e9 ||
        (data.cooldowns != null && typeof data.cooldowns !== 'object')
      )
        throw Error();
      const town = [...presets, read(SLOT + '.map')].find(
        (t) => t && t.lat === data.lat && t.lon === data.lon,
      );
      if (!town) {
        status.textContent = 'Lataa kyseinen kaupunki ensin.';
        return;
      }
      status.textContent =
        town.name + ' · ' + data.money + ' € · ' + new Date(data.at).toLocaleString('fi-FI');
      btn(
        buttons,
        'Korvaa tallennus ja avaa peli',
        () => {
          if (!store(SLOT + '.previous', snapshot()) || !store(SLOT, data))
            return (status.textContent = 'Tallennus epäonnistui.');
          restoring = true;
          location.reload();
        },
        false,
        'positive',
      ).id = 'confirm-restore';
    } catch {
      status.textContent = 'Virheellinen tiedosto. Peli säilyi ennallaan.';
    }
  };
}
let restoring = false;
