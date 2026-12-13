// The PC remains usable for games. All new objects fit its existing desk footprint.
const studioParts = [
  ['Kamera ja mikrofoni', 100, 'Verkkokamera, puomimikrofoni ja kanavakyltti'],
  ['Valaistus', 160, 'Valokehä, värivalot ja äänitasomittarit'],
  ['Akustiikka ja ohjaimet', 240, 'Akustiikkapaneelit, kaiuttimet ja lähetyspainikkeet'],
];
const studioColors = [
  ['Minttu', 0x63ffe0],
  ['Roosa', 0xff6699],
  ['Taivas', 0x6bbaff],
  ['Kulta', 0xffba57],
];
function homeStudio() {
  const h = homeNow();
  return h && book.decor[nickKey(h)];
}
function studioTier() {
  return homeStudio()?.studio || 0;
}
function studioReady() {
  return !!studioTier() && computerReady() && !player.jumpY;
}
function studioIncome(w) {
  return streamJob(w) ? w.studioBonus || 0 : 0;
}
function updateBroadcast(w, dt) {
  if (!studioReady() || tour.site || !finder.selfie || studioIncome(w) >= studioTier() * 40) {
    finder.deskTime = 0;
    return;
  }
  finder.deskTime = (finder.deskTime || 0) + dt;
  if (finder.deskTime + 1e-7 < 5) return;
  w.studioBonus = 40 * studioTier();
  finder.deskTime = 0;
  chatLine(3, 'Hieno striimaamo! Studiolisä +' + w.studioBonus + ' €');
  saveGame();
}
function studioLaunch() {
  if(layoutNow()?.penthouse) return toast('Striimaamo on 2. kerroksessa · F3 alas ja portaita ylös');
  if (!studioTier()) return toast('Rakenna ensin striimaamo omassa kodissa · K');
  if (!studioReady())
    return toast(
      room?.plan?.floors === 2 && !layoutNow().upper
        ? 'Striimaamo on yläkerrassa'
        : 'Mene striimaamon pöydän viereen',
    );
  if (book.work && !streamJob()) return toast('Päätä nykyinen työ ensin');
  const pc = roomScene.userData.computer;
  if (paused) resume();
  autoWalk = false;
  stopMotion();
  player.heading = atan2(pc.x - player.x, pc.y - player.y);
  cam.yaw = player.heading;
  pose(player, 0, 0);
  if (!book.work) startWork(contracts.findIndex((c) => c[4] === 'stream'));
  else openFinder();
  if (finder.open && !finder.selfie) flipLens();
}
function changeStudio(expected, paint = null) {
  const h = homeNow();
  if (!h || !roomScene?.userData.computer || !paused || $('shop').hidden || expected !== studioTier()) return;
  const deco = (book.decor[nickKey(h)] ??= {});
  if (paint === null) {
    const next = studioParts[expected];
    if (!next || player.money < next[1]) return;
    player.money -= next[1];
    deco.studio = expected + 1;
    note('Striimaamo ' + deco.studio + '/3 · ' + next[0] + ' −' + next[1] + ' €');
  } else {
    if (!expected || !studioColors.some(([name, c]) => c === paint)) return;
    deco.accent = paint;
  }
  furnishStudio();
  const ok = saveGame();
  showOffers(
    ok
      ? paint === null
        ? 'Striimaamo rakennettu · Taso ' + studioTier() + '/3'
        : 'Valojen väri vaihdettu'
      : 'Tallennus estyi. Muutos on voimassa vain tällä pelikerralla.',
  );
}
function studioCard(article) {
  const tier = studioTier();
  const card = article('Striimaamo', tier ? 'Taso ' + tier + ' / 3' : 'Alkaen 100 €');
  card.id = 'studio-card';
  if (!homeNow()) {
    ui(
      card,
      'p',
      property.homes.length
        ? 'Käy omassa kodissa rakentamassa striimaamo kotikoneen ympärille.'
        : 'Osta ensin koti tai rakenna talo tontille.',
    );
    return;
  }
  const pc = roomScene.userData.computer;
  ui(
    card,
    'p',
    (pc?.up ? 'Työpiste yläkerrassa' : 'Työpiste kotikoneella') +
      ' · Kuvaa itseäsi pöydän luona 5 s. Saat parhaan tason lisän kerran lähetyksestä.',
  );
  for (const [i, [name, cost, desc]] of studioParts.entries()) {
    const row = ui(card, 'div', '', 'studio-step');
    const label = ui(row, 'div');
    ui(label, 'strong', (i < tier ? '✓ ' : i + 1 + '. ') + name);
    ui(label, 'small', desc + ' · Studiolisä +' + (i + 1) * 40 + ' €');
    if (tier === i)
      btn(
        row,
        player.money >= cost ? 'Rakenna · ' + cost + ' €' : 'Puuttuu ' + (cost - player.money) + ' €',
        () => changeStudio(i),
        player.money < cost,
        'buy',
      ).id = 'studio-build';
    else ui(row, 'span', tier > i ? 'Valmis' : cost + ' €');
  }
  if (!tier) return;
  const palette = ui(card, 'div', '', 'studio-palette');
  studioColors.forEach(([name, color], index) => {
    const b = btn(palette, name, () => changeStudio(tier, color));
    b.id = 'studio-tint-' + index;
    b.style.borderColor = '#' + color.toString(16).padStart(6, '0');
    b.setAttribute('aria-pressed', String(color === (homeStudio().accent || studioColors[0][1])));
  });
  const conflict = !!book.work && !streamJob();
  btn(
    card,
    conflict
      ? 'Päätä muu työ ensin'
      : !studioReady()
        ? 'Mene kotikoneen viereen'
        : streamJob()
          ? 'Jatka striimiä'
          : 'Aloita striimi',
    studioLaunch,
    conflict || !studioReady(),
    'buy',
  ).id = 'studio-start';
}
function furnishStudio() {
  const tier = studioTier(),
    pc = roomScene?.userData.computer;
  if (!pc || !tier) return;
  if (roomScene.userData.studio) disposeGroup(roomScene.userData.studio);
  const g = (roomScene.userData.studio = new T.Group());
  roomScene.add(g);
  g.name = 'striimaamo-' + tier;
  g.position.set(pc.x, (pc.up ? homeRise : 0) + pc.base, -pc.y);
  g.rotation.y = pc.front === 1 ? PI : 0;
  g.scale.setScalar(pc.scale);
  const accent = homeStudio().accent || studioColors[0][1],
    dark = 0x141b29,
    metal = 0x38435c;
  const put = (geo, x, y, z, c, lit = false) => {
    const m = mesh(
      geo,
      lit ? new T.MeshBasicMaterial({ color: col(c) }) : new T.MeshLambertMaterial({ color: col(c) }),
      g,
      !lit,
    );
    m.position.set(x, y, z);
    return m;
  };
  const box = (x, y, z, w, h, d, c, lit = false) => put(new T.BoxGeometry(w, h, d), x, y, z, c, lit);
  const disk = (x, y, z, r, d, c, lit = false) => {
    const a = put(new T.CylinderGeometry(r, r, d, 28), x, y, z, c, lit);
    a.rotation.x = PI / 2;
    return a;
  };
  const rod = (a, b, r, c) => {
    const p = V(...a),
      q = V(...b),
      v = q.clone().sub(p);
    const m = put(new T.CylinderGeometry(r, r, v.length(), 10), 0, 0, 0, c);
    m.position.copy(p.lerp(q, 0.5));
    m.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
    return m;
  };
  box(0, 0.98, 0, 0.24, 0.125, 0.12, dark);
  disk(0, 0.98, 0.081, 0.047, 0.05, metal);
  disk(0, 0.98, 0.113, 0.029, 0.018, 0x4686cf, true);
  disk(0.078, 0.98, 0.07, 0.012, 0.02, accent, true);
  rod([-0.87, 0.02, 0.17], [-0.92, 0.88, 0.25], 0.024, dark);
  rod([-0.92, 0.88, 0.25], [-0.46, 0.72, 0.56], 0.024, dark);
  rod([-0.92, 0.82, 0.25], [-0.46, 0.66, 0.56], 0.014, metal);
  disk(-0.92, 0.86, 0.27, 0.055, 0.07, metal);
  const mic = put(new T.CylinderGeometry(0.065, 0.064, 0.24, 16), -0.45, 0.62, 0.56, dark);
  mic.rotation.z = -0.49;
  disk(-0.438, 0.62, 0.645, 0.084, 0.013, metal);
  box(-0.45, 0.535, 0.633, 0.032, 0.011, 0.014, accent, true);
  const sign = canvas(768, 144);
  sign.fillStyle = '#0c1525';
  sign.fillRect(0, 0, 768, 144);
  sign.fillStyle = '#ff4877';
  sign.beginPath();
  sign.arc(66, 72, 21, 0, TAU);
  sign.fill();
  sign.font = '900 72px Segoe UI';
  sign.fillStyle = '#' + accent.toString(16).padStart(6, '0');
  sign.fillText('STRIIMAAMO', 122, 98, 600);
  for (const side of [-1, 1]) box(side * 0.48, 0.66, -0.11, 0.042, 1.3, 0.047, metal);
  box(0, 1.43, -0.11, 1.6, 0.33, 0.06, dark);
  put(new T.PlaneGeometry(1.56, 0.294), 0, 1.43, -0.077, 0xffffff, true).material.map = texture(sign);
  for (const side of [-1, 1]) {
    box(side * 0.595, 0.55, 0.055, 0.016, 0.69, 0.018, accent, true);
    if (tier < 2) continue;
    box(side * 0.79, 0.58, -0.06, 0.08, 1.15, 0.095, metal);
    box(side * 0.79, 0.58, 0, 0.044, 1.07, 0.03, accent, true);
    for (let j = 0; j < 9; j++)
      box(side * 0.674, 0.25 + 0.062 * j, 0.043, 0.058, 0.042, 0.022, j < 6 ? accent : 0xff7c84, true);
  }
  if (tier >= 2) {
    rod([0.85, 0, 0.19], [0.85, 0.99, 0.19], 0.021, metal);
    put(new T.TorusGeometry(0.227, 0.031, 10, 40), 0.85, 1.11, 0.2, 0xfff3d9, true);
    const light = new T.PointLight(accent, 1.45, 3.8);
    light.position.set(0.56, 1.25, 0.56);
    g.add(light);
  }
  if (tier >= 3) {
    for (let i = 0; i < 13; i++) {
      box((i - 6) * 0.157, 0.88, -0.24, 0.152, 1.76, 0.11, i % 2 ? metal : dark);
      box((i - 6) * 0.157, 1.74, -0.175, 0.105, 0.017, 0.03, accent, true);
    }
    for (const s of [-1, 1]) {
      box(s * 0.87, 0.235, 0.12, 0.19, 0.44, 0.17, dark);
      for (const y of [0.15, 0.325]) {
        disk(0.87 * s, y, 0.21, 0.076, 0.025, metal);
        disk(0.87 * s, y, 0.23, 0.04, 0.019, 0x101524);
      }
    }
    box(-0.61, 0.07, 0.36, 0.33, 0.09, 0.19, dark);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++)
        box(
          -0.715 + i * 0.07,
          0.122,
          0.32 + j * 0.077,
          0.058,
          0.016,
          0.059,
          (i + j) % 3 === 0 ? 0xff648a : accent,
          true,
        );
  }
}
