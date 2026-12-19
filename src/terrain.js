// x east, y north in metres. Renderer Z = -y. One surface for roads AND ground.
// Sample exactly the two rendered triangles of every four-metre square.
const N = 301,
  SPAN = 1200;
function height(x, y) {
  let a = clamp((x + 600) / 4, 0, 299.99999),
    b = clamp((y + 600) / 4, 0, 299.99999);
  let u = floor(a),
    v = floor(b),
    i = u + v * N;
  a -= u;
  b -= v;
  let h = groundGrid;
  return a >= b
    ? h[i] * (1 - a) + h[i + 1] * (a - b) + h[i + N + 1] * b
    : h[i] * (1 - b) + h[i + N] * (b - a) + h[i + N + 1] * a;
}
function sampleDEM(x, y) {
  let a = x / 20 + 30,
    b = y / 20 + 30,
    u = min(59, floor(a)),
    v = min(59, floor(b)),
    i = v * 61 + u,
    h = world.h;
  if (!h) return 8 * sin(x / 110 + world.lon) * cos(y / 126) + 4 * sin((x + y) / 88);
  return mix(mix(h[i], h[i + 1], a - u), mix(h[i + 61], h[i + 62], a - u), b - v) - h[1860];
}
function buildRelief() {
  groundGrid = new Float32Array(N * N);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      let x = i * 4 - 600,
        y = j * 4 - 600;
      groundGrid[i + j * N] = sampleDEM(x, y) * 0.82 + 0.45 * sin(x * 0.053) * cos(y * 0.044);
    }
  // smooth tile and elevation spikes, keep streets driveable
  for (let k = 0; k < 4; k++)
    for (let a = 0; a < N * N; a++) {
      const i = k % 2 ? a : N * N - 1 - a;
      for (let j of [i - N, i + N, i - 1, i + 1])
        if (j >= 0 && j < N * N && abs((i % N) - (j % N)) < 2)
          groundGrid[i] = clamp(groundGrid[i], groundGrid[j] - 0.62, groundGrid[j] + 0.62);
    }
}
function canvasLine(c, g, w, color) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  for (let [x, y] of g) c.lineTo(x, y);
  c.stroke();
}
function roadWidth(type) {
  return (
    {
      service: 4,
      pedestrian: 4.7,
      living_street: 5.2,
      residential: 6.7,
      primary: 9,
      secondary: 8,
      trunk: 10,
      motorway: 10,
    }[type] || 7.2
  );
}
function planStreets() {
  roads = [];
  edges = new Map();
  function add(a, b) {
    let k = a.join();
    if (!edges.has(k)) edges.set(k, []);
    edges.get(k).push(b);
  }
  for (const [type, name, g] of world.streets)
    for (let i = 1; i < g.length; i++) {
      const a = g[i - 1],
        b = g[i],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = hypot(dx, dy);
      if (len < 0.2 || len > 650 || max(...a.map(abs), ...b.map(abs)) > 590) continue;
      let r = {
        a,
        b,
        type,
        name,
        len,
        w: roadWidth(type),
        x: (a[0] + b[0]) / 2,
        y: (a[1] + b[1]) / 2,
        angle: atan2(dx, dy),
      };
      roads.push(r);
      if (type !== 'pedestrian') {
        add(a, b);
        add(b, a);
      }
    }
  if (!roads.length) throw Error('Ei kulkukelpoisia katuja');
}
// Poly Haven scans, reused by every city. Keep road paint and crossings on top.
const scannedGround = groundScans.map(url=>{
  const tex=new T.TextureLoader().load(url);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());
  return tex;
});
let minimap;
function mapPaint(c, res, mini, cx = 0, cy = 0, extent = 1200) {
  const s = res / extent;
  c.setTransform(s, 0, 0, -s, res / 2 - cx * s, res / 2 + cy * s);
  c.fillStyle = mini ? '#182a31' : '#748353';
  c.fillRect(-600, -600, 1200, 1200);
  if (!mini) {
    for (let i = 0; i < 5800; i++) {
      let x = range(-560, 560),
        y = range(-560, 560);
      c.fillStyle = pick(['#91a06a66', '#93905355', '#857f6933']);
      c.beginPath();
      c.arc(x, y, range(1, 13), 0, TAU);
      c.fill();
    }
    for (const [, , g] of world.houses) canvasLine(c, g, 12, '#999389');
  }
  if (!mini && level.userData.parks) paintParks(c, cx, cy, extent);
  for (const g of world.water) {
    c.fillStyle = mini ? '#23617a' : '#58899a';
    c.beginPath();
    for (let [x, y] of g) c.lineTo(x, y);
    c.fill();
  }
  c.lineJoin = 'round';
  c.lineCap = 'round';
  if (!mini)
    for (const [type, , g] of world.streets) {
      let w = roadWidth(type);
      canvasLine(c, g, w + 5.1, '#85827a');
      canvasLine(c, g, w + 4.8, '#bcb8ae');
      c.lineCap = 'butt';
      c.setLineDash([0.055, 1.3]);
      canvasLine(c, g, w + 4.7, '#8e8d88');
      c.setLineDash([]);
      c.lineCap = 'round';
      canvasLine(c, g, w + 0.7, '#dbd5c6');
      canvasLine(c, g, w + 0.24, '#484a4b');
    }
  for (const [type, , g] of world.streets)
    canvasLine(c, g, roadWidth(type), mini ? '#768c93' : type === 'pedestrian' ? '#ad9f8c' : '#45464b');
  c.lineCap = 'butt';
  if (!mini)
    for (const r of roads) {
      const { a, b, w, len, angle } = r;
      if (len < 7 || w < 5.5) continue;
      c.save();
      c.translate(...a);
      c.rotate(-angle);
      let v = len / 2;
      if (len > 18) {
        c.fillStyle = '#35383c';
        c.beginPath();
        c.arc(-w * 0.26, v, 0.36, 0, TAU);
        c.fill();
        c.strokeStyle = '#72716d';
        c.lineWidth = 0.035;
        c.stroke();
        for (let j = -0.23; j < 0.25; j += 0.083)
          canvasLine(
            c,
            [
              [j - w * 0.26, v - 0.22],
              [j - w * 0.26, v + 0.22],
            ],
            0.03,
            '#545555',
          );
      }
      c.strokeStyle = '#00000015';
      for (let x of [-2.4, -0.9, 0.9, 2.4])
        canvasLine(
          c,
          [
            [x, 0],
            [x, len],
          ],
          0.43,
          '#0000000e',
        );
      if (len > 13) {
        c.setLineDash([3.5, 4]);
        canvasLine(
          c,
          [
            [0, 3],
            [0, len - 3],
          ],
          0.153,
          '#ede7d6',
        );
        c.setLineDash([]);
        for (let k of [-1, 1])
          canvasLine(
            c,
            [
              [k * (w / 2 - 0.38), 2],
              [k * (w / 2 - 0.38), len - 2],
            ],
            0.13,
            '#ebe3cfb0',
          );
        if (len > 24 && rand() < 0.38) {
          c.fillStyle = '#efeadd';
          for (let x = -w / 2 + 0.5; x < w / 2 - 0.5; x += 0.95) c.fillRect(x, 5, 0.53, 2.8);
        }
      }
      c.restore();
    }
  for (let b of buildings) {
    const g = b.g;
    c.beginPath();
    for (let p of g) c.lineTo(...p);
    c.closePath();
    if (mini) {
      c.fillStyle = '#394e55';
      c.fill();
    } else {
      c.strokeStyle = '#251c152a';
      for (let w of [3, 0.9, 0.45]) {
        c.lineWidth = w;
        c.stroke();
      }
    }
  }
}
let paintNear;
// Half-metre cells. Roads cut dry corridors through the same mask used by the shader.
function shoreMask(){
 const n=2400,c=canvas(n);
 c.setTransform(2,0,0,-2,n/2,n/2);
 c.fillStyle='#fff';
 for(const ring of world.water){
   c.beginPath();
   for(const [x,y] of ring)c.lineTo(x,y);
   c.fill('evenodd');
 }
 c.lineCap=c.lineJoin='round';
 for(const [type,,g] of world.streets)canvasLine(c,g,roadWidth(type)+4.8,'#000');
 const pixels=c.getImageData(0,0,n,n),a=pixels.data,d=new Uint8Array(n*n);
 for(let i=0;i<d.length;i++)d[i]=a[4*i]>127?9:0;
 for(let i=n+1;i<d.length;i++)if(d[i])d[i]=min(d[i],1+d[i-1],1+d[i-n]);
 for(let i=d.length-n-2;i>=0;i--)if(d[i])d[i]=min(d[i],1+d[i+1],1+d[i+n]);
 for(let i=0;i<d.length;i++){
   a[4*i]=min(255,32*d[i]);a[4*i+3]=255;
 }
 c.putImageData(pixels,0,0);
 level.userData.depth=d;
 const tex=texture(c);tex.encoding=T.LinearEncoding;
 return tex;
}
function lakeDepth(x,y){
 const d=level?.userData.depth;
 if(!d||abs(x)>598||abs(y)>598)return 0;
 const u=1199.5+2*x,v=1199.5-2*y,i=floor(u)+2400*floor(v),t=u-floor(u);
 const cells=mix(mix(d[i],d[i+1],t),mix(d[i+2400],d[i+2401],t),v-floor(v));
 return min(1.19,cells*.19);
}
// Reuse a moving grid of grass patches. Sample the painted terrain so pavement stays clear.
function meadowTiles(ctx,center){
  const tiles=new Map(),material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const breeze={value:0},viewer={value:new T.Vector2()};
  material.onBeforeCompile=s=>{
    s.uniforms.breeze=breeze;s.uniforms.viewer=viewer;
    s.vertexShader='uniform float breeze;uniform vec2 viewer;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float tip=uv.y;
      float fade=1.-smoothstep(10.,17.,distance(position.xz,viewer));
      transformed.y-=tip*(1.-fade);
      transformed.x+=tip*.27*sin(position.x*.83+position.z*.48+breeze*1.7);
    `);
  };
  let last='';
  return (x,y)=>{
    breeze.value=clock;viewer.value.set(x,-y);
    const a=floor(x/8),b=floor(y/8),key=a+','+b;
    if(last===key)return;
    last=key;
    for(const [id,t] of tiles)if(abs(t.i-a)>2||abs(t.j-b)>2){
      if(t.o){level.remove(t.o);t.o.geometry.dispose()}
      tiles.delete(id);
    }
    for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){
      const id=i+','+j;
      if(tiles.has(id))continue;
      const tile={i,j};tiles.set(id,tile);
      const rng=prng(4747+i*73856093+j*19349663),scale=2048/168;
      const l=floor(1024+(8*i-center.x)*scale),top=floor(1024-(8*j+8-center.y)*scale);
      const pixels=ctx.getImageData(l,top,100,100).data;
      const pos=[],colors=[],uv=[];
      for(let n=0;n<850;n++){
        const u=rng()*8,v=rng()*8,idx=4*(floor(u*scale)+100*floor((8-v)*scale));
        if(pixels[idx+1]<pixels[idx]+7||pixels[idx+1]<pixels[idx+2]+24)continue;
        const X=i*8+u,Y=j*8+v,H=height(X,Y)-.012;
        const size=.065+rng()*.13+.034*sin(X*2+sin(Y)),tone=.72+rng()*.52;
        for(let k=0;k<4;k++){
          const angle=rng()*TAU,dx=cos(angle),dy=sin(angle),h=size*(.55+rng()*.65);
          pos.push(X-.015*dy,H,-Y-.015*dx,X+.015*dy,H,-Y+.015*dx,X+dx*h*.55,H+h,-Y-dy*h*.55);
          colors.push(.052,.093,.019,.066,.115,.025,.32*tone,.46*tone,.105*tone);
          uv.push(0,0,1,0,.5,h);
        }
      }
      if(!pos.length)continue;
      const geo=new T.BufferGeometry();
      for(const [name,data,size] of [['position',pos,3],['color',colors,3],['uv',uv,2]])
        geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
      geo.computeVertexNormals();
      tile.o=new T.Mesh(geo,material);tile.o.name='meadow';tile.o.receiveShadow=true;level.add(tile.o);
    }
  };
}
function surface() {
  const shore=shoreMask(),wave=level.userData.wave=new T.Vector4();
  const ctx = canvas(2048);
  const saved = rand;
  rand = prng(351);
  mapPaint(ctx, 2048, false);
  rand = saved;
  minimap = canvas(1536);
  mapPaint(minimap, 1536, true);
  const detail = canvas(512),
    img = detail.createImageData(512, 512);
  for (let i = 0; i < img.data.length; i += 4) {
    let v = clamp(128 + range(-28, 28) + range(-23, 23) + (rand() < 0.012 ? -58 : 0), 0, 255);
    img.data.set([v, v, v, 255], i);
  }
  detail.putImageData(img, 0, 0);
  for (let i = 0; i < 22; i++) {
    let x = rand() * 512,
      y = rand() * 512;
    let line = [[x, y]];
    for (let k = 0; k < 11; k++) line.push([(x += range(-3, 6)), (y += range(-1, 6))]);
    canvasLine(detail, line, 0.6, '#28242160');
  }
  // Independent detail channels for stone, blades and patchy growth. No world RNG changes.
  const blades = canvas(512), patches = canvas(512), seed = prng(8109);
  for(const layer of [blades, patches]){
    layer.fillStyle='#808080';
    layer.fillRect(0,0,512,512);
    const fine=layer===blades;
    for(let i=0;i<(fine?19000:650);i++){
      const x=seed()*512,y=seed()*512;
      layer.fillStyle=seed()<.5?'rgba(26,26,26,.48)':'rgba(242,242,242,.5)';
      const w=fine? .6+seed() : 3+seed()*15;
      const h=fine? 2+seed()*6 : w*1.35;
      const angle=seed()*3.14;
      layer.beginPath();
      for(const dx of (x<40?[0,512]:x>472?[0,-512]:[0])){
        for(const dy of (y<40?[0,512]:y>472?[0,-512]:[0])){
          layer.moveTo(x+dx,y+dy);
          layer.ellipse(x+dx,y+dy,w,h,angle,0,TAU);
        }
      }
      layer.fill();
    }
  }
  const pixels=detail.getImageData(0,0,512,512);
  for(const [offset,layer] of [[1,blades],[2,patches]]){
    const src=layer.getImageData(0,0,512,512).data;
    for(let i=0;i<src.length;i+=4)pixels.data[i+offset]=src[i];
  }
  detail.putImageData(pixels,0,0);
  const tex = texture(detail, true);
  tex.encoding = T.LinearEncoding;
  const m = new T.MeshPhongMaterial({ map: texture(ctx), specular: 0x040505, shininess: 15 });
  m.userData.detail = tex;
  m.userData.shore=shore;
  const hi = canvas(2048),
    center = new T.Vector2(10000, 10000),
    near = texture(hi);
  m.userData.near = near;
  const grass=meadowTiles(hi,center);
  paintNear = (x, y) => {
    if (max(abs(x - center.x), abs(y - center.y)) < 43) return grass(x,y);
    center.set(Math.round(x / 40) * 40, Math.round(y / 40) * 40);
    const rng = rand;
    rand = prng(351);
    mapPaint(hi, 2048, false, center.x, center.y, 168);
    rand = rng;
    near.needsUpdate = true;
    grass(x,y);
  };
  m.onBeforeCompile = (s) => {
    s.uniforms.lampSpots=lampSpots;
    s.uniforms.climate=streetLight;
    s.uniforms.sunVector=sky.material.uniforms.sunDir;
    s.uniforms.shore={value:shore};
    s.uniforms.wave={value:wave};
    s.uniforms.scans={value:scannedGround.slice(0,4)};
    s.uniforms.grit = { value: tex };
    s.uniforms.sharp = { value: near };
    s.uniforms.origin = { value: center };
    s.fragmentShader =
      'uniform vec3 lampSpots[8];uniform vec3 climate;uniform vec3 sunVector;uniform sampler2D shore;uniform vec4 wave;uniform sampler2D scans[4];uniform sampler2D grit;uniform sampler2D sharp;uniform vec2 origin;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
 vec2 uvN=((vUv-.5)*1200.-origin)/168.;
 vec3 nearColor=mapTexelToLinear(texture2D(sharp,uvN+.5)).rgb;
 diffuseColor.rgb=mix(nearColor,diffuseColor.rgb,smoothstep(.415,.499,max(abs(uvN.x),abs(uvN.y))));
 vec2 t=vUv*210.;
 vec3 grain=texture2D(grit,t).rgb-.5;
 vec3 wear=texture2D(grit,mat2(.8,.6,-.6,.8)*t*.31).rgb-.5;
 float patches=texture2D(grit,t*.086).b-.5;
 vec3 base=diffuseColor.rgb;
 float lawn=smoothstep(.002,.035,base.g-base.r)*smoothstep(.02,.07,base.g-base.b);
 float tar=1.-smoothstep(.08,.18,base.g);
 float variation=.42*grain.b+.54*wear.b+.68*patches;
 vec3 grassTint=mix(vec3(.64,.77,.57),vec3(1.37,1.19,.95),clamp(.42+variation,0.,1.));
 vec3 paving=vec3(1.+grain.r*1.64+wear.r*.94+variation*(.10+.23*tar));
 vec3 meadow=grassTint*max(.35,1.+grain.g*1.04+wear.g*.29);
 vec2 groundUV=vUv*1200.;
 vec3 turf=texture2D(scans[0],groundUV/6.4).rgb;
 vec3 leaves=texture2D(scans[1],groundUV/4.5).rgb;
 vec3 asphalt=texture2D(scans[2],groundUV/5.).rgb;
 vec2 rotated=mat2(.8,.6,-.6,.8)*groundUV;
 vec3 repairs=texture2D(scans[2],rotated/7.9+wear.rg*.021).rgb;
 asphalt=mix(asphalt,repairs,.76*smoothstep(-.19,.16,patches+.43*wear.r));
 float aggregate=texture2D(grit,groundUV*1.6).r-.5;
 asphalt*=1.+aggregate*.58;
 float sidewalk=(1.-tar)*(1.-lawn)*smoothstep(.15,.38,base.r);
 paving*=1.+sidewalk*(wear.g*.53+grain.b*.6-.13);
 vec3 gravel=texture2D(scans[3],groundUV/3.8).rgb;
 turf=mix(turf,texture2D(scans[0],mat2(.8,.6,-.6,.8)*groundUV/3.27).rgb,.32);
 vec3 greens=mix(turf*vec3(1.02,1.22,.96),leaves*vec3(.69,.86,.61),.38+.28*patches);
 vec3 road=mix(base*paving,asphalt*asphalt*.53*(1.+variation*.16),tar*.81);
 float dirt=smoothstep(.055,.19,base.r-base.b)*smoothstep(.085,.18,base.r)*(1.-lawn);
 road=mix(road,base*gravel*vec3(1.97,2.52,3.2),dirt*.92);
 diffuseColor.rgb=mix(road,greens*greens*meadow*.94,lawn);
 float waterFilm=climate.y*tar*(1.-lawn);
 float puddle=smoothstep(.018,.19,patches*.73+wear.r*.39+grain.b*.19);
 vec3 toEye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
 vec3 roadNormal=normalize(vec3(grain.r*.09,1.,wear.b*.08));
 float grazing=pow(1.-clamp(dot(toEye,roadNormal),0.,1.),3.);
 float sunGlint=pow(max(0.,dot(reflect(-toEye,roadNormal),sunVector)),36.);
 diffuseColor.rgb*=1.-waterFilm*(.33+.21*puddle);
 totalEmissiveRadiance+=vec3(.39,.55,.72)*waterFilm*(.13+.87*puddle)*(.014+.35*grazing)*(.12+.88*climate.x);
 totalEmissiveRadiance+=vec3(1.,.79,.51)*sunGlint*tar*(.024+.12*waterFilm)*climate.x;
 if(climate.x<.85||climate.y>.5){
   vec2 streetPos=groundUV-600.;
   float lightPool=0.;
   for(int i=0;i<8;i++){
     vec2 offset=streetPos-lampSpots[i].xy;
     float fall=max(0.,1.-dot(offset,offset)/92.);
     lightPool+=lampSpots[i].z*fall*fall;
   }
   totalEmissiveRadiance+=vec3(1.,.63,.285)*lightPool*(.022+diffuseColor.rgb*.61+waterFilm*puddle*.11);
 }
 float depth=texture2D(shore,vUv).r;
 if(depth>0.){
   vec2 pos=groundUV-600.;
   float time=wave.z;
   float ring=distance(pos,wave.xy);
   float ripples=sin(pos.y*5.+sin(pos.x*3.+time)+time*1.6)+sin(pos.x*2.-pos.y*7.+time);
   float wake=wave.w*exp(-ring*.88)*sin(ring*14.-time*6.);
   vec3 lake=mix(vec3(.09,.43,.42),vec3(.012,.13,.22),depth);
   lake+=vec3(.38,.57,.65)*(.12+.07*ripples+.35*wake+.58*smoothstep(1.81,2.,ripples));
   diffuseColor.rgb=mix(diffuseColor.rgb,lake,smoothstep(.0,.13,depth));
 }`,
      );
  };
  const g = new T.PlaneGeometry(1200, 1200, 300, 300);
  g.rotateX(-PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), -p.getZ(i)));
  // PlaneGeometry connects SW to NE.
  g.computeVertexNormals();
  let floorMesh = mesh(g, m, level, false);
  floorMesh.name = 'terrain';
}
