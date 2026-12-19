// Each entry has its own geometry. The same models are used in town and in the offline field guide.
const gardenThemes = [
  [
    'Kivikkopolku',
    'Graniittilohkare',
    'Liuskekivipino',
    'Jäkäläkivi',
    'Kvartsijuoni',
    'Mukulakiviryhmä',
    'Kivikaari',
    'Rajapyykki',
    'Sammalkallio',
    'Tasapainokivet',
    'Kivikehä',
  ],
  [
    'Metsänpohja',
    'Kanto',
    'Kaatunut koivu',
    'Kärpässieni',
    'Kanttarelli',
    'Herkkutatti',
    'Saniainen',
    'Kuusenkäpy',
    'Mustikkavarpu',
    'Puolukka',
    'Vanha juurakko',
  ],
  [
    'Kukkaniitty',
    'Päivänkakkara',
    'Unikko',
    'Kissankello',
    'Voikukka',
    'Niittyleinikki',
    'Maitohorsma',
    'Puna-apila',
    'Ruiskaunokki',
    'Kielo',
    'Koiranputki',
  ],
  [
    'Arboretum',
    'Rauduskoivu',
    'Kataja',
    'Metsämänty',
    'Kuusi',
    'Pihlaja',
    'Tammi',
    'Lehtikuusi',
    'Hopeapaju',
    'Vaahtera',
    'Omenapuu',
  ],
  [
    'Kosteikko',
    'Lumme',
    'Reunuskivet',
    'Osmankäämi',
    'Kurjenmiekka',
    'Sammakko',
    'Kaislikko',
    'Pajuaita',
    'Sorsapari',
    'Sudenkorento',
    'Pieni lähde',
  ],
  [
    'Siirtolapuutarha',
    'Kasvilava',
    'Hernekaari',
    'Kompostori',
    'Mehiläispesä',
    'Hyönteishotelli',
    'Taimiruukut',
    'Puutarhakärryt',
    'Kottikärryt',
    'Vesitynnyri',
    'Linnunpelätin',
  ],
  [
    'Retkipaikka',
    'Laavu',
    'Halkopino',
    'Eväsviltti',
    'Termospullo',
    'Marjakori',
    'Retkipöytä',
    'Lyhty',
    'Opasteviitta',
    'Juomavesipumppu',
    'Pölkkyjakkara',
  ],
  [
    'Leikkipuisto',
    'Keinu',
    'Liukumäki',
    'Hiekkalaatikko',
    'Keinulauta',
    'Kiipeilykaari',
    'Jousihevonen',
    'Tasapainopuomi',
    'Leikkimökki',
    'Palloteline',
    'Hyppyruudukko',
  ],
  [
    'Puistopiha',
    'Suihkulähde',
    'Pergola',
    'Aurinkokello',
    'Lintulauta',
    'Kaarisilta',
    'Pensasaita',
    'Kukkavaunu',
    'Puistokello',
    'Lintupönttö',
    'Säleportti',
  ],
  [
    'Veistospolku',
    'Kaksoiskaari',
    'Kuparikierre',
    'Tuuliviiri',
    'Kivikasvot',
    'Teräsaalto',
    'Aurinkopyörä',
    'Valkoinen joutsen',
    'Kide',
    'Pronssipeura',
    'Tiilimajakka',
  ],
];
const parkCache = [];
function parkModel(id) {
  if (parkCache[id]) return parkCache[id];
  const rng = prng(1177 + id * 173);
  const pine = 0x235444,
    green = 0x48804a,
    lime = 0x8db64a,
    bark = 0x6d452d,
    wood = 0xb57a42,
    birch = 0xe0b874,
    red = 0xc74435,
    amber = 0xf5ab33,
    cream = 0xffefcf,
    ink = 0x2a3641,
    stone = 0x868589,
    grey = 0x59636b,
    aqua = 0x4398aa,
    bronze = 0xad6241,
    sky = 0x62c5cc,
    white = 0xfffcf4,
    rose = 0xe86499;
  const pos = [],
    rgb = [];
  const at = V(),
    rot = new T.Quaternion(),
    m = new T.Matrix4(),
    v = V(),
    up = V(0, 1, 0);
  function add(geo, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const q = rx?.isQuaternion ? rx : rot.setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
    m.compose(at.set(x, y, z), q, v.set(w, h, d));
    const color = col(c),
      a = geo.attributes.position,
      idx = geo.index;
    for (let k = 0; k < (idx ? idx.count : a.count); k++) {
      v.fromBufferAttribute(a, idx ? idx.getX(k) : k).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      const shade = 0.8 + 0.2 * clamp(v.y * 2, 0, 1);
      rgb.push(color.r * shade, color.g * shade, color.b * shade);
    }
    geo.dispose();
  }
  const box = (c, ...a) => add(new T.BoxGeometry(), c, ...a);
  const ball = (c, x, y, z, w, h = w, d = w, ry = 0) =>
    add(new T.IcosahedronGeometry(1, 0), c, x, y, z, w, h, d, 0, ry);
  const rock = (c, x, y, z, w, h, d, rough = 0.16) => {
    const g = new T.IcosahedronGeometry(1, id < 10 ? 4 : 1),
      p = g.attributes.position;
    const phase = rng() * 6;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = p.getY(i),
        l = p.getZ(i),
        k = 1 + rough * sin(phase + u * 5 + v * 3 + l * 2) * cos(3 * v - u * 4);
      p.setXYZ(i, (u + 0.17 * v) * k, v * k, l * k);
    }
    add(g, c, x, y, z, w, h, d, 0, rng() * 1.1 - 0.55);
  };
  function cyl(c, x, y, z, r, h, top = r, n = 12, rx = 0, ry = 0, rz = 0) {
    add(new T.CylinderGeometry(top, r, h, n), c, x, y, z, 1, 1, 1, rx, ry, rz);
  }
  const ring = (c, x, y, z, r, t, rx = 0, ry = 0, rz = 0) =>
    add(new T.TorusGeometry(r, t, 6, 20), c, x, y, z, 1, 1, 1, rx, ry, rz);
  const rod = (c, a, b, w, tip = w, n = 7) => {
    const u = V(...a),
      d = V(...b).sub(u),
      l = d.length(),
      p = u.addScaledVector(d, 0.5);
    add(
      new T.CylinderGeometry(tip, w, l, n),
      c,
      p.x,
      p.y,
      p.z,
      1,
      1,
      1,
      new T.Quaternion().setFromUnitVectors(up, d.normalize()),
    );
  };
  const loop = (n, f) => {
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n;
      f(sin(a), cos(a), i, a);
    }
  };
  const sides = [-1, 1];
  function leaves(x, z, h = 0.32, r = 0.21, n = 9) {
    loop(n, (u, v, i, a) => {
      const s = h * (0.55 + rng() * 0.52);
      rod(i % 3 ? green : lime, [x, -0.03, z], [x + r * u, s, z + r * v], 0.048, 0.002, 4);
    });
  }
  function bloom(x, y, z, c, r = 0.13, n = 7) {
    loop(n, (u, v, i, a) => ball(c, x + r * u, y + 0.036, z + r * v, r * 0.49, r * 0.41, r * 0.79, a));
    ball(amber, x, y + 0.06, z, r * 0.72, r * 0.45, r * 0.72);
  }
  function plant(x, z, h, c, n, r) {
    leaves(x, z, h * 0.42, 0.16, 6);
    rod(green, [x, -0.02, z], [x, h, z], 0.019, 0.011);
    bloom(x, h, z, c, r, n);
  }
  function pond() {
    cyl(grey, 0, 0.042, 0, 0.81, 0.19, 0.85, 16);
    cyl(aqua, 0, 0.145, 0, 0.8, 0.019, 0.8, 20);
    ring(stone, 0, 0.151, 0, 0.822, 0.054, PI / 2);
  }
  function wheel(x, y, z, r) {
    ring(ink, x, y, z, r, 0.038, 0, PI / 2);
    loop(6, (u, v) => rod(grey, [x, y, z], [x, y + r * u, z + r * v], 0.013));
    cyl(amber, x, y, z, 0.056, 0.14, 0.056, 8, 0, 0, PI / 2);
  }
  function roof(x, y, z, w, d, c = red) {
    for (const s of sides) box(c, x + s * w * 0.25, y, z, w * 0.62, 0.072, d, 0, 0, -s * 0.55);
  }
  function plinth() {
    box(grey, 0, 0.09, 0, 1.08, 0.32, 1);
    box(stone, 0, 0.27, 0, 1.16, 0.075, 1.08);
    box(0xd79c4f, 0, 0.16, 0.51, 0.38, 0.105, 0.025);
  }
  switch (id) {
    case 0:
      rock(0x9b7364, 0, 0.32, 0, 0.82, 0.79, 0.64, 0.27);
      rock(0x8c6558, -0.42, 0.16, 0.37, 0.31, 0.29, 0.26);
      leaves(0.48, 0.4);
      break;
    case 1:
      for (let i = 0; i < 5; i++)
        rock(
          i % 2 ? grey : 0x747787,
          0.06 * sin(i),
          0.065 + 0.14 * i,
          0,
          0.74 - i * 0.065,
          0.103,
          0.58 - i * 0.06,
          0.07,
        );
      break;
    case 2:
      rock(grey, 0, 0.24, 0, 0.56, 0.47, 0.51);
      for (let i = 0; i < 18; i++) {
        const a = rng() * 6;
        ball(i % 2 ? 0xc0c298 : 0xe4d887, 0.34 * sin(a), 0.58, 0.29 * cos(a), 0.12, 0.06, 0.1);
      }
      break;
    case 3:
      rock(0x6d6467, 0, 0.27, 0, 0.57, 0.67, 0.5);
      for (let i = -1; i < 2; i++)
        box(cream, 0.02, 0.4, 0.06, 0.085, 0.99, 0.85, 0, i * 0.05, -0.35 + i * 0.04);
      break;
    case 4:
      loop(11, (x, z, i, a) =>
        rock(
          i % 2 ? 0xb7967a : stone,
          x * 0.56,
          0.045,
          z * 0.43,
          0.14 + rng() * 0.12,
          0.1 + rng() * 0.09,
          0.14,
        ),
      );
      rock(grey, 0, 0.07, 0, 0.32, 0.21, 0.27);
      break;
    case 5:
      for (let i = 0; i < 9; i++) {
        const a = (i * PI) / 8;
        box(
          i % 2 ? 0xa4a09a : stone,
          -0.62 * cos(a),
          0.18 + 0.79 * sin(a),
          0,
          0.41,
          0.32,
          0.45 + 0.003 * i,
          0,
          0,
          -a,
        );
      }
      break;
    case 6:
      box(stone, 0, 0.33, 0, 0.42, 0.86, 0.37);
      cyl(grey, 0, 0.8, 0, 0.31, 0.16, 0.08, 4, 0, PI / 4);
      for (const s of sides) box(cream, 0, 0.51, 0.191, 0.04, 0.22, 0.02, 0, 0, s * 0.77);
      break;
    case 7:
      rock(0x60645d, 0, 0.24, 0, 0.82, 0.55, 0.57);
      rock(0x6a8b39, 0, 0.46, 0, 0.78, 0.36, 0.52, 0.11);
      for (let i = 0; i < 6; i++) leaves(i * 0.21 - 0.56, 0.44, 0.2, 0.13);
      break;
    case 8:
      for (const [i, w] of [0.55, 0.29, 0.45, 0.21, 0.32].entries())
        rock(
          [grey, 0x806a56, stone, 0x856664, 0xb7b19d][i],
          0.045 * cos(i * 2),
          0.12 + i * 0.264,
          0,
          w,
          0.16,
          w * 0.78,
          0.07,
        );
      break;
    case 9:
      loop(9, (x, z, i, a) =>
        rock(i % 3 ? stone : 0xb78967, x * 0.68, 0.065, z * 0.68, 0.21, 0.19 + 0.12 * rng(), 0.2),
      );
      leaves(0, 0, 0.43);
      break;
    case 10:
      cyl(bark, 0, 0.22, 0, 0.5, 0.56, 0.39, 10);
      cyl(birch, 0, 0.505, 0, 0.345, 0.015);
      for (let i = 1; i < 5; i++) ring(wood, 0, 0.517, 0, i * 0.066, 0.008, PI / 2);
      loop(5, (x, z) => rod(bark, [x * 0.31, 0.26, z * 0.31], [x * 0.68, 0, z * 0.68], 0.12, 0.065));
      break;
    case 11:
      cyl(cream, 0, 0.19, 0, 0.22, 1.67, 0.2, 9, 0, 0, PI / 2);
      for (let i = 0; i < 10; i++)
        box(ink, i * 0.16 - 0.73, 0.22, i % 2 ? 0.207 : -0.207, 0.045, 0.085, 0.024);
      rod(grey, [0.21, 0.2, 0], [0.44, 0.55, 0.11], 0.06, 0.04);
      for (const s of sides) cyl(birch, s * 0.84, 0.19, 0, 0.17, 0.02, 0.17, 9, 0, 0, PI / 2);
      break;
    case 12:
    case 13:
    case 14:
      for (let j = 0; j < 3; j++) {
        const x = j * 0.39 - 0.39,
          z = j === 1 ? -0.22 : 0.17,
          h = [0.33, 0.5, 0.23][j];
        cyl(
          id === 13 ? 0xf9bd54 : cream,
          x,
          h * 0.45,
          z,
          id === 14 ? 0.135 : 0.073,
          h,
          id === 13 ? 0.14 : 0.062,
        );
        if (id === 13) {
          cyl(amber, x, h, z, 0.09, 0.19, 0.246, 9);
          loop(9, (u, v) => ball(0xffc333, x + 0.193 * u, h + 0.088, z + 0.193 * v, 0.092, 0.063, 0.092));
        } else {
          const c = id === 12 ? red : 0x9e582a;
          rock(c, x, h, z, 0.248, 0.16, 0.23, 0.04);
          if (id === 12) loop(6, (u, v) => ball(cream, x + 0.15 * u, h + 0.12, z + 0.14 * v, 0.032));
        }
      }
      leaves(0.29, 0.29, 0.19);
      break;
    case 15:
      loop(7, (x, z, j, a) => {
        rod(green, [0, 0, 0], [x * 0.55, 0.56, z * 0.55], 0.018, 0.007);
        for (let i = 1; i <= 6; i++)
          for (const s of sides) {
            const r = i * 0.084;
            rod(
              i % 2 ? lime : green,
              [x * r, r, z * r],
              [x * (r + 0.09) + s * z * 0.14, r + 0.035, z * (r + 0.09) - s * x * 0.14],
              0.052,
              0.008,
              4,
            );
          }
      });
      break;
    case 16:
      for (let j = 0; j < 5; j++)
        loop(7, (u, v, i, a) => {
          const r = 0.1 + 0.067 * sin((PI * j) / 4);
          ball(wood, u * r, 0.065 + j * 0.099, v * r, 0.082, 0.113, 0.09, a);
        });
      leaves(0.27, 0.15, 0.15);
      break;
    case 17:
    case 18:
      loop(id === 17 ? 6 : 9, (x, z, i, a) => {
        const h = id === 17 ? 0.49 : 0.28;
        rod(bark, [0, 0, 0], [0.36 * x, h, 0.36 * z], 0.02, 0.01);
        for (let j = 1; j <= 4; j++)
          ball(
            i % 2 ? pine : green,
            x * 0.076 * j,
            (j * h) / 4,
            z * 0.076 * j,
            0.145,
            0.05,
            0.083,
            a + 0.4 * j,
          );
        for (let k = 0; k < 3; k++)
          ball(id === 17 ? 0x41498c : 0xdd3328, x * 0.35 + 0.061 * k, h - k * 0.046, z * 0.35, 0.063);
      });
      break;
    case 19:
      loop(7, (x, z, i) => {
        rod(bark, [0, 0.23, 0], [x * 0.55, 0.16, z * 0.55], 0.16, 0.073);
        rod(wood, [x * 0.55, 0.16, z * 0.55], [x * 0.8, -0.04, z * 0.7], 0.08, 0.025);
      });
      rod(bark, [0, 0, 0], [0.2, 0.65, 0.1], 0.21, 0.12);
      break;
    case 20:
    case 21:
    case 23:
    case 24:
    case 27:
      for (let j = 0; j < 5; j++) {
        const h = 0.39 + 0.29 * rng();
        plant(
          0.44 * sin(2.4 * j),
          0.45 * cos(2.4 * j),
          h,
          [white, 0xf34336, 0, 0xffd82a, 0xffbf22, 0, 0, 0x4b69d6][id - 20],
          [10, 4, 0, 17, 5, 0, 0, 8][id - 20],
          id === 21 ? 0.15 : 0.102,
        );
        if (id === 21) ball(ink, 0.44 * sin(2.4 * j), h + 0.094, 0.45 * cos(2.4 * j), 0.052);
      }
      if (id === 23) plant(0, 0, 0.85, cream, 12, 0.079);
      break;
    case 22:
    case 28:
      loop(4, (x, z) => {
        const h = id === 22 ? 0.84 : 0.55;
        leaves(0.32 * x, 0.3 * z, 0.39);
        rod(green, [0.32 * x, 0, 0.3 * z], [0.32 * x, h, 0.3 * z], 0.018);
        for (let j = 0; j < 4; j++) {
          const y = h - 0.104 * j,
            s = j % 2 ? 1 : -1;
          rod(green, [0.32 * x, y, 0.3 * z], [0.32 * x + 0.12 * s, y, 0.3 * z], 0.013);
          cyl(
            id === 22 ? 0x9384de : white,
            0.32 * x + 0.12 * s,
            y - 0.06,
            0.3 * z,
            id === 22 ? 0.093 : 0.055,
            0.13,
            0.033,
            6,
          );
        }
      });
      break;
    case 25:
      for (let j = -1; j < 2; j++) {
        const h = 1.25 - j * j * 0.23;
        leaves(j * 0.3, 0, 0.67);
        rod(pine, [j * 0.3, 0, 0], [j * 0.3, h, 0], 0.021, 0.009);
        for (let i = 0; i < 10; i++)
          ball(
            i % 2 ? rose : 0xb23883,
            j * 0.3 + sin(i * 2.4) * 0.078,
            h - i * 0.045,
            cos(i * 2.4) * 0.078,
            0.06,
            0.089,
            0.059,
          );
      }
      break;
    case 26:
      loop(8, (x, z, i, a) => {
        const h = 0.26 + rng() * 0.22;
        rod(green, [x * 0.24, 0, z * 0.24], [x * 0.46, h, z * 0.46], 0.014);
        loop(3, (u, v) =>
          ball(green, x * 0.41 + u * 0.06, h * 0.48, z * 0.41 + v * 0.06, 0.091, 0.031, 0.09),
        );
        ball(0xc34c88, x * 0.46, h, z * 0.46, 0.092, 0.13, 0.092);
      });
      break;
    case 29:
      loop(5, (x, z, i) => {
        const h = 0.84 + rng() * 0.4;
        rod(green, [x * 0.28, 0, z * 0.28], [x * 0.34, h, z * 0.34], 0.02);
        leaves(x * 0.28, z * 0.28, 0.42);
        loop(7, (u, v) => {
          rod(lime, [x * 0.34, h - 0.14, z * 0.34], [x * 0.34 + u * 0.18, h, z * 0.34 + v * 0.18], 0.009);
          ball(cream, x * 0.34 + u * 0.18, h, z * 0.34 + v * 0.18, 0.105, 0.062, 0.1);
        });
      });
      break;
    case 30:
    case 31:
    case 32:
    case 33:
    case 34:
    case 35:
    case 36:
    case 37:
    case 38:
    case 39: {
      const i = id - 30,
        c = [
          0x86b54c, 0x29685b, 0x405e39, 0x155346, 0x718f36, 0x568233, 0x94a641, 0x87aca0, 0xdf782a, 0x70a23c,
        ][i];
      const h = [3.9, 1.9, 4.2, 3.8, 2.95, 3.25, 3.7, 3.4, 3.22, 2.45][i];
      cyl(i === 0 ? cream : bark, 0, h * 0.36, 0, i === 5 ? 0.23 : 0.13, h * 0.81, 0.066, 9);
      if (!i)
        for (let j = 0; j < 13; j++)
          cyl(ink, 0, 0.2 + 0.193 * j, 0, 0.132 - 0.0048 * j, 0.042, 0.131 - 0.0048 * j, 7);
      if ([1, 3, 6].includes(i)) {
        const n = i === 1 ? 4 : i === 3 ? 6 : 9;
        for (let j = 0; j < n; j++) {
          cyl(
            j % 2 ? c : i === 6 ? 0x739951 : pine,
            0,
            h * (0.27 + (0.63 * j) / n),
            0,
            (i === 1 ? 0.51 : 0.99) * (1 - (0.67 * j) / n),
            h * (i === 6 ? 0.24 : 0.42),
            0.016,
            9,
            0,
            j * 0.63,
          );
        }
      } else {
        loop(i === 5 ? 9 : 7, (u, v, j, a) => {
          const r = [0.57, 0, 0.71, 0, 0.7, 0.85, 0, 0.78, 0.71, 0.64][i],
            y = h * (0.59 + 0.22 * rng() + (i === 2 ? 0.11 : 0)),
            b = V(u * r, y, v * r);
          rod(i ? bark : cream, [0, h * 0.4, 0], b.toArray(), 0.074, 0.039);
          rock(
            j % 3 ? c : [0xb2c55c, 0, pine, 0, 0x97a237, 0x7d9e47, 0, 0xaabf86, 0xe5a92c, 0x578036][i],
            b.x,
            y,
            b.z,
            r * 0.94,
            i === 2 ? 0.43 : r * 1.03,
            r * 0.92,
          );
          if (i === 7)
            for (let k = 0; k < 4; k++)
              rod(
                k % 2 ? 0x6a9756 : 0x96a95e,
                [u * 1.21, y, v * 1.21],
                [u * 1.33 + k * 0.067, y - 1.6 - 0.42 * rng(), v * 1.33],
                0.14,
                0.032,
              );
          if (i === 4 || i === 9) {
            for (let k = 0; k < 4; k++) {
              const fruit = [
                u * (1.75 * r) + 0.1 * sin(k * 2),
                y - r * 0.54 + 0.13 * cos(k * 2),
                v * (1.76 * r),
              ];
              rod(bark, [u * r, y, v * r], fruit, 0.023, 0.012);
              ball(i === 9 ? red : 0xf4511e, ...fruit, i === 9 ? 0.115 : 0.076);
            }
          }
        });
        rock(c, 0, h * 0.91, 0, 0.73, i === 2 ? 0.39 : 0.67, 0.69);
      }
      leaves(0.22, 0.18);
      break;
    }
    case 40:
      pond();
      for (let j = 0; j < 4; j++) {
        const x = 0.444 * sin(j * 2.39),
          z = 0.42 * cos(j * 2.39);
        cyl(green, x, 0.175, z, 0.23, 0.022, 0.23, 9);
        if (j % 2) bloom(x, 0.227, z, j === 1 ? white : rose, 0.123, 8);
      }
      break;
    case 41:
      cyl(aqua, 0, 0.054, 0, 0.77, 0.135, 0.77, 15);
      loop(11, (x, z, i) => rock(i % 2 ? 0xb39578 : stone, x * 0.69, 0.064, z * 0.69, 0.226, 0.194, 0.211));
      leaves(-0.48, 0.3, 0.47);
      break;
    case 42:
    case 45:
      loop(id === 42 ? 9 : 16, (x, z, i, a) => {
        const h = 0.7 + rng() * 0.57;
        leaves(x * 0.42, z * 0.42, h * 0.87, 0.22, 4);
        rod(green, [x * 0.37, 0, z * 0.37], [x * 0.45, h, z * 0.45], 0.017);
        if (id === 42) cyl(bark, x * 0.45, h, z * 0.45, 0.048, 0.29, 0.047, 7);
        else rod(0xe4c777, [x * 0.45, h, z * 0.45], [x * 0.56, h + 0.21, z * 0.56], 0.058, 0.003);
      });
      break;
    case 43:
      loop(5, (x, z, i, a) => {
        const h = 0.62 + rng() * 0.29;
        leaves(x * 0.38, z * 0.38, h * 0.9, 0.12);
        rod(green, [x * 0.38, 0, z * 0.38], [x * 0.38, h, z * 0.38], 0.02);
        loop(3, (u, v) => {
          ball(amber, x * 0.38 + u * 0.094, h, z * 0.38 + v * 0.094, 0.114, 0.064, 0.092);
          ball(0xffda49, x * 0.38 + u * 0.057, h + 0.1, z * 0.38 + v * 0.057, 0.078, 0.152, 0.057);
        });
      });
      break;
    case 44:
      rock(0x696b60, 0, 0.12, 0, 0.58, 0.25, 0.48);
      ball(green, 0, 0.454, 0, 0.32, 0.238, 0.32);
      ball(0x81b742, 0, 0.6, 0.192, 0.311, 0.18, 0.23);
      for (const s of sides) {
        ball(lime, 0.253 * s, 0.398, 0, 0.139, 0.108, 0.323);
        ball(lime, 0.158 * s, 0.74, 0.215, 0.099);
        ball(cream, 0.158 * s, 0.752, 0.266, 0.073);
        ball(ink, 0.158 * s, 0.752, 0.31, 0.043);
      }
      break;
    case 46:
      for (let i = -3; i < 4; i++) {
        cyl(bark, i * 0.28, 0.39, 0, 0.044, 0.92);
        for (let j = 0; j < 8; j++)
          rod(
            j % 2 ? wood : birch,
            [i * 0.28 - 0.14, j * 0.082 + 0.1, 0],
            [i * 0.28 + 0.15, j * 0.082 + 0.1, 0.071 * cos(PI * (i + j))],
            0.036,
          );
      }
      break;
    case 47:
      pond();
      for (const s of sides) {
        const x = s * 0.32,
          z = s * 0.18;
        ball(s === 1 ? grey : wood, x, 0.27, z, 0.191, 0.17, 0.31);
        ball(s === 1 ? pine : bark, x, 0.44, z + 0.17, 0.128);
        ball(amber, x, 0.413, z + 0.31, 0.09, 0.046, 0.09);
        for (const k of sides) ball(ink, x + k * 0.087, 0.47, z + 0.249, 0.023);
      }
      break;
    case 48:
      leaves(0, 0, 0.74, 0.38, 16);
      rod(green, [0, 0, 0], [0, 0.91, 0], 0.014);
      rod(0x186477, [0, 0.92, -0.42], [0, 0.92, 0.19], 0.029, 0.064);
      ball(0x009db7, 0, 0.92, 0.212, 0.088);
      for (const s of sides)
        for (const j of sides)
          ball(s === 1 ? 0x81ced1 : 0x97dfde, j * 0.23, 0.941, s * 0.088, 0.24, 0.016, 0.082, -s * j * 0.23);
      break;
    case 49:
      pond();
      for (let j = 0; j < 5; j++)
        rock(j % 2 ? grey : stone, 0, 0.29 + 0.155 * j, -0.37, 0.561 - 0.05 * j, 0.167, 0.32);
      cyl(sky, 0, 0.57, -0.045, 0.076, 0.79, 0.112);
      ring(0xbde9ef, 0, 0.181, 0, 0.282, 0.024, PI / 2);
      break;
    case 50:
      box(wood, 0, 0.126, 0, 1.75, 0.39, 1.27);
      box(0x4d3025, 0, 0.335, 0, 1.66, 0.054, 1.18);
      for (let j = -2; j < 3; j++)
        for (const s of sides) {
          leaves(0.3 * j, 0.26 * s, 0.62, 0.103, 6);
          ball(0xe8722f, 0.3 * j, 0.4, 0.26 * s, 0.106, 0.134, 0.101);
        }
      break;
    case 51:
      for (const s of sides) {
        rod(wood, [s * 0.77, 0, 0], [s * 0.53, 1.49, 0], 0.046);
        leaves(0.65 * s, 0, 0.88);
        for (let j = 0; j < 9; j++) {
          ball(green, 0.59 * s + 0.08 * sin(j * 2.4), 0.35 + j * 0.125, 0, 0.138, 0.139, 0.12);
          ball(lime, 0.62 * s, 0.32 + j * 0.124, 0.129, 0.054, 0.127, 0.046);
        }
      }
      box(wood, 0, 1.49, 0, 1.42, 0.09, 0.13);
      for (let j = 0; j < 5; j++) box(wood, 0, 0.43 + j * 0.221, 0, 1.29, 0.032, 0.039);
      break;
    case 52:
      for (let j = 0; j < 6; j++)
        for (const s of sides) {
          box(j % 2 ? wood : 0x886046, 0, 0.07 + 0.139 * j, s * 0.56, 1.23, 0.118, 0.074);
          box(wood, s * 0.57, 0.07 + 0.139 * j, 0, 0.069, 0.118, 1.09);
        }
      for (let i = 0; i < 14; i++)
        ball(i % 2 ? bark : green, (rng() - 0.5) * 0.81, 0.68 + rng() * 0.12, (rng() - 0.5) * 0.77, 0.218);
      break;
    case 53:
      for (let j = 0; j < 4; j++) {
        box([wood, amber, cream, sky][j], 0, 0.126 + j * 0.23, 0, 0.84, 0.215, 0.646);
        box(ink, 0, 0.093 + j * 0.23, 0.33, 0.21, 0.036, 0.03);
      }
      box(pine, 0, 0.98, 0, 1.01, 0.102, 0.76);
      box(birch, 0, 0.097, 0.424, 0.55, 0.045, 0.243);
      break;
    case 54:
      box(wood, 0, 0.83, 0, 0.96, 1.46, 0.325);
      roof(0, 1.65, 0, 1.12, 0.53, pine);
      for (let i = -3; i <= 3; i++)
        for (let j = 0; j < 7; j++) {
          const x = 0.114 * i,
            y = 0.39 + j * 0.154;
          cyl(j % 2 ? birch : amber, x, y, 0.181, 0.059, 0.096, 0.059, 6, PI / 2);
          cyl(bark, x, y, 0.237, 0.035, 0.01, 0.034, 6, PI / 2);
        }
      break;
    case 55:
      for (let j = -1; j < 2; j++) {
        const x = j * 0.48,
          h = 0.38 - 0.074 * abs(j);
        cyl(bronze, x, h * 0.49, 0, 0.157, h, 0.22);
        cyl(0xcd754a, x, h, 0, 0.239, 0.088);
        cyl(bark, x, h + 0.05, 0, 0.2, 0.03);
        for (let i = 0; i < 4; i++)
          ball(
            i % 2 ? green : lime,
            x + 0.079 * sin(i * 1.5),
            h + 0.18,
            0.08 * cos(i * 1.5),
            0.124,
            0.184,
            0.076,
            i * 1.5,
          );
      }
      break;
    case 56:
      box(0x458983, 0, 0.485, 0, 0.89, 0.394, 1.13);
      box(bark, 0, 0.692, 0, 0.76, 0.032, 1.05);
      for (const s of sides) for (const u of sides) wheel(s * 0.46, 0.214, 0.38 * u, 0.195);
      rod(grey, [0, 0.33, 0.5], [0, 0.87, 0.94], 0.034);
      box(ink, 0, 0.86, 0.95, 0.42, 0.071, 0.071);
      break;
    case 57:
      box(green, 0, 0.491, 0, 0.831, 0.39, 0.85);
      box(0x33211b, 0, 0.686, 0, 0.759, 0.044, 0.77);
      wheel(0, 0.222, -0.637, 0.215);
      for (const s of sides) {
        rod(grey, [0.11 * s, 0.234, -0.645], [0.417 * s, 0.615, 0.958], 0.04);
        rod(grey, [0.26 * s, 0.326, 0.3], [0.26 * s, 0, 0.34], 0.041);
      }
      break;
    case 58:
      cyl(0x4b8797, 0, 0.48, 0, 0.464, 1);
      for (let j = 0; j < 3; j++) ring(ink, 0, 0.112 + j * 0.427, 0, 0.46, 0.026, PI / 2);
      cyl(sky, 0, 0.978, 0, 0.41, 0.018);
      rod(grey, [0, 0.259, 0.41], [0, 0.259, 0.62], 0.039);
      box(red, 0, 0.333, 0.57, 0.204, 0.041, 0.046);
      break;
    case 59:
      cyl(wood, 0, 0.75, 0, 0.047, 1.63);
      box(0x6c92af, 0, 1.02, 0, 0.53, 0.66, 0.29);
      box(0x567898, 0, 1.21, 0, 1.55, 0.208, 0.212);
      ball(0xf1ba67, 0, 1.58, 0, 0.252, 0.252, 0.227);
      cyl(birch, 0, 1.82, 0, 0.393, 0.065);
      cyl(wood, 0, 1.91, 0, 0.223, 0.126, 0.159);
      for (const s of sides) ball(ink, s * 0.085, 1.626, 0.2, 0.023);
      box(red, 0, 1.365, 0, 0.573, 0.085, 0.312);
      break;
    case 60:
      for (let i = 0; i < 6; i++)
        for (const s of sides) rod(wood, [s * 0.86, i * 0.17, -0.66], [s * 0.86, i * 0.17, 0.65], 0.101);
      box(bark, 0, 0.49, -0.65, 1.83, 1.09, 0.13);
      box(pine, 0, 1.25, 0, 2.09, 0.14, 1.96, 0.29);
      for (const s of sides) cyl(bark, 0.85 * s, 1.13, 0.6, 0.087, 0.58);
      break;
    case 61:
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 6 - i; j++) {
          const x = (j - (5 - i) * 0.5) * 0.246,
            y = 0.11 + i * 0.211;
          cyl(bark, x, y, 0, 0.134, 0.96, 0.134, 9, PI / 2);
          cyl(birch, x, y, 0.489, 0.111, 0.023, 0.106, 9, PI / 2);
        }
      break;
    case 62:
      box(red, 0, 0.028, 0, 1.668, 0.091, 1.413);
      for (let i = -3; i < 4; i++) {
        box(cream, i * 0.243, 0.079, 0, 0.059, 0.015, 1.412);
        box(cream, 0, 0.081, 0.217 * i, 1.659, 0.015, 0.045);
      }
      cyl(cream, -0.326, 0.115, 0, 0.204, 0.059);
      ball(red, -0.326, 0.2, 0, 0.105);
      break;
    case 63:
      rock(grey, 0, 0.11, 0, 0.421, 0.205, 0.405);
      cyl(0x2d6875, 0, 0.545, 0, 0.122, 0.49);
      cyl(ink, 0, 0.812, 0, 0.114, 0.073);
      cyl(0xb4bbb6, 0, 0.9, 0, 0.102, 0.11);
      cyl(0xb74737, 0.261, 0.362, 0.084, 0.085, 0.15);
      ring(ink, 0.34, 0.39, 0.084, 0.057, 0.015);
      break;
    case 64:
      cyl(wood, 0, 0.165, 0, 0.321, 0.37, 0.449, 14);
      ring(birch, 0, 0.36, 0, 0.447, 0.026, PI / 2);
      ring(wood, 0, 0.392, 0, 0.41, 0.026);
      for (let j = 0; j < 32; j++)
        ball(j % 3 ? 0x504587 : 0x98304b, (rng() - 0.5) * 0.58, 0.382, (rng() - 0.5) * 0.47, 0.062);
      break;
    case 65:
      for (let i = -2; i < 3; i++) box(wood, 0, 0.8, i * 0.167, 1.85, 0.108, 0.15);
      for (const s of sides) {
        box(birch, 0, 0.427, s * 0.735, 1.85, 0.133, 0.31);
        for (const u of sides) box(bark, s * 0.644, 0.334, u * 0.384, 0.115, 0.875, 0.137, u * -0.61);
      }
      break;
    case 66:
      cyl(ink, 0, 0.34, 0, 0.066, 0.74);
      box(ink, 0, 0.75, 0, 0.424, 0.072, 0.428);
      box(0xffcc66, 0, 0.96, 0, 0.313, 0.39, 0.312);
      for (const u of sides)
        for (const s of sides) box(ink, 0.166 * u, 0.961, 0.166 * s, 0.031, 0.469, 0.032);
      cyl(ink, 0, 1.247, 0, 0.349, 0.22, 0.038, 4, 0, PI / 4);
      ring(ink, 0, 1.41, 0, 0.092, 0.019);
      break;
    case 67:
      cyl(wood, 0, 0.851, 0, 0.079, 1.82);
      for (let j = 0; j < 3; j++) {
        const s = j % 2 ? 1 : -1;
        box([pine, red, aqua][j], 0.301 * s, 1.61 - j * 0.29, 0.086, 0.98, 0.226, 0.097);
        for (const u of sides)
          box(cream, 0.679 * s, 1.61 - j * 0.29 + u * 0.035, 0.14, 0.123, 0.039, 0.022, 0, 0, u * s * -0.64);
      }
      break;
    case 68:
      cyl(pine, 0, 0.592, 0, 0.134, 1.32);
      cyl(pine, 0, 0.181, 0, 0.31, 0.39, 0.153);
      rod(green, [0, 1.083, 0], [0.44, 1.083, 0], 0.074);
      cyl(green, 0.44, 1.012, 0, 0.065, 0.18);
      rod(ink, [0, 1.26, 0], [-0.65, 1.049, 0], 0.041);
      cyl(0x9ca9a7, 0.43, 0.144, 0, 0.171, 0.29, 0.203);
      cyl(sky, 0.43, 0.28, 0, 0.174, 0.022);
      break;
    case 69:
      cyl(bark, 0, 0.28, 0, 0.304, 0.63, 0.243, 10);
      cyl(birch, 0, 0.622, 0, 0.373, 0.122, 0.369, 10);
      ring(wood, 0, 0.687, 0, 0.241, 0.009, PI / 2);
      break;
    case 70:
      for (const s of sides) {
        for (const k of sides) rod(0x397d83, [0.85 * s, 0, 0.58 * k], [0.85 * s, 1.98, 0], 0.066);
        cyl(grey, 0.29 * s, 1.189, 0, 0.019, 1.53);
      }
      box(amber, 0, 1.965, 0, 1.98, 0.139, 0.149);
      box(red, 0, 0.442, 0, 0.77, 0.097, 0.385);
      break;
    case 71:
      box(aqua, 0, 0.607, 0.143, 0.78, 0.1, 1.933, 0.619);
      for (const s of sides) {
        box(amber, 0.41 * s, 0.715, 0.142, 0.08, 0.23, 1.978, 0.619);
        box(red, 0.342 * s, 0.714, -0.654, 0.093, 1.551, 0.108);
      }
      for (let i = 1; i <= 5; i++) box(grey, 0, i * 0.214, -0.69, 0.67, 0.057, 0.086);
      break;
    case 72:
      box(0xe9c683, 0, 0.119, 0, 1.7, 0.25, 1.55);
      for (const s of sides) {
        box(wood, s * 0.844, 0.201, 0, 0.121, 0.378, 1.74);
        box(birch, 0, 0.218, s * 0.788, 1.74, 0.412, 0.12);
      }
      cyl(amber, 0, 0.339, 0, 0.317, 0.198, 0.257);
      for (const s of sides) cyl(0xd2a364, s * 0.233, 0.46, 0, 0.093, 0.26, 0.073);
      cyl(red, 0.536, 0.361, 0.34, 0.134, 0.24, 0.154);
      break;
    case 73:
      cyl(0x347993, 0, 0.238, 0, 0.243, 0.552, 0.128);
      box(amber, 0, 0.604, 0, 2.1, 0.153, 0.369, 0, 0, 0.245);
      for (const s of sides) {
        box(red, 0.815 * s, 0.69 + 0.205 * s, 0, 0.348, 0.09, 0.38, 0, 0, 0.245);
        ring(ink, 0.583 * s, 0.867 + 0.154 * s, 0, 0.125, 0.024, 0, PI / 2);
      }
      break;
    case 74:
      for (let i = 0; i < 11; i++) {
        const a = (i * PI) / 10,
          x = 0.88 * cos(a),
          h = 0.14 + 0.994 * sin(a);
        box(i % 2 ? aqua : red, x, h, 0, 0.071, 0.071, 0.929);
        if (i)
          for (const s of sides)
            rod(
              amber,
              [x, h, s * 0.47],
              [0.88 * cos(a - PI / 10), 0.14 + 0.994 * sin(a - PI / 10), s * 0.47],
              0.048,
            );
      }
      break;
    case 75:
      for (let j = 0; j < 7; j++) ring(ink, 0, 0.082 + j * 0.072, 0, 0.14, 0.032, PI / 2);
      box(red, 0, 0.669, 0, 0.964, 0.313, 0.353);
      box(red, 0.332, 0.897, 0, 0.319, 0.533, 0.253, 0, 0, -0.23);
      box(amber, 0.484, 1.139, 0, 0.442, 0.257, 0.244);
      for (const s of sides) {
        ball(ink, 0.432, 1.166, 0.122 * s, 0.039);
        rod(cream, [0.315, 1.199, 0.055 * s], [0.304, 1.346, 0.098 * s], 0.076, 0.007);
      }
      box(ink, -0.194, 0.82, 0, 0.42, 0.071, 0.37);
      break;
    case 76:
      for (const s of sides) cyl(0x904a35, 0.69 * s, 0.199, 0, 0.165, 0.437);
      box(wood, 0, 0.48, 0, 1.99, 0.186, 0.244);
      for (let i = -3; i < 4; i++) box(i % 2 ? amber : cream, i * 0.242, 0.576, 0, 0.075, 0.014, 0.235);
      break;
    case 77:
      for (const s of sides) {
        box(0x3c8682, 0.56 * s, 0.626, 0, 0.142, 1.35, 1.04);
        box(amber, s * 0.431, 0.68, 0.513, 0.382, 1.427, 0.118);
      }
      box(red, 0, 1.208, 0.506, 1.33, 0.342, 0.145);
      box(pine, 0, 0.7, -0.475, 1.27, 1.451, 0.114);
      roof(0, 1.56, 0, 1.59, 1.47, red);
      ball(white, 0, 1.27, 0.565, 0.107);
      break;
    case 78:
      for (const j of [0, 1]) {
        box(ink, 0, 0.115 + j * 0.522, 0, 1.6, 0.062, 0.293);
        for (const i of [-1, 0, 1])
          ball([red, amber, green, sky, white, rose][3 * j + i + 1], i * 0.485, 0.35 + j * 0.522, 0, 0.224);
      }
      for (const s of sides) box(grey, s * 0.81, 0.532, 0, 0.072, 1.167, 0.37);
      break;
    case 79:
      for (let i = 0; i < 6; i++)
        for (const j of i % 2 ? [0] : [-0.5, 0.5]) {
          box(
            [red, green, amber, aqua, rose, pine][i],
            j * 0.37,
            0.036,
            i * 0.372 - 0.944,
            0.35,
            0.086,
            0.35,
          );
          for (let t = 0; t <= i; t++)
            box(
              cream,
              j * 0.37 + ((t % 3) - 1) * 0.077,
              0.082,
              i * 0.372 - 0.984 + floor(t / 3) * 0.08,
              0.044,
              0.009,
              0.044,
            );
        }
      break;
    case 80:
      cyl(stone, 0, 0.147, 0, 0.888, 0.34, 0.923, 20);
      cyl(aqua, 0, 0.332, 0, 0.842, 0.032, 0.842, 20);
      cyl(grey, 0, 0.65, 0, 0.151, 0.669, 0.099);
      cyl(stone, 0, 0.972, 0, 0.196, 0.181, 0.537);
      cyl(sky, 0, 1.07, 0, 0.479, 0.03);
      ball(bronze, 0, 1.192, 0, 0.149);
      loop(8, (x, z) => {
        rod(sky, [x * 0.456, 1.068, z * 0.456], [x * 0.617, 0.961, z * 0.617], 0.025);
        rod(sky, [x * 0.617, 0.961, z * 0.617], [x * 0.731, 0.346, z * 0.731], 0.025, 0.04);
      });
      break;
    case 81:
      for (const s of sides) {
        for (const k of sides) box(wood, 0.852 * s, 1.12, 0.728 * k, 0.121, 2.34, 0.117);
        box(bark, s * 0.849, 2.21, 0, 0.155, 0.142, 1.87);
        leaves(0.74 * s, 0.58, 0.926);
      }
      for (let i = -3; i < 4; i++) {
        box(birch, 0, 2.341, i * 0.302, 2.23, 0.128, 0.121);
        ball(green, i * 0.271, 2.361, 0.709, 0.38, 0.187, 0.222);
      }
      break;
    case 82:
      cyl(stone, 0, 0.43, 0, 0.26, 0.941, 0.156);
      cyl(bronze, 0, 0.914, 0, 0.544, 0.077, 0.544, 22);
      loop(12, (x, z, i, a) => box(amber, 0.42 * x, 0.958, 0.42 * z, 0.034, 0.023, 0.139, 0, a));
      rod(ink, [-0.285, 0.961, 0], [0.177, 1.448, 0], 0.089, 0.008);
      break;
    case 83:
      cyl(wood, 0, 0.731, 0, 0.066, 1.539);
      box(birch, 0, 1.479, 0, 0.826, 0.072, 0.6);
      for (const s of sides) box(bark, 0.32 * s, 1.68, 0, 0.063, 0.428, 0.071);
      roof(0, 1.957, 0, 0.96, 0.78, pine);
      for (let j = 0; j < 19; j++) ball(amber, (rng() - 0.5) * 0.49, 1.533, (rng() - 0.5) * 0.41, 0.03);
      break;
    case 84:
      for (let i = -4; i <= 4; i++) {
        const y = 0.38 - 0.019 * i * i;
        box(wood, 0.225 * i, y, 0, 0.217, 0.117, 0.92);
        for (const s of sides) {
          if (!(i % 2)) box(bark, 0.225 * i, y + 0.18, s * 0.46, 0.075, 0.85, 0.076);
          box(bronze, i * 0.225, y + 0.578, 0.46 * s, 0.245, 0.068, 0.073, 0, 0, -0.143 * i);
        }
      }
      break;
    case 85:
      for (const s of [-1, 0, 1]) {
        box(pine, s * 0.582, 0.441, 0, 0.592, 0.918, 0.7);
        for (let i = 0; i < 12; i++)
          ball(
            i % 2 ? 0x4e863e : green,
            s * 0.58 + rng() * 0.51 - 0.255,
            0.381 + rng() * 0.52,
            rng() * 0.558 - 0.28,
            0.247,
            0.213,
            0.222,
          );
      }
      break;
    case 86:
      box(wood, 0, 0.565, 0, 1.34, 0.51, 0.73);
      for (const s of sides) {
        ring(ink, s * 0.6, 0.39, 0.395, 0.362, 0.046);
        loop(7, (x, y) =>
          rod(birch, [s * 0.6, 0.39, 0.395], [s * 0.6 + x * 0.36, 0.39 + y * 0.36, 0.395], 0.016),
        );
      }
      for (let j = -2; j < 3; j++) {
        ball(green, j * 0.29, 0.91, 0, 0.23);
        bloom(j * 0.28, 0.979, j % 2 ? 0.177 : -0.06, j % 2 ? rose : cream);
      }
      break;
    case 87:
      cyl(ink, 0, 0.999, 0, 0.069, 2.123);
      cyl(ink, 0, 0.177, 0, 0.204, 0.45, 0.092);
      cyl(pine, 0, 2.037, 0, 0.457, 0.221, 0.457, 24, PI / 2);
      cyl(cream, 0, 2.037, 0.117, 0.396, 0.026, 0.396, 24, PI / 2);
      loop(12, (x, y, i, a) => box(ink, x * 0.329, 2.037 + y * 0.329, 0.143, 0.021, 0.063, 0.012, 0, 0, -a));
      rod(ink, [0, 2.037, 0.151], [-0.182, 2.15, 0.151], 0.02);
      rod(red, [0, 2.037, 0.159], [0.207, 2.213, 0.159], 0.015);
      break;
    case 88:
      cyl(bark, 0, 0.815, 0, 0.061, 1.735);
      box(wood, 0, 1.644, 0, 0.438, 0.68, 0.41);
      roof(0, 2.033, 0, 0.59, 0.63, red);
      cyl(ink, 0, 1.727, 0.211, 0.105, 0.018, 0.105, 16, PI / 2);
      rod(birch, [0, 1.53, 0.2], [0, 1.53, 0.411], 0.025);
      break;
    case 89:
      for (const s of sides) box(green, s * 0.812, 0.749, 0, 0.16, 1.59, 0.16);
      for (let j = -4; j <= 4; j++) {
        const h = 1.28 - 0.024 * j * j;
        box(cream, j * 0.167, h * 0.47, 0, 0.124, h, 0.079);
      }
      for (const y of [0.24, 0.76]) box(green, 0, y, -0.064, 1.61, 0.111, 0.063);
      box(wood, 0, 0.516, -0.094, 1.48, 0.078, 0.073, 0, 0, 0.372);
      break;
    case 90:
      plinth();
      for (const s of sides)
        ring(s === 1 ? bronze : grey, s * 0.214, 0.952, 0, 0.539, 0.095, 0, s * 0.668, 0.1);
      break;
    case 91:
      plinth();
      for (let j = 0; j < 36; j++) {
        const a = j * 0.33;
        rod(
          bronze,
          [0.469 * sin(a), 0.31 + j * 0.046, 0.459 * cos(a)],
          [0.469 * sin(a + 0.33), 0.356 + j * 0.046, 0.459 * cos(a + 0.33)],
          0.091,
          0.09,
        );
      }
      break;
    case 92:
      plinth();
      cyl(grey, 0, 1.065, 0, 0.035, 1.59);
      box(bronze, 0, 1.707, 0, 1.385, 0.057, 0.064);
      cyl(amber, 0.654, 1.7, 0, 0.218, 0.314, 0.001, 4, 0, 0, -PI / 2);
      box(bronze, -0.54, 1.707, 0, 0.307, 0.36, 0.069);
      for (const s of sides) box(ink, 0, 1.329, 0, 0.958, 0.039, 0.043, 0, s * 0.79);
      ball(amber, 0, 1.97, 0, 0.119);
      break;
    case 93:
      plinth();
      rock(0x998e7c, 0, 0.999, 0, 0.497, 0.83, 0.473, 0.055);
      for (const s of sides) {
        box(grey, s * 0.199, 1.142, 0.403, 0.227, 0.072, 0.109, 0, 0, s * 0.17);
        ball(stone, s * 0.39, 0.951, 0, 0.156, 0.224, 0.124);
      }
      box(0xc0ad8e, 0, 0.976, 0.487, 0.153, 0.351, 0.182, 0.34);
      box(grey, 0, 0.714, 0.436, 0.282, 0.043, 0.071);
      break;
    case 94:
      plinth();
      for (let j = -7; j <= 7; j++) {
        const h = 0.95 + 0.525 * sin(j * 0.44);
        box(
          j % 2 ? 0x86a8b8 : 0x738691,
          j * 0.111,
          0.315 + h / 2,
          0.32 * cos(j * 0.44),
          0.089,
          h,
          0.146,
          0,
          j * 0.023,
        );
      }
      break;
    case 95:
      plinth();
      box(ink, 0, 0.708, 0, 0.095, 1.12, 0.09);
      ring(bronze, 0, 1.29, 0, 0.556, 0.053);
      ball(amber, 0, 1.29, 0, 0.279);
      loop(14, (x, y, i, a) =>
        box(i % 2 ? amber : bronze, x * 0.493, 1.29 + y * 0.493, 0, 0.085, 0.538, 0.069, 0, 0, -a),
      );
      break;
    case 96:
      plinth();
      ball(cream, 0, 0.651, 0, 0.413, 0.391, 0.616);
      for (const s of sides)
        for (let j = 0; j < 5; j++)
          rod(
            white,
            [0.24 * s, 0.562, 0.286 - j * 0.12],
            [0.45 * s, 0.819 + j * 0.067, -0.39 - 0.095 * j],
            0.123,
            0.013,
          );
      rod(cream, [0, 0.675, 0.365], [0, 1.236, 0.25], 0.14, 0.097);
      rod(cream, [0, 1.21, 0.25], [0, 1.429, 0.46], 0.116, 0.132);
      ball(cream, 0, 1.411, 0.482, 0.149);
      ball(amber, 0, 1.364, 0.647, 0.083, 0.059, 0.153);
      for (const s of sides) ball(ink, 0.121 * s, 1.456, 0.534, 0.029);
      break;
    case 97:
      plinth();
      loop(5, (x, z, i) => {
        const h = 0.56 + 0.132 * i;
        cyl(i % 2 ? 0x628ab8 : sky, 0.271 * x, 0.306 + h / 2, z * 0.27, 0.182, h, 0.182, 5);
        cyl(i % 2 ? 0xbfe5fa : 0x6abacc, 0.271 * x, 0.506 + h, z * 0.27, 0.182, 0.4, 0, 5);
      });
      cyl(0x4994a7, 0, 1.206, 0, 0.26, 1.792, 0.025, 5);
      break;
    case 98:
      plinth();
      ball(bronze, 0, 1.042, 0, 0.352, 0.337, 0.58);
      for (const s of sides) {
        for (const u of sides)
          rod(bronze, [s * 0.189, 0.317, u * 0.32], [s * 0.155, 1, u * 0.26], 0.052, 0.087);
        rod(bark, [s * 0.086, 1.781, 0.56], [s * 0.493, 2.144, 0.49], 0.041, 0.014);
        for (let j = 1; j <= 3; j++)
          rod(
            bark,
            [s * (0.124 + j * 0.094), 1.812 + j * 0.092, 0.532],
            [s * (0.086 + j * 0.1), 2.023 + j * 0.099, 0.539],
            0.025,
            0.008,
          );
      }
      rod(bronze, [0, 1.109, 0.32], [0, 1.668, 0.567], 0.233, 0.166);
      ball(bronze, 0, 1.708, 0.67, 0.213, 0.244, 0.33);
      ball(ink, 0, 1.673, 0.929, 0.094);
      break;
    case 99:
      plinth();
      for (let j = 0; j < 6; j++)
        cyl(j % 2 ? cream : red, 0, 0.439 + j * 0.25, 0, 0.397 - j * 0.033, 0.252, 0.366 - j * 0.033, 12);
      cyl(ink, 0, 1.844, 0, 0.361, 0.094);
      cyl(amber, 0, 2.021, 0, 0.203, 0.313);
      cyl(red, 0, 2.302, 0, 0.321, 0.251, 0.014);
      for (const s of [-1, 1]) box(ink, s * 0.201, 2.055, 0, 0.032, 0.379, 0.029);
      break;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.userData.keep = true;
  const radius =
    [0.72, 0.52, 0.45, 0.45, 0, 0.78, 0.22, 0.59, 0.42, 0, 0.4, 0.68, 0, 0, 0, 0, 0, 0, 0, 0.45][id] ??
    (id < 30
      ? 0
      : id < 40
        ? 0.14
        : id < 50
          ? [0.77, 0.67, 0, 0, 0, 0, 0.64, 0.78, 0, 0.76][id - 40]
          : id >= 90
            ? 0.53
            : [
                0.78, 0.65, 0.6, 0.37, 0.45, 0, 0.5, 0.44, 0.44, 0.14, 0.92, 0.59, 0, 0, 0, 0.77, 0.15, 0.09,
                0.2, 0.29, 0.8, 0.54, 0.79, 0.64, 0.73, 0.4, 0.54, 0.77, 0.67, 0, 0.87, 0.82, 0.39, 0.18, 0.7,
                0.74, 0.57, 0.16, 0.13, 0.69,
              ][id - 50]);
  return (parkCache[id] = { id, name: gardenThemes[floor(id / 10)][(id % 10) + 1], geometry: g, radius });
}

// Preserve city generation order. Use a separate seed and reserve room for all three buildable lots.
function plantParks() {
  const parks = (level.userData.parks = []),
    items = (level.userData.parkItems = []);
  const rng = prng(11719 + floor(world.lat * 1e4) + floor(world.lon * 1e4));
  const material = new T.MeshLambertMaterial({ vertexColors: true });
  const granite = new T.MeshLambertMaterial({vertexColors:true});
  granite.onBeforeCompile=s=>{
    s.uniforms.stone={value:scannedGround[4]};
    s.vertexShader='varying vec3 localStone;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalStone=position;');
    s.fragmentShader='varying vec3 localStone;uniform sampler2D stone;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=localStone*1.35;
      vec3 w=abs(normalize(cross(dFdx(p),dFdy(p))));
      w*=w;
      vec3 fleck=w.x*texture2D(stone,p.yz).rgb+w.y*texture2D(stone,p.xz).rgb+w.z*texture2D(stone,p.xy).rgb;
      float mineral=dot(fleck,vec3(.38,.47,.15));
      diffuseColor.rgb*=clamp(.19+mineral*mineral*4.9,.26,1.55);
    `);
  };
  granite.extensions={derivatives:true};
  const wet = world.water.map((g) => ({
    g,
    l: Math.min(...g.map((p) => p[0])),
    r: Math.max(...g.map((p) => p[0])),
    b: Math.min(...g.map((p) => p[1])),
    t: Math.max(...g.map((p) => p[1])),
  }));
  const roadCells = new Map();
  for (const r of roads) {
    const pad = r.w * 0.5 + 14;
    for (let i = floor((min(r.a[0], r.b[0]) - pad) / 25); i <= floor((max(r.a[0], r.b[0]) + pad) / 25); i++)
      for (
        let j = floor((min(r.a[1], r.b[1]) - pad) / 25);
        j <= floor((max(r.a[1], r.b[1]) + pad) / 25);
        j++
      ) {
        const k = i * 10000 + j;
        if (!roadCells.has(k)) roadCells.set(k, []);
        roadCells.get(k).push(r);
      }
  }
  function clear(x, y, pad) {
    if (max(abs(x), abs(y)) > 480 || blocked(x, y, pad) || dist(start, { x, y }) < pad + 8) return false;
    if (level.userData.lots.some((p) => hypot(p.x - x, p.y - y) < pad + 14)) return false;
    for (const r of roadCells.get(floor(x / 25) * 10000 + floor(y / 25)) || []) {
      if (segment(x, y, r.a, r.b) < r.w / 2 + 2.6 + pad) return false;
    }
    for (const w of wet) if (x >= w.l && x <= w.r && y >= w.b && y <= w.t && inside(w.g, x, y)) return false;
    return true;
  }
  function plant(id, x, y, angle, scale = 1) {
    const model = parkModel(id),
      r = model.radius * scale;
    const o = mesh(model.geometry, id < 10 ? granite : material, level, true);
    o.name = model.name;
    // Seat the lowest contact points on the local slope.
    const bounds=model.geometry.boundingBox;
    const dx=(height(x+.5,y)-height(x-.5,y)),dy=height(x,y+.5)-height(x,y-.5);
    o.quaternion.setFromAxisAngle(V(0,1,0),angle);
    o.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(V(0,1,0),V(-dx,1,dy).normalize()));
    o.position.set(x,height(x,y)-max(0,bounds.min.y)*scale-.012,-y);
    o.scale.setScalar(scale);
    const item = { id, x, y, r, o };
    items.push(item);
    if (r > 0) indexBlock({ x, y, x0: x - r, x1: x + r, y0: y - r, y1: y + r, radius: r, park: true });
    return item;
  }
  const candidates = [];
  for (let i = 0; i < 5800; i++) {
    const x = 942 * (rng() - 0.5),
      y = 942 * (rng() - 0.5);
    if (!clear(x, y, 6.6)) continue;
    const slope = hypot(height(x + 5, y) - height(x - 5, y), height(x, y + 5) - height(x, y - 5));
    candidates.push({ x, y, score: hypot(x - start.x, y - start.y) + slope * 154 + rng() * 28 });
  }
  candidates.sort((a, b) => a.score - b.score);
  const patterns = [
    [
      [-3.85, 1.9],
      [-1.42, 3.8],
      [0.13, 0.49],
      [1.84, 3.68],
      [3.25, 0.04],
      [4.47, 2.6],
      [-4.34, -1.47],
      [-1.98, -0.38],
      [1.58, -1.3],
      [-0.65, -2.14],
    ],
    [
      [-4.1, 2.6],
      [-1.33, 3.5],
      [1.38, 3.68],
      [4.21, 2.42],
      [-3.63, -0.44],
      [3.35, 0.04],
      [-1.19, 1],
      [1.21, 0.86],
      [-2.81, -2.66],
      [2.67, -2.69],
    ],
  ];
  for (let theme = 0; theme < gardenThemes.length; theme++) {
    const spec = patterns[theme < 3 ? 0 : 1];
    const p = candidates.find(
      (v) =>
        parks.every((q) => hypot(q.cx - v.x, q.cy - v.y) > 20) &&
        spec.every(([u, vv]) => clear(v.x + u, v.y + vv, 1.39)) &&
        clear(v.x, v.y - 4.86, 1.7) &&
        clear(v.x, v.y - 7.65, 1.3) &&
        clear(v.x - 4.2, v.y + 4.4, 1.35) &&
        clear(v.x + 4.2, v.y + 4.4, 1.35),
    );
    if (!p) break;
    const park = { theme, cx: p.x, cy: p.y, x: p.x, y: p.y - 4.86, name: gardenThemes[theme][0], list: [] };
    parks.push(park);
    for (const [j, [u, v]] of spec.entries()) {
      const angle = theme < 4 ? rng() * 0.87 - 0.44 : -0.091 * u + 0.08 * (rng() - 0.5);
      park.list.push(plant(theme * 10 + j, p.x + u, p.y + v, angle));
      if (theme === 2 || (theme === 1 && j > 1)) {
        // Dense clusters around the ten principal species.
        const offsets = [
          [0.8, 0.29],
          [-0.63, 0.65],
          [-0.47, -0.61],
          [0.64, -0.51],
        ];
        for (const [a, b] of offsets)
          plant(theme * 10 + j, p.x + u + a, p.y + v + b, angle + a, 0.41 + rng() * 0.36);
      }
    }
  }
  for (const p of parks) {
    for (const s of [-1, 1]) {
      const x = p.cx + 5.23 * s,
        y = p.cy - 1.42;
      if (clear(x, y, 1.37) && p.list.every((a) => hypot(a.x - x, a.y - y) > 1.78))
        plant(
          [30, 31, 32, 33, 34, 35, 37, 38, 39][(p.theme + 2 + s) % 9],
          x,
          y,
          rng() * TAU,
          0.82 + rng() * 0.32,
        );
    }
  }
  // Smaller repeating natural patches face the street along the edges of lawns.
  const verges = [0, 10, 20, 7, 15, 12, 23, 17, 21, 30, 31, 34, 25, 11, 26, 38, 27, 6, 3, 4, 43, 9];
  const edgesOfRoad = roads.filter((r) => r.len > 9).sort((a, b) => dist(start, a) - dist(start, b));
  const limit = items.length + 167;
  for (const r of edgesOfRoad) {
    if (items.length >= limit) break;
    for (const s of [-1, 1]) {
      const d = s * (r.w / 2 + 4.9 + rng() * 3);
      const x = r.x + cos(r.angle) * d,
        y = r.y - sin(r.angle) * d;
      if (
        !clear(x, y, 1.48) ||
        parks.some((q) => hypot(q.cx - x, q.cy - y) < 11) ||
        items.some((q) => hypot(q.x - x, q.y - y) < 2.9)
      )
        continue;
      const i = items.length % verges.length;
      plant(verges[i], x, y, rng() * TAU, 0.82 + rng() * 0.28);
      if (i % 3 === 0 && clear(x + 0.76, y + 0.54, 0.47)) plant(15, x + 0.76, y + 0.54, rng() * TAU, 0.68);
    }
  }
  const grass = batch();
  for (const p of items) {
    const count = p.id < 40 ? 18 : 6;
    for (let i = 0; i < count; i++) {
      const a = rng() * TAU,
        r = (p.r || 0.37) * 0.87 + rng() * 0.37;
      const x = p.x + sin(a) * r,
        y = p.y + cos(a) * r,
        h = height(x, y) - 0.023;
      const c = col([0x82983e, 0x577532, 0x859752, 0x6a892f][i % 4]);
      const size = 0.092 + 0.16 * rng();
      for (let j = -1; j <= 1; j++) {
        const t = a + j * 1.04;
        grass.tri(
          [x - 0.031 * cos(t), h, -y + 0.031 * sin(t)],
          [x + 0.031 * cos(t), h, -y - 0.031 * sin(t)],
          [x + 0.12 * sin(t), h + size, -y + 0.12 * cos(t)],
          c,
        );
      }
    }
  }
  // Low meadow clumps beside the paths, in the existing grass draw call.
  for (const park of parks) {
    if (park.theme === 7) continue;
    const scatter = prng(8520 + park.theme);
    for (let i = 0; i < 260; i++) {
      const dx = (scatter() - 0.5) * 10.4, dy = (scatter() - 0.5) * 10.4;
      if (abs(dx) < 1.15 || dx * dx + dy * dy > 26) continue;
      const x = park.cx + dx, y = park.cy + dy;
      const h = height(x, y) - 0.014;
      const shade = col([0x71893c, 0x94a945, 0x596f2d, 0xa39f50][i % 4]);
      for (let j = 0; j < 8; j++) {
        const a = scatter() * TAU, r = scatter() * 0.12;
        const u = x + sin(a) * r, v = -y + cos(a) * r;
        const w = 0.012 * cos(a), d = 0.012 * sin(a);
        grass.tri([u-w,h,v+d], [u+w,h,v-d],
          [u+0.048*sin(a),h+0.056+scatter()*0.094,v+0.048*cos(a)], shade);
      }
    }
  }
  const blades = grass.emit();
  if (blades) {
    blades.name = 'Heinät';
    blades.castShadow = false;
  }
}
function parkVisit(p) {
  if (
    !level.userData.parks.includes(p) ||
    room ||
    player.inCar ||
    player.wanted ||
    book.work ||
    player.robbing ||
    activeDispute()
  )
    return;
  if (footBlocked(p.x, p.y)) return toast('Käyntipaikka on varattu. Kokeile opastusta.');
  stopMotion();
  Object.assign(player, { x: p.x, y: p.y, heading: 0 });
  Object.assign(cam, { yaw: 0, pitch: 0.25, reach: null, orbit: 0, dist: 3.58 });
  guide = book.pin = null;
  paintNear(p.x, p.y);
  resume();
  saveGame();
  toast(p.name + ' · G avaa kameran, P ottaa kuvan', 2200);
}
function parkMenu(body) {
  const parks = level.userData.parks;
  if (!parks.length) return;
  const head = ui(body, 'section', '', 'ph-card');
  ui(head, 'strong', 'Puistot · ' + parks.length);
  ui(
    head,
    'p',
    'Kiviä, kukkia, veistoksia ja leikkipaikkoja. Jokaisessa puistossa on 10 erilaista nähtävää.',
  );
  const show = btn(head, 'Selaa puistoja', () => {
    body.replaceChildren();
    body.scrollTop = 0;
    $('dialog').scrollTop = 0;
    ui(body, 'h2', 'Puistot');
    btn(body, '‹ Palvelut', () => openPhone('Palvelut')).id = 'park-back';
    const unavailable = !!(room || player.inCar || player.wanted || book.work || activeDispute());
    if (unavailable)
      ui(body, 'p', 'Pääset puistoon jalan ulkona, kun työ, riita ja etsintä ovat päättyneet.');
    for (const p of parks) {
      const c = phoneCard(
        body,
        p.name + ' · ' + Math.round(dist(p, phoneSpot())) + ' m',
        gardenThemes[p.theme].slice(1).join(' · '),
      );
      btn(c, 'Käy puistossa', () => parkVisit(p), unavailable || footBlocked(p.x, p.y), 'positive').id =
        'park-visit-' + p.theme;
      btn(c, 'Opasta', () => appRoute(p), !!book.work).id = 'park-route-' + p.theme;
    }
  });
  show.id = 'park-menu';
}
function parkHint() {
  if (!level?.userData.parkItems || room || player.inCar || player.robbing) return '';
  let best = null,
    near = 2.24;
  for (const p of level.userData.parkItems) {
    if (abs(p.x - player.x) > near || abs(p.y - player.y) > near) continue;
    const d = dist(player, p);
    if (d < near) {
      best = p;
      near = d;
    }
  }
  return best ? best.o.name + '　<kbd>G</kbd> Kamera' : '';
}

// Paint directly into the near-ground atlas. Paths and soft contact shadows follow terrain triangles.
function paintParks(c, cx, cy, extent) {
  c.save();
  const visible = (x, y, r) => max(abs(cx - x), abs(cy - y)) < extent * 0.5 + r;
  const disk = (x, y, w, h, t) => {
    c.fillStyle = t;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, TAU);
    c.fill();
  };
  for (const p of level.userData.parks) {
    const { cx: x, cy: y, theme } = p;
    if (!visible(x, y, 8)) continue;
    const rand = prng(9012 + theme);
    const area = c.createRadialGradient(x, y, 3.8, x, y, 6.6);
    area.addColorStop(0, theme === 7 ? '#b9996b' : theme === 1 ? '#677044' : '#788e4d');
    area.addColorStop(0.82, theme === 7 ? '#b39a69' : '#768d47');
    area.addColorStop(1, '#768d4700');
    disk(x, y, 6.72, 6.58, area);
    c.lineJoin = c.lineCap = 'round';
    const trail =
      theme < 3
        ? [
            [0, -5.3],
            [0.08, -3.19],
            [0.67, -2.14],
            [0.46, -1.37],
            [-0.65, -0.48],
            [-0.93, 1.42],
            [0.12, 3.2],
            [0.4, 4.7],
          ]
        : [
            [0, -5.3],
            [0, -3.3],
            [0.32, -1.65],
            [0.02, -0.52],
            [0, 0.6],
            [-0.14, 1.9],
            [0.1, 3.42],
            [0.53, 4.54],
          ];
    const xy = trail.map(([u, v]) => [x + u, y + v]);
    for (const [w, t] of [
      [1.24, '#514e2e60'],
      [1.1, '#c4b183'],
      [0.93, '#cdbb92'],
    ])
      canvasLine(c, xy, w, t);
    for (let j = 0; j < 620; j++) {
      const a = rand() * TAU,
        r = 5.52 * sqrt(rand());
      disk(
        x + r * cos(a),
        y + r * sin(a),
        0.02 + rand() * 0.1,
        0.015 + rand() * 0.085,
        j % 2 ? '#2a3a2226' : '#f9ea9e29',
      );
    }
  }
  for (const p of level.userData.parkItems) {
    if (!visible(p.x, p.y, 2)) continue;
    const r = (p.r || 0.41) * 1.14;
    for (let i = 3; i > 0; i--)
      disk(p.x, p.y, r * (0.5 + 0.34 * i), r * (0.43 + 0.32 * i), i === 3 ? '#1e2d1915' : '#15200e25');
  }
  c.restore();
}
