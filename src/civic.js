// Fictional public venues with dedicated doors. Never displace a saved home.
const publicSites = {
  pool: { name: 'Uimahalli', color: '#67edf8', symbol: 'U', tint: 0x126b82 },
  school: { name: 'Koulu', color: '#fac571', symbol: 'K', tint: 0x896334 },
  station: { name: 'Poliisiasema', color: '#91bdff', symbol: '★', tint: 0x174775 },
  prison: { name: 'Vankila', color: '#d9c4fc', symbol: 'V', tint: 0x495065 },
};
Object.assign(destinations, publicSites);
function civicPlacard(name, tint, parent, x, h, y, w, rotation = 0) {
  const c = canvas(768, 144);
  c.fillStyle = '#' + tint.toString(16).padStart(6, '0');
  c.fillRect(0, 0, 768, 144);
  c.strokeStyle = '#d5eff9';
  c.lineWidth = 3;
  c.strokeRect(7, 7, 754, 130);
  c.fillStyle = '#fffef1';
  c.font = 'bold 83px Segoe UI';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(name.toLocaleUpperCase('fi-FI'), 384, 69, 705);
  const m = mesh(
    new T.PlaneGeometry(w, (w * 144) / 768),
    new T.MeshBasicMaterial({ map: texture(c) }),
    parent,
    false,
  );
  m.position.set(x, h, -y);
  m.rotation.y = rotation;
  return m;
}
function placeCivic() {
  const sites = [];
  const candidates = doors
    .filter((d) => !d.atm && !d.bank && !ownsHome(d.b) && inArea(d) && !blocked(d.x, d.y, 0.43))
    .sort((a, b) => dist(a, start) - dist(b, start) || a.b.id - b.b.id);
  for (const key of ['prison', 'pool', 'school', 'station']) {
    const d =
      candidates.find((d) => !d.civic && dist(d, start) > 45 && sites.every((s) => dist(d, s) > 54)) ||
      candidates.find((d) => !d.civic);
    if (!d) continue;
    sites.push(d);
    d.civic = d.b.civic = key;
    const cfg = publicSites[key];
    const [x, y] = localPoint(d, 0, -0.52);
    const h = height(...localPoint(d, 0, -1.2));
    const plate = mesh(
      new T.BoxGeometry(3.96, 0.79, 0.24),
      new T.MeshLambertMaterial({ color: col(cfg.tint) }),
    );
    plate.position.set(x, h + 3.1, -y);
    plate.rotation.y = PI - d.angle;
    civicPlacard(cfg.name, cfg.tint, level, x + d.nx * 0.13, h + 3.1, y + d.ny * 0.13, 3.88, PI - d.angle);
  }
  level.userData.civic = sites;
}
function inCustody() {
  return room?.civic === 'prison' && book.jailTime > 0;
}
function lockedNotice() {
  toast('Vapautuminen · ' + Math.ceil(book.jailTime) + ' s');
  return false;
}
function visitSite(d) {
  if (room || player.inCar || player.wanted || book.work || player.robbing || !doors.includes(d) || !d.civic)
    return;
  if (footBlocked(d.x, d.y)) return toast('Oven edessä on este. Valitse Opasta.');
  stopMotion();
  Object.assign(player, { x: d.x, y: d.y, heading: d.angle + PI });
  cam.yaw = player.heading;
  cam.reach = null;
  cam.orbit = 0;
  guide = book.pin = null;
  paintNear(d.x, d.y);
  resume();
  saveGame();
  toast(publicSites[d.civic].name + ' · F sisään');
}
function arrest() {
  const stars = player.wanted;
  if (!stars) return;
  const fine = testMode ? 0 : floor(player.money * 0.3);
  player.money -= fine;
  book.fines += fine;
  note('Sakko −' + fine + ' €');
  player.wanted = 0;player.down=0;
  alertTime = 0;
  player.robbing = null;
  syncCops();
  const jail = level.userData.civic.find((d) => d.civic === 'prison');
  if (stars >= 4 && jail) {
    closeFinder();
    if (player.inCar) {
      const car = player.inCar;
      car.speed = car.steer = car.roll = 0;
      car.ctrl = 'parked';
      player.inCar = null;
    }
    if (room) leaveRoom(false);
    if (book.work) {
      book.work = null;
      book.streak = 0;
      note('Työ keskeytyi kiinniottoon');
    }
    guide = book.pin = null;
    book.jailTime = stars === 5 ? 30 : 20;
    book.sentences++;
    note('Vankila · ' + book.jailTime + ' s');
    interior(jail);
    lastMap = -1;
    toast('Vankila · ' + stars + ' tähteä · Sakko ' + fine + ' €', 3100);
    return;
  }
  saveGame();
  toast('Jäit kiinni · Sakko ' + fine + ' €');
}
function poolDepth(x, y) {
  if(room?.deck)return 0;
  if(room?.lower)return spaDepth(x,y);
  if(!room)return lakeDepth(x,y);
  return room?.civic === 'pool' ? 1.19 * clamp(min(3.39 - abs(x), y + 1.48, 3.78 - y) / 0.83, 0, 1) : 0;
}
function poolPose(p) {
  const w = poolDepth(p.x, p.y) / 1.19;
  if (!w) return;
  const phase = clock * 3.6,
    k = sin(phase),
    b = p.parts;
  const stroke = clamp(p.speed / 1.7, 0, 1) * w;
  p.body.position.y += w * (-0.076 + 0.032 * k) + stroke * 0.108;
  b.chest.rotation.x = -0.36 * w - 0.43 * stroke;
  b.head.rotation.x = 0.24 * w + 0.34 * stroke;
  for (const side of ['r', 'l']) {
    const s = side === 'r' ? 1 : -1;
    b[side + 'Arm'].rotation.z = s * w * (0.69 + 0.54 * k);
    b[side + 'Arm'].rotation.x = (1.38 + 0.29 * cos(phase)) * w + 0.48 * stroke;
    b[side + 'Elbow'].rotation.x = w * (0.75 + 0.48 * cos(phase));
    b[side + 'Leg'].rotation.x = w * (s * k * 0.22 - 0.22) - 0.7 * stroke;
    b[side + 'Knee'].rotation.x = w * (-0.45 + s * 0.29 * k);
  }
  p.footShadow.material.opacity = 0;
}
function civicStep(dt) {
  if (room.civic === 'pool') {
    const map = roomScene.userData.waves;
    map.offset.set(clock * 0.066, sin(clock * 0.53) * 0.032);
  }
  if (!inCustody()) return;
  const last = Math.ceil(book.jailTime);
  book.jailTime = max(0, book.jailTime - dt);
  if (!book.jailTime) {
    note('Vapauduit vankilasta');
    leaveRoom();
    toast('Olet vapaa · Tuomio suoritettu');
    lastMap = -1;
  } else if (last !== Math.ceil(book.jailTime)) saveGame();
}
function lesson() {
  const a = 3 + ((book.lessons * 7) % 13),
    b = 2 + ((book.lessons * 11) % 15),
    answer = (book.lessons * 5 + 1) % 3;
  return { a, b, answer, options: [0, 1, 2].map((i) => a + b + i - answer) };
}
function civicAction(code) {
  if (room?.civic === 'station' && code === 'KeyT') {
    if (player.wanted) arrest();
    else toast('Ei etsintäkuulutusta');
    return;
  }
  if (room?.civic !== 'school' || !/^Digit[123]$/.test(code)) return;
  if (Number(code.at(-1)) - 1 !== lesson().answer) {
    tone(190, 0.15, 0.13);
    toast('Kokeile uudelleen', 1000);
    return;
  }
  book.lessons++;
  roomScene.userData.drawQuestion();
  saveGame();
  tone(730, 0.19, 0.15);
  toast('Oikein! Ratkaistu yhteensä ' + book.lessons, 1100);
}
function civicHint() {
  const site = room.civic;
  if (inCustody()) return 'Vankila · Vapautuminen ' + Math.ceil(book.jailTime) + ' s';
  let text = publicSites[site].name;
  if (site === 'pool')
    text =
      poolDepth(player.x, player.y) > 0.45
        ? 'Uinti · WASD · Ui reunalle noustaksesi'
        : 'Uimahalli · Kävele altaaseen';
  if (site === 'school') {
    const q = lesson();
    text =
      q.a + ' + ' + q.b + ' = ?　' + q.options.map((v, i) => '<kbd>' + (i + 1) + '</kbd> ' + v).join('　');
  }
  if (site === 'station')
    text = player.wanted
      ? '<kbd>T</kbd> Antaudu · Sakko ' +
        (testMode ? 0 : floor(player.money * 0.3)) +
        ' €' +
        (player.wanted >= 4 ? ' ja vankila' : '')
      : 'Poliisiasema · Ei etsintäkuulutusta';
  if (site === 'station' && book.dispute)
    text +=
      ' · ' +
      (book.dispute.status === 'reported'
        ? 'Riita kirjattu'
        : book.dispute.status === 'resolved'
          ? 'Riita sovittu'
          : 'Riita kesken');
  if (site === 'prison') text = 'Vankila · Vierailu';
  return text + (hypot(player.x, player.y + 4.4) < 2.55 ? '　<kbd>F</kbd> Ulos' : '');
}

function civicInterior(box) {
  const key = room.civic,
    cfg = publicSites[key];
  const white = 0xe6e9dc,
    blue = 0x284660,
    iron = 0x384551,
    oak = 0xc3884a;
  // Ribbons above the lit side windows, and a wayfinding panel at the far end.
  civicPlacard(
    key === 'prison' && inCustody() ? 'Selliosasto' : cfg.name,
    cfg.tint,
    roomScene,
    0,
    2.88,
    4.36,
    3.8,
  );
  for (const s of [-1, 1]) {
    box(s * 4.85, 2.95, 0, 0.12, 0.17, 8.9, cfg.tint);
    box(s * 2.7, 3.27, -0.8, 2.55, 0.09, 0.39, 0xfff6df, false, true);
  }
  if (key !== 'pool') {
    box(0, -0.076, 0, 10, 0.15, 9, key === 'school' ? 0xc39168 : 0x9ca7a9);
    for (let i = -5; i <= 5; i++) {
      box(i * 0.9, 0.001, 0, 0.012, 0.002, 9, 0x69757a);
      box(0, 0.001, i * 0.9, 10, 0.002, 0.012, 0x69757a);
    }
  }
  if (key === 'pool') {
    box(0, -0.06, -3, 10, 0.12, 3, white);
    box(0, -0.06, 4.15, 10, 0.12, 0.7, white);
    for (let s of [-1, 1]) {
      box(s * 4.2, -0.06, 1.15, 1.6, 0.12, 5.3, white);
      box(s * 3.47, -0.74, 1.15, 0.14, 1.58, 5.3, 0x187d9e);
      box(s * 3.67, 0.008, 1.15, 0.17, 0.011, 5.35, 0x41b0bd);
      box(s * 4.35, 0.49, -2.62, 0.75, 0.98, 1.3, 0x2b6b85, true);
      for (let j = 0; j < 3; j++)
        box(s * 4.35, 1.04 + j * 0.11, -2.61, 0.62, 0.086, 0.78, j === 1 ? 0xf08b4c : white);
      for (let j = 0; j < 2; j++) box(s * (2.08 + j * 0.46), 0.22, -1.54, 0.064, 0.75, 0.072, 0x647980);
    }
    for (const y of [-1.56, 3.86]) box(0, -0.77, y, 6.8, 1.59, 0.12, 0x4395aa);
    box(0, -1.58, 1.15, 6.8, 0.15, 5.3, 0x258db0);
    for (const x of [-2.27, 0, 2.27]) box(x, -1.497, 1.15, 0.17, 0.018, 4.94, 0x105578);
    for (const x of [-1.14, 1.14])
      for (let i = 0; i < 24; i++)
        box(x, -0.036, -1.36 + i * 0.215, 0.073, 0.075, 0.19, i % 2 ? white : 0xe37830);
    const c = canvas(256),
      r = prng(571);
    c.fillStyle = '#129abb';
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 140; i++) {
      const x = r() * 256,
        y = r() * 256;
      c.strokeStyle = i % 3 ? '#aaffff88' : '#eaffffff';
      c.lineWidth = 0.6 + r() * 1.7;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 8, y - 2);
      c.lineTo(x + 14, y + 1);
      c.stroke();
    }
    const map = texture(c, true);
    map.repeat.set(3.2, 2.5);
    roomScene.userData.waves = map;
    const wave = mesh(
      new T.PlaneGeometry(6.8, 5.3),
      new T.MeshPhongMaterial({ map, transparent: true, opacity: 0.65, depthWrite: false, shininess: 80 }),
      roomScene,
      false,
    );
    wave.rotation.x = -PI / 2;
    wave.position.set(0, -0.051, -1.15);
    for (const s of [-1, 1]) {
      const ring = mesh(
        new T.TorusGeometry(0.36, 0.09, 10, 28),
        new T.MeshLambertMaterial({ color: col(0xfc6618) }),
        roomScene,
      );
      ring.position.set(s * 3.45, 1.65, -4.32);
      for (const sign of [-1, 1]) box(s * 3.45 + sign * 0.36, 1.65, 4.32, 0.19, 0.15, 0.19, white);
    }
    civicPlacard('1,5 m', cfg.tint, roomScene, 0, 1.3, 4.33, 1.83);
  } else if (key === 'school') {
    box(0, 1.69, 4.29, 5.62, 1.52, 0.12, oak);
    const c = canvas(1024, 256);
    c.fillStyle = '#184b41';
    c.fillRect(0, 0, 1024, 256);
    c.fillStyle = '#ffffe5';
    c.font = 'italic 49px Georgia';
    c.fillText('Matematiikka', 50, 77);

    c.strokeStyle = '#f9d96c';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(571, 188);
    c.lineTo(658, 51);
    c.lineTo(751, 188);
    c.closePath();
    c.stroke();
    c.beginPath();
    c.arc(873, 123, 73, 0, TAU);
    c.stroke();
    const board = mesh(
      new T.PlaneGeometry(5.42, 1.37),
      new T.MeshBasicMaterial({ map: texture(c) }),
      roomScene,
    );
    board.position.set(0, 1.69, -4.215);
    roomScene.userData.drawQuestion = () => {
      const q = lesson();
      c.fillStyle = '#184b41';
      c.fillRect(22, 105, 504, 132);
      c.fillStyle = '#ffffe5';
      c.fillText(q.a + ' + ' + q.b + ' = ?', 54, 179);
      board.material.map.needsUpdate = true;
    };
    roomScene.userData.drawQuestion();
    for (const side of [-1, 1]) {
      for (const y of [-1.3, 0.51, 2.33]) {
        const x = side * 2.21;
        box(x, 0.74, y, 2.18, 0.1, 0.79, oak, true);
        for (const s of [-1, 1]) box(x + s * 0.93, 0.37, y, 0.09, 0.75, 0.67, iron);
        box(x - 0.32, 0.82, y, 0.52, 0.06, 0.36, side > 0 ? 0x4f8282 : 0xb7503c);
        box(x, 0.45, y - 0.64, 0.6, 0.11, 0.53, blue, true);
        box(x, 0.69, y - 0.88, 0.6, 0.57, 0.07, blue);
        for (const s of [-1, 1]) box(x + 0.23 * s, 0.21, y - 0.62, 0.055, 0.42, 0.49, iron);
      }
    }
  } else if (key === 'station') {
    box(0, 0.54, 1.89, 6, 1.07, 0.91, blue, true);
    box(0, 1.11, 1.89, 6.13, 0.13, 1.03, white);
    for (let s of [-1, 1]) {
      box(s * 2.22, 1.47, 1.92, 0.88, 0.53, 0.13, 0x222836);
      box(s * 2.22, 1.28, 1.92, 0.19, 0.29, 0.12, iron);
      box(s * 3.9, 0.27, -0.75, 1, 0.54, 2.92, blue, true);
      box(s * 4.28, 0.72, -0.75, 0.2, 0.91, 2.92, blue);
      for (let i = -1; i <= 1; i++) box(s * 3.78, 0.6, -0.75 + i * 0.93, 0.81, 0.11, 0.87, 0x467997);
    }
    civicPlacard('Neuvonta', cfg.tint, roomScene, 0, 0.7, 1.412, 2.45);
    civicPlacard('POLIISI', cfg.tint, roomScene, 0, 1.98, 4.36, 4.7);
  } else {
    for (const side of [-1, 1])
      for (let i = 0; i < 9; i++) box(side * 4.61, 1.88, -0.5 + i * 0.4, 0.057, 2.26, 0.057, iron);
    for (let i = 0; i <= 22; i++) box(-4.52 + i * 0.41, 1.37, 3.65, 0.066, 2.76, 0.08, iron, i % 2 === 0);
    for (const y of [0.22, 1.26, 2.66]) box(0, y, 3.65, 9.46, 0.11, 0.1, iron);
    box(0, 1.3, 3.65, 9.61, 0.06, 0.13, iron, true);
    for (const x of [-4.3, -2.87]) for (const y of [-0.9, 1.93]) box(x, 1.17, y, 0.09, 2.31, 0.09, iron);
    for (const e of [0.4, 1.7]) {
      box(-3.59, e, 0.52, 1.59, 0.16, 2.95, iron, true);
      box(-3.59, e + 0.17, 0.52, 1.48, 0.2, 2.83, 0x78929c);
      box(-3.59, e + 0.29, 1.53, 1.07, 0.15, 0.55, white);
      box(-3.59, e + 0.28, -0.04, 1.47, 0.05, 1.7, blue);
    }
    box(3.65, 0.75, 0.35, 1.96, 0.14, 1.24, oak, true);
    for (const x of [2.83, 4.42]) box(x, 0.36, 0.35, 0.08, 0.72, 1.08, iron);
    box(3.2, 0.88, 0.41, 0.42, 0.115, 0.59, 0x80514a);
    box(3.28, 0.25, -0.73, 0.65, 0.49, 0.65, iron, true);
    if (inCustody()) box(0, 2.65, -4.2, 0.83, 0.2, 0.16, 0xff633f, false, true);
  }
}
