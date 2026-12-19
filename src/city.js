// Batch fixed surfaces. Facade UVs follow real wall lengths, not world axes.
function batch() {
  const xyz = [],
    uv = [],
    rgb = [];
  function tri(a, b, c, tint, tc = [0, 0, 1, 0, 0, 1]) {
    xyz.push(...a, ...b, ...c);
    uv.push(...tc);
    for (let i = 0; i < 3; i++) rgb.push(tint.r, tint.g, tint.b);
  }
  function wall(a, b, low, top, color, u = 1, v = 1, lowB = low, topB = top) {
    const p = [a[0], low, -a[1]],
      q = [b[0], lowB, -b[1]],
      r = [b[0], topB, -b[1]],
      s = [a[0], top, -a[1]];
    tri(p, q, r, color, [0, 0, u, 0, u, v]);
    tri(p, r, s, color, [0, 0, u, v, 0, v]);
  }
  function emit(map = null) {
    if (!xyz.length) return;
    const g = new T.BufferGeometry();
    for (const [k, a, n] of [
      ['position', xyz, 3],
      ['uv', uv, 2],
      ['color', rgb, 3],
    ])
      g.setAttribute(k, new T.Float32BufferAttribute(a, n));
    g.computeVertexNormals();
    const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, map });
    m.shadowSide = T.DoubleSide;
    return mesh(g, m);
  }
  return { tri, wall, emit };
}
function facade(style) {
  const c = canvas(1024, style === 2 ? 256 : 1024);
  const box = (x, y, w, h, t) => {
    c.fillStyle = t;
    c.fillRect(x, y, w, h);
  };
  const base = style === 0 ? '#eadfc9' : style === 1 ? '#ba7151' : '#67605a';
  box(0, 0, 1024, 1024, base);
  if (style === 1)
    for (let y = 0; y < 1024; y += 8)
      for (let x = -(y % 16 ? 12 : 0); x < 1024; x += 24) {
        box(x, y, 23, 7, pick(['#96583d', '#af6446', '#ae6448', '#93472e', '#b16c52']));
      }
  if (!style)
    for (let y = 0; y < 1024; y += 32) {
      box(0, y, 1024, 2, '#76635335');
      box(0, y + 2, 1024, 2, '#ffffff56');
    }
  for (let y = 0; y < c.canvas.height; y += 256) {
    box(0, y, 1024, 8, '#392b2144');
    box(0, y, 1024, 3, '#f2dfbb');
    for (let i = 0; i < 4; i++) {
      let w = style === 2 ? 222 : 124,
        x = i * 256 + (256 - w) / 2,
        a = y + (style === 2 ? 16 : 42),
        h = style === 2 ? 218 : 151;
      box(x - 11, a - 8, w + 22, h + 21, '#231c1938');
      box(x - 6, a - 5, w + 12, h + 12, '#efe5c9');
      box(x, a, w, h, '#39332c');
      const cast=c.createLinearGradient(0,a+h+8,0,a+h+36);
      cast.addColorStop(0,'#30211b66');cast.addColorStop(1,'#30211b00');
      box(x-11,a+h+8,w+22,27,cast);
      let grad = c.createLinearGradient(0, a, 0, a + h);
      grad.addColorStop(0, '#1d303a');
      grad.addColorStop(0.14, '#496171');
      grad.addColorStop(0.6, pick(['#98b1c6', '#83a0b0', '#465966', '#52616c']));
      grad.addColorStop(0.62, '#34414a');
      grad.addColorStop(1, '#243036');
      box(x + 5, a + 4, w - 10, h - 8, rand() < 0.12 ? '#667282' : grad);
      if (rand() < 0.52) for (let k = 5; k < range(28, 78); k += 4) box(x + 6, a + k, w - 12, 2, '#dcd3b757');
      for (let j = 0; j < 2; j++) box(x + 6 + j * (w - 21), a + 5, 10, h - 10, '#e5debd55');
      const veil=c.createLinearGradient(x,a,x+w,a);
      veil.addColorStop(0,'#10162099');veil.addColorStop(.14,'#10162000');
      veil.addColorStop(.91,'#10162000');veil.addColorStop(1,'#10162066');
      box(x+5,a+4,w-10,h-8,veil);
      box(x + w / 2 - 3, a, 6, h, '#ded8c4');
      box(x, a + h * 0.31, w, 5, '#ded8c4');
      box(x - 13, a + h + 8, w + 26, 6, '#4c403a66');
      box(x - 12, a + h + 3, w + 24, 6, '#fff2d6');
    }
  }
  const pixels = c.getImageData(0, 0, 1024, c.canvas.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    let noise = range(-9, 9);
    for (let j = 0; j < 3; j++) pixels.data[i + j] += noise;
  }
  c.putImageData(pixels, 0, 0);
  return texture(c, true);
}
function footprints() {
  buildings = [];
  grid = new Map();
  for (let [id, n, g] of world.houses) {
    if (g.length < 3 || g.some((p) => max(abs(p[0]), abs(p[1])) > 750)) continue;
    const xs = g.map((p) => p[0]),
      ys = g.map((p) => p[1]),
      x0 = min(...xs),
      x1 = max(...xs),
      y0 = min(...ys),
      y1 = max(...ys);
    if ((x1 - x0) * (y1 - y0) < 12) continue;
    const levels = clamp(parseInt(n) || ((x1 - x0) * (y1 - y0) < 95 ? 1 : 2 + (id % 5)), 1, 24);
    if (T.ShapeUtils.isClockWise(g.map((p) => new T.Vector2(...p)))) g = g.slice().reverse();
    let b = { id, g, x0, x1, y0, y1, levels };
    buildings.push(b);
    indexBlock(b);
  }
}
function coverBushes(){
  const sites=[],rng=prng(8317+floor(world.lat*10000));
  const candidates=roads.filter(r=>r.len>12);
  for(let i=0;i<1400&&sites.length<175&&candidates.length;i++){
    const r=candidates[floor(rng()*candidates.length)],along=(rng()-.5)*(r.len-6);
    const offset=(rng()<.5?-1:1)*(r.w/2+4.4+rng()*3);
    const x=r.x+along*sin(r.angle)+offset*cos(r.angle);
    const y=r.y+along*cos(r.angle)-offset*sin(r.angle);
    if(max(abs(x),abs(y))>490||blocked(x,y,1.65)||sites.some(b=>hypot(b.x-x,b.y-y)<9))continue;
    if(roads.some(s=>abs(x-s.x)+abs(y-s.y)<s.len+s.w+8&&segment(x,y,s.a,s.b)<s.w/2+3.1))continue;
    if(world.water.some(g=>inside(g,x,y)))continue;
    sites.push({x,y});
  }
  return sites;
}
function inBush(p,sites){
  return !p.spa&&!p.inCar&&(!p.kind||p.kind==='foot')&&!p.jumpY&&!p.z&&
    (p.stance===1||p.stance===2)&&sites.some(b=>(b.x-p.x)**2+(b.y-p.y)**2<=1);
}
function buildings3D() {
  const walls = [batch(), batch()],
    trim = batch(),
    roof = batch();
  const light = col(0xe5d6b8),
    shadow = col(0x5e5952);
  for (let b of buildings) {
    const g = b.g,
      profiles = g.map((p, i) => streetProfile(p, g[(i + 1) % g.length]));
    // Horizontal floor slabs clear even a hill crest between footprint vertices.
    b.firstFloor = max(...profiles.map((p) => p.high)) + 3.62;
    const top = b.firstFloor + 3.45 * (b.levels - 1) + 0.38;
    b.roofTop = top;
    const brick = rand() < 0.32 ? 1 : 0,
      paint = col(
        brick
          ? pick([0xffedd2, 0xdfd5c5, 0xfffcf4])
          : pick([0xfff9ea, 0xf5c38b, 0xdddfd8, 0xc0caca, 0xf1ad92, 0xffdfae, 0xfffdf9]),
      );
    const roofColor = col(pick([0x635653, 0x546365, 0x485055, 0x6a4940]));
    b.retail = b.levels >= 3 && rand() < 0.55;
    const stone = col([0xb4a89a, 0x948e87, 0xccc6b8, 0x9a8d7f, 0xbcb9ae][b.id % 5]);
    for (let i = 0; i < g.length; i++) {
      const a = g[i],
        c = g[(i + 1) % g.length],
        d = hypot(a[0] - c[0], a[1] - c[1]);
      if (d < 0.05) continue;
      const u = max(1, Math.round(d / 3.25)) / 4;
      trim.wall(a, c, profiles[i].low - 0.8, b.firstFloor - 0.16, stone);
      trim.wall(a, c, b.firstFloor - 0.16, b.firstFloor - 0.11, shadow);
      trim.wall(a, c, b.firstFloor - 0.11, b.firstFloor, light);
      if (b.levels > 1) walls[brick].wall(a, c, b.firstFloor, top - 0.38, paint, u, (b.levels - 1) / 4);
      trim.wall(a, c, top - 0.38, top - 0.21, shadow);
      trim.wall(a, c, top - 0.21, top, light);
    }
    const faces = T.ShapeUtils.triangulateShape(
      g.map((a) => new T.Vector2(...a)),
      [],
    );
    for (let face of faces) roof.tri(...face.map((i) => [g[i][0], top, -g[i][1]]), roofColor);
  }
  walls.forEach((v,i)=>{
    const wall=v.emit(facade(i));
    if(wall)finishFacade(wall.material,i);
  });
  level.userData.groundWindows = facade(2);
  const plinth=trim.emit();
  if(plinth)finishFacade(plinth.material,2);
  roof.emit();
}
function stand(g, m, entries, shadow = true) {
  if (!entries.length) return;
  const o = new T.InstancedMesh(g, m, entries.length),
    t = new T.Object3D();
  for (let [i, [x, y, z, w, h, d, angle, color]] of entries.entries()) {
    t.position.set(x, y, z);
    t.rotation.y = angle;
    t.scale.set(w, h, d);
    t.updateMatrix();
    o.setMatrixAt(i, t.matrix);
    if (color) o.setColorAt(i, col(color));
  }
  o.frustumCulled = false;
  o.castShadow = shadow;
  o.receiveShadow = true;
  level.add(o);
  return o;
}
function leafTexture() {
  const c = canvas(256);
  for (let i = 0; i < 1850; i++) {
    const a = rand() * TAU,
      r = sqrt(rand()),
      x = 128 + cos(a) * r * (96 + sin(a * 7) * 14 + cos(a * 13) * 11),
      y = 128 + sin(a) * r * (99 + sin(a * 9) * 19);
    let l = clamp(25 + (1 - y / 256) * 58 + range(-22, 25), 12, 92);
    c.fillStyle = 'hsl('+(74+12*sin(a*8))+',31%,' + l + '%)';
    c.beginPath();
    const w=range(3,8),h=range(1.7,4.6);
    c.ellipse(x,y,w,h,a,0,TAU);
    c.fill();
    c.fillStyle='rgba(243,255,194,.23)';
    c.beginPath();
    c.ellipse(x,y,w*.84,.48,a,0,TAU);
    c.fill();
  }
  return texture(c);
}
function scenery() {
  let leaves = [],
    wood = [],
    metal = [],
    lamp = [],
    light = [],
    poles = [];
  const tree = (x, y) => {
    if (max(abs(x), abs(y)) > 495 || blocked(x, y, 0.23)) return;
    let { r, d } = roadAt(x, y);
    if (d < r.w / 2 + 0.24) return;
    let h = height(x, y),
      size = range(0.63, 1.24);
    wood.push([x, h + size * 2.15, -y, 0.3 * size, 4.7 * size, 0.3 * size, 0]);
    indexBlock({ x, y, x0: x, x1: x, y0: y, y1: y, radius: 0.14 * size });
    const tint = pick([0x739949, 0x87a744, 0x7e9f46, 0x619c52, 0xa6ad49]);
    for (let k = 0; k < 6; k++) {
      let a = k * 2.4,
        w = size * range(3.25, 5.25);
      for (let b = 0; b < 2; b++)
        leaves.push([
          x + sin(a) * size * 1.35,
          h + (4.2 + k * 0.48) * size,
          -y + cos(a) * size * 1.35,
          w,
          w * 1.1,
          1,
          a + (b * PI) / 2,
          tint,
        ]);
    }
  };
  for (let p of world.trees.slice(0, 740)) tree(...p);
  for (let r of roads) {
    if (r.len < 15 || r.type === 'service') continue;
    for (let j = 8; j < r.len - 4; j += 24) {
      let x = r.a[0] + sin(r.angle) * j,
        y = r.a[1] + cos(r.angle) * j;
      let side = rand() < 0.5 ? 1 : -1;
      if (rand() < 0.79)
        tree(x - cos(r.angle) * side * (r.w / 2 + 1.6), y + sin(r.angle) * side * (r.w / 2 + 1.6));
      x += cos(r.angle) * side * (r.w / 2 + 0.7);
      y -= sin(r.angle) * side * (r.w / 2 + 0.7);
      if (blocked(x, y) || roadAt(x, y).d < r.w / 2) continue;
      let h = height(x, y);
      metal.push([x, h + 2.7, -y, 0.102, 5.5, 0.102, 0]);
      metal.push([x, h + 0.33, -y, 0.19, 0.72, 0.19, 0]);
      lamp.push([x, h + 5.52, -y, 0.98, 0.15, 0.37, -r.angle]);
      light.push([x, h + 5.42, -y, 0.86, 0.06, 0.29, -r.angle]);
      const pole = {
        x,
        y,
        h,
        x0: x,
        x1: x,
        y0: y,
        y1: y,
        radius: 0.11,
        poleIndex: poles.length,
        key: [world.lat, world.lon, Math.round(x * 100), Math.round(y * 100)].join(':'),
      };
      poles.push(pole);
      indexBlock(pole);
    }
  }
  const lam = (c) => new T.MeshLambertMaterial({ color: col(c) });
  stand(new T.CylinderGeometry(0.34, 0.62, 1, 7), lam(0x604634), wood);
  const leaf = new T.MeshLambertMaterial({ map: leafTexture(), side: T.DoubleSide, alphaTest: 0.49 });
  const rng=prng(832);

  for(const {x,y} of level.userData.bushes){
    const tint=[0x83a957,0x67965a,0x96a956,0x75a269][floor(rng()*4)];
    for(let i=0;i<10;i++){
      const a=i*2.4,r=i<3?.36:1.04;
      const u=x+r*sin(a),v=y+r*cos(a),h=height(u,v);
      const size=(i<3?1.88:1.55)+rng()*.34;
      const edge=i<3?.28:.49;
      leaves.push([u+edge*sin(a),h+.43,-v-edge*cos(a),1.85,1.35,1,a,0x608143]);
      for(let j=0;j<3;j++)leaves.push([u,h+size*.34,-v,1.91,size,1,a+j*PI/3,tint]);
    }
  }

  stand(new T.PlaneGeometry(), leaf, leaves);
  level.userData.lighting = {
    poles,
    falling: [],
    shafts: stand(new T.CylinderGeometry(0.45, 0.5, 1, 7), lam(0x354047), metal),
    heads: stand(new T.BoxGeometry(), lam(0x26323a), lamp),
    bulbs: stand(new T.BoxGeometry(), new T.MeshBasicMaterial({ color: 0xffe6a3 }), light, false),
  };
}
