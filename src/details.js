// The same catalogue drives the shop canvases and the visual regression sheet.
const detailGroups = [
  ['Leipomo', 'Kanelikierre', 'Kermakakku', 'Kahvikuppi', 'Patonki', 'Suklaamuffini', 'Teeastia'],
  ['Ruokakauppa', 'Omenalaatikko', 'Maitotölkki', 'Meloniviipale', 'Päärynä', 'Mehupullo', 'Banaaniterttu'],
  ['Muoti', 'Lierihattu', 'Olkalaukku', 'Tennari', 'Neulepino', 'Kaulahuivi', 'Lippalakki'],
  ['Kukkakauppa', 'Auringonkukka', 'Kaktus', 'Tulppaanikimppu', 'Kastelukannu', 'Pöytäruusu', 'Amppeli'],
  ['Kirjakauppa', 'Avattu kirja', 'Vinyylilevy', 'Lyijykynäpurkki', 'Lehtiteline', 'Maapallo', 'Postikortti'],
  ['Ravintola', 'Pizza', 'Nuudelikulho', 'Sushilautanen', 'Kerrosleipä', 'Keittokattila', 'Jäätelöannos'],
  ['Kauneushoitola', 'Käsipeili', 'Hajuvesi', 'Kampa', 'Parturisylinteri', 'Hiustenkuivaaja', 'Pyyherullat'],
  [
    'Hyvinvointi',
    'Silmälasit',
    'Vihreä risti',
    'Silmälasikotelo',
    'Aurinkolasit',
    'Linssiliina',
    'Pumppupullo',
  ],
  [
    'Elektroniikka',
    'Kuulokkeet',
    'Kamera',
    'Puhelin',
    'Kaiutin',
    'Pelikonsolin ohjain',
    'Kannettava tietokone',
  ],
  ['Sisustus', 'Pöytävalaisin', 'Vaasi', 'Tyyny', 'Kynttilät', 'Herätyskello', 'Valokuvakehys'],
  ['Koruliike', 'Rannekello', 'Kaulakoru', 'Sormus', 'Korurasia', 'Korvakorut', 'Rintaneula'],
  ['Vapaa-aika', 'Polkupyörä', 'Retkireppu', 'Jalkapallo', 'Teltta', 'Skeittilauta', 'Jääkiekkopaita'],
  [
    'Sisäänkäynti',
    'Messinkinen postiluukku',
    'Porraskirjain',
    'Ovipuhelimen kaiutin',
    'Soittopainike',
    'Nimikilvet',
    'Suojapelti',
    'Kynnysritilä',
    'Oven saranat',
  ],
  ['Katuvalo', 'Jalustan laippa', 'Huoltoluukku', 'Heijastinnauha', 'Keltainen varoitusraita'],
  [
    'Pysäkki',
    'Katos',
    'Teräsrungon pylväät',
    'Lasiset takaseinät',
    'Huomioteippi',
    'Pysäkkikyltti',
    'Linjanumero',
    'Aikataulukaappi',
    'Reittikaavio',
  ],
  [
    'Kadunkalusteet',
    'Puusäleistuin',
    'Selkänoja',
    'Käsinojat',
    'Penkin valurautajalat',
    'Roska-astia',
    'Sadesuoja',
    'Jäteaukko',
    'Kierrätysmerkki',
  ],
];

// Small hand-drawn objects on the inside ledge, underneath glass and reflections.
function showcase(c, kind, alt) {
  const paper = '#fff0c8',
    ink = '#242934',
    gold = '#eba73d',
    red = '#c73e39',
    blue = '#4696ba',
    leaf = '#419160',
    wood = '#925336',
    white = '#fffcf0';
  const rect = (x, y, w, h, t) => {
    c.fillStyle = t;
    c.fillRect(x, y, w, h);
  };
  const disk = (x, y, r, t, h = r) => {
    c.fillStyle = t;
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, TAU);
    c.fill();
  };
  const rim = (x, y, r, t, w = 2, h = r) => {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, TAU);
    c.lineWidth = w;
    c.strokeStyle = t;
    c.stroke();
  };
  function line(t, w, ...v) {
    c.beginPath();
    for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]);
    c.lineWidth = w;
    c.strokeStyle = t;
    c.stroke();
  }
  function poly(t, ...v) {
    c.beginPath();
    for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]);
    c.closePath();
    c.fillStyle = t;
    c.fill();
  }
  function print(text, size, t) {
    c.fillStyle = t;
    c.font = 'bold ' + size + 'px Segoe UI';
    c.textAlign = 'center';
    c.fillText(text, 0, -12);
  }
  function photo() {
    rect(-21, -37, 42, 37, paper);
    rect(-18, -34, 36, 31, blue);
    disk(9, -26, 5, gold);
    poly(leaf, -18, -3, -18, -13, -5, -25, 7, -10, 18, -16, 18, -3);
  }
  function flower(x, y, t) {
    for (let i = 0; i < 6; i++) disk(x + cos((i * PI) / 3) * 8, y + sin((i * PI) / 3) * 8, 5, t);
    disk(x, y, 5, wood);
  }
  function pot() {
    poly(wood, -15, -18, 15, -18, 10, 0, -10, 0);
    rect(-17, -18, 34, 4, gold);
  }
  function glasses(dark) {
    for (const x of [-13, 13]) {
      disk(x, -19, 10, dark ? ink : '#a5eaff', 9);
      rim(x, -19, 10, dark ? gold : ink, 3, 9);
      line(white, 2, x - 6, -20, x - 1, -25);
    }
    line(ink, 3, -4, -20, 4, -20);
  }
  rect(13, 206, 230, 8, wood);
  rect(14, 206, 228, 2, paper);
  rect(14, 214, 228, 24, '#1d222bce');
  for (let j = 0; j < 3; j++) {
    c.save();
    c.translate((kind % 2 ? [39, 93, 191] : [40, 126, 213])[j], 205);
    c.scale(0.93, 1.05);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    disk(0, 0, 23, '#10182080', 3);
    switch (kind * 6 + (alt ? 3 : 0) + j) {
      case 0:
        disk(0, -14, 18, gold, 14);
        rim(0, -14, 11, wood, 3, 9);
        disk(0, -14, 5, wood);
        break;
      case 1:
        rect(-21, -22, 42, 22, paper);
        rect(-21, -11, 42, 4, red);
        disk(0, -22, 21, white, 6);
        for (let x of [-11, 0, 11]) disk(x, -26, 4, red);
        break;
      case 2:
        rim(13, -15, 8, white, 4);
        poly(paper, -16, -25, 14, -25, 11, -4, -10, -4);
        disk(-1, -25, 15, wood, 4);
        disk(0, -2, 20, white, 3);
        line(white, 2, -3, -33, -6, -37, -3, -41);
        break;
      case 3:
        line(gold, 17, -15, -8, 15, -37);
        for (let x of [-10, 0, 10]) line(paper, 3, x - 4, -23 - x, x + 4, -19 - x);
        break;
      case 4:
        poly(red, -15, -19, 15, -19, 10, 0, -10, 0);
        disk(0, -22, 18, wood, 13);
        for (let x of [-10, 0, 10]) disk(x, -26, 3, ink);
        break;
      case 5:
        rim(14, -15, 10, blue, 4);
        line(blue, 6, -13, -12, -23, -27);
        disk(0, -14, 17, blue, 14);
        rect(-11, -31, 22, 4, paper);
        disk(0, -34, 4, gold);
        break;
      case 6:
        for (let x of [-14, 0, 14]) {
          disk(x, -21, 8, red);
          disk(x + 3, -29, 4, leaf, 2);
        }
        rect(-22, -18, 44, 18, wood);
        rect(-22, -11, 44, 3, gold);
        break;
      case 7:
        rect(-11, -35, 22, 35, white);
        rect(-11, -26, 22, 16, blue);
        poly(blue, -11, -35, -5, -43, 6, -43, 11, -35);
        break;
      case 8:
        poly(leaf, -23, -32, 23, -32, 0, 0);
        poly(red, -20, -32, 20, -32, 0, -7);
        for (let x of [-9, 1, 7]) disk(x, -26, 2, ink);
        break;
      case 9:
        disk(0, -13, 15, '#a2b743', 13);
        disk(0, -26, 9, '#a2b743');
        line(wood, 3, 0, -33, 4, -41);
        disk(9, -39, 6, leaf, 3);
        break;
      case 10:
        rect(-6, -38, 12, 17, gold);
        rect(-11, -28, 22, 28, '#fd8429');
        rect(-11, -21, 22, 13, paper);
        rect(-7, -41, 14, 5, leaf);
        break;
      case 11:
        for (let i = 0; i < 3; i++)
          line('#f2cb44', 7, -21 + i * 4, -21, -13 + i * 5, -10, -4 + i * 6, -8, 12 + i * 4, -29);
        break;
      case 12:
        disk(0, -10, 24, gold, 7);
        rect(-12, -27, 24, 18, gold);
        rect(-12, -16, 24, 6, ink);
        break;
      case 13:
        rim(0, -26, 11, wood, 5);
        rect(-18, -25, 36, 25, red);
        rect(-4, -18, 8, 7, gold);
        break;
      case 14:
        poly(blue, -21, -5, -19, -25, -6, -23, 7, -14, 22, -11, 22, -4);
        rect(-22, -6, 45, 6, white);
        line(paper, 3, -3, -17, 1, -21);
        break;
      case 15:
        [red, paper, blue, gold].forEach((t, k) => rect(-19, -8 * k - 8, 38, 7, t));
        break;
      case 16:
        rim(-4, -29, 12, red, 9);
        line(red, 8, 7, -38, 13, -8);
        line(gold, 3, 9, -14, 16, -14);
        break;
      case 17:
        disk(-5, -13, 16, blue, 15);
        rect(-20, -14, 43, 6, ink);
        disk(-5, -28, 3, white);
        break;
      case 18:
        line(leaf, 4, 0, -9, 0, -40);
        flower(0, -40, gold);
        pot();
        break;
      case 19:
        line(leaf, 10, 0, -10, 0, -44);
        line(leaf, 6, -13, -37, -13, -27, 13, -27, 13, -39);
        pot();
        break;
      case 20:
        for (let x of [-13, 0, 13]) {
          line(leaf, 3, 0, -5, x, -34);
          disk(x, -36, 6, x ? red : gold, 8);
        }
        pot();
        break;
      case 21:
        rim(13, -17, 10, leaf, 5);
        line(leaf, 5, -12, -10, -24, -27);
        rect(-16, -23, 30, 22, leaf);
        break;
      case 22:
        line(leaf, 4, 0, -12, 0, -37);
        flower(-6, -33, red);
        flower(9, -28, '#fd8573');
        pot();
        break;
      case 23:
        line(paper, 2, -14, -22, 0, -52, 14, -22);
        disk(0, -24, 14, leaf);
        disk(14, -15, 6, leaf, 15);
        pot();
        break;
      case 24:
        poly(paper, -23, -30, 0, -23, 23, -30, 23, -6, 0, 0, -23, -6);
        line(wood, 2, 0, -22, 0, -1);
        break;
      case 25:
        disk(0, -21, 21, ink);
        rim(0, -21, 17, '#71777b');
        disk(0, -21, 8, red);
        disk(0, -21, 2, white);
        break;
      case 26:
        for (let x of [-12, 0, 12]) line(x === 0 ? red : gold, 5, x * 0.4, -12, x, -42);
        rect(-12, -21, 24, 21, blue);
        break;
      case 27:
        for (let x of [-20, -5, 9]) {
          rect(x, -33, 13, 28, paper);
          rect(x, -30, 13, 11, red);
        }
        rect(-22, -15, 44, 14, wood);
        break;
      case 28:
        line(gold, 4, -10, -2, 10, -2, 0, -2, 0, -23);
        disk(0, -26, 17, blue);
        disk(-6, -32, 7, leaf);
        disk(7, -20, 6, leaf);
        break;
      case 29:
        photo();
        rect(5, -32, 12, 9, red);
        break;
      case 30:
        disk(0, -20, 21, wood);
        disk(0, -20, 18, gold);
        for (let x of [-9, 8, 2]) disk(x, x === 2 ? -12 : -26, 5, red);
        break;
      case 31:
        line(wood, 3, 1, -23, 20, -44);
        line(wood, 3, 4, -24, 23, -39);
        disk(0, -16, 21, red, 16);
        disk(0, -24, 21, paper, 5);
        break;
      case 32:
        disk(0, -4, 24, ink, 5);
        for (let x of [-15, 0, 15]) {
          disk(x, -14, 7, white);
          rect(x - 7, -23, 14, 8, red);
        }
        break;
      case 33:
        for (let [n, t] of [gold, leaf, red, paper, gold].entries()) rect(-19, -6 * (n + 1), 38, 6, t);
        break;
      case 34:
        rect(-15, -25, 30, 25, '#b3c4cf');
        rect(-22, -23, 44, 5, ink);
        disk(0, -28, 6, ink);
        break;
      case 35:
        poly(gold, -14, -27, 14, -27, 0, 0);
        disk(-6, -31, 9, paper);
        disk(7, -31, 9, '#f493a3');
        disk(0, -42, 9, wood);
        break;
      default:
        drawOtherGoods(kind * 6 + (alt ? 3 : 0) + j, {
          paper,
          ink,
          gold,
          red,
          blue,
          leaf,
          wood,
          white,
          rect,
          disk,
          rim,
          line,
          poly,
          print,
          photo,
          glasses,
        });
    }
    c.restore();
  }
}

function drawOtherGoods(
  id,
  { paper, ink, gold, red, blue, leaf, wood, white, rect, disk, rim, line, poly, print, photo, glasses },
) {
  switch (id) {
    case 36:
      line(gold, 6, 0, -2, 0, -25);
      disk(0, -29, 14, blue, 17);
      rim(0, -29, 14, gold, 3, 17);
      line(white, 2, -9, -28, -2, -37);
      break;
    case 37:
      rect(-14, -29, 28, 29, '#dd8086');
      rect(-7, -41, 14, 12, gold);
      rect(-10, -20, 20, 10, paper);
      break;
    case 38:
      rect(-21, -10, 42, 7, ink);
      for (let x = -20; x <= 21; x += 5) rect(x, -30, 3, 21, ink);
      break;
    case 39:
      rect(-11, -43, 22, 43, white);
      for (let k = 0; k < 4; k++) line(k % 2 ? red : blue, 5, -10, -6 - k * 10, 10, -10 - k * 10);
      rect(-13, -47, 26, 6, ink);
      break;
    case 40:
      line(ink, 8, 2, -4, -1, -25);
      rect(-22, -35, 33, 17, red);
      disk(11, -27, 11, red);
      disk(12, -27, 7, ink);
      break;
    case 41:
      for (const [x, y] of [
        [-11, -11],
        [11, -11],
        [0, -30],
      ]) {
        disk(x, y, 11, paper);
        rim(x, y, 6, wood);
      }
      break;
    case 42:
      glasses(false);
      break;
    case 43:
      rect(-6, -45, 12, 44, leaf);
      rect(-21, -29, 42, 13, leaf);
      break;
    case 44:
      disk(0, -11, 24, ink, 10);
      rect(-23, -12, 46, 3, gold);
      break;
    case 45:
      glasses(true);
      break;
    case 46:
      poly(blue, -22, -9, -6, -36, 20, -28, 13, 0);
      line(paper, 2, -12, -12, 7, -4);
      break;
    case 47:
      rect(-12, -31, 24, 31, leaf);
      rect(-10, -22, 20, 13, paper);
      line(white, 4, 0, -32, 0, -44, 14, -44);
      break;
    case 48:
      rim(0, -24, 18, ink, 5, 21);
      rect(-22, -23, 10, 20, red);
      rect(12, -23, 10, 20, red);
      break;
    case 49:
      rect(-22, -31, 44, 31, ink);
      rect(-7, -38, 15, 8, ink);
      disk(0, -16, 13, '#aaa');
      disk(0, -16, 9, blue);
      disk(4, -19, 3, white);
      break;
    case 50:
      rect(-12, -46, 24, 46, ink);
      rect(-10, -41, 20, 35, blue);
      disk(0, -3, 2, paper);
      break;
    case 51:
      rect(-15, -45, 30, 45, ink);
      rim(0, -15, 11, '#888');
      disk(0, -15, 5, wood);
      rim(0, -35, 6, white);
      break;
    case 52:
      line(white, 13, -17, -8, -11, -24, 11, -24, 17, -8);
      rect(-13, -25, 9, 3, ink);
      rect(-10, -28, 3, 9, ink);
      disk(12, -25, 3, red);
      break;
    case 53:
      rect(-20, -34, 40, 30, ink);
      rect(-17, -31, 34, 25, blue);
      rect(-24, -5, 48, 5, '#c7c7c7');
      break;
    case 54:
      line(gold, 4, 0, -32, 0, -4);
      disk(0, -3, 15, wood, 3);
      poly(paper, -19, -23, -10, -43, 10, -43, 19, -23);
      break;
    case 55:
      disk(0, -16, 16, blue);
      rect(-7, -41, 14, 17, blue);
      rim(0, -40, 8, paper, 2, 3);
      break;
    case 56:
      poly(red, -21, -32, 0, -27, 21, -33, 17, -16, 21, 0, 0, -4, -20, 0, -16, -15);
      disk(0, -16, 4, gold);
      break;
    case 57:
      for (const x of [-14, 0, 14]) {
        const h = x === 0 ? 36 : 20;
        rect(x - 5, -h, 10, h, paper);
        disk(x, -h - 6, 3, gold, 6);
      }
      break;
    case 58:
      disk(-12, -38, 7, red);
      disk(12, -38, 7, red);
      disk(0, -20, 18, white);
      rim(0, -20, 18, red, 4);
      line(ink, 3, -7, -24, 0, -20, 0, -33);
      break;
    case 59:
      photo();
      disk(0, -22, 6, gold);
      disk(0, -9, 10, red, 6);
      break;
    case 60:
      rect(-8, -51, 16, 51, wood);
      disk(0, -25, 16, ink);
      rim(0, -25, 16, gold, 4);
      line(white, 2, 0, -34, 0, -25, 8, -25);
      break;
    case 61:
      poly(ink, -18, -46, 18, -46, 13, -7, 19, 0, -19, 0, -13, -7);
      line(gold, 3, -16, -42, 0, -15, 16, -42);
      disk(0, -14, 5, white);
      break;
    case 62:
      rim(0, -15, 13, gold, 4);
      poly('#90ffff', -10, -35, 0, -43, 10, -35, 0, -23);
      break;
    case 63:
      rect(-17, -30, 34, 30, red);
      rect(-17, -20, 34, 5, gold);
      rect(-4, -30, 8, 30, paper);
      break;
    case 64:
      rect(-19, -42, 38, 42, ink);
      for (const x of [-10, 10]) {
        rim(x, -28, 6, gold);
        disk(x, -16, 5, white, 8);
      }
      break;
    case 65:
      for (let k = 0; k < 6; k++) disk(cos((k * PI) / 3) * 12, -22 + sin((k * PI) / 3) * 12, 7, gold);
      disk(0, -22, 8, red);
      break;
    case 66:
      rim(-14, -10, 10, ink, 3);
      rim(14, -10, 10, ink, 3);
      line(red, 3, -14, -10, -4, -24, 2, -10, -14, -10, 8, -23, 14, -10, 6, -29, 12, -29);
      break;
    case 67:
      rim(0, -39, 8, ink, 4);
      rect(-17, -37, 34, 37, leaf);
      rect(-12, -21, 24, 17, wood);
      rect(-16, -28, 32, 3, gold);
      break;
    case 68:
      disk(0, -20, 20, white);
      disk(0, -20, 7, ink);
      for (let k = 0; k < 5; k++) disk(17 * cos((k * TAU) / 5), -20 + 17 * sin((k * TAU) / 5), 4, ink);
      break;
    case 69:
      poly(gold, -25, 0, -4, -39, 10, -39, 25, 0);
      poly(ink, -18, 0, -5, -26, 5, 0);
      break;
    case 70:
      line(red, 5, -24, -21, -17, -14, 17, -14, 24, -21);
      disk(-12, -7, 6, ink);
      disk(12, -7, 6, ink);
      break;
    case 71:
      poly(
        blue,
        -22,
        -21,
        -21,
        -40,
        -10,
        -45,
        0,
        -41,
        10,
        -45,
        21,
        -40,
        22,
        -21,
        13,
        -23,
        14,
        0,
        -14,
        0,
        -13,
        -23,
      );
      print('7', 22, white);
      break;
  }
}

// For a wall normal (nx,ny) the observer's right is (-ny,nx).
function localPoint(d, across, out) {
  return [d.x - d.ny * across + d.nx * out, d.y + d.nx * across + d.ny * out];
}
function streetExtras() {
  const ink = 0x20323b,
    steel = 0x65727a,
    gold = 0xf6be43,
    wood = 0xb06a36;
  const boxes = [],
    glass = [],
    posters = [],
    details = [],
    fittings = [],
    grates = batch(),
    marks = batch(),
    stops = [];
  const rig = level.userData.lighting;
  for (const p of rig.poles) {
    const y = p.h;
    fittings.push(
      [p.x, y + 0.055, -p.y, 0.34, 0.15, 0.34, 0, steel],
      [p.x, y + 0.4, -p.y + 0.091, 0.105, 0.27, 0.025, 0, ink],
      [p.x, y + 1.12, -p.y, 0.113, 0.14, 0.113, 0, 0xd7e9ef],
      [p.x, y + 0.99, -p.y, 0.113, 0.094, 0.113, 0, gold],
    );
  }
  rig.fittings = stand(new T.BoxGeometry(), new T.MeshLambertMaterial(), fittings, false);
  const c = canvas(512, 768);
  function paint(x, y, w, h, t) {
    c.fillStyle = t;
    c.fillRect(x, y, w, h);
  }
  const brass = '#d7ac63',
    metal = '#28343c',
    paper = '#fbefd2';
  // Entrance hardware is a shared transparent overlay. No real tenant names.
  paint(179, 477, 154, 26, brass);
  paint(186, 482, 140, 12, '#231b19');
  paint(410, 91, 67, 75, metal);
  paint(414, 95, 59, 67, brass);
  paint(417, 98, 53, 61, metal);
  c.fillStyle = paper;
  c.font = 'bold 51px Georgia';
  c.fillText('A', 425, 147);
  paint(414, 236, 60, 158, metal);
  paint(418, 240, 52, 150, '#abb1ad');
  for (let i = 0; i < 5; i++) paint(426, 247 + i * 5, 36, 2, metal);
  paint(430, 279, 28, 21, metal);
  paint(439, 284, 10, 10, '#8effad');
  for (let j = 0; j < 4; j++) {
    paint(423, 309 + j * 19, 28, 13, paper);
    paint(454, 309 + j * 19, 10, 13, metal);
    paint(426, 315 + j * 19, 18, 2, metal);
  }
  paint(63, 652, 386, 64, '#ac8654');
  paint(63, 654, 386, 4, brass);
  for (const y of [76, 384, 600]) {
    paint(39, y, 18, 44, '#4e3a23');
    paint(41, y + 3, 10, 38, brass);
  }
  for (const d of doors) {
    const [x, y] = localPoint(d, 0, -0.916),
      h = height(...localPoint(d, 0, -1.2));
    details.push([x, h + 1.23, -y, 1.98, 2.44, 1, PI - d.angle]);
    const v = (a, b) => {
      const [px, py] = localPoint(d, a, b);
      return [px, height(px, py) + 0.023, -py];
    };
    for (let i = 0; i < 10; i++) {
      const l = -1.05 + i * 0.064,
        r = l + 0.046;
      const a = v(-0.72, l),
        b = v(0.72, l),
        e = v(-0.72, r),
        f = v(0.72, r),
        color = col(i % 2 ? steel : ink);
      grates.tri(a, b, f, color);
      grates.tri(a, f, e, color);
    }
  }
  stand(
    new T.PlaneGeometry(),
    new T.MeshLambertMaterial({ map: texture(c), alphaTest: 0.45 }),
    details,
    false,
  );
  grates.emit();
  // Fictional shelters on broad pavements. Keep the kerb, doorways, routes
  // and initial street clear. Register the solids in the normal collision grid.
  const sorted = roads
    .filter((r) => r.len >= 22 && r.w >= 6.5 && !['service', 'motorway', 'trunk'].includes(r.type))
    .sort((a, b) => dist(a, start) - dist(b, start));
  for (const r of sorted) {
    if (stops.length >= 28) break;
    for (const side of [-1, 1]) {
      const nx = cos(r.angle) * side,
        ny = -sin(r.angle) * side;
      const d = { x: r.x - nx * (r.w / 2 + 2.12), y: r.y - ny * (r.w / 2 + 2.12), nx, ny };
      if (
        max(abs(d.x), abs(d.y)) > 467 ||
        dist(d, start) < 22 ||
        stops.some((o) => dist(o, d) < 88) ||
        doors.some((o) => dist(o, d) < 6)
      )
        continue;
      const p = (u, v) => localPoint(d, u, v);
      let valid = true;
      const h = height(d.x, d.y),
        angle = atan2(nx, -ny);
      for (let i = -3; i <= 3; i += 0.5) {
        const xy = p(i, 0),
          road = roadAt(...xy);
        if (blocked(...xy, 1.02) || road.d < road.r.w * 0.5 + 1.1 || abs(height(...xy) - h) > 0.095) {
          valid = false;
          break;
        }
      }
      if (!valid) continue;
      stops.push(d);
      const bar = (u, v, e, w, z, depth, color, m = boxes) => {
        const [x, y] = p(u, v);
        m.push([x, h + e, -y, w, z, depth, angle, color]);
      };
      const solid = (u, v, radius) => {
        const [x, y] = p(u, v);
        indexBlock({ x, y, x0: x, x1: x, y0: y, y1: y, radius });
      };
      bar(0, 0, 2.65, 4.42, 0.155, 1.55, ink);
      bar(0, 0, 2.76, 4.49, 0.07, 1.6, steel);
      for (const x of [-2, -0.68, 0.68, 2]) bar(x, -0.56, 1.21, 0.1, 2.8, 0.11, ink);
      for (const x of [-1.34, 0, 1.34]) bar(x, -0.56, 1.36, 1.24, 2.23, 0.055, 0x88c4ce, glass);
      bar(0, -0.5, 1.11, 4.04, 0.065, 0.028, gold);
      bar(0, -0.5, 1.23, 4.04, 0.033, 0.028, 0xf2eed9);
      for (let j = -2; j <= 2; j += 0.36) solid(j, -0.56, 0.185);
      for (const x of [-2, 2]) {
        bar(x, 0.53, 1.23, 0.098, 2.78, 0.1, ink);
        solid(x, 0.53, 0.105);
      }
      // Yellow stop sign above the front post with bus pictogram.
      bar(1.68, 0.74, 2.38, 0.67, 0.55, 0.09, gold);
      bar(1.68, 0.795, 2.42, 0.43, 0.25, 0.03, ink);
      bar(1.68, 0.813, 2.45, 0.36, 0.115, 0.014, 0xf5ebbf);
      for (const u of [1.54, 1.82]) bar(u, 0.8, 2.255, 0.067, 0.095, 0.025, ink);
      bar(1.34, -0.42, 1.59, 1.03, 1.52, 0.105, ink);
      bar(1.34, -0.354, 1.59, 0.945, 1.417, 0.01, 0xffffff, posters);
      for (let i = 0; i < 4; i++) bar(-0.57, -0.19 + 0.122 * i, 0.51, 2.43, 0.07, 0.111, wood);
      for (let i = 0; i < 3; i++) bar(-0.57, -0.3, 0.73 + i * 0.126, 2.43, 0.112, 0.07, wood);
      for (const u of [-1.65, 0.5]) {
        bar(u, -0.03, 0.185, 0.105, 0.64, 0.41, ink);
        bar(u, -0.04, 0.73, 0.078, 0.073, 0.53, steel);
        bar(u, 0.19, 0.61, 0.077, 0.24, 0.055, steel);
      }
      for (let j = -1.6; j < 0.7; j += 0.35) solid(j, -0.016, 0.26);
      const bin = height(...p(2.66, 0)) - h;
      bar(2.66, 0, bin + 0.48, 0.53, 1.05, 0.51, 0x27665d);
      bar(2.66, 0, bin + 1.03, 0.61, 0.09, 0.58, ink);
      bar(2.66, 0.26, bin + 0.8, 0.4, 0.19, 0.032, 0x121a1a);
      for (let i = 0; i < 3; i++) {
        const a = (TAU * i) / 3;
        const [x, y] = p(2.66 + sin(a) * 0.089, 0.271),
          o = new T.Object3D();
        o.position.set(x, h + bin + 0.44 + cos(a) * 0.089, -y);
        o.rotation.set(0, angle, -a, 'YXZ');
        o.scale.set(0.246, 0.042, 0.026);
        o.updateMatrix();
        // The three slats form a recycling triangle on the bin.
        const pt = (u, v) => V(u, v, 0.5).applyMatrix4(o.matrix).toArray();
        grMark(pt);
      }
      function grMark(pt) {
        const t = col(0xd7f0d7);
        marks.tri(pt(-0.5, -0.5), pt(0.5, -0.5), pt(0.5, 0.5), t);
        marks.tri(pt(-0.5, -0.5), pt(0.5, 0.5), pt(-0.5, 0.5), t);
      }
      solid(2.66, 0, 0.37);
      break;
    }
  }
  level.userData.stops = stops;
  if (!stops.length) return;
  stand(new T.BoxGeometry(), new T.MeshLambertMaterial(), boxes);
  stand(
    new T.BoxGeometry(),
    new T.MeshPhongMaterial({ transparent: true, opacity: 0.32, depthWrite: false }),
    glass,
    false,
  );
  marks.emit();
  const ad = canvas(384, 576);
  const fill = (x, y, w, h, color) => {
    ad.fillStyle = color;
    ad.fillRect(x, y, w, h);
  };
  fill(0, 0, 384, 576, '#faf4e5');
  fill(0, 0, 384, 104, '#184656');
  ad.fillStyle = '#ffce48';
  ad.font = 'bold 80px Segoe UI';
  ad.fillText('12', 19, 79);
  ad.fillStyle = 'white';
  ad.font = 'bold 34px Segoe UI';
  ad.fillText('KESKUSTA', 139, 52);
  ad.font = '20px Segoe UI';
  ad.fillText('LINJA-AUTOPYSÄKKI', 139, 80);
  const route = ['Tori', 'Puisto', 'Asema', 'Satama'];
  fill(40, 143, 8, 157, '#138675');
  route.forEach((s, i) => {
    fill(33, 140 + i * 50, 21, 21, '#138675');
    fill(38, 145 + i * 50, 11, 11, 'white');
    ad.fillStyle = '#184656';
    ad.font = 'bold 24px Segoe UI';
    ad.fillText(s, 75, 160 + i * 50);
  });
  fill(22, 340, 340, 3, '#267961');
  for (let i = 0; i < 6; i++) {
    ad.fillStyle = '#184656';
    ad.font = 'bold 20px monospace';
    ad.fillText((7 + i + '').padStart(2, '0') + '    05   20   35   50', 32, 377 + i * 32);
  }
  stand(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map: texture(ad) }), posters, false);
}
