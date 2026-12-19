// A dedicated corner grocery. It never replaces an owned house, a bank or a civic door.
destinations.market = { name: 'Lähikauppa', symbol: 'L', color: '#baff80' };
function placeMarket(saved) {
  const choices = doors
    .filter(
      (d) =>
        !d.civic &&
        !d.plan &&
        !d.atm &&
        !d.bank &&
        !ownsHome(d.b) &&
        inArea(d) &&
        !blocked(d.x, d.y, 0.5) &&
        !blocked(d.x + d.nx, d.y + d.ny, 0.46),
    )
    .sort((a, b) => dist(a, start) - dist(b, start) || a.b.id - b.b.id);
  const d =
    (saved?.market && !saved.shopId && choices.find((p) => p.b.id === saved.door)) ||
    choices.find((p) => dist(p, start) > 64 && p.b.id !== saved?.door) ||
    choices.find((p) => p.b.id !== saved?.door);
  if (!d) return;
  level.userData.market = d;
  d.market = d.b.market = true;
  const [x, y] = localPoint(d, 0, -0.52),
    h = height(x, y);
  const shade = mesh(new T.BoxGeometry(4.5, 0.84, 0.42), new T.MeshLambertMaterial({ color: col(0x14483c) }));
  shade.position.set(x, h + 3.1, -y);
  shade.rotation.y = PI - d.angle;
  civicPlacard(
    'Lähikauppa',
    0x116c51,
    level,
    x + d.nx * 0.224,
    h + 3.1,
    y + d.ny * 0.224,
    4.32,
    PI - d.angle,
  );
  const trim = [];
  for (let i = -5; i <= 5; i++) {
    const [u, v] = localPoint(d, i * 0.4, -0.17);
    trim.push([u, h + 2.67, -v, 0.401, 0.115, 1.66, -d.angle, i % 2 ? 0xf9cb65 : 0xf8f2de]);
  }
  stand(new T.BoxGeometry(), new T.MeshLambertMaterial({ color: 0xffffff }), trim);
}
function visitMarket(d) {
  if (
    room ||
    player.inCar ||
    player.wanted ||
    book.work ||
    player.robbing ||
    !d?.market ||
    d !== level.userData.market ||
    footBlocked(d.x, d.y)
  )
    return;
  stopMotion();
  Object.assign(player, { x: d.x, y: d.y, heading: d.angle + PI });
  cam.yaw = player.heading;
  cam.reach = null;
  cam.orbit = 0;
  guide = book.pin = null;
  paintNear(d.x, d.y);
  resume();
  saveGame();
  toast('Lähikauppa · F sisään');
}
function marketInside(box) {
  const pine = 0xbd8453,
    steel = room.shopId?parseInt(shopStyles[room.kind][0].slice(1),16):0x203f41,
    cream = 0xffe6bc;
  const sign = (text, x, h, y, w) => civicPlacard(text, 0x126649, roomScene, x, h, y, w);
  sign(room.shopId?room.name:'LÄHIKAUPPA', 0, 2.77, 4.4, 4.7);
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 9; j++)
      box(i - 4.5, -0.025, j - 4, 0.998, 0.05, 0.998, (i + j) % 2 ? 0xe7d9bf : 0xd9cdb7);
  const categories=[['LEIVÄT','KAHVI'],['LEIPÄ','JUOMAT'],['PAIDAT','HOUSUT'],['KUKAT','RUUKUT'],
    ['KIRJAT','LEHDET'],['RUOKA','JUOMAT'],['HIUKSET','HOITO'],['TERVEYS','HYVINVOINTI'],
    ['ÄÄNI','LAITTEET'],['KOTI','SISUSTUS'],['KELLOT','KORUT'],['VARUSTEET','HUOLTO']];
  const colors = [0xf1ad25, 0xd94743, 0x247762, 0xffe9ad, 0x4b89bc, 0xc55833, 0xe393b4, 0x9aac47];
  // Batch cartons, labels, tins and shelf lips so the shelves stay inexpensive.
  const goods = [];
  const add = (x, h, y, w, l, d, tint) => goods.push([x, h, -y, w, l, d, tint]);
  function rack(x, y, w, tiers) {
    const top = 0.24 + tiers * 0.42;
    box(x, top / 2, y, w, top, 0.65, steel, true);
    for (let row = 0; row < tiers; row++) {
      const z = 0.2 + row * 0.42;
      add(x, z, y - 0.42, w, 0.055, 0.35, cream);
      const n = floor(w / 0.225);
      for (let k = 0; k < n; k++) {
        const u = x + (0.5 + k - n / 2) * 0.22,
          H = 0.18 + ((k + row) % 3) * 0.035;
        const color = colors[(floor(k / 3) + row * 2 + tiers) % colors.length];
        add(u, z + H / 2 + 0.0275, y - 0.423, 0.184, H, 0.187, color);
        add(u, z + H * 0.55, y - 0.52, 0.135, 0.048, 0.009, 0xffeedb);
        if (row % 2) add(u, z + H + 0.048, y - 0.43, 0.082, 0.042, 0.08, 0xfef1d4);
        if (k % 3 === 0) add(u, z - 0.046, y - 0.592, 0.152, 0.08, 0.008, 0xffc244);
      }
    }
  }
  for (const s of [-1, 1]) {
    rack(s * 3.13, 3.98, 3.23, 5);
    rack(s * 3.18, 0.27, 2.51, 3);
    box(s * 3.18, 1.52, 0.23, 2.54, 0.08, 0.83, pine);
    box(s*3.18,1.76,.21,2.37,.48,.07,steel);
    sign(categories[room.shopId?room.kind:1][s<0?0:1], s * 3.18, 1.81, 0.17, 2.35);
    for (let j = 0; j < 2; j++) {
      const x = s * (2.5 + j * 1.35);
      box(x, 0.48, -2.61, 1.28, 0.96, 1.13, pine, true);
      for (const offset of [-1, 1]) box(x, 0.99, -2.61 + offset * 0.55, 1.3, 0.17, 0.061, steel);
      if(room.shopId&&![0,1,5,7].includes(room.kind)){
        for(let k=0;k<4;k++){
          const h=.19+.05*k;
          const u=x+(k-1.5)*.277;
          box(u,.96+h/2,-2.61,.26,h,.52,colors[k+j]);
          box(u,.96+h,-2.61,.28,.05,.54,cream);
        }
        continue;
      }
      for (let k = 0; k < 5; k++)
        for (let m = 0; m < 4; m++) {
          const fruit = mesh(
            new T.SphereGeometry(0.119, 9, 7),
            new T.MeshLambertMaterial({
              color: col([0xbc3935, 0xffab30, 0x8ac84b, 0xffda73][(s < 0 ? 0 : 2) + j]),
            }),
            roomScene,
            false,
          );
          fruit.position.set(x + (k - 2) * 0.232, 1.05 + 0.025 * ((k * m) % 2), 2.61 + (m - 1.5) * 0.24);
        }
    }
    for (let lamp of [-2, 1.3]) box(s * 2.35, 3.25, lamp, 3.24, 0.056, 0.21, 0xfff3d9, false, true);
  }
  const batch = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshLambertMaterial({ color: 0xffffff }),
    goods.length,
  );
  const temp = new T.Object3D();
  goods.forEach(([x, z, y, w, h, d, color], i) => {
    temp.position.set(x, z, y);
    temp.scale.set(w, h, d);
    temp.updateMatrix();
    batch.setMatrixAt(i, temp.matrix);
    batch.setColorAt(i, col(color));
  });
  batch.frustumCulled = false;
  roomScene.add(batch);
  box(0, 0.5, 1.96, 2.85, 1, 0.91, 0x126649, true);
  box(0, 1.03, 1.96, 2.99, 0.093, 1.01, cream);
  box(-0.5, 1.084, 1.95, 1.52, 0.023, 0.8, steel);
  box(0.79, 1.25, 1.86, 0.42, 0.4, 0.15, steel);
  box(0.79, 1.29, 1.772, 0.36, 0.21, 0.03, 0x98ffd2, false, true);
  sign('KASSA', 0, 0.57, 1.49, 2.06);
  const cashier = person(3, true);
  cashier.body.traverse((o) => {
    if (o.isMesh) {
      o.geometry = o.geometry.clone();
      o.material = o.material.clone();
    }
  });
  roomScene.add(cashier.g);
  Object.assign(cashier, { x: -0.22, y: 2.99, heading: PI });
  pose(cashier, 0, 0);
  cashier.g.position.y = 0.006;
  furniture.push({ x: cashier.x, y: cashier.y, w: 0.6, d: 0.61 });
}
const groceries = [
  ['apple', '🍎', 'Omena', 2, 'askel', 25],
  ['bread', '🥖', 'Patonki', 4, 'askel', 60],
  ['banana', '🍌', 'Banaani', 3, 'juoksu', 30],
  ['milk', '🥛', 'Maito', 5, 'hyppy', 45],
  ['bun', '🥐', 'Korvapuusti', 6, 'juoksu', 70],
  ['juice', '🧃', 'Marjamehu', 7, 'hyppy', 80],
];
const boosts = { askel: 'Kävely +20 %', juoksu: 'Juoksu +15 %', hyppy: 'Hyppy +10 %' };
function readMarket(s) {
  const out = { bag: {}, boost: {}, spent: floor(validStat(s?.spent)) };
  for (const [id] of groceries) out.bag[id] = floor(validStat(s?.bag?.[id], 9));
  for (const k of Object.keys(boosts)) out.boost[k] = validStat(s?.boost?.[k], 300);
  return out;
}
function marketHint() {
  const pay = atMarketTill();
  return (
    (pay ? '<kbd>T</kbd> Asioi kassalla' : (room.shopId?'Liike':'Lähikauppa')+' · Kävele kassalle') +
    (roomExitNear() ? ' · <kbd>F</kbd> Ulos' : '')
  );
}
function atMarketTill() {
  return !!room?.market && abs(player.x) < 1.9 && player.y > -0.36 && player.y < 1.6;
}
function marketLink(root) {
  const d = level.userData.market;
  const card = phoneCard(
    root,
    'Lähikauppa',
    room?.market
      ? 'Olet kaupassa'
      : d
        ? d.name + ' · ' + Math.round(dist(d, phoneSpot())) + ' m'
        : 'Palvelu puhelimessa',
  );
  appButton(
    card,
    'Ostokset ja eväät',
    () =>
      phoneLaunch(() => {
        openShop();
        marketPage();
      }),
    'market-online',
  );
  if (d && !room) {
    appButton(card, 'Mene ovelle', () => visitMarket(d), 'market-visit').disabled = !!(
      player.inCar ||
      player.wanted ||
      book.work ||
      footBlocked(d.x, d.y)
    );
    appButton(card, 'Opasta', () => appRoute(d), 'market-route').disabled = !!book.work;
  }
}
function marketPage() {
  if ($('shop').hidden) return;
  const root = $('offers'),
    state = book.market,
    cart = {};
  const current = () => Object.values(cart).reduce((a, b) => a + b, 0);
  function refresh(message = '') {
    root.replaceChildren();
    $('balance').textContent = 'Saldo  ' + player.money.toLocaleString('fi-FI') + ' €';
    shopNote(message);
    const head = ui(root, 'div', '', 'market-head');
    ui(head, 'strong', 'Lähikauppa');
    btn(head, '‹ Muut ostokset', () => showOffers()).id = 'market-return';
    const grid = ui(root, 'div', '', 'market-grid');
    let total = 0;
    for (const [id, icon, name, price, bonus, seconds] of groceries) {
      const count = cart[id] || 0;
      total += count * price;
      const c = ui(grid, 'article');
      ui(c, 'div', icon, 'grocery-art');
      ui(c, 'strong', name + ' · ' + price + ' €');
      ui(c, 'p', boosts[bonus] + ' · ' + seconds + ' s');
      const r = ui(c, 'div', '', 'market-line');
      const dec = btn(
        r,
        '−',
        () => {
          cart[id]--;
          refresh();
        },
        !count,
      );
      dec.id = 'less-' + id;
      dec.setAttribute('aria-label', 'Poista korista · ' + name);
      ui(r, 'b', count + ' kpl');
      const add = btn(
        r,
        '+',
        () => {
          cart[id] = count + 1;
          refresh();
        },
        count + state.bag[id] >= 9,
      );
      add.id = 'add-' + id;
      add.setAttribute('aria-label', 'Lisää koriin · ' + name);
      if (state.bag[id])
        btn(
          c,
          (id === 'milk' || id === 'juice' ? 'Juo' : 'Syö') + ' · ' + state.bag[id],
          () => {
            if (!c.isConnected || !state.bag[id]) return;
            state.bag[id]--;
            state.boost[bonus] = min(300, state.boost[bonus] + seconds);
            const ok = saveGame();
            refresh(
              name +
                ' · ' +
                boosts[bonus] +
                ' · ' +
                Math.ceil(state.boost[bonus]) +
                ' s' +
                (ok ? '' : ' · Tallennus estetty'),
            );
          },
          state.boost[bonus] >= 300,
          'eat',
        ).id = 'eat-' + id;
    }
    const bar = ui(root, 'div', '', 'market-total');
    ui(bar, 'strong', 'Kori · ' + current() + ' kpl · ' + total + ' €');
    const pay = btn(
      bar,
      total > player.money ? 'Puuttuu ' + (total - player.money) + ' €' : 'Maksa ' + total + ' €',
      () => {
        if (!pay.isConnected || !total || total > player.money) return;
        for (const [id] of groceries) if (state.bag[id] + (cart[id] || 0) > 9) return;
        for (const [id] of groceries) {
          state.bag[id] += cart[id] || 0;
          cart[id] = 0;
        }
        player.money -= total;
        state.spent += total;
        note('Lähikauppa −' + total + ' €');
        tone(750, 0.13, 0.16);
        const ok = saveGame();
        refresh('Maksettu ' + total + ' € · Eväät repussa' + (ok ? '' : ' · Tallennus estetty'));
      },
      !total || total > player.money,
      'buy',
    );
    pay.id = 'market-pay';
    ui(
      root,
      'p',
      'Enintään 9 kpl kutakin. Käytä eväät tästä valikosta. Vaikutus kestää vain pelatessa, enintään 5 minuuttia.',
    );
    const active = Object.entries(state.boost)
      .filter(([, n]) => n > 0)
      .map(([k, n]) => boosts[k] + ' · ' + Math.ceil(n) + ' s');
    if (active.length) ui(root, 'p', active.join(' / '), 'market-active');
  }
  refresh();
}
