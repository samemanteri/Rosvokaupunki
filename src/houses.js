// A plan is an immutable combination of a roof profile + construction style and a floor plan.
// Dimensions are in metres. The entrance faces local +Z, the floor is at Y=0.
const houseSeries = [
  // Name, description, relative roof cross section, wall, roof, trim, interior
  [
    'Aitta',
    'Punarimainen puutalo',
    [
      [-1, 0],
      [0, 2.1],
      [1, 0],
    ],
    0xa53d31,
    0x383c43,
    0xffefd4,
    0x703d34,
  ],
  [
    'Suvanto',
    'Vaalea pulpettikatto',
    [
      [-1, 0],
      [1, 1.9],
    ],
    0xe9dfc6,
    0x42494d,
    0x594431,
    0x455b61,
  ],
  [
    'Kallio',
    'Moderni kivitalo',
    [
      [-1, 0.22],
      [1, 0.22],
    ],
    0xc3bdb0,
    0x30363c,
    0x303537,
    0x545b5b,
  ],
  [
    'Pihla',
    'Keltainen mansarditalo',
    [
      [-1, 0],
      [-0.67, 1.86],
      [0, 2.55],
      [0.67, 1.86],
      [1, 0],
    ],
    0xd7a24a,
    0x7d3b2b,
    0xfff1cf,
    0x674331,
  ],
  [
    'Luoto',
    'Kaksoisharja ja pystylaudoitus',
    [
      [-1, 0],
      [-0.5, 1.58],
      [0, 0.18],
      [0.5, 1.58],
      [1, 0],
    ],
    0x557683,
    0x29414a,
    0xf2eee3,
    0x375364,
  ],
  [
    'Harju',
    'Epäsymmetrinen harjakatto',
    [
      [-1, 0],
      [-0.39, 2.35],
      [1, 0],
    ],
    0x8c5432,
    0x3a4242,
    0x332821,
    0x464e3f,
  ],
  [
    'Havu',
    'Vihreä hirsihuvila',
    [
      [-1, 0],
      [0, 3.55],
      [1, 0],
    ],
    0x406352,
    0x253038,
    0xe3c393,
    0x315045,
  ],
  [
    'Kajo',
    'Perhoskatto ja panoraamalasit',
    [
      [-1, 1.65],
      [0, 0.18],
      [1, 1.65],
    ],
    0xe9e9de,
    0x37434d,
    0x36434b,
    0x3c5962,
  ],
  [
    'Ruukki',
    'Tiilitalo ja porrastettu katto',
    [
      [-1, 0],
      [-0.1, 1.9],
      [-0.1, 0.22],
      [1, 1.3],
    ],
    0xa25a41,
    0x34434b,
    0x322c28,
    0x70423b,
  ],
  [
    'Revontuli',
    'Tumma puu ja kuparikatto',
    [
      [-1, 0],
      [-0.62, 1.65],
      [0.33, 1.65],
      [1, 0],
    ],
    0x293d45,
    0x508078,
    0xe6b16d,
    0x23434a,
  ],
];
houseSeries.push(['Luksus','Kalkkikiveä, tammea ja oma autotalli',[[-1,.32],[1,.32]],0xeee7d7,0x202c36,0xc79556,0x564239]);
const houseForms = [
  ['Puro', 8.4, 7.4, 1, 'Kuisti', 0],
  ['Niitty', 10.4, 8.2, 1, 'Kukkalaatikot ja ikkunaluukut', 105],
  ['Ranta', 12.2, 9, 1, 'Leveä pergola ja lasiseinä', 220],
  ['Koivu', 8.8, 8, 2, 'Avoin parveke', 340],
  ['Lehto', 10.6, 8.8, 2, 'Katettu parveke', 495],
  ['Hovi', 12.4, 9.6, 2, 'Pitkä parveke ja säleiköt', 670],
];
const housePlans = houseSeries.flatMap(([series, desc, profile, wall, roof, trim, tone], style) =>
  houseForms.map(([form, w, d, floors, feature, extra], variant) => ({
    id: style * 6 + variant,
    villa: style === 10,
    style,
    variant,
    name: style === 10 ? 'Kartano ' + form : series + ' ' + form,
    desc: style===10 ? 'Muuttovalmis jättikartano · autotalli ja tason 3 studio' : desc,
    feature: style===10 ? 'Elokuvasali, kirjasto ja sviitti' : feature,
    profile,
    wall,
    roof,
    trim,
    tone,
    w: style===10 ? 11.6 + variant*.16 : w,
    d: style===10 ? 9.2 + variant*.1 : d,
    floors: style===10 ? 2 : floors,
    storeys: style===10 ? 4 : floors,
    price: 240 + style * 60 + extra + (style === 10 ? 660 : 0),
    area: style===10 ? Math.round((11.6 + variant*.16)*(9.2+variant*.1)*4) : Math.round(w * d * floors),
  })),
);
function deckWidth(plan){
  return plan.villa?plan.w-.26:plan.variant===5?plan.w*.91:plan.variant===4?plan.w*.52:3.8;
}
function houseModel(plan, base = 0.27, cutaway = null) {
  const { w, d, wall, roof, trim, floors, style, variant, profile } = plan;
  const X = w / 2,
    Z = d / 2,
    H = plan.storeys * 3.1,
    wood = 0xb57948,
    iron = 0x29363a;
  // Batch all opaque pieces into one draw call, also for the shop preview.
  const xyz = [],
    rgb = [],
    palette = new Map();
  function tri(a, b, c, paint) {
    if(cutaway && [a,b,c].every(v=>v[1]>cutaway.low && v[1]<cutaway.high))return;
    if (!palette.has(paint)) palette.set(paint, col(paint).toArray());
    const color = palette.get(paint);
    xyz.push(...a, ...b, ...c);
    rgb.push(...color, ...color, ...color);
  }
  function quad(a, b, c, d, p) {
    tri(a, b, c, p);
    tri(c, d, a, p);
  }
  function box(x, y, z, w, h, d, p, tilt = 0, clipped = false) {
    // Retain the exterior above and below the two furnished floors.
    if(cutaway && !tilt && !clipped){
      const bottom=y-h/2,top=y+h/2;
      if(top>cutaway.low && bottom<cutaway.high){
        if(bottom<cutaway.low-.001)box(x,(bottom+cutaway.low)/2,z,w,cutaway.low-bottom,d,p,0,true);
        if(top>cutaway.high+.001)box(x,(top+cutaway.high)/2,z,w,top-cutaway.high,d,p,0,true);
        return;
      }
    }
    const cs = cos(tilt),
      sn = sin(tilt);
    const v = (u, t, s) => [
      x + (u * w * cs) / 2 - (t * h * sn) / 2,
      y + (u * w * sn) / 2 + (t * h * cs) / 2,
      z + (s * d) / 2,
    ];
    const a = v(-1, -1, 1),
      b = v(1, -1, 1),
      c = v(1, 1, 1),
      e = v(-1, 1, 1),
      f = v(-1, -1, -1),
      g = v(1, -1, -1),
      i = v(1, 1, -1),
      j = v(-1, 1, -1);
    quad(a, b, c, e, p);
    quad(g, f, j, i, p);
    quad(b, g, i, c, p);
    quad(f, a, e, j, p);
    quad(e, c, i, j, p);
    quad(a, f, g, b, p);
  }
  box(0, -base / 2, 0, w + 0.12, base, d + 0.12, 0x827d72);
  box(0, H / 2, 0, w, H, d, wall);
  const dark = col(wall).multiplyScalar(0.69).convertLinearToSRGB().getHex();
  if ([0, 4, 5, 9].includes(style)) {
    for (let i = -X + 0.16; i < X; i += 0.28) box(i, H / 2, 0, 0.033, H, d + 0.037, dark);
    for (let i = -Z + 0.16; i < Z; i += 0.28) box(0, H / 2, i, w + 0.037, H, 0.033, dark);
  } else if (style !== 2 && style !== 7) {
    for (let j = 0.1; j < H; j += style === 8 ? 0.143 : 0.224)
      box(0, j, 0, w + 0.022, 0.015, d + 0.022, style === 8 ? 0xb58d77 : dark);
  }
  for (const s of [-1, 1])
    for (const k of [-1, 1]) box(s * (X - 0.046), H / 2, k * (Z - 0.046), 0.18, H, 0.18, trim);
  if (floors > 1) box(0, 3.05, 0, w + 0.14, 0.12, d + 0.14, trim);
  // Fill the gable, build metal roof planes and fascia on both ends.
  for (let i = 1; i < profile.length; i++) {
    const [u, a] = profile[i - 1],
      [v, b] = profile[i],
      x = u * X,
      t = v * X;
    if (t > x) {
      for (const s of [-1, 1]) quad([x, H, s * Z], [t, H, s * Z], [t, H + b, s * Z], [x, H + a, s * Z], wall);
      quad([x, H + a, -Z], [t, H + b, -Z], [t, H + b, Z], [x, H + a, Z], roof);
    }
    const ang = atan2(b - a, t - x),
      len = hypot(t - x, b - a);
    const extraL = u === -1 ? 0.39 : 0,
      extraR = v === 1 ? 0.39 : 0;
    const cx = (x + t + (extraR - extraL) * cos(ang)) * 0.5,
      cy = H + (a + b + (extraR - extraL) * sin(ang)) * 0.5;
    box(cx, cy + 0.092, 0, len + 0.11 + extraL + extraR, 0.19, d + 0.88, roof, ang);
    for (const s of [-1, 1])
      box(cx, cy + 0.013, s * (Z + 0.46), len + 0.09 + extraL + extraR, 0.135, 0.064, trim, ang);
    for (let z = -Z; z <= Z; z += 0.52)
      box(cx, cy + 0.196, z, len + extraL + extraR, 0.033, 0.031, iron, ang);
    if (u === -1 || t === x) quad([x, H, -Z], [x, H, Z], [x, H + a, Z], [x, H + a, -Z], wall);
    if (v === 1) quad([t, H, -Z], [t, H, Z], [t, H + b, Z], [t, H + b, -Z], wall);
  }
  if ([0, 3, 5, 6, 8, 9].includes(style)) {
    const z = -Z * 0.56,
      x = 0.26 * X,
      cap = H + max(...profile.map((p) => p[1])) + 0.58;
    box(x, (H + cap) / 2, z, 0.57, cap - H, 0.62, style === 3 ? 0x793d30 : iron);
    box(x, cap, z, 0.73, 0.11, 0.76, 0x292d32);
  }
  // Picture windows with inset lower reflections and projecting sills.
  function windowAt(side, sign, x, y, width, h) {
    const pane = (u, v, q, b, l, r, color) =>
      side
        ? box(sign * (X + q), y + v, x + u, r, l, b, color)
        : box(x + u, y + v, sign * (Z + q), b, l, r, color);
    pane(0, 0, 0.06, width + 0.18, h + 0.2, 0.14, trim);
    pane(0, 0, 0.14, width, h, 0.05, 0x28465b);
    pane(0, 0.15 * h, 0.17, width - 0.05, h * 0.66, 0.018, 0x709199);
    pane(0, 0.36 * h, 0.18, width - 0.05, h * 0.235, 0.019, 0x9ebcc2);
    pane(0, -h / 2 - 0.112, 0.124, width + 0.27, 0.075, 0.29, trim);
    const n = width > 2.3 ? 3 : 2;
    for (let j = 1; j < n; j++) pane(width * (j / n - 0.5), 0, 0.19, 0.055, h, 0.06, trim);
    if (style !== 7 && variant !== 2) pane(0, h * 0.22, 0.19, width, 0.057, 0.06, trim);
    if (!side && sign === 1 && variant === 1) {
      for (let k of [-1, 1]) pane(k * (width / 2 + 0.31), 0, 0.06, 0.36, h + 0.13, 0.088, roof);
      pane(0, -h / 2 - 0.2, 0.26, width, 0.23, 0.33, wood);
      for (let i = -0.38; i <= 0.4; i += 0.126)
        pane(i * width, -h / 2 + 0.015, 0.32, 0.22, 0.21, 0.23, i > 0 ? 0xc04441 : 0x52773a);
    }
  }
  const broad = variant === 2 || style === 7 || plan.villa;
  if (plan.villa) {
    if (plan.vip) {
      box(0,9.85,Z+2.06,2.7,1.08,.12,trim);
      box(0,9.85,Z+2.13,2.6,.98,.04,roof);

    }
    const u = X*.61, span = min(3.9,X*.72);
    box(u,1.31,Z+.07,span,2.64,.16,iron);
    for(let i=0;i<13;i++) box(u,.1+i*.192,Z+.166,span-.18,.177,.04,i===10?0x527489:0x34434a);
    for(let i=0;i<4;i++) box(u+(i-1.5)*span*.22,2.02,Z+.193,span*.194,.13,.025,0x92c4d2);
    box(u,2.55,Z+.18,span-.25,.048,.045,0xffeda4);
    for(const s of [-1,1]) box(u+s*(span/2-.055),1.31,Z+.17,.105,2.63,.085,trim);
    // Stone cornices, recessed brass detailing and glazed upper galleries.
    for(const y of [6.2,9.3]){
      box(0,y,0,w+.55,.23,d+.56,roof);
      box(0,y-.14,Z+.22,w+.45,.065,.09,trim);
      windowAt(false,1,0,y+1.5,1.66,2.4);
      if(y===6.2)continue;
      box(0,y,Z+1,w-.26,.16,2,iron);
      box(0,y+1.06,Z+2,w-.24,.075,.09,trim);
      for(let x=-X+.2;x<X;x+=.32)box(x,y+.52,Z+2,.04,1.02,.04,iron);
    }
    for(const s of [-1,1]){
      box(s*(X-.21),H/2,Z+.18,.41,H,.48,wall);
      box(s*(X-.21),H/2,Z+.44,.085,H,.052,trim);
      box(s*(X-.21),H+.28,Z+.17,.78,.26,.88,roof);
    }
    // Crown with a stepped central pediment and two rooftop lanterns.
    for(const s of [-1,1]){
      box(s*(X-1),H+.63,0,.94,1.32,1.15,roof);
      box(s*(X-1),H+1.23,0,1.1,.12,1.33,trim);
      box(s*(X-1),H+.87,.59,.65,.49,.05,0xffdf96);
    }
    for(const s of [-1,1]){
      tri([-3,H+.26,s*(Z+.31)],[0,H+1.68,s*(Z+.31)],[3,H+.26,s*(Z+.31)],wall);
      box(s*1.54,H+.99,0,3.55,.18,d+.82,roof,-s*.44);
      box(s*1.54,H+.92,Z+.43,3.55,.105,.09,trim,-s*.44);
    }
    box(0,H+.85,Z+.37,.52,.52,.07,trim,PI/4);
    box(0,H+.85,Z+.43,.33,.33,.06,iron,PI/4);
    box(0,H+.05,0,w+.72,.24,d+.72,iron);
    box(0,H-.1,Z+.24,w+.65,.05,.22,0xffdf99);
    for(let i=0;i<6;i++)box(-X+.18+i*.102,H/2,Z+.1,.061,H,.18,wood);
  }
  for (let f = 0; f < plan.storeys; f++) {
    for (let s of [-1, 1]) {
      if (!plan.villa || f || s < 0) windowAt(false, 1, s * X * 0.61, 1.55 + f * 3.1, broad ? X * 0.63 : X * 0.45, broad ? 2.36 : 1.55);
      windowAt(false, -1, s * X * 0.54, 1.56 + f * 3.1, X * 0.66, 1.72);
      for (let k of [-1, 1]) windowAt(true, s, k * Z * 0.52, 1.58 + f * 3.1, Z * 0.51, 1.53);
    }
  }
  if (floors === 2) windowAt(false, 1, 0, 4.39, 1.4, 2.3);
  box(0, 1.2, Z + 0.07, 1.47, 2.45, 0.17, trim);
  box(0, 1.17, Z + 0.174, 1.24, 2.33, 0.12, style === 0 ? 0x23473e : wood);
  box(0, 1.76, Z + 0.243, 0.91, 0.72, 0.041, 0x385566);
  for (let y = 0.23; y < 1.28; y += 0.2) box(0, y, Z + 0.242, 1.1, 0.017, 0.024, 0x71442b);
  box(0.46, 1.02, Z + 0.302, 0.054, 0.36, 0.098, 0xf6be61);
  box(0, -0.076, Z + 0.25, 1.96, 0.15, 0.55, 0x999389);
  box(-0.91, 2.05, Z + 0.126, 0.18, 0.38, 0.2, 0xffd280);
  const aw = floors===2?deckWidth(plan):[2.6, 2.9, w * 0.81, 2.4, w * 0.52, w * 0.91][variant],
    depth = floors===2?2:[0.98, 1.38, 1.77, 0.6, 1.48, 1.71][variant];
  const top = floors === 2 ? 3.12 : 2.64;
  box(0, top, Z + depth / 2, aw, 0.165, depth + 0.12, variant === 2 ? wood : roof);
  if (!plan.villa && variant > 0 && variant !== 3) {
    for (let s of [-1, 1])
      box(s * (aw / 2 - 0.1), top / 2 - 0.36, Z + depth - 0.11, 0.14, top + 0.72, 0.14, trim);
  }
  if (variant === 2 && floors===1)
    for (let i = -aw / 2; i <= aw / 2; i += 0.52)
      box(i, top + 0.14, Z + depth / 2, 0.095, 0.15, depth + 0.36, wood);
  if (floors === 2) {
    box(0, top + 1.05, Z + depth, aw, 0.091, 0.09, trim);
    for (let i = 0; i <= Math.ceil(aw / 0.21); i++)
      box(aw * (i / Math.ceil(aw / 0.21) - 0.5), top + 0.56, Z + depth, 0.035, 0.97, 0.04, iron);
    for (let k of [-1, 1]) {
      box(k * aw * 0.495, top + 1.05, Z + depth / 2, 0.072, 0.091, depth, trim);
      for (let i = 0.1; i < depth; i += 0.19) box(k * aw * 0.495, top + 0.56, Z + i, 0.035, 0.98, 0.04, iron);
      if (variant === 5)
        for (let i = 0; i < 6; i++) box(k * (aw / 2 - i * 0.14), 4.66, Z + depth, 0.072, 2.95, 0.105, wood);
    }
    if (variant === 4) {
      box(0, 6.01, Z + depth / 2, aw + 0.25, 0.16, depth + 0.32, roof);
      for (let s of [-1, 1]) box(s * (aw / 2 - 0.1), 4.57, Z + depth - 0.11, 0.14, 2.92, 0.14, trim);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.computeVertexNormals();
  const house = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  house.receiveShadow = house.castShadow = true;
  if(plan.vip && (!cutaway||cutaway.high<9.85)){
      const path = new T.CatmullRomCurve3(Array.from({length:64},(_,i)=>
        V(1.05*sin(i*TAU/64),.33*sin(i*TAU/32),0)),true);
      mesh(new T.TubeGeometry(path,64,.055,7,true),new T.MeshBasicMaterial({color:0x54fdea}),house,false)
        .position.set(0,9.85,Z+2.17);
  }
  house.userData.base=base;
  return house;
}
