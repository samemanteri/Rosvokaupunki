'use strict';
const T = THREE,
  $ = (id) => document.getElementById(id);
const { sin, cos, atan2, abs, min, max, hypot, sqrt, PI, floor } = Math,
  TAU = PI * 2;
const clamp = (x, a, b) => max(a, min(x, b)),
  mix = (a, b, t) => a + (b - a) * t,
  damp = (k, dt) => 1 - Math.exp(-k * dt);
const turn = (a, b, t) => a + atan2(sin(b - a), cos(b - a)) * t;
const V = (...a) => new T.Vector3(...a),
  col = (x) => new T.Color(x).convertSRGBToLinear(),
  dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
function prng(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
let rand = prng(71);
const pick = (a) => a[floor(rand() * a.length)],
  range = (a, b) => mix(a, b, rand());
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(60, innerWidth / innerHeight, 0.055, 990);
const renderer = new T.WebGLRenderer({
  canvas: $('c'),
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputEncoding = T.sRGBEncoding;
let qualityScale = 1;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(min(2, qualityScale * min(1.5, devicePixelRatio, 1900 / innerWidth)));
  renderer.setSize(innerWidth, innerHeight);
}
resize();
addEventListener('resize', resize);
const sun = new T.DirectionalLight(0xffdeb1, 1.52);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -43, right: 43, top: 43, bottom: -43, near: 1, far: 220 });
sun.shadow.bias = -0.0002;
sun.shadow.normalBias = 0.035;
const ambient = new T.HemisphereLight(0xb0ccf7, 0xc1ac99, 1.02);
scene.add(sun, sun.target, ambient);
scene.fog = new T.FogExp2(0xe1d6c6, 0.0042);
const sky = new T.Mesh(
  new T.SphereGeometry(800, 40, 26),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader:
      'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    uniforms: {
      sunDir: { value: V(-0.65, 0.65, 0.4) },
      day: { value: 1 },
      redSky: { value: 0 },
      overcast: { value: 0 },
      cloudtime: { value: 0 },
    },
    fragmentShader: `varying vec3 p;
 uniform vec3 sunDir;uniform float day,redSky,overcast,cloudtime;
 float hash(vec2 x){return fract(sin(dot(mod(x,1000.),vec2(12.99,78.23)))*4375.5);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec3 v=normalize(p);float y=max(.001,v.y);vec2 q=v.xz/(y+.04)*1.8;
 q.x+=cloudtime;float n=noise(q)*.53+noise(2.2*q)*.27+noise(5.*q)*.12+noise(13.*q)*.08;
 vec3 c=mix(vec3(.94,.88,.77),vec3(.21,.49,.76),pow(smoothstep(-.02,.68,y),.51));
 c=mix(c,vec3(1.,.96,.89),smoothstep(.48,.73,n)*smoothstep(0.,.21,y)*.86);
 float a=max(0.,dot(v,sunDir));
 vec2 stars=v.xz/(v.y+1.2)*380.;
 float light=step(.992,hash(floor(stars)))*(1.-smoothstep(.06,.32,length(fract(stars)-.5)));
 vec3 dark=mix(vec3(.12,.17,.26),vec3(.012,.025,.089),sqrt(y))+vec3(light*.78*smoothstep(.04,.26,y));
 c=mix(dark,c,day);
 c=mix(c,vec3(1.,.39,.17),redSky*(1.-smoothstep(0.,.59,y))*.73);
 c+=vec3(1.,.65,.32)*(.35*pow(a,9.)+.52*pow(a,120.)+1.4*pow(a,2600.))*day;
 c=mix(c,vec3(.56,.64,.71)*(.25+.75*day),overcast*.87);
 gl_FragColor=vec4(c,1.);}`,
  }),
);
scene.add(sky);
let level,
  world,
  buildings = [],
  roads = [],
  cars = [],
  peds = [],
  start,
  clock = 0,
  ready = false,
  paused = false;
let groundGrid,
  grid = new Map(),
  edges = new Map(),
  blocks = [],
  actors = [],
  cooldowns = {},
  simSeed;
const keys = {},
  player = {
    x: 0,
    y: 0,
    jumpY: 0,
    vy: 0,
    vx: 0,
    vyPlanar: 0,
    heading: 0,
    phase: 0,
    wanted: 0,
    money: 150,
    inCar: null,
    robbing: null,
  };
const cam = { yaw: 0, orbit: 0, dist: 5.25, pitch: 0.208 };
function canvas(w, h = w) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d');
}
function texture(ctx, repeat = false) {
  const tex = new T.CanvasTexture(ctx.canvas);
  tex.encoding = T.sRGBEncoding;
  if (repeat) tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}
function mesh(g, m, parent = level, cast = true) {
  let o = new T.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}
let timer;
function toast(text, ms = 2400) {
  clearTimeout(timer);
  $('toast').hidden = false;
  $('toast').textContent = text;
  timer = setTimeout(() => ($('toast').hidden = true), ms);
}
const GLB = {},
  loader = new T.GLTFLoader();
function loadModel(key) {
  return new Promise((ok, fail) =>
    loader.parse(
      Uint8Array.from(atob(ASSETS[key]), (s) => s.charCodeAt(0)).buffer,
      '',
      (g) => {
        GLB[key] = g.scene;
        ok();
      },
      fail,
    ),
  );
}
const toRad = PI / 180;
function inside(g, x, y) {
  let hit = false;
  for (let i = 0, j = g.length - 1; i < g.length; j = i++) {
    const [a, b] = g[i],
      [c, d] = g[j];
    if (b > y != d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
}
function segment(x, y, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return hypot(x - a[0] - dx * t, y - a[1] - dy * t);
}
function boundary(b, x, y) {
  let d = Infinity,
    g = b.g;
  for (let i = 0; i < g.length; i++) d = min(d, segment(x, y, g[i], g[(i + 1) % g.length]));
  return d;
}
function indexBlock(b) {
  for (let i = floor((b.x0 - 7) / 25); i <= floor((b.x1 + 7) / 25); i++)
    for (let j = floor((b.y0 - 7) / 25); j <= floor((b.y1 + 7) / 25); j++) {
      let k = i * 10000 + j;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(b);
    }
}
function nearby(x, y) {
  return grid.get(floor(x / 25) * 10000 + floor(y / 25)) || [];
}
function blocked(x, y, r = 0.34) {
  if (max(abs(x), abs(y)) > 502) return true;
  for (const b of nearby(x, y)) {
    if (b.broken) continue;
    if (x < b.x0 - r || x > b.x1 + r || y < b.y0 - r || y > b.y1 + r) continue;
    if (b.radius ? hypot(x - b.x, y - b.y) < b.radius + r : inside(b.g, x, y) || boundary(b, x, y) < r)
      return true;
  }
  return false;
}
function nearestBuilding(maxD = 3.1) {
  let best;
  for (const b of nearby(player.x, player.y)) {
    if (!b.levels) continue;
    const d = boundary(b, player.x, player.y);
    if (d < maxD) {
      maxD = d;
      best = b;
    }
  }
  return best;
}
function roadAt(x, y) {
  let best,
    d = Infinity;
  for (let r of roads) {
    if (abs(r.x - x) > r.len * 0.5 + d || abs(r.y - y) > r.len * 0.5 + d) continue;
    let t = segment(x, y, r.a, r.b);
    if (t < d) {
      best = r;
      d = t;
    }
  }
  return { r: best, d };
}
