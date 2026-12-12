// In-game phone. All tools operate on this browser's save and delegate actions to game handlers.
function hidePhone() {
  endPhoneApp();
  $('dialog').classList.remove('handset');
  $('phone').hidden = true;
  $('phone').replaceChildren();
  $('to-phone').hidden = true;
}
function phoneLaunch(open) {
  resume();
  open();
  if (paused) $('to-phone').hidden = false;
}
function openPhone(app = '', more = false) {
  endPhoneApp();
  const pocket = pocketApps.find((x) => x[1] === app);
  const extra = pocket || extraApps.find((x) => x[1] === app);
  const backPage = pocket ? 2 : !!extra;
  stopArcade();
  if (inCustody()) return lockedNotice();
  if (!ready || player.robbing) return toast('Päätä toiminto ennen puhelimen avaamista.');
  if (!paused) openMenu(false);
  $('guide').hidden = true;
  $('dialog').classList.add('handset');
  $('dialog').scrollTop = 0;
  const root = $('phone');
  root.hidden = false;
  root.dataset.skin = String(book.pocket.theme);
  root.replaceChildren();
  const bar = ui(root, 'div', '', 'ph-bar');
  ui(bar, 'span', hourText());
  btn(bar, 'Sulje ×', resume).id = 'phone-close';
  function dock() {
    const r = ui(root, 'div', '', 'ph-dock');
    if (app) btn(r, '‹ Koti', () => openPhone('', backPage)).id = 'phone-home';
    else btn(r, 'Ohjeet', () => phoneLaunch(() => openMenu(false))).id = 'phone-guide';
    if (!app) btn(r, 'Galleria', () => phoneLaunch(() => openGallery('phone'))).id = 'app-gallery';
    if (!app) btn(r, 'Pelit', () => openPhone('Pelit')).id = 'app-games';
    btn(r, 'Tallenna peli', () => {
      const ok = saveGame();
      resume();
      toast(ok ? 'Peli tallennettu' : 'Tallennus estetty');
    }).id = 'phone-save';
    btn(root, '', () => (app ? openPhone('', backPage) : resume()), false, 'ph-bottom').setAttribute(
      'aria-label',
      app ? 'Aloitusnäyttö' : 'Palaa peliin',
    );
  }
  if (app) {
    const body = ui(root, 'div', '', 'ph-body');
    ui(body, 'h2', app);
    if (extra) {
      body.classList.add('ph-extra');
      extra[4](body);
    }
    if (app === 'Pelit') arcadeMenu(body);
    if (app === 'Musiikki') radioPanel(body);
    if (app === 'Muistio') phoneNotes(body);
    if (app === 'Laskin') phoneCalculator(body);
    if (app === 'Lompakko') phoneWallet(body);
    if (app === 'Palvelut') phoneServices(body);
    if (app === 'Talli') phoneRides(body);
    if (app === 'Kodit') phoneHomes(body);
    dock();
    return;
  }
  const cover = ui(root, 'section', '', 'ph-city');
  ui(cover, 'h1', world.name);
  ui(
    cover,
    'p',
    hourText() +
      ' · ' +
      { rain: 'Sade', fog: 'Sumu', sun: 'Pouta' }[weatherNow()] +
      ' · ' +
      (book.look.name || 'Oma hahmo'),
  );
  ui(cover, 'strong', player.money.toLocaleString('fi-FI') + ' €');
  btn(cover, '▶  Mun Tube' + (book.tube.unread.length ? ' · ' + book.tube.unread.length : ''), () =>
    phoneLaunch(() => openGallery('tube')),
  ).id = 'app-tube';
  btn(root, '♫  Musiikki' + (radio.audio.paused ? '' : '  ·  ' + radioSong().name), () =>
    openPhone('Musiikki'),
  ).id = 'app-music';
  const switcher = ui(root, 'nav', '', 'ph-switch');
  switcher.setAttribute('aria-label', 'Sovellussivut');
  for (const [alt, name] of [
    [false, 'Koti'],
    [true, 'Lisää sovelluksia'],
    [2, 'Uudet 15'],
  ]) {
    const b = btn(switcher, name, () => openPhone('', alt));
    b.id = alt === 2 ? 'phone-pocket' : alt ? 'phone-more' : 'phone-first';
    b.setAttribute('aria-pressed', String(more === alt));
  }
  const grid = ui(root, 'div', '', 'ph-apps');
  const native = (fn) => () => phoneLaunch(fn);
  const journal = (page) => native(() => openBook(page));
  function icon(id, name, color, path, fn) {
    const b = btn(grid, '', fn || (() => openPhone(name)), false, 'ph-icon');
    b.id = 'app-' + id;
    b.style.setProperty('--tile', color);
    const ns = 'http://www.w3.org/2000/svg',
      svg = document.createElementNS(ns, 'svg'),
      shape = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    shape.setAttribute('d', path);
    svg.append(shape);
    b.append(svg);
    ui(b, 'span', name);
  }
  if (more) {
    for (const [id, name, color, path] of more === 2 ? pocketApps : extraApps) icon(id, name, color, path);
    dock();
    return;
  }
  icon('map', 'Kartta', '#138063', 'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15M15 6v15', journal('atlas'));
  icon(
    'travel',
    'Matkusta',
    '#246bc2',
    'M3 19h18M5 19l-2 3M19 19l2 3M4 13V6q0-4 8-4t8 4v7q0 4-4 4H8q-4 0-4-4M4 10h16M8 13h.5M16 13h.5M12 2v8',
    native(() => openMenu(true)),
  );
  icon('jobs', 'Työt', '#bd6b21', 'M2 7h20v13H2zM8 7V4h8v3M2 11l10 3 10-3M12 12v4', journal('jobs'));
  icon(
    'camera',
    'Kamera',
    '#536477',
    'M2 7h5l1-3h8l1 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 10h.3',
    native(openFinder),
  );
  icon('shop', 'Kauppa', '#b64c59', 'M5 8h14l2 13H3zM8 11V7a4 4 0 0 1 8 0v4', native(openShop));
  icon('homes', 'Kodit', '#167b94', 'M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7');
  icon(
    'plots',
    'Tontit',
    '#4b7f33',
    'M12 2L1 8l11 6 11-6zM2 13l10 5 10-5M2 17l10 5 10-5',
    native(() => {
      openShop();
      if (level.userData.lots.length) plotShop();
      else shopNote('Valitse Matkusta-valikosta jokin kahdeksasta valmiista kaupungista.');
    }),
  );
  icon('garage', 'Talli', '#475abb', 'M3 17h18v-6l-3-6H6l-3 6zM3 11h18M6 14h2M16 14h2M5 17v3M19 17v3');
  icon(
    'look',
    'Hahmo',
    '#a5529f',
    'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0z',
    native(openFitting),
  );
  icon(
    'wallet',
    'Lompakko',
    '#137858',
    'M21 8H5a2 2 0 0 1 0-4h14v4M3 6v12a2 2 0 0 0 2 2h16V8M21 12h-6v4h6M17 14h.1',
  );
  icon('notes', 'Muistio', '#b88018', 'M4 3h16v18H4zM4 8h16M8 12h8M8 16h6');
  icon(
    'calc',
    'Laskin',
    '#52697b',
    'M4 2h16v20H4zM8 6h8v3H8zM8 13h.3M12 13h.3M16 13h.3M8 17h.3M12 17h.3M16 17h.3',
  );
  icon('services', 'Palvelut', '#246ba6', 'M2 8l10-6 10 6zM4 18h16M2 21h20M6 10v6M12 10v6M18 10v6');
  icon(
    'career',
    'Ura',
    '#ab6427',
    'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 14v5M7 21h10M9 19h6',
    journal('career'),
  );
  icon(
    'prefs',
    'Asetukset',
    '#52677a',
    'M3 6h6M13 6h8M9 4h4v4H9zM3 12h12M19 12h2M15 10h4v4h-4zM3 18h2M9 18h12M5 16h4v4H5z',
    journal('prefs'),
  );
  icon('saves', 'Tallennus', '#6051aa', 'M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8M13 6h.1', journal('saves'));
  dock();
}
function phoneNotes(body) {
  ui(body, 'p', 'Omat muistiinpanot tallentuvat tähän peliin.');
  const field = ui(body, 'textarea');
  field.id = 'phone-note';
  field.value = book.memo;
  field.maxLength = 1200;
  field.placeholder = 'Kirjoita osoite, tavoite tai seuraava tehtävä…';
  field.setAttribute('aria-label', 'Oma muistio');
  const status = ui(body, 'p', field.value.length + ' / 1 200');
  field.oninput = () => {
    book.memo = field.value.slice(0, 1200);
    status.textContent =
      book.memo.length + ' / 1 200 · ' + (saveGame() ? 'Tallennettu' : 'Tallennus estetty');
  };
  btn(body, 'Lisää nykyinen sijainti', () => {
    const pos = room ? exitSpot : player;
    field.value = (
      field.value +
      (field.value ? '\n' : '') +
      world.name +
      ' · ' +
      (room?.name || roadAt(pos.x, pos.y).r?.name || 'Keskusta') +
      ' (' +
      Math.round(pos.x) +
      ', ' +
      Math.round(pos.y) +
      ')'
    ).slice(0, 1200);
    field.oninput();
  }).id = 'note-location';
}
function phoneCalculator(body) {
  const hint = ui(body, 'p', 'Laske esimerkiksi tontin ja talon hinta.');
  const display = ui(body, 'output', '0');
  display.id = 'calc-result';
  const keys = ui(body, 'div', '', 'ph-keys');
  let raw = '0',
    base = null,
    op = '',
    next = false;
  function reset() {
    raw = '0';
    base = null;
    op = '';
    next = false;
  }
  function apply() {
    const x = Number(raw);
    const value =
      op === '+' ? base + x : op === '−' ? base - x : op === '×' ? base * x : op === '÷' ? base / x : x;
    if (!Number.isFinite(value)) {
      reset();
      next = true;
      return false;
    }
    raw = String(+value.toPrecision(12));
    base = null;
    op = '';
    next = true;
    return true;
  }
  for (const key of [
    'C',
    '⌫',
    '±',
    '÷',
    '7',
    '8',
    '9',
    '×',
    '4',
    '5',
    '6',
    '−',
    '1',
    '2',
    '3',
    '+',
    '0',
    ',',
    '=',
  ]) {
    const b = btn(keys, key, () => {
      if (key === 'C') reset();
      else if (key === '⌫') {
        raw = next || raw.length === 1 ? '0' : raw.slice(0, -1);
        if (raw === '-') raw = '0';
        next = false;
      } else if (key === '±') {
        if (Number(raw)) raw = String(-Number(raw));
      } else if (/[0-9,]/.test(key)) {
        if (next) {
          raw = '0';
          next = false;
        }
        if (key === ',') {
          if (!raw.includes('.') && !raw.includes('e')) raw += '.';
        } else if (raw.length < 12) raw = raw === '0' ? key : raw + key;
      } else {
        if (op && !next && !apply()) {
          display.value = 'Virhe';
          hint.textContent = 'Nollalla ei voi jakaa.';
          return;
        }
        if (key === '=') {
          next = true;
          op = '';
          base = null;
        } else {
          base = Number(raw);
          op = key;
          next = true;
        }
      }
      hint.textContent = op ? String(base).replace('.', ',') + ' ' + op : 'Vain laskutoimitus · saldo säilyy';
      display.value = raw.replace('.', ',');
    });
    if (key === '=') b.style.gridColumn = 'span 2';
  }
}
function phoneCard(body, title, desc) {
  const card = ui(body, 'section', '', 'ph-card');
  ui(card, 'strong', title);
  if (desc) ui(card, 'p', desc);
  return card;
}
function phoneWallet(body) {
  const card = phoneCard(
    body,
    player.money.toLocaleString('fi-FI') + ' € mukana',
    'Kassakaapissa ' + book.safe.toLocaleString('fi-FI') + ' €',
  );
  if (homeNow()) {
    const actions = row(card);
    for (const n of [50, -50])
      btn(
        actions,
        n > 0 ? 'Talleta 50 €' : 'Nosta 50 €',
        () => {
          stash(n);
          openPhone('Lompakko');
        },
        n > 0 ? player.money < 50 : book.safe < 50,
      );
  } else ui(card, 'p', 'Talletukset ja nostot onnistuvat omassa kodissa.');
  const total = property.plots.length;
  phoneCard(
    body,
    'Omistukset',
    total +
      ' tonttia · ' +
      property.homes.length +
      ' kotia · ' +
      Object.keys(property.vehicles).length +
      ' ajoneuvoa',
  );
  const prices = [...level.userData.lots].filter((p) => !lotDeed(p)).map((p) => p.price);
  const own = level.userData.lots.some((p) => lotDeed(p)?.model === null);
  if (own || prices.length) {
    const target = housePlans[0].price + (own ? 0 : min(...prices));
    const c = phoneCard(
      body,
      own ? 'Edullisin talo' : 'Tontti ja edullisin talo',
      target +
        ' € · ' +
        (player.money >= target ? 'Rahat riittävät' : 'Puuttuu ' + (target - player.money) + ' €'),
    );
    const bar = ui(c, 'progress');
    bar.max = target;
    bar.value = min(target, player.money);
  }
}
function phoneServices(body) {
  policeCard(body);
  marketLink(body);
  parkMenu(body);
  const locked = room || player.inCar || player.wanted || book.work;
  if (locked) ui(body, 'p', 'Siirry ulos jalan. Työn ja etsinnän pitää olla päättyneet.');
  for (const d of level.userData.civic) {
    const name = publicSites[d.civic].name;
    const c = phoneCard(body, name + ' · ' + Math.round(dist(d, room ? exitSpot : player)) + ' m');
    btn(c, 'Mene ovelle', () => visitSite(d), !!locked || footBlocked(d.x, d.y)).id = 'phone-' + d.civic;
  }
  btn(body, 'Avaa kartta', () => phoneLaunch(() => openBook('atlas')));
}
function phoneHomes(body) {
  if (!property.homes.length)
    ui(
      body,
      'p',
      'Sinulla ei ole vielä omaa kotia. Voit rakentaa tontille tai ostaa tavallisen talon sen sisältä.',
    );
  if (player.wanted) ui(body, 'p', 'Palaa kotiin etsinnän päätyttyä.');
  for (const h of property.homes) {
    const c = phoneCard(body, homeLabel(h), h.city);
    btn(
      c,
      'Kotiin',
      () =>
        phoneLaunch(() => {
          openShop();
          visitHome(h);
        }),
      !!player.wanted || homeNow() === h,
    );
  }
  btn(body, 'Tontit ja talot', () =>
    phoneLaunch(() => {
      openShop();
      if (level.userData.lots.length) plotShop();
    }),
  );
}
function phoneRides(body) {
  if (room || player.inCar) ui(body, 'p', 'Ajoneuvon voi kutsua ulkona jalan.');
  for (const [kind, m] of Object.entries(modelsForSale)) {
    const owned = Object.hasOwn(property.vehicles, kind);
    const c = phoneCard(body, m.title, owned ? 'Kunto 100 % · Kestää kolarit' : m.price + ' €');
    btn(
      c,
      owned ? 'Kutsu viereen' : 'Avaa kauppa',
      () =>
        phoneLaunch(() => {
          openShop();
          if (owned) summon(kind);
          else $('buy-' + kind)?.scrollIntoView({ block: 'center' });
        }),
      owned && !!(room || player.inCar),
    );
  }
}
$('phone-key').onclick = () => openPhone();
$('to-phone').onclick = () => {
  resume();
  openPhone();
};
