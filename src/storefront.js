// The terrain is piecewise linear. Edges can cross a grid line or the SW-NE
// diagonal of any 4 m terrain cell. The extrema occur at those cuts or an end.
function streetProfile(a, b) {
  const [x, y] = a,
    dx = b[0] - x,
    dy = b[1] - y;
  let low = height(x, y),
    high = low;
  function sample(t) {
    const h = height(x + t * dx, y + t * dy);
    low = min(low, h);
    high = max(high, h);
  }
  sample(1);
  function cuts(start, delta) {
    for (let n = (floor(min(start, start + delta) / 4) + 1) * 4; n < max(start, start + delta); n += 4)
      sample((n - start) / delta);
  }
  cuts(x, dx);
  cuts(y, dy);
  cuts(x - y, dx - dy);
  return { low, high };
}
// The palette and interior are keyed by store type, independently of the sign.
const shopStyles = [
  ['#743f31', '#ffe7ab', 'Leipomo', 'Paahtimo', 'Konditoria', 'Kahvila'],
  ['#245642', '#fffcdc', 'Lähikauppa', 'Herkut', 'Kauppahalli', 'Vihannespuoti'],
  ['#2b2e3b', '#fff7ee', 'Muoti', 'Kenkäliike', 'Ompelimo', 'Putiikki'],
  ['#26534a', '#ffdfd3', 'Viherpuoti', 'Kukkatalo', 'Kukkakauppa'],
  ['#583947', '#ffedb9', 'Kirjakauppa', 'Paperipuoti', 'Antikvariaatti', 'Levykauppa'],
  ['#893629', '#ffeac7', 'Ravintola', 'Pizzeria', 'Sushi', 'Lounas'],
  ['#dfbb97', '#352625', 'Parturi', 'Hiusateljee', 'Kampaamo', 'Kauneushoitola'],
  ['#e7eee6', '#11684e', 'Optikko', 'Hyvinvointi', 'Terveyskauppa'],
  ['#1a374f', '#a6f2ff', 'Elektroniikka', 'Puhelinhuolto', 'Valokuvaus'],
  ['#405159', '#f1e7d6', 'Sisustus', 'Valaisimet', 'Huonekalut', 'Lahjapuoti'],
  ['#202128', '#eec788', 'Kelloliike', 'Koruliike', 'Kultaseppä'],
  ['#e3aa42', '#162632', 'Pyörähuolto', 'Ulkoilu', 'Urheilu', 'Suutari'],
];
// Two distinct interior scenes per type, in one atlas. Glass goes on last.
function displayWindows() {
  const c = canvas(2048, 1024),
    random = prng(6321);
  const box = (x, y, w, h, t) => {
    c.fillStyle = t;
    c.fillRect(x, y, w, h);
  };
  const oval = (x, y, w, h, t) => {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, TAU);
    c.fillStyle = t;
    c.fill();
  };
  function shape(points, t) {
    c.fillStyle = t;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  const cream = '#e9d8b7',
    wood = '#925f39',
    dark = '#312e2d';
  const swatch = [
    '#ad6743',
    '#caac78',
    '#614949',
    '#41726a',
    '#a5452c',
    '#aac2b8',
    '#ded5b3',
    '#576573',
    '#eeb87e',
  ];
  const dye = () => swatch[floor(random() * swatch.length)];
  function shrub(x, y, size) {
    for (let i = 0; i < 20; i++)
      oval(
        x + size * (random() - 0.5),
        y - size * random(),
        size * 0.12,
        size * 0.18,
        random() < 0.5 ? '#5c793e' : '#8daa58',
      );
    box(x - size * 0.32, y, size * 0.64, size * 0.41, random() < 0.5 ? wood : cream);
  }
  for (let i = 0; i < 24; i++) {
    const type = i % 12,
      tint = shopStyles[type][0];
    c.save();
    c.translate((i % 8) * 256, floor(i / 8) * 256);
    box(0, 0, 256, 256, '#282826');
    const light = c.createLinearGradient(0, 0, 0, 256);
    light.addColorStop(0, '#1c2026');
    light.addColorStop(0.28, i < 12 ? '#ad7950' : '#b89f80');
    light.addColorStop(1, '#302b29');
    box(7, 7, 242, 242, light);
    shape(
      [
        [9, 240],
        [46, 189],
        [210, 189],
        [248, 240],
      ],
      '#675343',
    );
    shape(
      [
        [8, 11],
        [46, 50],
        [46, 189],
        [8, 238],
      ],
      '#30252466',
    );
    shape(
      [
        [248, 11],
        [210, 50],
        [210, 189],
        [248, 238],
      ],
      '#231f1e66',
    );
    for (let j = 0; j < 3; j++) {
      const x = 47 + 79 * j + (random() - 0.5) * 8,
        y = 38 + random() * 15;
      box(x, 7, 2, y, dark);
      oval(x, y + 5, 15, 7, '#fff6b8');
      shape(
        [
          [x - 16, y + 5],
          [x - 8, y - 7],
          [x + 8, y - 7],
          [x + 16, y + 5],
        ],
        tint,
      );
      const g = c.createRadialGradient(x, y + 7, 2, x, y + 7, 54);
      g.addColorStop(0, '#ffe9a7aa');
      g.addColorStop(1, '#ffe9a700');
      box(x - 54, y - 47, 108, 108, g);
    }
    if ([1, 4, 7, 11].includes(type)) {
      for (let y = 100; y <= 200; y += 32) {
        for (let x = 28; x < 215;) {
          const w = type === 4 ? 4 + random() * 6 : 9 + random() * 12,
            h = 12 + random() * 19;
          box(x, y - h, w, h, type === 7 && random() < 0.6 ? cream : dye());
          box(x, y - h * 0.72, w, 3, '#fffa');
          x += w + 1;
        }
        box(27, y, 202, 5, '#302420');
        box(27, y, 202, 2, cream);
      }
    } else if (type === 2) {
      box(28, 78, 199, 3, '#ccb997');
      for (const x of [57, 127, 198]) {
        const v = dye();
        box(x, 78, 2, 14, cream);
        shape(
          [
            [x - 31, 102],
            [x - 7, 88],
            [x + 7, 88],
            [x + 31, 102],
            [x + 23, 131],
            [x + 15, 123],
            [x + 19, 175],
            [x - 19, 175],
            [x - 15, 123],
            [x - 23, 131],
          ],
          v,
        );
        box(x - 11, 157, 24, 2, '#ffffff33');
      }
    } else if (type === 3) {
      for (const y of [106, 151, 192]) {
        for (let x = 32; x < 232; x += 39) shrub(x, y, 30 + random() * 17);
        box(18, y + 17, 220, 4, wood);
      }
    } else if (type === 6 && i >= 12) {
      for (const x of [70, 180]) {
        oval(x, 102, 31, 42, wood);
        oval(x, 102, 28, 39, '#75939b');
        oval(x - 10, 92, 7, 18, '#c4dadb');
        box(x - 39, 141, 78, 6, dark);
        box(x - 24, 158, 48, 33, '#533333');
        box(x - 30, 180, 60, 8, '#271a1a');
        box(x - 3, 188, 6, 16, cream);
      }
    } else if (type === 6 || type === 9 || type === 5) {
      for (const x of [63, 188]) {
        box(x - 29, 74, 58, 68, cream);
        box(x - 26, 77, 52, 62, type === 6 ? '#8aa5aa' : dye());
        box(x - 23, 160, 46, 40, tint);
        box(x - 27, 179, 54, 13, dye());
        box(x - 3, 198, 6, 16, dark);
      }
      box(88, 163, 82, 7, wood);
      box(125, 170, 7, 38, dark);
      shrub(129, 153, 23);
    } else {
      box(24, 152, 208, 60, wood);
      box(24, 153, 208, 5, cream);
      for (let x = 34; x < 220; x += 10) box(x, 158, 2, 54, '#2d1f1980');
      if (type === 0) {
        for (const y of [117, 149]) {
          box(29, y, 196, 4, cream);
          for (let x = 48; x < 218; x += 36) {
            oval(x, y - 10, 16, 10, '#c68639');
            for (let s = -8; s <= 8; s += 8) box(x + s, y - 17, 3, 7, '#f5cb73');
          }
        }
      } else
        for (const x of [63, 126, 189]) {
          box(x - 25, 96, 50, 45, '#181e24');
          box(x - 22, 100, 44, 37, type === 8 ? '#4b91b6' : '#856544');
          box(x - 3, 141, 6, 11, dark);
          if (type === 10) oval(x, 123, 10, 9, '#ffdf76');
        }
    }
    if (i % 3 === 0) shrub(52, 192, 60);
    showcase(c, type, i >= 12);
    const glass = c.createLinearGradient(0, 18, 0, 237);
    glass.addColorStop(0, '#192e3eaa');
    glass.addColorStop(0.52, '#89b9d441');
    glass.addColorStop(0.54, '#38474f66');
    glass.addColorStop(1, '#10213380');
    box(5, 5, 246, 246, glass);
    shape(
      [
        [88, 7],
        [135, 7],
        [45, 244],
        [8, 244],
      ],
      '#d5f7ff18',
    );
    shape(
      [
        [147, 7],
        [159, 7],
        [69, 244],
        [57, 244],
      ],
      '#d5f7ff18',
    );
    box(6, 5, 244, 10, '#141c22bb');
    const frame = i % 3 === 1 ? '#cec2af' : '#2c3437';
    for (const x of i % 2 ? [3, 125, 246] : [3, 77, 176, 246]) {
      box(x, 3, 7, 247, frame);
      box(x, 5, 1.5, 243, '#ffffff99');
    }
    for (const y of [3, i % 2 ? 54 : 39, 245]) {
      box(3, y, 250, 6, frame);
      box(4, y, 247, 1, '#fffffd80');
    }
    c.restore();
  }
  return texture(c);
}

function signAtlas(labels) {
  const size = labels.length > 256 ? 4096 : 2048;
  const c = canvas(
    size,
    min(4096, 2 ** Math.ceil(Math.log2(max(1, Math.ceil(labels.length / (size / 256))) * 64))),
  );
  labels.forEach((s, i) => {
    const variation = s.q.seed % 4;
    const [bg, ink] =
        variation === 1
          ? ['#263842', '#f6dfbb']
          : variation === 2
            ? ['#f3e7cf', '#3a2a27']
            : shopStyles[s.kind],
      x = (i % (size / 256)) * 256,
      y = floor(i / (size / 256)) * 64;
    c.fillStyle = bg;
    c.fillRect(x, y, 256, 64);
    c.strokeStyle = ink + '8c';
    c.lineWidth = 1.5;
    c.strokeRect(x + 6, y + 6, 244, 52);
    c.fillStyle = ink;
    const serif = variation === 1 || (variation !== 2 && [0, 3, 4, 5, 9, 10].includes(s.kind));
    const text = serif ? s.name : s.name.toLocaleUpperCase('fi-FI');
    c.font = 'bold 33px ' + (serif ? 'Georgia' : 'Segoe UI');
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (c.measureText(text).width > 306 && text.includes(' ')) {
      const words = text.split(' ');
      let split = 1;
      for (let j = 2; j < words.length; j++)
        if (
          abs(words.slice(0, j).join(' ').length - text.length / 2) <
          abs(words.slice(0, split).join(' ').length - text.length / 2)
        )
          split = j;
      c.font = 'bold 21px Segoe UI';
      c.fillText(words.slice(0, split).join(' '), x + 128, y + 19, 225);
      c.fillText(words.slice(split).join(' '), x + 128, y + 43, 225);
    } else c.fillText(text, x + 128, y + 31, 224);
    s.uv = [(x + 2) / size, 1 - (y + 62) / c.canvas.height, (x + 254) / size, 1 - (y + 2) / c.canvas.height];
  });
  return texture(c);
}
function streetFronts() {
  const homes = batch(),
    windows = batch(),
    signs = batch(),
    stone = batch(),
    trim = [],
    labels = [];
  const shops=level.userData.shops=[];
  const entrances = new Map(doors.map((d) => [d.b, d]));
  const white = col(0xffffff),
    shadow = col(0x5a5751);
  // Associate a sign only with a window on its own building. No nearest-city
  // fallback. Actual businesses are scenery and never identify game targets.
  for (const entry of world.shops || []) {
    if (!Array.isArray(entry)) continue;
    const [x, y, kind, name] = entry;
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isInteger(kind) ||
      !shopStyles[kind] ||
      typeof name !== 'string'
    )
      continue;
    const b = nearby(x, y)
      .filter((b) => b.levels && inside(b.g, x, y))
      .sort((a, b) => boundary(a, x, y) - boundary(b, x, y))[0];
    if (!b || b.bank || b.civic || entrances.get(b)?.atm) continue;
    (b.displayNames ??= []).push({ x, y, kind, name });
  }
  // Coordinates of individual bays are measured along an outward facing wall.
  const at = (edge, t, z = 0) => [edge.x + t * edge.dx + z * edge.dy, edge.y + t * edge.dy - z * edge.dx];
  function panel(batch, q, w, low, top, z, tint = white, uv = [0, 0, 1, 1], lean = 0) {
    const l = at(q, -w / 2, z),
      r = at(q, w / 2, z),
      p = at(q, -w / 2, z - lean),
      s = at(q, w / 2, z - lean);
    const a = [l[0], low, -l[1]],
      b = [r[0], low, -r[1]],
      c = [s[0], top, -s[1]],
      d = [p[0], top, -p[1]];
    const [u, v, U, V] = uv;
    batch.tri(a, b, c, tint, [u, v, U, v, U, V]);
    batch.tri(a, c, d, tint, [u, v, U, V, u, V]);
  }
  function block(q, w, h, y, depth, color) {
    const [x, z] = at(q, 0, depth / 2);
    trim.push([x, y, -z, w, h, depth, atan2(q.dy, q.dx), color]);
  }
  function residence(q, y) {
    const w = min(q.w * 0.68, 1.87),
      v = q.seed % 4;
    panel(homes, q, w, y + 0.83, y + 2.69, 0.035, white, [(v + 0.01) / 4, 0.01, (v + 0.99) / 4, 0.99]);
    block(q, w + 0.12, 0.105, y + 0.835, 0.125, 0xcac1ae);
  }
  for (const b of buildings) {
    const door = entrances.get(b),
      all = [],
      edges = [];
    for (let i = 0; i < b.g.length; i++) {
      const a = b.g[i],
        e = b.g[(i + 1) % b.g.length],
        len = hypot(a[0] - e[0], a[1] - e[1]);
      if (len < 0.04) continue;
      const edge = { x: a[0], y: a[1], dx: (e[0] - a[0]) / len, dy: (e[1] - a[1]) / len };
      const h = door?.edge === i ? (door.bank ? 1.95 : door.atm ? 2.54 : 1.28) : 0;
      const parts = h
        ? [
            [0, len / 2 - h],
            [len / 2 + h, len],
          ]
        : [[0, len]];
      for (const [from, to] of parts) {
        if (to <= from) continue;
        const segmentBays = [];
        const n = max(1, Math.round((to - from) / 3.95)),
          w = (to - from) / n;
        for (let j = 0; j < n; j++) {
          const [x, y] = at(edge, from + w * (j + 0.5)),
            q = { ...edge, x, y, w, seed: (b.id + i * 197 + j * 71) >>> 0 };
          const { low, high } = streetProfile(at(q, -w / 2), at(q, w / 2));
          q.ground = high;
          panel(stone, q, w, low - 0.35, high + 0.32, 0.012, shadow);
          if (w < 1.78 || blocked(...at(q, 0, 1), 0.3)) continue;
          q.access=[1.25,1.0,1.6].find(z=>!blocked(...at(q,0,z),.42)&&!blocked(...at(q,0,.58),.25)&&lakeDepth(...at(q,0,z))<.2);
          if (w > 2.42) {
            const r = roadAt(x, y);
            q.street = r.d < r.r.w * 0.5 + 12 && r.r.type !== 'motorway';
          }
          all.push(q);
          segmentBays.push(q);
        }
        if (segmentBays.length) edges.push(segmentBays);
      }
    }
    const used = new Set();
    if (b.displayNames) {
      // A shopping centre may have more tenants than visible bays.
      const choices = [];
      for (const s of b.displayNames)
        for (const q of all) {
          const d = dist(q, s);
          if (q.access && q.w >= 2.45 && d < 18 && (q.x - s.x) * q.dy - (q.y - s.y) * q.dx > -0.05)
            choices.push({ q, s, score: d + (q.street ? 0 : 4) });
        }
      for (const { q, s } of choices.sort((a, b) => a.score - b.score)) {
        const key = s.name.toLowerCase();
        if (q.label || used.has(key)) continue;
        q.label = { name: s.name, kind: s.kind, osm: true };
        used.add(key);
      }
    }
    const rnd = prng(b.id ^ 82513);
    for (const row of edges) {
      // Give one shop a run of windows instead of repeating a sign in each.
      const allow = b.retail && !b.bank && !b.civic && !door?.atm && !used.size;
      for (let j = 0; j < row.length; j++) {
        const q = row[j];
        if (q.access && !q.label && allow && q.street && j % 3 === 0) {
          const kind = floor(rnd() * shopStyles.length),
            options = shopStyles[kind].slice(2);
          const name = options[floor(rnd() * options.length)];
          if (!used.has(name)) {
            q.label = { kind, name, osm: false };
            used.add(name);
          }
        }
      }
      for (let j = 0; j < row.length; j++) {
        const q = row[j],
          y = q.ground;
        const design = q.label || (q.w >= 2.42 && (row[j - 1]?.label || row[j + 1]?.label));
        if (!design) residence(q, y);
        else {
          const { kind } = design,
            v = kind + 12 * (q.seed % 2),
            u = (v % 8) * 256,
            t = floor(v / 8) * 256;
          const w = q.w - 0.34;
          const color = parseInt(shopStyles[kind][0].slice(1), 16);
          panel(windows, q, w, y + 0.45, y + 2.58, 0.04, white, [
            (u + 2) / 2048,
            1 - (t + 254) / 1024,
            (u + 254) / 2048,
            1 - (t + 2) / 1024,
          ]);
          block(q, w + 0.12, 0.135, y + 0.41, 0.18, 0xc5bcac);
          block(q, w + 0.055, 0.105, y + 2.61, 0.14, 0x353639);
          if (q.label) {
            const [sx,sy]=at(q,0,q.access);
            const shopId=b.id+'@'+q.x.toFixed(2)+','+q.y.toFixed(2);
            shops.push({shopId,b,x:sx,y:sy,angle:atan2(q.dy,-q.dx),nx:q.dy,ny:-q.dx,
              market:true,kind,name:q.label.name});
            // Recessed glass entry, stone sill and illuminated pull.
            const base=height(...at(q,0,.2));
            const slab=(offset,w,bottom,top,depth,tint)=>{
              const [x,y]=at(q,offset);
              block({...q,x,y},w,top-bottom,(top+bottom)/2,depth,tint);
            };
            slab(0,1.24,base-.35,y+2.64,.19,0x18373b);
            slab(0,1.05,base+.09,y+2.49,.21,0x395560);
            slab(0,1.18,base-.17,base+.07,.38,0x99978c);
            slab(.4,.046,base+.84,base+1.35,.31,0xffdb94);
            slab(0,1.04,y+2.34,y+2.41,.24,0x65ffd1);
            q.label.q = q;
            labels.push(q.label);
            block(q, w + 0.04, 0.68, y + 3.01, 0.14, 0x353636);
          }
          if ([0, 1, 3, 5, 9].includes(kind) && q.w > 2.62) {
            const strips = 11;
            for (let f = 0; f < strips; f++) {
              const [x, z] = at(q, w * ((f + 0.5) / strips - 0.5));
              const awn = { ...q, x, y: z },
                tint = col(f % 2 === 0 ? color : 0xf7dfb4);
              panel(stone, awn, w / strips, y + 2.43, y + 2.69, 0.57, tint, undefined, 0.49);
              panel(stone, awn, w / strips, y + 2.32, y + 2.43, 0.57, tint);
            }
          }
        }
        // Split-level infill on the downhill side of long footprints.
        for (let yy = y + 3.45; yy + 2.85 <= b.firstFloor - 0.2; yy += 3.2) residence(q, yy);
      }
    }
  }
  const stat = { real: 0, generic: 0, types: new Set(), labels: [] };
  if (labels.length) {
    const atlas = signAtlas(labels);
    for (const s of labels) {
      const q = s.q;
      panel(signs, q, q.w - 0.36, q.ground + 2.7, q.ground + 3.32, 0.15, white, s.uv);
      if (s.osm) stat.real++;
      else stat.generic++;
      stat.types.add(s.kind);
      stat.labels.push({ kind: s.kind, x: q.x, y: q.y, dx: q.dx, dy: q.dy, name: s.name, osm: s.osm });
    }
    signs.emit(atlas).name = 'liikekyltit';
  }
  level.userData.street = stat;
  const domestic = homes.emit(level.userData.groundWindows),
    shop = windows.emit(displayWindows());
  if (domestic) domestic.name = 'asuinikkunat';
  if (shop) shop.name = 'nayteikkunat';
  stone.emit();
  stand(new T.BoxGeometry(), new T.MeshLambertMaterial({ color: 0xffffff }), trim, false);
}
