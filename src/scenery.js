// Original small-scale scenes for the game camera. No downloads or external textures.
// Bake the static primitives into one vertex-coloured mesh per site for cheap panning.
function buildScenery(id) {
  const stage = new T.Scene(),
    random = prng(92847),
    r = (a, b) => mix(a, b, random());
  const desert = id === 'giza',
    dusk = id === 'stones' || id === 'moai',
    cool = id === 'alps' || id === 'helsinki';
  const horizon = desert ? 0xffdda8 : dusk ? 0xffc99e : cool ? 0xd4e7f2 : 0xffe6d3;
  const skyTop = desert ? 0x397ca4 : dusk ? 0x50446e : cool ? 0x185895 : 0x237abb;
  stage.fog = new T.FogExp2(col(horizon), desert ? 0.0052 : 0.0043);
  stage.add(new T.HemisphereLight(0xc7defd, desert ? 0xffc89c : 0xc1b3ac, dusk ? 0.83 : 0.69));
  const key = new T.DirectionalLight(dusk ? 0xffc393 : 0xffedcd, desert ? 1.14 : dusk ? 1.95 : 1.41);
  key.position.set(-48, dusk ? 25 : 43, 24);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  Object.assign(key.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 1, far: 170 });
  key.shadow.normalBias = 0.053;
  key.shadow.bias = -0.0002;
  stage.add(key);
  const skyMaterial = new T.ShaderMaterial({
    uniforms: {
      topColor: { value: new T.Color(skyTop) },
      horizon: { value: new T.Color(horizon) },
      lightDir: { value: V(-0.34, dusk ? 0.18 : 0.48, -1).normalize() },
    },
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 dir;
  void main(){dir=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader: `varying vec3 dir;
   uniform vec3 topColor,horizon,lightDir;
   float hash(vec2 p){return fract(sin(dot(mod(p,512.),vec2(57.7,91.3)))*15637.5);}
   float noise(vec2 p){ vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),f.x),f.y); }
   void main(){
    vec3 n=normalize(dir);float h=max(n.y,0.);
    vec3 rgb=mix(horizon,topColor,1.-exp(-4.3*h));
    vec2 p=n.xz/max(.06,h)*vec2(1.7,4.8);
    float v=.56*noise(p)+.28*noise(2.2*p)+.12*noise(4.5*p)+.04*noise(11.*p);
    rgb=mix(rgb,mix(horizon,vec3(1.),.6),.69*smoothstep(.48,.74,v)*smoothstep(.035,.22,h));
    float d=distance(n,lightDir);
    rgb+=vec3(1.,.73,.46)*(.37*exp(-5.*d)+.35*exp(-17.*d));
    gl_FragColor=vec4(mix(rgb,vec3(1.,.99,.89),1.-smoothstep(.026,.028,d)),1.);
   }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(880, 40, 20), skyMaterial);
  dome.frustumCulled = false;
  dome.renderOrder = -2;
  stage.add(dome);

  const xyz = [],
    rgb = [],
    normals = [],
    indices = [],
    geos = new Map(),
    colors = new Map();
  const root = new T.Matrix4(),
    unit = V(1, 1, 1),
    p = V(),
    n = V(),
    up = V(0, 1, 0);
  function ink(c) {
    if (!colors.has(c)) colors.set(c, col(c));
    return colors.get(c);
  }
  function solid(key, make) {
    if (!geos.has(key)) geos.set(key, make());
    return geos.get(key);
  }
  function group(parent, x, y, z, rx = 0, ry = 0, rz = 0) {
    const mat = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz));
    return mat.setPosition(x, y, z).premultiply(parent);
  }
  function bake(g, c, m, sx, sy, sz, tint = 1) {
    const start = xyz.length / 3,
      a = g.attributes.position,
      b = g.attributes.normal;
    const tr = m.scale(V(sx, sy, sz)),
      normal = new T.Matrix3().getNormalMatrix(tr),
      color = ink(c);
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i).applyMatrix4(tr);
      n.fromBufferAttribute(b, i).applyNormalMatrix(normal);
      xyz.push(p.x, p.y, p.z);
      normals.push(n.x, n.y, n.z);
      rgb.push(color.r * tint, color.g * tint, color.b * tint);
    }
    if (g.index) for (const j of g.index.array) indices.push(start + j);
    else for (let j = 0; j < a.count; j++) indices.push(start + j);
  }
  const cube = solid('cube', () => new T.BoxGeometry()),
    rock = solid('rock', () => new T.DodecahedronGeometry(1, 0));
  function box(c, x, y, z, w, h, d, parent = root, rot = 0, tint = 1) {
    bake(cube, c, group(parent, x, y, z, 0, rot), w, h, d, tint);
  }
  function lump(c, x, y, z, w, h, d, parent = root, tint = 1) {
    bake(rock, c, group(parent, x, y, z, r(-0.35, 0.35), r(0, 6), 0), w, h, d, tint);
  }
  function round(c, x, y, z, w, h, d, parent = root) {
    bake(
      solid('orb', () => new T.SphereGeometry(1, 24, 16)),
      c,
      group(parent, x, y, z),
      w,
      h,
      d,
    );
  }
  function cyl(c, x, y, z, lo, hi, h, count = 16, parent = root, tint = 1) {
    const ratio = hi / lo;
    bake(
      solid(count + ':' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, count)),
      c,
      group(parent, x, y, z),
      lo,
      h,
      lo,
      tint,
    );
  }
  function beam(c, a, b, width, parent = root, depth = width) {
    const v = V(...a),
      w = V(...b),
      dir = w.clone().sub(v),
      length = dir.length();
    const q = new T.Quaternion().setFromUnitVectors(up, dir.normalize());
    bake(cube, c, new T.Matrix4().compose(v.lerp(w, 0.5), q, unit).premultiply(parent), width, length, depth);
  }
  function tri(a, b, c, color, shade = 1) {
    const i = xyz.length / 3,
      normal = V(...b)
        .sub(V(...a))
        .cross(V(...c).sub(V(...a)))
        .normalize();
    // DoubleSide adjusts normals for back-facing triangles in the shader.
    const paint = ink(color);
    for (const v of [a, b, c]) {
      xyz.push(...v);
      normals.push(normal.x, normal.y, normal.z);
      rgb.push(paint.r * shade, paint.g * shade, paint.b * shade);
    }
    indices.push(i, i + 1, i + 2);
  }
  function quad(a, b, c, d, color, shade = 1) {
    tri(a, b, c, color, shade);
    tri(a, c, d, color, shade);
  }
  function field(c, y = 0) {
    box(c, 0, y - 1, 0, 650, 2, 650);
  }
  function pine(x, y, z, h) {
    cyl(0x543930, x, y + h * 0.23, z, h * 0.045, h * 0.03, h * 0.46, 6);
    for (let i = 0; i < 3; i++)
      cyl(
        [0x183e3c, 0x235444, 0x36654e][i],
        x,
        y + h * (0.43 + 0.195 * i),
        z,
        h * (0.235 - 0.044 * i),
        0,
        h * 0.48,
        8,
        root,
        r(0.78, 1.12),
      );
  }
  function tree(x, z, h, blossom = false) {
    const color = blossom ? 0xfe96ae : 0x538449;
    cyl(0x5d4334, x, h * 0.32, z, h * 0.06, h * 0.04, h * 0.64, 7);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4,
        xx = x + sin(a) * h * 0.19,
        zz = z + cos(a) * h * 0.19;
      const yy = h * r(0.62, 0.95);
      beam(0x5d4334, [x, h * 0.36, z], [xx, yy, zz], h * 0.041);
      lump(color, xx, yy, zz, h * 0.25, h * 0.25, h * 0.26, root, r(0.73, 1.25));
      if (blossom) lump(0xffc9ce, xx, yy + h * 0.1, zz, h * 0.21, h * 0.17, h * 0.21);
    }
  }
  function grass(color, near = 51) {
    for (let i = 0; i < 1700; i++) {
      const x = r(-40, 40),
        z = r(6, near),
        height = r(0.06, 0.32);
      tri([x, 0, z], [x + 0.11, height, z - 0.06], [x + 0.18, 0, z], color, r(0.5, 1.4));
      if (i % 13 === 1) lump(i % 2 ? 0xf9d262 : 0xfffadc, x, height, z, 0.12, 0.08, 0.11);
    }
  }
  function hills(color, y, h, z, count = 34) {
    for (let i = 0; i < count; i++)
      lump(color, r(-190, 190), y, r(z - 35, z), r(15, 53), r(h * 0.5, h), r(14, 32), root, r(0.65, 1.05));
  }
  function lake(c, y) {
    field(c, y);
    for (let i = 0; i < 900; i++) {
      const x = r(-80, 80),
        z = r(-40, 65);
      box(
        i % 5 ? 0x529eaa : 0x9acad1,
        x,
        y + r(0.03, 0.055),
        z,
        r(0.2, 3.8),
        0.025,
        r(0.045, 0.15),
        root,
        r(-0.04, 0.04),
        r(0.73, 1.2),
      );
    }
  }
  function houses(c) {
    for (let i = 0; i < 34; i++) {
      const x = (i - 17) * 6,
        h = r(3.2, 8),
        z = r(-49, -35);
      box(c, x, h / 2, z, 5.95, h, 8, root, 0, r(0.65, 1.05));
      box(0x475465, x, h + 0.55, z, 6, 1.1, 8.4);
      for (let j = -1; j < 2; j++)
        for (let y = 1; y < h - 0.5; y += 1.95) box(0x435064, x + j * 1.7, y, z + 4.04, 0.84, 1.26, 0.1);
    }
  }

  function summit(alps) {
    const count = 140,
      tiers = 54,
      shape = [];
    for (let i = 0; i < count; i++) {
      const a = (TAU * i) / count;
      shape.push([r(-1, 1), sin(7 * a + 0.5) + sin(15 * a) + sin(33 * a), r(-1, 1)]);
    }
    let prev;
    for (let j = 0; j <= tiers; j++) {
      const k = j / tiers,
        ring = [];
      for (let i = 0; i < count; i++) {
        const a = (TAU * i) / count,
          [jag, gully] = shape[i];
        const fold = sin(9 * a + 2 * k) + sin(5 * a + 1.5 * k);
        const h = (alps ? 35 : 30) * (1 - k);
        const width = alps
          ? (1.05 + 21 * k + 12 * k ** 3 + 0.82 * sin(k * 19)) *
            (1 + 0.17 * sin(a * 4) + 0.095 * fold + 0.065 * gully + 0.03 * jag)
          : (3.8 + 30 * k + 19 * k ** 3) * (1 + 0.021 * fold + 0.014 * gully + 0.014 * jag);
        const x = alps ? 4.1 * (1 - k) - 2.7 * min(k * 2, 1) + sin(15 * k) * 0.4 : 0;
        ring.push([
          x + width * sin(a),
          h + r(-0.17, 0.17) * (alps ? 3 : 1.55) + jag * 0.22 + (alps ? 0.35 : 0) * gully,
          -6 + width * cos(a) * 0.46,
        ]);
      }
      for (let i = 0; i < count; i++) {
        const b = (i + 1) % count,
          [jag, gully, fuzz] = shape[i];
        const bright = r(0.86, 1.05);
        if (!prev) {
          tri([alps ? 4 : 0, alps ? 35.7 : 29, -6], ring[b], ring[i], 0xf8f8ff, bright);
          continue;
        }
        const a = (TAU * i) / count;
        const line = alps
          ? 0.31 + 0.12 * sin(a * 6) + 0.12 * gully + 0.09 * jag + 0.09 * sin(k * 26 + 6 * a)
          : 0.33 + 0.073 * gully + 0.06 * jag + 0.032 * sin(30 * k + a * 18);
        const snow = k < line + r(-0.055, 0.055) || (fuzz < -0.35 && k < line + 0.21);
        const color = snow
          ? fuzz < -0.5
            ? 0xc0daee
            : 0xf9fcff
          : alps
            ? fuzz < 0
              ? 0x586579
              : 0x394659
            : jag < 0
              ? 0x506485
              : 0x647ba1;
        quad(prev[i], prev[b], ring[b], ring[i], color, bright);
      }
      prev = ring;
    }
  }
  if (id === 'fuji' || id === 'alps') {
    const alps = id === 'alps';
    lake(alps ? 0x298f9b : 0x327e9e, 0);
    summit(alps);
    hills(alps ? 0x89a1b4 : 0x7793ac, -6, alps ? 30 : 17, -49);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 33; i++) {
        const x = side * r(alps ? 14 : 23, 66),
          z = r(5, 25);
        lump(alps ? 0x425d5c : 0x335966, x, -3, z, 12, r(5, 11), 9);
        if (alps) pine(x, 2, z, r(4, 9));
      }
      for (let i = 0; i < 15; i++) {
        const x = side * r(10.6, 24),
          z = r(38, 51);
        lump(0x474d57, x, -1, z, 3, r(1, 3), 3);
        if (i % 3 === 0) alps ? pine(x, 0, z, r(7, 15)) : tree(x, z, r(5.5, 9.5), true);
      }
    }
    if (!alps) {
      const gate = group(root, -9.5, 0, 29, 0, 0.25);
      for (const side of [-1, 1]) {
        cyl(0xbb4025, 2.7 * side, 3.8, 0, 0.34, 0.28, 7.6, 14, gate);
        cyl(0x35252a, 2.7 * side, 0.56, 0, 0.42, 0.42, 1.1, 14, gate);
        beam(0x30222b, [0, 8.05, 0], [4.5 * side, 8.45, 0], 0.37, gate, 0.8);
        beam(0xcf4624, [0, 7.63, 0], [4.15 * side, 7.96, 0], 0.46, gate, 0.55);
      }
      box(0xc0371e, 0, 6.45, 0, 7.6, 0.38, 0.38, gate);
      box(0x432738, 0, 7.1, 0.12, 0.72, 1.2, 0.36, gate);
    } else {
      for (let i = 0; i < 40; i++) pine(r(-30, 30), -0.1, r(12, 18), r(2, 5));
    }
  }
  if (id === 'paris') {
    field(0x72974a);
    houses(0xfde5c5);
    box(0xe4c89e, 0, 0.018, 27, 6.4, 0.04, 80);
    box(0xe4c89e, 0, 0.026, 0, 60, 0.04, 16);
    const steel = 0x594036,
      bronze = 0x976e4d;
    const tower = group(root, 0, 0.02, 0, 0, 0.17);
    for (let s of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        tree(10 * s, 10 + i * 4, r(4.2, 6.2));
        box(0x496837, 5 * s, 0.52, 11 + i * 4, 2, 1.1, 3.9);
      }
      for (let k of [-1, 1]) {
        box(0xbdaa8a, 5.25 * s, 0.41, 5.25 * k, 2.18, 0.82, 2.18, tower);
        let last;
        for (const [y, x, w] of [
          [0.7, 5.25, 0.84],
          [2.6, 4.52, 0.79],
          [4.3, 3.82, 0.77],
          [6, 3.25, 0.75],
          [8.2, 2.65, 0.67],
          [10, 2.18, 0.61],
          [12, 1.79, 0.57],
          [14, 1.42, 0.51],
          [16, 1.1, 0.45],
          [18, 0.91, 0.41],
          [20, 0.76, 0.35],
          [22, 0.64, 0.31],
          [24, 0.53, 0.27],
          [26, 0.44, 0.25],
          [28.5, 0.4, 0.21],
        ]) {
          const corners = [
            [-1, -1],
            [-1, 1],
            [1, 1],
            [1, -1],
          ].map(([u, v]) => [x * s + u * w, y, x * k + v * w]);
          for (let j = 0; j < 4; j++) {
            const next = (j + 1) % 4;
            beam(bronze, corners[j], corners[next], 0.08, tower);
            if (!last) continue;
            beam(steel, last[j], corners[j], 0.07 + w * 0.19, tower);
            beam(bronze, last[j], corners[next], 0.05 + w * 0.048, tower);
            beam(steel, last[next], corners[j], 0.05 + w * 0.048, tower);
          }
          last = corners;
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      const face = group(tower, 0, 0, 0, 0, k * PI * 0.5);
      let last;
      for (let j = 0; j <= 24; j++) {
        const a = (j * PI) / 24,
          cur = [cos(a) * 4.65, 0.73 + sin(a) * 4.2, 5.45 - 1.42 * sin(a)];
        if (last) beam(steel, last, cur, 0.23, face, 0.3);
        if (abs(cur[0]) < 3.7) beam(bronze, cur, [cur[0], 5.89, 3.82], 0.09, face);
        last = cur;
      }
    }
    for (const [y, w] of [
      [6, 8.45],
      [12, 5.16],
      [28.65, 2.25],
    ]) {
      box(steel, 0, y, 0, w, 0.49, w, tower);
      box(bronze, 0, y + 0.34, 0, w + 0.12, 0.21, w + 0.12, tower);
      box(0x2d303a, 0, y + 0.62, 0, w - 0.39, 0.36, w - 0.39, tower);
    }
    cyl(steel, 0, 30, 0, 0.61, 0.41, 1.88, 12, tower);
    cyl(0xeee0ca, 0, 32.1, 0, 0.145, 0.045, 2.7, 8, tower);
  }
  if (id === 'pisa') {
    field(0x84a647);
    houses(0xe9bf91);
    hills(0x668177, -7, 22, -85);
    const marble = 0xfff0cf,
      stone = 0xd6c4a4,
      dark = 0x473e38;
    cyl(0xdac6a0, 0, 0.03, 0, 11, 11, 0.05, 60);
    const tower = group(root, 0, 0.45, 0, 0, 0, -0.074);
    cyl(stone, 0, 2.75, 0, 4.52, 4.52, 6, 56, tower);
    cyl(0x907e68, 0, 15.8, 0, 3.64, 3.64, 21.2, 64, tower);
    for (let i = 0; i <= 7; i++) {
      const base = i === 0 ? 0 : 5.7 + (i - 1) * 3.49;
      const radius = i === 7 ? 3.43 : 4.54,
        count = i === 7 ? 14 : i === 0 ? 15 : 30;
      const h = i === 0 ? 5.7 : 3.49,
        step = TAU / count;
      if (i === 7) cyl(stone, 0, base + 1.7, 0, 3.31, 3.31, 3.4, 48, tower);
      for (let j = 0; j < count; j++) {
        const a = j * step,
          frame = group(tower, sin(a) * radius, base, cos(a) * radius, 0, a);
        cyl(marble, 0, h * 0.4, 0, 0.16, 0.135, h * 0.8, 10, frame);
        box(marble, 0, h * 0.76, 0, 0.41, 0.26, 0.4, frame);
        const width = radius * Math.tan(step * 0.5);
        const arch = group(tower, 0, base, 0, 0, a + step * 0.5);
        if (i === 0 || i === 7)
          box(j % 3 === 0 ? dark : 0xb49b7b, 0, h * 0.43, radius, 0.92, h * 0.62, 0.08, arch);
        let last;
        for (let u = 0; u <= 8; u++) {
          const point = [width * cos((PI * u) / 8), h * 0.77 + sin((PI * u) / 8) * h * 0.18, radius - 0.08];
          if (last) beam(marble, last, point, 0.22, arch, 0.31);
          last = point;
        }
      }
      for (const [dh, rad] of [
        [0, 0.33],
        [0.22, 0.19],
        [h - 0.13, 0.19],
      ])
        cyl(marble, 0, base + dh, 0, radius + rad, radius + rad, 0.21, 60, tower);
    }
    for (let i = 0; i < 3; i++)
      cyl(stone, 0, 30.36 + i * 0.22, 0, 3.7 - i * 0.2, 3.7 - i * 0.2, 0.2, 48, tower);
    for (let s of [-1, 1]) for (let i = 0; i < 8; i++) tree(s * r(16, 47), r(-29, 27), r(6, 11));
    grass(0x95b150);
  }

  // Hand-shaped rings give the statues and stones their own profiles.
  function carve(c, rows, parent, sides = 12, rough = 0) {
    const ring = [];
    for (const [y, w, d, z = 0] of rows) {
      const row = [];
      for (let i = 0; i < sides; i++) {
        const a = (TAU * (i + 0.5)) / sides,
          point = V(
            w * sin(a) + r(-rough, rough),
            y + r(-rough, rough),
            z + d * cos(a) + r(-rough, rough),
          ).applyMatrix4(parent);
        row.push(point.toArray());
      }
      const last = ring.at(-1);
      if (last)
        for (let i = 0; i < sides; i++) {
          const j = (i + 1) % sides;
          quad(last[i], last[j], row[j], row[i], c, r(0.93, 1.04));
        }
      ring.push(row);
    }
    for (const row of [ring[0], ring.at(-1)])
      for (let i = 1; i < sides - 1; i++) tri(row[0], row[i], row[i + 1], c);
  }
  if (id === 'moai') {
    lake(0x3c7886, -3);
    box(0x739449, 0, -2, 49, 120, 4, 118);
    hills(0x665a54, -14, 19, -68, 12);
    const line = group(root, 0, 0, 0, 0, -0.18);
    for (let j = 0; j < 3; j++) box(0x564f46, 0, 0.37 + 0.68 * j, 0, 73 - j, 0.72, 12 - j, line);
    for (let i = -4; i <= 4; i++) {
      const c = [0x675c51, 0x64574d, 0x605749][(i + 4) % 3];
      const g = group(line, i * 8, 2, 0, 0, -0.28 + r(-0.06, 0.06), r(-0.025, 0.025));
      g.scale(V(1, i === 0 ? 1 : r(0.68, 0.92), 1));
      carve(
        c,
        [
          [0, 3.3, 2],
          [5, 3.7, 2.1],
          [7, 3.4, 2.4],
          [8.2, 2.2, 2],
          [9, 1.85, 1.8],
        ],
        g,
        12,
        0.13,
      );
      carve(
        c,
        [
          [7.95, 1.9, 2.6, 0.68],
          [9, 2.2, 2.9, 0.8],
          [12, 2.5, 2.55],
          [15, 2.55, 2.4],
          [16, 2.65, 2.9],
          [20, 2.4, 2.36],
          [20.7, 2.1, 2.12],
        ],
        g,
        12,
        0.055,
      );
      for (let k of [-1, 1]) {
        round(0x433d38, 1.18 * k, 14.7, 2.05, 0.95, 0.48, 0.41, g);
        beam(c, [0, 15.25, 2.74], [k * 2.15, 15.84, 1.63], 0.95, g, 0.98);
        round(c, 2.42 * k, 13.2, 0, 0.56, 2.95, 0.85, g);
        round(0x514639, 2.65 * k, 13.55, 0.46, 0.25, 1.89, 0.32, g);
        beam(0x544d42, [0, 10.05, 3.43], [k * 1.14, 9.94, 3.05], 0.16, g);
        beam(c, [k * 3.13, 5.55, 0.48], [k * 2.93, 1.38, 1.27], 0.67, g, 0.76);
        beam(c, [k * 2.92, 1.42, 1.33], [k * 0.45, 0.81, 2.02], 0.51, g, 0.42);
      }
      carve(
        0x77685a,
        [
          [11.4, 1.13, 0.77, 3.25],
          [12, 0.94, 1.28, 3.08],
          [15.4, 0.51, 0.55, 2.7],
        ],
        g,
        8,
      );
      round(0x756354, 0, 10.24, 3.13, 1.16, 0.22, 0.33, g);
      if (i === 2) cyl(0xa04530, 0, 22.09, -0.15, 2.46, 2.25, 3, 14, g);
    }
    for (let i = 0; i < 88; i++) lump(0x564f46, r(-36, 36), 0.5, r(5.2, 7.1), r(0.3, 1), r(0.33, 1.2), 0.9);
    grass(0xb4bd5d, 61);
  }
  if (id === 'giza') {
    field(0xe4b270);
    hills(0xd19a5e, -11, 19, -105);
    for (const [x, z, h] of [
      [-33, -44, 44],
      [22, -33, 34],
      [59, -52, 19],
    ]) {
      const base = group(root, x, 0, z, 0, 0.55);
      for (let i = 0; i < 89; i++) {
        const side = 1.56 * h * (1 - i / 89);
        box(0xeabc7b, 0, (h * (i + 0.5)) / 89, 0, side, h / 89 + 0.015, side, base, 0, r(0.91, 1.06));
      }
    }
    const g = group(root, 1, 0, 3, 0, 0.74),
      sandstone = 0xc79357;
    for (let i = 0; i < 13; i++) {
      const k = i / 13;
      box(0xd4a365, 0, 0.33 + 0.58 * i, -6, 12.1 - 3 * k, 0.6, 30 - 4 * k, g, 0, r(0.88, 1.1));
    }
    for (const s of [-1, 1]) {
      round(sandstone, 4.17 * s, 4, -15.5, 2.96, 4.7, 6, g);
      round(sandstone, 4.35 * s, 5.15, 4, 2.06, 5.9, 4.1, g);
      box(0xd8ae71, 4 * s, 1.55, 12, 4, 3.1, 16, g);
      for (let j = -1; j < 2; j++) round(0xd2a86c, 4 * s + j * 1.21, 1.31, 20, 0.75, 1.56, 1.52, g);
    }
    carve(
      0xc08c56,
      [
        [6, 5.8, 4, 3],
        [10, 4.4, 3.8, 3.2],
        [15.8, 6, 3.4, 3],
        [18.8, 5, 3.3, 3],
        [20, 3.4, 2.7, 3],
      ],
      g,
      12,
    );
    carve(
      0xe2af69,
      [
        [10.1, 1.6, 2.1, 6.6],
        [11.3, 2.5, 2.2, 6.5],
        [14, 3.36, 2.61, 6],
        [17.5, 3.52, 2.58, 5.3],
        [18.45, 3, 2.58, 5],
      ],
      g,
      14,
    );
    for (const s of [-1, 1]) {
      round(0x684933, 1.49 * s, 15.01, 8.15, 0.82, 0.22, 0.27, g);
      beam(0xaf7949, [s * 0.53, 15.61, 8.56], [s * 2.6, 15.63, 7.69], 0.36, g, 0.51);
      for (let i = 0; i < 7; i++)
        beam(0xbd8b52, [s * 3.48, 10 + i, 6.4], [s * (4.4 + i * 0.26), 10 + i, 4.9], 0.21, g);
    }
    box(0xd09c5e, 0, 13.97, 8.38, 1.06, 1.85, 0.94, g);
    round(0x885738, 0, 12.39, 8.63, 1.1, 0.15, 0.24, g);
    round(0xcb9252, 0, 12.1, 8.64, 0.96, 0.16, 0.29, g);
    for (let i = 0; i < 450; i++)
      lump(
        0xc69458,
        r(-40, 40),
        0,
        r(12, 61),
        r(0.15, 0.55),
        r(0.09, 0.27),
        r(0.22, 0.6),
        root,
        r(0.75, 1.15),
      );
  }
  if (id === 'stones') {
    field(0x87964e);
    hills(0x748849, -8, 14, -50);
    const c = 0x8c8172;
    function upright(x, z, h, a, w) {
      const m = group(root, x, 0, z, r(-0.04, 0.04), a, r(-0.05, 0.05));
      carve(
        c,
        [
          [0, w, 0.75 * w],
          [h * 0.52, 0.96 * w, 0.73 * w],
          [h - 0.45, w, 0.66 * w],
          [h, w * 0.83, w * 0.6],
        ],
        m,
        6,
        w * 0.12,
      );
    }
    for (let j = 0; j < 24; j++) {
      const a = (TAU * j) / 24;
      if ([0, 1, 2, 4, 9, 13, 16, 19, 21, 22, 23].includes(j)) continue;
      upright(sin(a) * 18, cos(a) * 18, r(11.9, 12.7), a, 2.15);
      if ([5, 6, 10, 11, 14, 17].includes(j)) {
        const b = a + PI / 24;
        const stone = group(root, sin(b) * 18, 13.39, cos(b) * 18, 0, b, 0.025);
        carve(
          0x998e7c,
          [
            [-1.28, 3.5, 1.52],
            [0.88, 3.63, 1.6],
            [1.21, 3.04, 1.46],
          ],
          stone,
          8,
          0.18,
        );
      }
    }
    for (let i = -1; i <= 1; i++) {
      const m = group(root, i * 10.4, 0, Math.abs(i) * 5 - 6, 0, i * 0.7);
      const h = i === 0 ? 17.6 : 15.25;
      for (const side of [-1, 1]) {
        const v = V(side * 2.24, 0, 0).applyMatrix4(m);
        upright(v.x, v.z, h, i * 0.7, 2.32);
      }
      carve(
        0x8d8170,
        [
          [h - 0.27, 5.16, 1.83],
          [h + 1.6, 5.12, 1.9],
          [h + 2.6, 4.65, 1.63],
        ],
        m,
        8,
        0.22,
      );
    }
    for (let i = 0; i < 17; i++) lump(0x655e55, r(-22, 22), 0.6, r(7, 15), r(1, 3), r(1, 3.8), r(0.85, 1.8));
    grass(0xc3b468, 62);
  }
  if (id === 'helsinki') {
    field(0xb4a692);
    houses(0xf2ce8b);
    const white = 0xfffdf0,
      copper = 0x31776e,
      shade = 0x547077,
      gold = 0xffb835;
    for (let i = 0; i < 25; i++) {
      box(0xb9b0a7, 0, i * 0.21, 4 - i * 0.38, 63, 0.23, 28);
    }
    const base = group(root, 0, 5.05, 0, 0, -0.18);
    box(white, 0, 5.65, 0, 30, 11.3, 13, base);
    box(white, 0, 5.85, 0, 13, 11.7, 19, base);
    box(copper, 0, 11.65, 0, 30.5, 0.57, 13.4, base);
    for (let i = 0; i < 4; i++) {
      const g = group(base, 0, 0, 0, 0, (i * PI) / 2),
        z = i % 2 ? 17.15 : 11.83;
      box(white, 0, 10.68, z - 2, 14, 0.91, 4.76, g);
      box(0xd7d8d1, 0, 11.31, z - 2, 14.4, 0.44, 5.1, g);
      box(0x43494b, 0, 2.74, z - 2.27, 2.65, 5.5, 0.28, g);
      for (let j = 0; j < 6; j++) {
        const x = (j - 2.5) * 2.44;
        cyl(white, x, 5.4, z, 0.56, 0.45, 10, 20, g);
        for (const y of [0.37, 9.78, 10.16]) cyl(white, x, y, z, 0.73, 0.68, 0.38, 16, g);
      }
      for (let j = 0; j <= 32; j++) box(white, 0, 11.52 + j * 0.08, z - 2, 14.25 - j * 0.43, 0.105, 4.92, g);
      for (let s of [-1, 1]) beam(copper, [0, 14.21, z + 0.49], [s * 7.35, 11.56, z + 0.49], 0.24, g, 5.1);
    }
    function cupola(x, z, y, size, clock) {
      const g = group(base, x, y, z);
      g.scale(V(size, size, size));
      cyl(white, 0, 3.21, 0, 4.35, 4.35, 6.5, 40, g);
      for (let j = 0; j < 16; j++) {
        const f = group(g, 0, 0, 0, 0, (TAU * j) / 16);
        if (j % 2 === 0 && clock && j % 4 === 0) {
          const face = group(f, 0, 4.79, 4.37, PI / 2);
          cyl(0x122933, 0, 0, 0, 1.01, 1.01, 0.16, 32, face);
          beam(gold, [0, 0.11, 0], [0.47, 0.11, 0.44], 0.088, face);
          beam(gold, [0, 0.11, 0], [-0.32, 0.11, 0.78], 0.088, face);
        } else box(shade, 0, 3.91, 4.32, 0.69, 3.18, 0.15, f);
        cyl(white, 0.72, 3.15, 4.36, 0.21, 0.21, 5.64, 8, f);
      }
      cyl(white, 0, 6.48, 0, 4.76, 4.76, 0.48, 40, g);
      bake(
        solid('cupola', () => new T.SphereGeometry(1, 36, 14, 0, TAU, 0, PI / 2)),
        copper,
        group(g, 0, 6.69, 0),
        4.77,
        4.97,
        4.77,
      );
      cyl(copper, 0, 12.1, 0, 0.81, 0.62, 1.37, 12, g);
      round(gold, 0, 12.94, 0, 0.44, 0.44, 0.44, g);
      box(gold, 0, 14, 0, 0.19, 2, 0.19, g);
      box(gold, 0, 14.27, 0, 1.34, 0.19, 0.19, g);
    }
    cupola(0, 0, 12.8, 1.17, true);
    for (const s of [-1, 1]) {
      for (const z of [-4.3, 4.3]) cupola(s * 10.14, z, 11.85, 0.54, false);
      for (let j = 0; j < 3; j++) {
        const x = s * (8.4 + j * 2.49);
        box(shade, x, 6.73, 6.55, 1.26, 3.51, 0.1, base);
        round(shade, x, 8.48, 6.55, 0.63, 0.66, 0.08, base);
        box(white, x, 6.73, 6.64, 0.096, 3.51, 0.08, base);
      }
      for (let i = 0; i < 4; i++) tree(s * (24 + i * 3), r(15, 27), r(6, 10));
    }
  }
  const geometry = new T.BufferGeometry();
  for (const [key, a] of [
    ['position', xyz],
    ['normal', normals],
    ['color', rgb],
  ])
    geometry.setAttribute(key, new T.Float32BufferAttribute(a, 3));
  geometry.setIndex(indices);
  for (const g of geos.values()) g.dispose();
  const model = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.89 }),
  );
  model.castShadow = model.receiveShadow = true;
  stage.add(model);
  return stage;
}
