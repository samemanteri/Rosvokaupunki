// Second home screen. Real-time UI callbacks must stop when the phone closes.
const extraApps = [
  [
    'weather',
    'Sää',
    '#257ac2',
    'M6 19a4 4 0 0 1 0-8 6 6 0 0 1 12 0 4 4 0 0 1 0 8zM3 3l2 2M12 1v2M21 3l-2 2',
    skyApp,
  ],
  ['clock', 'Kello', '#894899', 'M12 3a9 9 0 1 0 .1 0M12 7v5l4 2', timeApp],
  ['timer', 'Sekuntikello', '#b74740', 'M12 6a8 8 0 1 0 .1 0M9 2h6M12 2v4M12 14l3-4M19 4l2 2', stopwatchApp],
  ['compass', 'Kompassi', '#376cb4', 'M12 2a10 10 0 1 0 .1 0M16 7l-2 7-6 3 2-7z', compassApp],
  [
    'stores',
    'Liikkeet',
    '#1b8261',
    'M4 10v11h16V10M2 9l2-6h16l2 6q-2 5-5 0-2 5-5 0-2 5-5 0-3 5-5 0M9 21v-6h6v6',
    storesApp,
  ],
  ['passport', 'Passi', '#9d3e67', 'M4 2h16v20H4zM12 5a5 5 0 1 0 .1 0M7 10h10M9 18h6', passportApp],
  [
    'goal',
    'Säästöpossu',
    '#bd5575',
    'M4 11l-2-2M6 8l1-4 4 2h4a5 5 0 0 1 5 5h2v5h-3l-1 4h-3v-2H9v2H6v-3Q0 15 6 8M10 9h4M17 11h.2',
    goalApp,
  ],
  [
    'todo',
    'Muistilista',
    '#a97729',
    'M9 4h11M9 12h11M9 20h11M2 4l2 2 3-4M2 12l2 2 3-4M2 20l2 2 3-4',
    todoApp,
  ],
  [
    'walk',
    'Lenkki',
    '#278a7a',
    'M14 4a2 2 0 1 0 .1 0M5 11l5-4 4 2 4 3h3M12 9l-3 6 6 2 1 5M10 15l-6 6',
    walkApp,
  ],
  ['trip', 'Ajotilastot', '#2e61ab', 'M2 17a10 10 0 1 1 20 0M12 14l5-6M5 19h14M5 13h2M8 7l1 2', tripApp],
  ['outfit', 'Asut', '#754ab2', 'M8 3l-6 4 3 5 2-2v11h10V10l2 2 3-5-6-4q-4 6-8 0', outfitApp],
  [
    'people',
    'Kaverit',
    '#296781',
    'M9 3a4 4 0 1 0 .1 0M2 20v-1a7 6 0 0 1 14 0v1M16 4q6 3 0 7M17 14q5 1 5 6',
    peopleApp,
  ],
  ['dice', 'Nopat', '#a53b5b', 'M3 3h18v18H3zM7 7h.4M17 7h.4M12 12h.4M7 17h.4M17 17h.4', diceApp],
  [
    'xo',
    'Ristinolla',
    '#237169',
    'M8 2v20M16 2v20M2 8h20M2 16h20M2 2l4 4M6 2L2 6M12 10a2 2 0 1 0 .1 0',
    xoApp,
  ],
];
let phoneTicker = null;
const timerAppState = { start: null, ms: 0, laps: [] };
function endPhoneApp() {
  clearInterval(phoneTicker);
  phoneTicker = null;
}
function readApps(s) {
  const rows = Array.isArray(s?.tasks) ? s.tasks : [];
  return {
    tasks: rows
      .filter((t) => typeof t?.text === 'string' && t.text.trim())
      .slice(0, 20)
      .map((t) => ({ text: t.text.slice(0, 60), done: !!t.done })),
    goal: Number.isFinite(s?.goal) ? clamp(Math.round(s.goal), 1, 999999) : 850,
    jog: Number.isFinite(s?.jog) ? max(0, s.jog) : null,
    km: [1, 3, 5].includes(s?.km) ? s.km : 1,
    trip: ['car', 'bike', 'drift'].map((_, i) => validStat(s?.trip?.[i])),
    drift: validStat(s?.drift),
    outfits: Array.from({ length: 3 }, (_, i) => {
      const a = s?.outfits?.[i];
      return a?.look ? { look: cleanLook(a.look), jacket: validPaint(a.jacket) ? a.jacket : null } : null;
    }),
    wins: floor(validStat(s?.wins)),
  };
}
function appButton(parent, title, fn, id) {
  const b = btn(parent, title, fn, false, 'app-action');
  if (id) b.id = id;
  return b;
}
function appProgress(parent, value, total) {
  const p = ui(parent, 'progress');
  p.max = total;
  p.value = clamp(value, 0, total);
}
function refreshApp(name) {
  saveGame();
  openPhone(name);
}
function skyApp(root) {
  const names = { sun: '☀ Pouta', fog: '☁ Sumu', rain: '☂ Sade', auto: 'Automaattinen' };
  const card = phoneCard(root, names[weatherNow()], world.name + ' · ' + hourText());
  ui(
    card,
    'p',
    weatherNow() === 'rain'
      ? 'Märällä kadulla renkaat luistavat helpommin.'
      : 'Näkyvyys ja valaistus seuraavat pelin säätä.',
  );
  for (const [id, title] of Object.entries(names))
    appButton(
      root,
      (book.prefs.weather === id ? '✓  ' : '') + title,
      () => {
        book.prefs.weather = id;
        refreshApp('Sää');
      },
      'weather-' + id,
    );
}
function timeApp(root) {
  const p = book.prefs;
  phoneCard(root, hourText(), p.freeze ? 'Pelikello pysäytetty' : 'Pelikello käy, kun palaat peliin.');
  for (const [h, name] of [
    [6, 'Aamu'],
    [12, 'Päivä'],
    [17.75, 'Auringonlasku'],
    [23, 'Yö'],
  ])
    appButton(
      root,
      name,
      () => {
        p.hour = h;
        refreshApp('Kello');
      },
      'time-' + floor(h),
    );
  appButton(
    root,
    p.freeze ? 'Käynnistä kello' : 'Pysäytä kello',
    () => {
      p.freeze = !p.freeze;
      refreshApp('Kello');
    },
    'time-freeze',
  );
}
function stopwatchApp(root) {
  const t = timerAppState;
  const elapsed = () => t.ms + (t.start === null ? 0 : performance.now() - t.start);
  const display = ui(root, 'strong', '', 'app-number');
  const fmt = (n) => radioTime(n / 1000) + ',' + String(floor(n / 10) % 100).padStart(2, '0');
  const tick = () => (display.textContent = fmt(elapsed()));
  tick();
  phoneTicker = setInterval(tick, 42);
  appButton(
    root,
    t.start === null ? 'Aloita' : 'Pysäytä',
    () => {
      if (t.start !== null) {
        t.ms = elapsed();
        t.start = null;
      } else t.start = performance.now();
      openPhone('Sekuntikello');
    },
    'timer-toggle',
  );
  appButton(
    root,
    'Väliaika',
    () => {
      t.laps.unshift(elapsed());
      t.laps.length = min(t.laps.length, 8);
      openPhone('Sekuntikello');
    },
    'timer-lap',
  );
  appButton(
    root,
    'Nollaa',
    () => {
      t.ms = 0;
      t.start = null;
      t.laps = [];
      openPhone('Sekuntikello');
    },
    'timer-reset',
  );
  ui(root, 'p', 'Aika jatkuu myös puhelimen ollessa kiinni. Nollautuu, kun lataat pelin uudelleen.');
  for (const lap of t.laps) ui(root, 'div', fmt(lap), 'app-lap');
}
const phoneSpot = () => (room ? exitSpot : player);
function appRoute(p) {
  if (book.work) return toast('Päätä työ ennen opastusta.');
  if (!inArea(p)) return toast('Kohde on pelialueen ulkopuolella.');
  book.pin = { ...safePoint(p), city: cityKey() };
  workSpot(book.pin, 'pin');
  saveGame();
  resume();
  toast(room ? 'Opastus näkyy ulkona' : 'Opastus käynnissä');
}
function compassApp(root) {
  const p = phoneSpot(),
    deg = ((Math.round((p.heading * 180) / PI) % 360) + 360) % 360;
  const card = phoneCard(
    root,
    ['Pohjoinen', 'Koillinen', 'Itä', 'Kaakko', 'Etelä', 'Lounas', 'Länsi', 'Luode'][
      Math.round(deg / 45) % 8
    ] +
      ' · ' +
      deg +
      '°',
    (roadAt(p.x, p.y).r?.name || world.name) + ' · ' + Math.round(height(p.x, p.y)) + ' m pelimaastossa',
  );
  ui(card, 'div', '↑', 'app-compass').style.transform = 'rotate(' + deg + 'deg)';
  appButton(
    root,
    'Merkitse sijainti',
    () => {
      if (!inArea(p)) return;
      if (!book.favorites.some((f) => f.city === cityKey() && dist(f, p) < 2))
        book.favorites.unshift({
          ...safePoint(p),
          city: cityKey(),
          label: roadAt(p.x, p.y).r?.name || 'Oma merkki',
        });
      book.favorites.length = min(book.favorites.length, 40);
      refreshApp('Kompassi');
    },
    'compass-pin',
  );
  for (const f of book.favorites.filter((f) => f.city === cityKey()).slice(0, 8))
    appButton(root, 'Opasta · ' + f.label + ' · ' + Math.round(dist(f, p)) + ' m', () => appRoute(f));
}
function storesApp(root) {
  marketLink(root);
  const pos = phoneSpot(),
    list = level.userData.street.labels
      .map((l) => {
        for (let i = 1.6; i <= 5; i += 0.6) {
          const p = { x: l.x + i * l.dy, y: l.y - i * l.dx };
          if (inArea(p) && !blocked(p.x, p.y, 0.48)) return { ...p, name: l.name, real: l.osm };
        }
      })
      .filter(Boolean)
      .sort((a, b) => dist(pos, a) - dist(pos, b));
  const input = ui(root, 'input');
  input.placeholder = 'Hae liikkeen nimellä';
  input.id = 'store-query';
  input.maxLength = 50;
  input.setAttribute('aria-label', input.placeholder);
  const results = ui(root, 'div');
  const draw = () => {
    results.replaceChildren();
    const seen = new Set();
    for (const s of list) {
      if (seen.has(s.name) || !s.name.toLowerCase().includes(input.value.toLowerCase().trim())) continue;
      seen.add(s.name);
      const card = phoneCard(
        results,
        s.name,
        Math.round(dist(s, pos)) + ' m · ' + (s.real ? 'OpenStreetMap' : 'Pelin liike'),
      );
      appButton(card, 'Opasta näyteikkunalle', () => appRoute(s)).disabled = !!book.work;
      if (seen.size === 8) break;
    }
    if (!seen.size) ui(results, 'p', 'Tällä haulla ei löytynyt liikkeitä.');
  };
  input.oninput = draw;
  draw();
}
function passportApp(root) {
  const c = phoneCard(
    root,
    book.visits.length + ' / ' + presets.length + ' kaupunkia',
    '★ Kaupunkimerkki kerätty',
  );
  appProgress(c, book.visits.length, presets.length);
  for (const p of presets)
    appButton(
      root,
      (book.coins.includes(p.name) ? '★ ' : book.visits.includes(p.name) ? '✓ ' : '○ ') + p.name,
      () => {
        phoneLaunch(() => {
          openMenu(true);
          travel(p.name);
        });
      },
    ).disabled = p === world;
}
function goalApp(root) {
  const a = book.apps,
    total = book.safe + player.money;
  const card = phoneCard(
    root,
    total.toLocaleString('fi-FI') + ' € / ' + a.goal.toLocaleString('fi-FI') + ' €',
    total >= a.goal ? 'Tavoite täynnä!' : 'Puuttuu ' + (a.goal - total) + ' €',
  );
  appProgress(card, total, a.goal);
  for (const [id, m] of Object.entries(modelsForSale))
    appButton(
      root,
      m.title + ' · ' + m.price + ' €',
      () => {
        a.goal = m.price;
        refreshApp('Säästöpossu');
      },
      'goal-' + id,
    );
  const field = ui(root, 'input');
  field.type = 'number';
  field.min = 1;
  field.max = 999999;
  field.placeholder = 'Oma tavoite euroina';
  field.setAttribute('aria-label', field.placeholder);
  appButton(root, 'Vaihda tavoite', () => {
    if (field.valueAsNumber >= 1 && field.checkValidity()) {
      a.goal = field.valueAsNumber;
      refreshApp('Säästöpossu');
    } else field.reportValidity();
  });
}
function todoApp(root) {
  const tasks = book.apps.tasks;
  const form = ui(root, 'form'),
    field = ui(form, 'input');
  field.placeholder = 'Lisää oma tehtävä';
  field.id = 'todo-field';
  field.maxLength = 60;
  field.setAttribute('aria-label', field.placeholder);
  const add = appButton(form, tasks.length >= 20 ? 'Lista on täynnä' : 'Lisää', null, 'todo-add');
  add.type = 'submit';
  add.disabled = tasks.length >= 20;
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!field.value.trim() || tasks.length >= 20) return;
    tasks.unshift({ text: field.value.trim(), done: false });
    refreshApp('Muistilista');
  };
  ui(root, 'p', tasks.filter((t) => t.done).length + ' / ' + tasks.length + ' valmiina');
  tasks.forEach((t, i) => {
    const r = ui(root, 'div', '', 'ph-line');
    const b = appButton(
      r,
      (t.done ? '✓ ' : '○ ') + t.text,
      () => {
        t.done = !t.done;
        refreshApp('Muistilista');
      },
      'todo-' + i,
    );
    b.setAttribute('aria-pressed', String(t.done));
    appButton(r, '×', () => {
      tasks.splice(i, 1);
      refreshApp('Muistilista');
    }).setAttribute('aria-label', 'Poista ' + t.text);
  });
}
function walkApp(root) {
  const a = book.apps,
    metres = a.jog === null ? 0 : max(0, book.walk - a.jog),
    goal = 1000 * a.km;
  const c = phoneCard(
    root,
    Math.round(metres) + ' / ' + goal + ' m',
    metres >= goal ? 'Lenkki valmis!' : 'Lasketaan ulkona kuljettu matka jalan.',
  );
  appProgress(c, metres, goal);
  for (const km of [1, 3, 5])
    appButton(
      root,
      'Aloita ' + km + ' km',
      () => {
        a.jog = book.walk;
        a.km = km;
        refreshApp('Lenkki');
      },
      'walk-' + km,
    );
  ui(root, 'p', 'Yhteensä jalan ' + (book.walk / 1000).toFixed(2).replace('.', ',') + ' km');
}
function tripApp(root) {
  const a = book.apps,
    values = [book.car, book.bike, a.drift];
  for (const [i, name] of ['Auto', 'Moottoripyörä', 'Luistossa'].entries())
    phoneCard(
      root,
      name,
      Math.round(max(0, values[i] - a.trip[i])) + ' m · Kaikkiaan ' + Math.round(values[i]) + ' m',
    );
  ui(
    root,
    'p',
    'Huippunopeus ' + Math.round(book.record) + ' km/h · Driftissä pidä Shift pohjassa ja käännä vauhdissa.',
  );
  appButton(
    root,
    'Nollaa matkamittari',
    () => {
      a.trip = values;
      refreshApp('Ajotilastot');
    },
    'trip-reset',
  );
}
function outfitApp(root) {
  ui(root, 'p', 'Tallenna nykyinen tyyli ja vaihda siihen myöhemmin. Nimi pysyy samana.');
  book.apps.outfits.forEach((v, i) => {
    const card = phoneCard(
      root,
      'Asu ' + (i + 1),
      v ? haircuts[v.look.cut] + (v.look.pack ? ' · Reppu' : '') : 'Tyhjä',
    );
    if (v) {
      card.style.borderLeft = '6px solid #' + (v.jacket ?? looks.jacket[1]).toString(16).padStart(6, '0');
      appButton(
        card,
        'Pue',
        () => {
          const name = book.look.name;
          book.look = { ...v.look, name };
          book.jacket = v.jacket;
          applyJacket();
          saveGame();
          resume();
          toast('Asu vaihdettu');
        },
        'wear-' + i,
      );
    }
    appButton(
      card,
      v ? 'Korvaa nykyisellä' : 'Tallenna nykyinen',
      () => {
        book.apps.outfits[i] = { look: { ...book.look }, jacket: book.jacket };
        refreshApp('Asut');
      },
      'outfit-' + i,
    );
  });
}
function peopleApp(root) {
  for (const [i, p] of regulars.entries()) {
    const card = phoneCard(root, p.icon + ' ' + p.name, p.bio);
    appButton(
      card,
      'Lähetä viesti',
      () =>
        phoneLaunch(() => {
          tubeTalk.selected = i;
          openGallery('tube');
          $('tube-chat').click();
        }),
      'dm-' + i,
    );
  }
}
function diceApp(root) {
  let count = 2;
  const value = ui(root, 'div', '⚄ ⚂', 'app-dice'),
    total = ui(root, 'strong', 'Heitä 1–3 noppaa');
  const row = ui(root, 'div', '', 'ph-line');
  function roll() {
    const a = Array.from({ length: count }, () => 1 + floor(Math.random() * 6));
    value.textContent = a.map((n) => String.fromCharCode(9855 + n)).join(' ');
    total.textContent = 'Yhteensä ' + a.reduce((s, n) => s + n, 0);
  }
  for (let i = 1; i <= 3; i++)
    appButton(
      row,
      i + ' ×',
      () => {
        count = i;
        roll();
      },
      'dice-' + i,
    );
  appButton(root, 'Heitä uudelleen', roll, 'dice-roll');
}
function xoApp(root) {
  const board = Array(9).fill(''),
    win = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
  const status = ui(root, 'p', 'Sinä olet X. Pete on O.'),
    tiles = ui(root, 'div', '', 'xo-grid');
  const score = ui(root, 'p', 'Voitot ' + book.apps.wins);
  const won = (m) => win.some((row) => row.every((i) => board[i] === m));
  function finish() {
    const end = won('X') || won('O') || board.every(Boolean);
    if (end) {
      status.textContent = won('X') ? 'Voitit!' : won('O') ? 'Pete voitti!' : 'Tasapeli!';
      if (won('X')) {
        score.textContent = 'Voitot ' + ++book.apps.wins;
        saveGame();
      }
    }
    for (const [i, b] of [...tiles.children].entries()) {
      b.disabled = end || !!board[i];
      b.textContent = board[i];
      b.dataset.mark = board[i];
    }
    return end;
  }
  function move(i) {
    if (board[i]) return;
    board[i] = 'X';
    if (finish()) return;
    const empty = board.map((_, k) => k).filter((k) => !board[k]);
    const tryMove = (mark) =>
      empty.find((k) => {
        board[k] = mark;
        const w = won(mark);
        board[k] = '';
        return w;
      });
    const k = tryMove('O') ?? tryMove('X') ?? (!board[4] ? 4 : empty[floor(Math.random() * empty.length)]);
    board[k] = 'O';
    finish();
  }
  board.forEach((_, i) => btn(tiles, '', () => move(i)).setAttribute('aria-label', 'Ruutu ' + (i + 1)));
  appButton(root, 'Uusi peli', () => openPhone('Ristinolla'), 'xo-again');
}
