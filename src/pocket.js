// Third home screen. Do not retain DOM nodes in the save.
const pocketApps = [
  ['field', 'Luontokirja', '#297e53', 'M3 19Q3 3 21 3Q21 21 6 18M3 22 16 8M9 15v-5M9 15h6', fieldBook],
  [
    'bus',
    'Bussi',
    '#265eb0',
    'M4 19V6Q4 2 12 2T20 6v13zM4 13h16M4 7h16M8 16h.1M16 16h.1M7 19v3M17 19v3',
    busApp,
  ],
  ['revenue', 'Striimitulot', '#008774', 'M3 4v17h18M7 17v-4M12 17V9M17 17V6M4 10l5-4 4 1 6-5', incomeApp],
  [
    'desk',
    'Studiot',
    '#b34268',
    'M8 6a4 4 0 1 1 8 0v5a4 4 0 0 1-8 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8',
    deskApp,
  ],
  [
    'compare',
    'Talovertailu',
    '#8951b7',
    'M2 9l6-6 6 6M4 8v12h8V8M7 20v-6h2v6M13 11l4-4 5 5M15 20h6v-8',
    compareApp,
  ],
  [
    'kitchen',
    'Keittiö',
    '#c65d2a',
    'M5 14a5 5 0 1 1 2-9q5-7 10 0a5 5 0 1 1 2 9v7H5zM5 17h14M10 14v-3M14 14v-3',
    kitchenApp,
  ],
  ['shoots', 'Kuvauslista', '#a06d2a', 'M3 6h12v13H3zM15 10l6-3v11l-6-3zM6 12l2 2 4-5', shootList],
  ['beats', 'Biittikone', '#8b48c7', 'M4 8v8M8 4v16M12 9v6M16 2v20M20 6v12', beatApp],
  ['pixels', 'Pikselit', '#c33b77', 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM16 13v9M12 17h9', pixelApp],
  ['slide', 'Liukupeli', '#307994', 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 18h8m-4-4 4 4-4 4', slideApp],
  [
    'sequence',
    'Värisarja',
    '#a64440',
    'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 3v18M3 12h18M15 8h1',
    sequenceApp,
  ],
  [
    'quiz',
    'Maavisa',
    '#277da8',
    'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M3 9h18M3 15h18M12 2q-8 10 0 20 8-10 0-20',
    quizApp,
  ],
  ['react', 'Reaktio', '#b07712', 'M14 2 4 14h7l-1 8 10-13h-7z', reactionApp],
  ['themes', 'Taustat', '#5372a6', 'M3 3h18v18H3zM3 18l6-7 5 5 3-4 4 5M15 7a2 2 0 1 0 .1 0', themeApp],
  [
    'lottery',
    'Arvonta',
    '#2f856e',
    'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 2v20M2 12h20M5 5l14 14M5 19 19 5',
    drawApp,
  ],
];
const phoneSkins = ['Merituuli', 'Revontulet', 'Auringonlasku', 'Mustikka', 'Hiili'];
const blankArt = '0'.repeat(100);
function readPocket(s) {
  const ids = (list, maxId) =>
    Array.isArray(list) ? [...new Set(list.filter((v) => Number.isInteger(v) && v >= 0 && v < maxId))] : [];
  const shots = validSights(s?.shots);
  return {
    theme: floor(validStat(s?.theme, 4)),
    found: ids(s?.found, 100),
    shots,
    done: validSights(s?.done).filter((v) => shots.includes(v)),
    art: typeof s?.art === 'string' && /^[0-7]{100}$/.test(s.art) ? s.art : blankArt,
    beats:
      typeof s?.beats === 'string' && /^[01]{32}$/.test(s.beats)
        ? s.beats
        : '10001000001000101010101000000100',
    bpm: [80, 100, 120, 140].includes(s?.bpm) ? s.bpm : 100,
    trips: floor(validStat(s?.trips)),
    bakes: floor(validStat(s?.bakes)),
    slide: floor(validStat(s?.slide)),
    quiz: floor(validStat(s?.quiz, 8)),
    sequence: floor(validStat(s?.sequence)),
    reaction: floor(validStat(s?.reaction, 60000)),
    tickets: Array.isArray(s?.tickets)
      ? s.tickets
          .filter((t) => typeof t === 'string' && t.trim())
          .map((t) => t.slice(0, 24))
          .slice(0, 16)
      : ['Kävely', 'Striimi', 'Kuvausmatka', 'Fanikuva'],
    wages: floor(validStat(s?.wages)),
    pays: Array.isArray(s?.pays)
      ? s.pays.slice(0, 10).map((p) => ({
          amount: floor(validStat(p?.amount)),
          tips: floor(validStat(p?.tips)),
          sights: floor(validStat(p?.sights)),
          studio: floor(validStat(p?.studio)),
          city: typeof p?.city === 'string' ? p.city.slice(0, 48) : '',
        }))
      : [],
  };
}
function recordShow(w, amount, tips, extra, studio) {
  const a = book.pocket;
  a.wages += amount;
  a.pays.unshift({ amount, tips, sights: extra, studio, city: world.name });
  a.pays.length = min(10, a.pays.length);
}
function pocketField(root, name, placeholder) {
  const f = ui(root, 'input');
  f.placeholder = placeholder;
  f.id = name;
  f.setAttribute('aria-label', placeholder);
  f.maxLength = 45;
  return f;
}
function pocketStat(root, title, text) {
  const c = phoneCard(root, title, text);
  c.classList.add('pk-banner');
  return c;
}
// Stop at the visible edge of a solid exhibit, before its own collision circle.
function fieldVisible(p, from = player) {
  const d = dist(from, p);
  if (d > 3.25) return false;
  for (let t = 0.16; t < d - p.r - 0.045; t += 0.16) {
    if (blocked(mix(from.x, p.x, t / d), mix(from.y, p.y, t / d), 0.035)) return false;
  }
  return true;
}
function fieldBook(root) {
  const a = book.pocket;
  const card = pocketStat(
    root,
    a.found.length + ' / 100 löytöä',
    'Mene kohteen lähelle ja merkitse havainto. Vanha havainto säilyy kaupunkia vaihtaessa.',
  );
  appProgress(card, a.found.length, 100);
  const near =
    !room &&
    !player.inCar &&
    level.userData.parkItems
      .filter((p) => !a.found.includes(p.id) && fieldVisible(p))
      .sort((a, b) => dist(player, a) - dist(player, b))[0];
  if (near)
    appButton(
      card,
      'Kirjaa · ' + near.o.name,
      () => {
        if (!a.found.includes(near.id)) {
          a.found.push(near.id);
          refreshApp('Luontokirja');
        }
      },
      'field-mark',
    );
  const f = pocketField(root, 'field-search', 'Hae nimellä, esim. kivi'),
    list = ui(root, 'div');
  const draw = () => {
    list.replaceChildren();
    for (const p of level.userData.parks) {
      const hits = p.list.filter((q) =>
        q.o.name.toLocaleLowerCase('fi').includes(f.value.trim().toLocaleLowerCase('fi')),
      );
      if (!hits.length) continue;
      const c = phoneCard(
        list,
        p.name,
        hits.map((q) => (a.found.includes(q.id) ? '✓ ' : '') + q.o.name).join(' · '),
      );
      btn(
        c,
        'Käy puistossa',
        () => parkVisit(p),
        !!(room || player.inCar || player.wanted || book.work || activeDispute() || footBlocked(p.x, p.y)),
      ).id = 'field-visit-' + p.theme;
      btn(c, 'Opasta', () => appRoute(p), !!book.work);
    }
    if (!list.children.length) ui(list, 'p', 'Ei osumia tässä kaupungissa.');
  };
  f.oninput = draw;
  draw();
}
function busApp(root) {
  const pos = phoneSpot(),
    locked = !!(room || player.inCar || player.wanted || book.work || activeDispute());
  const card = pocketStat(
    root,
    'Kaupunkilippu · 3 €',
    locked
      ? 'Nouse kyytiin ulkona jalan, kun työ, etsintä ja riita ovat päättyneet.'
      : 'Pelin pikamatka valitulle pysäkille. Saldo ' + player.money.toLocaleString('fi-FI') + ' € · Matkoja ' + book.pocket.trips,
  );
  const list = level.userData.stops
    .map((d, i) => {
      const [x, y] = localPoint(d, 0, 1.08);
      return { x, y, i, name: roadAt(x, y).r?.name || 'Keskusta', heading: atan2(d.nx, d.ny) };
    })
    .filter((p) => inArea(p) && !blocked(p.x, p.y, 0.46))
    .sort((a, b) => dist(pos, a) - dist(pos, b));
  if (!list.length) ui(card, 'p', 'Tällä alueella ei ole pysäkkejä.');
  for (const d of list) {
    const c = phoneCard(root, d.name + ' · ' + (d.i + 1), Math.round(dist(pos, d)) + ' m');
    const busy = footBlocked(d.x, d.y) || dist(pos, d) < 5;
    btn(
      c,
      busy ? 'Ei vapaata matkaa' : player.money < 3 ? 'Rahat eivät riitä' : 'Matkusta · 3 €',
      (e) => {
        if (!e.currentTarget.isConnected || !paused || locked || player.money < 3 || footBlocked(d.x, d.y))
          return;
        stopMotion();
        player.x = d.x;
        player.y = d.y;
        player.heading = cam.yaw = d.heading;
        cam.reach = null;
        cam.orbit = 0;
        book.pin = guide = null;
        player.money -= 3;
        book.pocket.trips++;
        paintNear(d.x, d.y);
        note('Bussimatka · ' + d.name + ' −3 €');
        resume();
        saveGame();
        toast('Pysäkki · ' + d.name);
      },
      locked || busy || player.money < 3,
      'pk-trip',
    ).id = 'bus-' + d.i;
    btn(c, 'Opasta', () => appRoute(d), !!book.work);
  }
}
function incomeApp(root) {
  const a = book.pocket;
  pocketStat(
    root,
    'Striimeistä ' + a.wages + ' €',
    'Kirjanpito alkaa tämän päivityksen ensimmäisestä maksetusta lähetyksestä.',
  );
  const c = phoneCard(
    root,
    'Palkkalaskuri',
    'Vähintään 30 s. Valitse nähtävyyksien määrä ja studion taso. Arvio ilman tippejä ja putkibonusta.',
  );
  const fields = [];
  for (const [name, maxV] of [
    ['Kohteet', 8],
    ['Studiotaso', 3],
  ]) {
    const lab = ui(c, 'label', name);
    const f = ui(lab, 'input');
    f.type = 'range';
    f.min = 0;
    f.max = maxV;
    f.step = 1;
    f.value = 0;
    f.id = 'income-' + maxV;
    fields.push(f);
  }
  const total = ui(c, 'b', '', 'pk-big');
  const calc = () =>
    (total.textContent =
      fields[0].value +
      ' kohdetta · Taso ' +
      fields[1].value +
      ' · ' +
      (contracts.find((c) => c[4] === 'stream')[2] +
        sightRate * Number(fields[0].value) +
        40 * Number(fields[1].value)) +
      ' €');
  for (const f of fields) f.oninput = calc;
  calc();
  if (streamJob())
    phoneCard(
      root,
      'Käynnissä · ' + Math.floor(book.work.onAir) + ' s',
      'Lisät ' + (sightPay(book.work) + streamTips(book.work) + studioIncome(book.work)) + ' €',
    );
  for (const p of a.pays)
    phoneCard(
      root,
      p.city + ' · ' + p.amount + ' €',
      'Tipit ' + p.tips + ' € · Nähtävyydet ' + p.sights + ' € · Studio ' + p.studio + ' €',
    );
}
function deskApp(root) {
  const homes = property.homes;
  const c = pocketStat(
    root,
    'Omat studiot · ' + homes.filter((h) => book.decor[nickKey(h)]?.studio).length,
    'Käy omassa kodissa rakentamassa. Paina 6 työpisteellä lähetyksen aloittamiseksi.',
  );
  appButton(
    c,
    homeNow() ? 'Rakenna tai vaihda valot' : 'Avaa kotikauppa',
    () => phoneLaunch(openShop),
    'desk-shop',
  );
  for (const h of homes) {
    const d = book.decor[nickKey(h)],
      t = d?.studio || 0;
    const card = phoneCard(
      root,
      homeLabel(h),
      h.city +
        ' · Taso ' +
        t +
        '/3 · ' +
        (studioColors.find((k) => k[1] === d?.accent) || studioColors[0])[0] +
        ' · +' +
        40 * t +
        ' €',
    );
    appProgress(card, t, 3);
    if (homeNow() === h && studioReady()) btn(card, 'Striimaa', studioLaunch, !!book.work && !streamJob());
    else if (homeNow() !== h)
      btn(
        card,
        'Mene kotiin',
        () =>
          phoneLaunch(() => {
            openShop();
            visitHome(h);
          }),
        !!player.wanted || activeDispute(),
      );
  }
  const row = phoneCard(root, 'Suunnittele hankinta');
  const budget = ui(row, 'p');
  for (let i = 0; i < 3; i++)
    appButton(
      row,
      'Taso ' + (i + 1),
      () => {
        const cost = studioParts.slice(studioTier(), i + 1).reduce((s, p) => s + p[1], 0);
        budget.textContent =
          'Rakentaminen ' +
          cost +
          ' € · ' +
          (cost <= player.money ? 'Rahat riittävät' : 'Puuttuu ' + (cost - player.money) + ' €');
      },
      'desk-tier-' + i,
    );
}
function compareApp(root) {
  let levelFilter = 0,
    mode = 'price';
  const c = pocketStat(
    root,
    '66 talomallia',
    'Vertaile rakennuskustannuksia. Tontin hinta lisätään erikseen.',
  );
  const filters = ui(c, 'div'),
    list = ui(root, 'div');
  function draw() {
    filters.replaceChildren();
    list.replaceChildren();
    for (const [i, t] of ['Kaikki', '1 krs', '2 krs', 'Kartano'].entries())
      appButton(
        filters,
        t,
        () => {
          levelFilter = i;
          draw();
        },
        'compare-' + i,
      ).setAttribute('aria-pressed', String(i === levelFilter));
    appButton(
      filters,
      mode === 'price' ? 'Suurin ensin' : 'Halvin ensin',
      () => {
        mode = mode === 'price' ? 'area' : 'price';
        draw();
      },
      'compare-sort',
    );
    for (const h of housePlans
      .filter((h) => !levelFilter || h.storeys === (levelFilter===3 ? 4 : levelFilter))
      .sort((a, b) => (mode === 'price' ? a.price - b.price : b.area - a.area))) {
      const r = phoneCard(
        list,
        h.name + ' · ' + h.price + ' €',
        h.storeys + ' krs · ' + h.area + ' m² · ' + h.desc,
      );
      r.classList.add('pk-plan');
      appButton(r, 'Säästötavoitteeksi', () => {
        book.apps.goal = h.price;
        refreshApp('Säästöpossu');
      });
    }
  }
  draw();
}
const pocketRecipes = [
  ['Hedelmäkulho', 'apple', 'banana', 'askel', 'juoksu'],
  ['Pullamaito', 'milk', 'bun', 'hyppy', 'juoksu'],
  ['Retkieväs', 'bread', 'juice', 'askel', 'hyppy'],
];
const homeRecipes=[
 ['Kaurapuuro','Keitä','pack-puuro','milk'],
 ['Marjatuorepuuro','Sekoita','pack-puuro','menu-mustikat'],
 ['Banaaniletut','Paista','banana','milk'],
 ['Tomaattikeitto','Keitä','menu-tomaattimehu','milk'],
 ['Mustikkapiirakka','Paista','menu-mustikat','pack-puuro'],
 ['Suklaakeksi','Paista','pack-blue','pack-puuro'],
 ['Mysli ja jogurtti','Sekoita','pack-jogurtti','pack-puuro'],
 ['Munaleipä','Kokoa','pack-leipa','menu-munakokkeli'],
 ['Keksipirtelö','Sekoita','menu-suklaakeksi','milk'],
 ['Banaanismoothie','Soseuta','banana','pack-jogurtti'],
 ['Mansikkapirtelö','Sekoita','menu-mansikat','menu-vaniljajäätelö'],
 ['Kiivi-omenasmoothie','Soseuta','menu-kiivi','apple'],
 ['Mangosmoothie','Soseuta','menu-mango','pack-jogurtti'],
 ['Kaakao','Kuumenna','pack-blue','milk'],
 ['Jäälatte','Sekoita','menu-espresso','milk'],
 ['Vesimelonivesi','Sekoita','menu-vesimeloni','menu-lähdevesi']
];
// Ingredients without a shop entry are bought by the portion at the counter.
const kitchenBook=`Keitä
Riisipuuro:Riisi,Maito
Mannapuuro:Mannasuurimot,Maito
Kanakeitto:Kana,Peruna,Porkkana
Sienikeitto:Herkkusienet,Kerma
Pinaattikeitto:Pinaatti,Maito
Linssikeitto:Linssit,Tomaatti
Kurpitsakeitto:Kurpitsa,Kerma
Makkarakeitto:Grillimakkara,Peruna
Porkkanasosekeitto:Porkkana,Kerma
Sipulikeitto:Sipuli,Patonki
Kesäkeitto:Peruna,Kukkakaali,Maito
Hernekeitto:Herneet,Sipuli
Paista
Juustomunakas:Kananmuna,Juusto
Pekoni ja munat:Pekoni,Kananmuna
Munakokkeli:Kananmuna,Maito
Paistetut muikut:Muikut,Ruisjauho
Ahvenfileet:Ahven,Voi
Silakkapihvit:Silakka,Ruisjauho
Punajuuripihvit:Punajuuri,Kananmuna
Pinaattiletut:Pinaatti,Maito,Vehnäjauho
Sipulirenkaat:Sipuli,Vehnäjauho
Mozzarellatikut:Mozzarella,Korppujauho
Grillaa
Naudanfileepihvi:Naudanfilee,Voi
Broilerivartaat:Kana,Paprika
Possunkylki:Porsaankylki,BBQ-kastike
Maissintähkä:Maissi,Voi
Halloumivartaat:Halloumi,Paprika
Grillatut herkkusienet:Herkkusienet,Voi
Karitsankyljykset:Karitsa,Rosmariini
Grillattu paprika:Paprika,Oliiviöljy
BBQ-kanansiivet:Kanansiivet,BBQ-kastike
Kokoa
Avokadoleipä:Ruisleipä,Avokado
Katkarapuleipä:Katkaravut,Patonki
Kinkku-juustoleipä:Kinkku,Juusto,Ruisleipä
Kanapatonki:Kana,Patonki
Tonnikalapatonki:Tonnikala,Patonki
Mozzarellapanini:Mozzarella,Sämpylä,Tomaatti
Pestoleipä:Pesto,Focaccia
Pekonileipä:Pekoni,Sämpylä
Kurkkuleipä:Kurkku,Ruisleipä
Sienileipä:Herkkusienet,Ruisleipä
Nyhtöpossuleipä:Nyhtöpossu,Sämpylä
Rapeat kalatacot:Kalapuikot,Tortilla,Kaali
Sekoita
Kreikkalainen salaatti:Feta,Oliivit,Kurkku
Caesarsalaatti:Roomansalaatti,Parmesaani,Krutongit
Tonnikalasalaatti:Tonnikala,Kurkku,Salaatti
Halloumisalaatti:Halloumi,Tomaatti,Salaatti
Perunasalaatti:Peruna,Sipuli,Majoneesi
Punajuurisalaatti:Punajuuri,Omena
Waldorfinsalaatti:Omena,Selleri,Saksanpähkinä
Caprese:Mozzarella,Tomaatti,Basilika
Kikhernesalaatti:Kikherneet,Kurkku,Tomaatti
Vesimeloni-fetasalaatti:Vesimeloni,Feta
Kypsennä uunissa
Uunikuha:Kuha,Sitruuna
Kalapuikot:Seiti,Korppujauho
Kuha ja perunat:Kuha,Peruna
Kasvislasagne:Lasagnelevyt,Kesäkurpitsa,Tomaatti
Kukkakaaligratiini:Kukkakaali,Juusto,Kerma
Täytetty munakoiso:Munakoiso,Riisi,Tomaatti
Bataattiranskalaiset:Bataatti,Oliiviöljy
Makaronilaatikko:Makaroni,Jauheliha,Maito
Kaalilaatikko:Kaali,Jauheliha,Riisi
Pizza Margherita:Pizzataikina,Mozzarella,Tomaatti
Hauduta
Tonnikalapasta:Tonnikala,Pasta,Kerma
Linssipata:Linssit,Porkkana,Sipuli
Kasvisrisotto:Riisi,Paprika,Parmesaani
Parsakaalipasta:Parsakaali,Pasta
Paella:Riisi,Katkaravut,Paprika
Chili con carne:Jauheliha,Pavut,Chili
Shakshuka:Tomaatti,Kananmuna,Paprika
Couscouspata:Couscous,Porkkana,Kikherneet
Sienirisotto:Riisi,Herkkusienet,Parmesaani
Karjalanpaisti:Naudanliha,Sianliha,Porkkana
Leivo
Brownie:Taloussuklaa,Voi,Kananmuna
Suklaadonitsi:Vehnäjauho,Suklaa,Hiiva
Kanelikierre:Pullataikina,Kaneli
Mansikkakakku:Kakkupohja,Mansikat,Kerma
Sitruunatorttu:Piirakkapohja,Sitruuna,Kananmuna
Mustikkamuffini:Mustikat,Vehnäjauho,Kananmuna
Marjapavlova:Marenki,Vadelmat,Kerma
Omenapiirakka:Omena,Piirakkapohja
Pannukakku:Maito,Kananmuna,Vehnäjauho
Juustokakku:Tuorejuusto,Suklaakeksi,Kerma
Valmista
Tofuwokki:Tofu,Parsakaali,Soijakastike
Poke bowl:Riisi,Avokado,Lohi
Quesadilla:Tortilla,Juusto,Paprika
Popcorn:Popcornjyvät,Voi
Nachot ja salsa:Maissilastut,Tomaatti,Chili
Vadelmamousse:Vadelmat,Kerma
Kinuskijäätelö:Kinuski,Vaniljajäätelö
Vohveli:Vehnäjauho,Maito,Voi
Suklaakakku:Kakkupohja,Suklaa,Kerma
Mausta
Kurkkuvesi:Kurkku,Lähdevesi
Minttuvesi:Minttu,Lähdevesi
Sitruunavesi:Sitruuna,Lähdevesi
Limevesi:Lime,Lähdevesi
Vadelmavesi:Vadelmat,Lähdevesi
Mustikkavesi:Mustikat,Lähdevesi
Mansikkavesi:Mansikat,Lähdevesi
Greippivesi:Greippi,Lähdevesi
Omenavesi:Omena,Lähdevesi
Hiilihapota
Päärynälimonadi:Päärynä,Kivennäisvesi
Vadelmalimonadi:Vadelmat,Kivennäisvesi
Inkivääriolut (0 %):Inkivääri,Kivennäisvesi
Veriappelsiinilimonadi:Veriappelsiini,Kivennäisvesi
Mustikkalimonadi:Mustikat,Kivennäisvesi
Seljankukkalimonadi:Seljankukka,Kivennäisvesi
Kirsikkalimonadi:Kirsikat,Kivennäisvesi
Raparperilimonadi:Raparperi,Kivennäisvesi
Lime-limonadi:Lime,Kivennäisvesi
Mehusta
Mustikkamehu:Mustikat,Sokeri
Mansikkamehu:Mansikat,Sokeri
Vadelmamehu:Vadelmat,Sokeri
Tyrnimehu:Tyrni,Sokeri
Lakkamehu:Lakka,Sokeri
Karviaismehu:Karviainen,Sokeri
Punaherukkamehu:Punaherukka,Sokeri
Aroniamehu:Aronia,Sokeri
Variksenmarjamehu:Variksenmarja,Sokeri
Kirsikkamehu:Kirsikat,Sokeri
Purista
Päärynämehu:Päärynä,Vesi
Mangomehu:Mango,Vesi
Guavamehu:Guava,Vesi
Greippimehu:Greippi,Vesi
Rypälemehu:Viinirypäleet,Vesi
Granaattiomenamehu:Granaattiomena,Vesi
Persikkamehu:Persikka,Vesi
Passionhedelmämehu:Passionhedelmä,Vesi
Aprikoosimehu:Aprikoosi,Vesi
Vesimelonimehu:Vesimeloni,Vesi
Hauduta ja jäähdytä
Sitruunajäätee:Sitruuna,Musta tee
Mangojäätee:Mango,Musta tee
Vadelmajäätee:Vadelmat,Musta tee
Minttujäätee:Minttu,Musta tee
Jasmiinijäätee:Jasmiini,Musta tee
Limejäätee:Lime,Musta tee
Hibiskusjäätee:Hibiskus,Musta tee
Omenajäätee:Omena,Musta tee
Litsijäätee:Litsi,Musta tee
Mustikkajäätee:Mustikat,Musta tee
Valmista
Americano:Espresso,Vesi
Cortado:Espresso,Maito
Flat white:Tuplaespresso,Maito
Caffè mocha:Espresso,Kaakao
Latte macchiato:Espresso,Maitovaahto
Karamellilatte:Espresso,Kinuski,Maito
Vaniljalatte:Espresso,Vanilja,Maito
Cold brew:Kahvipavut,Vesi
Vatkaa
Banaanipirtelö:Banaani,Maito,Vaniljajäätelö
Mustikkapirtelö:Mustikat,Maito,Vaniljajäätelö
Vadelmapirtelö:Vadelmat,Maito,Vaniljajäätelö
Kinuskipirtelö:Kinuski,Maito,Vaniljajäätelö
Mangopirtelö:Mango,Maito,Vaniljajäätelö
Minttusuklaapirtelö:Minttu,Suklaa,Maito,Vaniljajäätelö
Pistaasipirtelö:Pistaasi,Maito,Vaniljajäätelö
Kookospirtelö:Kookos,Maito,Vaniljajäätelö
Lakritsipirtelö:Lakritsi,Maito,Vaniljajäätelö
Soseuta
Mango-passionhedelmäsmoothie:Mango,Passionhedelmä,Valio A+ Luonnonjogurtti
Ananas-kookossmoothie:Ananas,Kookos,Valio A+ Luonnonjogurtti
Mustikka-kaurasmoothie:Mustikat,Elovena Kaurahiutaleet,Valio A+ Luonnonjogurtti
Vadelma-banaanismoothie:Vadelmat,Banaani,Valio A+ Luonnonjogurtti
Avokado-limesmoothie:Avokado,Lime,Valio A+ Luonnonjogurtti
Pinaatti-päärynäsmoothie:Pinaatti,Päärynä,Valio A+ Luonnonjogurtti
Persikka-aprikoosismoothie:Persikka,Aprikoosi,Valio A+ Luonnonjogurtti
Mansikka-kiivismoothie:Mansikat,Kiivi,Valio A+ Luonnonjogurtti
Tyrni-porkkanasmoothie:Tyrni,Porkkana,Valio A+ Luonnonjogurtti
Sekoita
Isotoninen sitrusjuoma:Sitruuna,Elektrolyyttijauhe,Vesi
Mangoelektrolyyttijuoma:Mango,Elektrolyyttijauhe,Vesi
Limeurheilujuoma:Lime,Elektrolyyttijauhe,Vesi
Appelsiiniurheilujuoma:Appelsiini,Elektrolyyttijauhe,Vesi
Marjaurheilujuoma:Mustikat,Vadelmat,Elektrolyyttijauhe,Vesi
Vesimeloniurheilujuoma:Vesimeloni,Elektrolyyttijauhe,Vesi
Ananasurheilujuoma:Ananas,Elektrolyyttijauhe,Vesi
Greippiurheilujuoma:Greippi,Elektrolyyttijauhe,Vesi
Omenaurheilujuoma:Omena,Elektrolyyttijauhe,Vesi
Ravista
Virgin mojito:Lime,Minttu,Kivennäisvesi
Virgin colada:Ananasmehu,Kookosmaito
Shirley Temple:Inkivääriolut (0 %),Grenadiini
Mansikkafizz:Mansikat,Kivennäisvesi
Mango sunrise:Mangomehu,Grenadiini
Karpalo spritz:Karpalomehu,Kivennäisvesi
Kurkku cooler:Kurkku,Minttu,Kivennäisvesi
Passion sour (0 %):Passionhedelmämehu,Sitruuna
Vadelma tonic:Vadelmat,Tonic`;
function kitchenRows(){
 const byName=new Map(groceries.map(g=>[g[2],g]));
 const byId=new Map(groceries.map(g=>[g[0],g]));
 const rows=homeRecipes.map(([name,verb,...ids])=>({out:byName.get(name),verb,parts:ids.map(id=>byId.get(id))}));
 let verb;
 for(const line of kitchenBook.split(/\r?\n/)){
  const [name,list]=line.split(':');
  if(!list){verb=name;continue}
  const parts=list.split(',').map(label=>byName.get(label)??[null,'🧺',label,['Vesi','Kaneli','Rosmariini','Basilika','Chili','Vanilja'].includes(label)?0:/liha|filee|Kuha|Katkaravut|Karitsa|Kana$|Lohi/.test(label)?4:1]);
  rows.push({out:byName.get(name),verb,parts});
 }
 return rows;
}
function atHomeKitchen(){
 if(multiplayer||!homeNow())return false;
 const id=nearActivity()?.id;
 return id==='kitchen'||(id==='table'&&!layoutNow());
}
function homeCooking(root,refreshRecipes){
 const card=phoneCard(root,'🍳 Kotikeittiö','Tee annos reppuun. Puuttuvat ainekset voit ostaa tästä. Vesi ja mausteet ovat ilmaisia.');
 const bag=book.market.bag;
 const rows=kitchenRows();
 const tabs=ui(card,'div'),body=ui(card,'div');
 const status=ui(card,'p');status.setAttribute('role','status');
 let busy=false;
 function show(key){
  if(busy)return;
  body.replaceChildren();status.textContent='';
  const search=ui(body,'input');search.type='search';search.placeholder='Hae reseptiä tai ainesta';
  search.id='recipe-search';search.style.cssText='width:100%;padding:10px;box-sizing:border-box;margin-bottom:6px;border-radius:10px';
  const select=ui(body,'select');select.id='recipe-choice';
  select.setAttribute('aria-label','Resepti');
  select.style.cssText='width:100%;padding:10px;border-radius:10px;background:#142938;color:white';
  const count=ui(body,'small');
  function filter(){
   const term=search.value.trim().toLowerCase();
   select.replaceChildren();status.textContent='';
   rows.forEach(({out,parts},i)=>{
    if(portions.get(out[0]).key===key&&[out,...parts].some(g=>g[2].toLowerCase().includes(term)))select.add(new Option(out[2],i));
   });
   count.textContent=select.length+' / 100 reseptiä';
   select.disabled=!select.length;
   draw();
  }
  const detail=ui(body,'div');
  function draw(){
   detail.replaceChildren();if(!select.length){ui(detail,'p','Ei osumia. Kokeile toista hakusanaa.');return}
   const {out:[id,icon,name,,bonus,seconds,group],verb,parts}=rows[select.value];
   groceryPicture(detail,id,icon,group);
   ui(detail,'p',(key==='thirst'?'Jano':'Nälkä')+' −'+portions.get(id).amount+' % · '+boosts[bonus]+' · '+seconds+' s');
   for(const [k,pic,label,price] of parts)ui(detail,'p',pic+' '+label+' · '+(bag[k]?'repussa '+bag[k]:!price?'kaapissa':'osta '+price+' €'));
   const cost=()=>parts.reduce((sum,[k,,,price])=>sum+(bag[k]?0:price),0);
   const price=cost();
   ui(detail,'p','Rahaa '+player.money+' € · '+name+' repussa '+bag[id]+'/9');
   const start=appButton(detail,bag[id]>=9?'Reppu täynnä':price>player.money?'Rahat eivät riitä':price?'Osta puuttuvat ja valmista · '+price+' €':verb+' · omat ainekset',()=>{
    if(busy||!start.isConnected||!atHomeKitchen()||cost()!==price||bag[id]>=9||player.money<price)return;
    busy=search.disabled=select.disabled=start.disabled=true;
    status.textContent=verb+' · '+name;
    const bar=ui(detail,'progress');bar.style.width='100%';bar.max=key==='thirst'?1800:3000;
    const begin=performance.now();
    function cook(now){
     if(!card.isConnected||$('phone').hidden||!paused||!atHomeKitchen())return;
     bar.value=now-begin;
     if(bar.value<bar.max)return requestAnimationFrame(cook);
     busy=search.disabled=select.disabled=false;
     if(book.market.bag!==bag||cost()!==price||player.money<price||bag[id]>=9){status.textContent='Valmistus keskeytyi';draw();return}
     for(const [k] of parts)if(bag[k])bag[k]--;
     player.money-=price;bag[id]++;book.pocket.bakes++;
     root.querySelector('.pk-banner strong').textContent='Kokkauksia '+book.pocket.bakes;
     for(const update of refreshRecipes)update();
     status.textContent=name+' valmis! T → '+(key==='thirst'?'Juomat':'Ruoat')+(saveGame()?'':' · Tallennus epäonnistui');
     draw();
    }
    requestAnimationFrame(cook);
   },'prepare-home');
   start.disabled=bag[id]>=9||price>player.money;
  }
  search.oninput=filter;select.onchange=()=>{status.textContent='';draw()};filter();
 }
 appButton(tabs,'🍲 Ruoat · 100',()=>show('hunger'),'recipe-food');
 appButton(tabs,'🥤 Juomat · 100',()=>show('thirst'),'recipe-drink');
 show('hunger');
}
function kitchenApp(root) {
  const refreshRecipes=[];
  if(atHomeKitchen())homeCooking(root,refreshRecipes);
  const m = book.market,
    c = pocketStat(
      root,
      'Kokkauksia ' + book.pocket.bakes,
      'Kahdesta eväästä saat molemmat edut 90 sekunniksi. Enimmäiskesto on 300 s.',
    );
  for (const [key, name] of Object.entries(boosts)) ui(c, 'p', name + ' · ' + Math.ceil(m.boost[key]) + ' s');
  for (const [i, [name, f, g, x, y]] of pocketRecipes.entries()) {
    const items = [f, g].map((id) => groceries.find((t) => t[0] === id));
    const card = phoneCard(
      root,
      name,
      items.map(([id, icon, label]) => icon + ' ' + label + ' × ' + m.bag[id]).join(' · '),
    );
    ui(card, 'p', boosts[x] + ' ja ' + boosts[y]);
    const ready = () => m.bag[f] && m.bag[g] && (m.boost[x] < 300 && m.boost[y] < 300 || m[portions.get(f).key] || m[portions.get(g).key]);
    btn(
      card,
      ready() ? 'Valmista ja syö' : !m.bag[f] || !m.bag[g] ? 'Aineksia puuttuu' : 'Etu on jo täynnä',
      () => {
        if (!card.isConnected || !ready()) return;
        mealAnimation(f,name,()=>{
        consumePortion(m,f);
        consumePortion(m,g);
        for (const k of [x, y]) m.boost[k] = min(300, m.boost[k] + 90);
        book.pocket.bakes++;
        saveGame();refreshApp('Keittiö');
        });
      },
      !ready(),
    ).id = 'cook-' + i;
    refreshRecipes.push(()=>{
      card.querySelector('p').textContent=items.map(([id,icon,label])=>icon+' '+label+' × '+m.bag[id]).join(' · ');
      const button=card.querySelector('button');
      button.disabled=!ready();
      button.textContent=ready()?'Valmista ja syö':!m.bag[f]||!m.bag[g]?'Aineksia puuttuu':'Etu on jo täynnä';
    });
  }
  appButton(
    root,
    'Osta aineksia',
    () =>
      phoneLaunch(() => {
        openShop();
        marketPage();
      }),
    'kitchen-shop',
  );
}
function shootList(root) {
  const a = book.pocket;
  const c = pocketStat(
    root,
    a.done.length + ' / ' + a.shots.length + ' kuvattu',
    'Tee kuvaussuunnitelma. Kohde merkitään kuvatuksi, kun saat siitä striimilisän.',
  );
  if (a.shots.length)
    appButton(
      c,
      'Tyhjennä lista',
      () => {
        a.shots = [];
        a.done = [];
        refreshApp('Kuvauslista');
      },
      'shoot-clear',
    );
  for (const site of sights) {
    const has = a.shots.includes(site.id),
      card = phoneCard(
        root,
        site.name + ' · ' + site.country,
        a.done.includes(site.id) ? '✓ Kuvattu' : site.area,
      );
    const img = ui(card, 'img', '', 'pk-site');
    img.src = sightPreviews[site.id];
    img.alt = site.name;
    appButton(
      card,
      has ? 'Poista listalta' : 'Lisää listalle',
      () => {
        if (has) {
          a.shots = a.shots.filter((v) => v !== site.id);
          a.done = a.done.filter((v) => v !== site.id);
        } else {
          a.shots.push(site.id);
          if (streamJob() && book.work.sights.includes(site.id)) a.done.push(site.id);
        }
        refreshApp('Kuvauslista');
      },
      'shoot-' + site.id,
    );
    btn(
      card,
      'Avaa kamerassa',
      () => {
        resume();
        openFinder();
        showSights();
        if ($('sight-menu').open) visitSight(site);
      },
      !!(player.inCar || player.wanted || activeDispute() || (book.work && !streamJob())),
    ).id = 'shoot-go-' + site.id;
  }
}
function beatApp(root) {
  const a = book.pocket;
  const c = pocketStat(
    root,
    '8 askelta · ' + a.bpm + ' BPM',
    'Napauta ruutuja ja soita oma rytmi. Voimakkuus seuraa peliäänten asetusta.',
  );
  let step = 0;
  const notes = [
    ['Basso', 85],
    ['Virveli', 225],
    ['Hi-hat', 2840],
    ['Kello', 658],
  ];
  const cells = [];
  function tick() {
    if (!root.isConnected || document.hidden) {
      endPhoneApp();
      play.textContent = 'Soita';
      for (const b of cells) b.classList.remove('pk-now');
      return;
    }
    for (const [i, b] of cells.entries()) {
      b.classList.toggle('pk-now', i % 8 === step);
      if (i % 8 !== step || a.beats[i] !== '1' || !soundContext || !book.prefs.volume) continue;
      const lane = floor(i / 8),
        t = soundContext.currentTime,
        osc = soundContext.createOscillator(),
        gain = soundContext.createGain();
      osc.type = ['sine', 'triangle', 'square', 'sine'][lane];
      osc.frequency.value = notes[lane][1];
      if (lane === 0) osc.frequency.exponentialRampToValueAtTime(38, t + 0.1);
      gain.gain.setValueAtTime([0.26, 0.14, 0.026, 0.13][lane] * clamp(book.prefs.volume, 0, 1), t);
      const end = t + [0.183, 0.085, 0.032, 0.17][lane];
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain);
      gain.connect(soundContext.destination);
      osc.start(t);
      osc.stop(end);
    }
    step = (step + 1) % 8;
  }
  const play = appButton(
    c,
    'Soita',
    () => {
      if (phoneTicker) {
        endPhoneApp();
        play.textContent = 'Soita';
        for (const b of cells) b.classList.remove('pk-now');
        return;
      }
      audioStart();
      if (!soundContext) {
        play.textContent = 'Ääni ei ole käytettävissä';
        return;
      }
      play.textContent = 'Pysäytä';
      phoneTicker = setInterval(tick, 30000 / a.bpm);
      tick();
    },
    'beat-play',
  );
  for (const [row, [title]] of notes.entries()) {
    ui(root, 'small', title);
    const grid = ui(root, 'div', '', 'pk-beats');
    for (let j = 0; j < 8; j++) {
      const i = row * 8 + j;
      const b = btn(grid, '', () => {
        const state = a.beats[i] === '0';
        a.beats = a.beats.slice(0, i) + (state ? '1' : '0') + a.beats.slice(i + 1);
        b.setAttribute('aria-pressed', String(state));
        saveGame();
      });
      b.id = 'beat-' + i;
      b.setAttribute('aria-label', title + ' ' + (j + 1));
      b.setAttribute('aria-pressed', String(a.beats[i] === '1'));
      cells.push(b);
    }
  }
  for (const v of [80, 100, 120, 140])
    appButton(
      root,
      '' + v,
      () => {
        a.bpm = v;
        refreshApp('Biittikone');
      },
      'bpm-' + v,
    ).setAttribute('aria-pressed', String(v === a.bpm));
}
function pixelApp(root) {
  const a = book.pocket,
    colors = ['#142033', '#ffe792', '#e75a60', '#5ac4a9', '#699df4', '#9d77ee', '#f1f8ff', '#e898ce'];
  let color = 1,
    undo = [];
  ui(root, 'p', 'Valitse väri ja napauta ruutuja. Oma kuva tallentuu peliin.');
  const pal = ui(root, 'div', '', 'pk-beats'),
    grid = ui(root, 'div', '', 'pk-pixels');
  const refresh = () => {
    for (const [i, b] of [...pal.children].entries()) b.setAttribute('aria-pressed', String(i === color));
    for (const [i, b] of [...grid.children].entries()) b.style.backgroundColor = colors[Number(a.art[i])];
  };
  function edit(next) {
    if (next === a.art) return;
    undo.push(a.art);
    if (undo.length > 48) undo.shift();
    a.art = next;
    refresh();
    saveGame();
  }
  colors.forEach((v, i) => {
    const b = btn(pal, '', () => {
      color = i;
      refresh();
    });
    b.id = 'swatch-' + i;
    b.style.background = v;
    b.setAttribute(
      'aria-label',
      ['Pyyhekumi', 'Keltainen', 'Punainen', 'Minttu', 'Sininen', 'Violetti', 'Valkoinen', 'Pinkki'][i],
    );
  });
  for (let i = 0; i < 100; i++) {
    const b = btn(grid, '', () => edit(a.art.slice(0, i) + color + a.art.slice(i + 1)));
    b.id = 'pixel-' + i;
    b.setAttribute('aria-label', 'Ruutu ' + (i + 1));
  }
  appButton(
    root,
    'Kumoa',
    () => {
      if (undo.length) {
        a.art = undo.pop();
        refresh();
        saveGame();
      }
    },
    'pixel-undo',
  );
  appButton(root, 'Tyhjennä', () => edit(blankArt), 'pixel-clear');
  refresh();
}
function slideApp(root) {
  const a = book.pocket,
    c = pocketStat(
      root,
      'Liukupeli',
      'Siirrä pala tyhjään ruutuun. Järjestä 1–8 ja jätä tyhjä ruutu alas oikealle.',
    );
  const text = ui(c, 'strong'),
    grid = ui(root, 'div', '', 'pk-slide'),
    goal = '123456780';
  let tiles, moves, won;
  const adj = (a, b) => abs(floor(a / 3) - floor(b / 3)) + abs((a % 3) - (b % 3)) === 1;
  const swap = (i) => {
    const j = tiles.indexOf(0);
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  };
  function draw() {
    grid.replaceChildren();
    won = tiles.join('') === goal;
    if (won) {
      if (!a.slide || a.slide > moves) a.slide = moves;
      saveGame();
    }
    text.textContent = (won ? 'Valmis! ' : '') + moves + ' siirtoa · Ennätys ' + (a.slide || '–');
    for (const [i, n] of tiles.entries()) {
      const b = btn(
        grid,
        n ? String(n) : '',
        () => {
          swap(i);
          moves++;
          draw();
        },
        won || !adj(i, tiles.indexOf(0)),
      );
      b.id = 'slide-' + n;
      b.setAttribute('aria-label', n ? 'Siirrä ' + n : 'Tyhjä');
    }
  }
  function start(n) {
    tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    moves = 0;
    let previous = -1;
    for (let k = 0; k < n; k++) {
      const blank = tiles.indexOf(0);
      const choices = tiles.map((_, i) => i).filter((i) => i !== previous && adj(i, blank));
      swap(choices[floor(Math.random() * choices.length)]);
      previous = blank;
    }
    if (tiles.join('') === goal) swap(7);
    draw();
  }
  appButton(root, 'Helppo', () => start(6), 'slide-easy');
  appButton(root, 'Sekoita', () => start(55), 'slide-mix');
  start(6);
}
function sequenceApp(root) {
  const a = book.pocket;
  const c = pocketStat(root, 'Muista järjestys', 'Katso vilkkuvat värit. Toista ne samassa järjestyksessä.');
  const msg = ui(c, 'b'),
    grid = ui(root, 'div', '', 'pk-four');
  const colors = ['#c62e56', '#208466', '#2677c4', '#aa6819'];
  let list = [],
    i = 0;
  const enable = (v) => {
    for (const b of grid.children) b.disabled = !v;
  };
  const begin = () => {
    endPhoneApp();
    start.disabled = true;
    enable(false);
    i = 0;
    list.push(floor(Math.random() * 4));
    msg.textContent = 'Katso · ' + list.length;
    let t = -1;
    phoneTicker = setInterval(() => {
      for (const b of grid.children) b.classList.remove('pk-flash');
      if (++t >= list.length * 2) {
        endPhoneApp();
        enable(true);
        msg.textContent = 'Toista · 0 / ' + list.length;
        return;
      }
      if (!(t % 2)) grid.children[list[t / 2]].classList.add('pk-flash');
    }, 370);
  };
  for (let k = 0; k < 4; k++) {
    const b = btn(
      grid,
      String(k + 1),
      () => {
        if (k !== list[i]) {
          msg.textContent = 'Sait ' + (list.length - 1) + ' oikein · Ennätys ' + a.sequence;
          enable(false);
          start.disabled = false;
          return;
        }
        msg.textContent = 'Toista · ' + ++i + ' / ' + list.length;
        if (i === list.length) {
          a.sequence = max(a.sequence, i);
          saveGame();
          begin();
        }
      },
      true,
    );
    b.style.background = colors[k];
    b.id = 'series-' + k;
  }
  const start = appButton(
    root,
    'Aloita',
    () => {
      list = [];
      begin();
    },
    'series-start',
  );
  msg.textContent = 'Ennätys ' + a.sequence;
}
function quizApp(root) {
  const a = book.pocket,
    c = pocketStat(root, 'Missä maassa?', 'Tunnista kahdeksan paikkaa kuvista. Ennätys ' + a.quiz + ' / 8.');
  const img = ui(root, 'img', '', 'pk-site'),
    label = ui(root, 'strong'),
    options = ui(root, 'div', '', 'pk-options');
  let index = 0,
    score = 0;
  const sites = [...sights];
  for (let i = sites.length - 1; i > 0; i--) {
    const j = floor(Math.random() * (i + 1));
    [sites[i], sites[j]] = [sites[j], sites[i]];
  }
  function draw() {
    const s = sites[index];
    if (!s) {
      img.hidden = true;
      label.textContent = 'Tulos ' + score + ' / 8';
      options.replaceChildren();
      a.quiz = max(a.quiz, score);
      saveGame();
      appButton(options, 'Uudelleen', () => openPhone('Maavisa'), 'quiz-new');
      return;
    }
    img.src = sightPreviews[s.id];
    img.alt = s.name;
    label.textContent = index + 1 + ' / 8 · ' + s.name;
    options.replaceChildren();
    const countries = [s.country, sites[(index + 1) % 8].country, sites[(index + 4) % 8].country];
    for (const country of countries.sort((a, b) => a.localeCompare(b, 'fi')))
      btn(options, country, () => {
        const right = country === s.country;
        if (right) score++;
        label.textContent = right ? 'Oikein! ' + country : 'Oikea vastaus on ' + s.country;
        options.replaceChildren();
        index++;
        appButton(options, index === 8 ? 'Tulos' : 'Seuraava', draw, 'quiz-next');
      });
  }
  draw();
}
function reactionApp(root) {
  const a = book.pocket,
    c = pocketStat(
      root,
      'Reaktiotesti',
      'Paina vasta, kun ruutu muuttuu vihreäksi. Ennätys ' + (a.reaction ? a.reaction + ' ms' : '–'),
    );
  let state = 'idle',
    start;
  const b = btn(root, 'Aloita', () => {
    if (state === 'idle') {
      state = 'wait';
      b.textContent = 'Odota…';
      b.style.background = '#9a3645';
      phoneTicker = setTimeout(
        () => {
          phoneTicker = null;
          state = 'go';
          b.style.background = '#127557';
          b.textContent = 'NYT!';
          start = performance.now();
        },
        1400 + Math.random() * 2400,
      );
      return;
    }
    endPhoneApp();
    if (state === 'go') {
      const ms = max(1, Math.round(performance.now() - start));
      if (!a.reaction || ms < a.reaction) a.reaction = ms;
      saveGame();
      b.textContent = ms + ' ms · Uudestaan';
      c.querySelector('p').textContent = 'Ennätys ' + a.reaction + ' ms';
    } else b.textContent = 'Liian aikaisin · Uudestaan';
    state = 'idle';
    b.style.background = '#305776';
  });
  b.id = 'reaction-run';
}
function themeApp(root) {
  ui(root, 'p', 'Valitse pelipuhelimen tausta. Valinta säilyy, kun palaat peliin.');
  phoneSkins.forEach((name, i) => {
    const b = btn(
      root,
      (i === book.pocket.theme ? '✓ ' : '') + name,
      () => {
        book.pocket.theme = i;
        refreshApp('Taustat');
      },
      false,
      'pk-skin',
    );
    b.id = 'skin-' + i;
    b.dataset.skin = i;
    b.setAttribute('aria-pressed', String(i === book.pocket.theme));
  });
}
function drawApp(root) {
  const a = book.pocket,
    c = pocketStat(root, 'Mitä tehdään?', 'Kirjoita vaihtoehtoja ja arvo yksi. Voit lisätä 16 vaihtoehtoa.');
  const msg = ui(c, 'strong', '', 'pk-big');
  const f = ui(root, 'form'),
    field = pocketField(f, 'draw-text', 'Uusi vaihtoehto');
  field.maxLength = 24;
  const add = btn(f, 'Lisää', () => {});
  add.type = 'submit';
  add.id = 'draw-add';
  const list = ui(root, 'div');
  const roll = appButton(
    c,
    'Arvo',
    () => {
      msg.textContent = a.tickets[floor(Math.random() * a.tickets.length)];
    },
    'draw-go',
  );
  f.onsubmit = (e) => {
    e.preventDefault();
    const value = field.value.trim();
    if (!value || a.tickets.length >= 16 || a.tickets.includes(value)) return;
    a.tickets.push(value);
    field.value = '';
    msg.textContent = '';
    draw();
    saveGame();
  };
  function draw() {
    list.replaceChildren();
    roll.disabled = !a.tickets.length;
    add.disabled = a.tickets.length >= 16;
    a.tickets.forEach((v, i) =>
      appButton(
        list,
        v + ' ×',
        () => {
          a.tickets.splice(i, 1);
          msg.textContent = '';
          draw();
          saveGame();
        },
        'draw-remove-' + i,
      ),
    );
  }
  draw();
}
