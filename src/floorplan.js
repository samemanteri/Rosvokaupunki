// The same metre dimensions drive exterior walls, interior surfaces, motion and minimap.
const homeRise = 3.1,
  stairCount = 18;
function houseLayout(plan) {
  const X = plan.w / 2 - 0.13,
    Y = plan.d / 2 - 0.13;
  return { X, Y, gate:plan.villa ? .14:0, balcony:deckWidth(plan)/2,depth:2.13, rail: -X + 1.86, lo: -Y + 1.76, hi: Y - 1.74, levels: plan.floors, upper: false };
}
const layoutNow = () => (room?.plan ? roomScene.userData.layout : null);
function onStairs(a = layoutNow()) {
  return a?.levels === 2 && player.x < a.rail && player.y > a.lo && player.y < a.hi;
}
function stairHeight(a, y) {
  return homeRise * clamp((y - a.lo) / (a.hi - a.lo), 0, 1);
}
function homeHeight(a, y) {
  if (a.levels === 1) return 0;
  if (player.x < a.rail && player.y >= -a.Y) return stairHeight(a, y);
  return a.upper ? homeRise : 0;
}
function homeFootHeight(a, y, heading) {
  // Sample the top of the tread beneath the toe and heel. Keep the sole horizontal.
  const t = (y + 0.138 * abs(cos(heading)) + 0.052 * abs(sin(heading)) - a.lo) / (a.hi - a.lo);
  if (t <= 0) return 0;
  return t >= 1 ? homeRise : (homeRise * (floor(t * stairCount) + 0.5)) / stairCount;
}
function homeStep() {
  const a = layoutNow();
  if (a?.levels !== 2 || player.y < -a.Y || player.x >= a.rail) return;
  if (player.y >= a.hi) a.upper = true;
  else if (player.y <= a.lo) a.upper = false;
}
function roomExitNear() {
  const a = layoutNow();
  return (!a || (!a.upper && !onStairs(a))) && hypot(player.x, player.y + (a ? a.Y : 4.4)) < 2.55;
}
function outsideHome(a,x,y,r){
  if(abs(x)>a.X-r||y>a.Y-r)return true;
  if(y>=-a.Y+r)return false;
  if(!a.upper||y< -a.Y-a.depth+r+.05||abs(x)>a.balcony-r-.05)return true;
  return y> -a.Y-.13-r && abs(x-a.gate)>.69-r;
}
function homeBlocked(a, x, y, r) {
  if (outsideHome(a,x,y,r)) return true;
  if(y < -a.Y) return false;
  if (a.levels > 1) {
    // Full-height open stairwell along the left wall. Only the two landings may cross the rail.
    if (abs(x - a.rail) < r + 0.055 && (a.upper ? y < a.hi + r : y > a.lo - r)) return true;
  }
  return furniture.some(
    (b) => b.upper === a.upper && abs(x - b.x) < b.w / 2 + r && abs(y - b.y) < b.d / 2 + r,
  );
}
function onBalcony(a=layoutNow()){
  return !!a?.upper && player.y < -a.Y-.15;
}
function atJumpRail(){
  const a=layoutNow();
  return onBalcony(a)&&room.shell&&!player.jumpY&&player.y<-a.Y-a.depth+.92;
}
function jumpFromDeck(){
  const a=layoutNow(),shell=room.shell,heading=room.angle;
  const h=shell.position.y+homeRise*(a.penthouse?3:1);
  const pos=V(player.x,0,a.Y+a.depth+.38).applyQuaternion(shell.quaternion).add(shell.position);
  const x=pos.x,y=-pos.z;
  if(inCustody()||blocked(x,y,.38)||cars.some(c=>intersectsCar(c,x,y)))return toast('Alapuolella on este. Siirry sivulle.');
  closeFinder();
  leaveRoom(false);
  Object.assign(player,{x,y,heading,jumpY:max(.1,h-height(x,y)),vy:3.6*Math.sqrt(infinityMove()),vx:sin(heading)*5*infinityMove(),vyPlanar:cos(heading)*5*infinityMove()});
  cam.yaw=heading;cam.reach=null;
  pose(player,0,0);updateCamera(0);
}
function homeCameraHit(a, x, y, h) {
  if(onBalcony(a)){
    if(y>=-a.Y-.15)return true;
    if(h<homeRise+.16)return true;
    if(-y<a.Y+a.depth && h>2*homeRise-.16)return true;
    const shell=room.shell;
    if(shell){
      const u=V(x,h,-y).applyQuaternion(shell.quaternion).add(shell.position);
      if(blocked(u.x,-u.z,.18)&&-y>a.Y+.45)return true;
    }
    return false;
  }
  if(outsideHome(a,x,y,.12))return true;
  if(a.upper&&abs(y+a.Y)<.26&&h>homeRise+2.28)return true;
  if (a.levels === 1) return false;
  if (x < a.rail && y >= -a.Y) {
    if (h < stairHeight(a, y) + 0.19) return true;
    if (player.x >= a.rail && !a.upper && y > a.lo && h < homeRise) return true;
    return false;
  }
  const eye = homeHeight(a, player.y) + 1.17 + player.jumpY * 0.62;
  return eye < homeRise ? h > homeRise - 0.31 : h < homeRise + 0.17;
}
function paintHomeMap(c, a) {
  const m = min(150 / a.X, 106 / (a.Y+a.depth));
  const upper = onStairs(a) ? player.y > (a.lo + a.hi) / 2 : a.upper;
  c.fillStyle = '#395669';
  c.fillRect(-a.X * m, -a.Y * m, 2 * a.X * m, 2 * a.Y * m);
  if(upper){
    c.fillStyle='#b98152';
    c.fillRect(-a.balcony*m,a.Y*m,2*a.balcony*m,a.depth*m);
    c.fillStyle='#92f6c6';
    c.fillRect((a.gate-.69)*m,(a.Y-.12)*m,1.38*m,.24*m);
  }
  c.fillStyle = '#1b3240';
  for (const b of furniture)
    if (b.upper === upper) c.fillRect((b.x - b.w / 2) * m, (-b.y - b.d / 2) * m, b.w * m, b.d * m);
  if (!upper) {
    c.fillStyle = '#92f6c6';
    c.fillRect(-0.73 * m, (a.Y - 0.22) * m, 1.46 * m, 0.27 * m);
  }
  if (a.levels === 2) {
    c.fillStyle = '#e2b569';
    c.fillRect(-a.X * m, -a.hi * m, (a.X + a.rail) * m, (a.hi - a.lo) * m);
    c.fillStyle = '#744b21';
    for (let i = 0; i < stairCount; i++)
      c.fillRect(-a.X * m, (-a.hi + (i * (a.hi - a.lo)) / stairCount) * m, (a.X + a.rail) * m, 1.5);
    c.fillStyle = 'white';
    c.font = 'bold 20px Segoe UI';
    c.fillText(room.plan.villa ? ((a.penthouse?3:1)+Number(upper))+' / 4' : upper ? '2 / 2' : '1 / 2', 292, 100);
  }
  if(room.plan.villa){
    c.fillStyle='#ffe18c';c.font='bold 21px Segoe UI';
    c.fillText('↕',2.28*m,(a.Y-.35)*m);
  }
  c.translate(player.x * m, -player.y * m);
}
function furnishPlan(door, box, hue) {
  const plan = door.plan,
    a = (roomScene.userData.layout = houseLayout(plan));
  a.penthouse = !!roomScene.userData.penthouse;
  const { X, Y, rail, lo, hi, levels } = a;
  // Bring the city into the home's local frame, leaving physics in room coordinates.
  if(door.shell){
    const shell=door.shell;
    shell.visible=false;
    level.visible=true;
    level.rotation.y=-shell.rotation.y;
    level.position.copy(shell.position).applyQuaternion(level.quaternion).negate();
    const low=a.penthouse?2*homeRise:0;
    level.position.y-=low;
    const exterior=houseModel(plan,shell.userData.base,{low,high:low+levels*homeRise});
    exterior.position.y=-low;
    exterior.name='home-exterior';
    roomScene.add(exterior);
    paintNear(shell.position.x,-shell.position.z);
    for(const c of cars){
      placeCar(c,0);
      c.g.visible=hypot(c.x-door.x,c.y-door.y)<230;
    }
    for(const p of peds){
      p.g.visible=hypot(p.x-door.x,p.y-door.y)<145;
      if(p.g.visible)pose(p,0,0);
    }
  }
  const white = 0xf5ebd6,
    timber = 0x9c6036,
    metal = 0x313d44,
    oat = 0xd4c0a3;
  for (let k = 0; k < levels; k++) {
    const up = k === 1,
      H = k * homeRise,
      side = levels === 2 ? rail : -X,
      center = (X + side) / 2,
      span = X - side;
    const piece = (x, y, z, w, h, d, color, solid = false, lit = false) => {
      const m = box(x, H + y, z, w, h, d, color, false, lit);
      if (solid) furniture.push({ x, y: z, w, d, upper: up });
      return m;
    };
    // Omit the slab above the stair opening. Ground level has a continuous floor.
    const left = up ? rail : -X;
    piece((X + left) / 2, -0.106, 0, X - left, 0.2, 2 * Y, timber);
    for (let i = 0; i < 32; i++)
      piece(
        (X + left) / 2,
        -0.013,
        Y - (i + 0.5) * ((2 * Y) / 32),
        X - left,
        0.026,
        (2 * Y) / 32 - 0.006,
        [0xb37f54, 0xc18a60, 0xb6835b, 0xbe8b63][i % 4],
      );
    if (up) piece((rail - X) / 2, -0.097, (hi + Y) / 2, X + rail, 0.194, Y - hi, 0xc18a60);
    const wide = plan.variant === 2 || plan.style === 7 || plan.villa;
    for(const sideWall of [false,true])for(const sign of [-1,1]){
      const front=!sideWall&&sign===-1;
      const length=sideWall?Y:X+.13;
      const paint=sideWall?0xeee7d9:front?0xe9ddc9:hue;
      const strip=(u,v,w,h,d,inset,color,lit=false)=>sideWall?
        piece(sign*(X-inset),v,u,d,h,w,color,false,lit):
        piece(u,v,sign*(Y-inset),w,h,d,color,false,lit);
      const holes=[];
      for(const s of [-1,1]){
        if(sideWall)holes.push([s*plan.d*.26,1.58,plan.d*.255,1.53]);
        else if(!front)holes.push([s*plan.w*.27,1.56,plan.w*.33,1.72]);
        else if(plan.villa&&s<0&&!up&&!a.penthouse)holes.push([-(X+2.18)/2,1.55,X-2.58,2.36]);
        else if(!plan.villa||s<0)holes.push([s*plan.w*.305,1.55,plan.w*(wide ? .315:.225),wide?2.36:1.55]);
        else holes.push([X-1.09,1.55,1.65,2.1]);
      }
      if(front&&up)holes.push([a.gate,1.2,1.48,2.4,true]);
      let start=-length;
      function wall(l,r,b,t){
        if(r-l>.001&&t-b>.001)strip((l+r)/2,(b+t)/2,r-l,t-b,.13,-.065,paint);
      }
      for(const [u,v,w,h,opening] of holes.sort((a,b)=>a[0]-b[0])){
        const l=u-w/2,r=u+w/2,b=v-h/2,t=v+h/2;
        wall(start,l,0,homeRise);wall(l,r,0,b);wall(l,r,t,homeRise);
        start=r;
        for(const x of [l,r])strip(x,v,.082,h+.08,.22,0,plan.trim);
        strip(u,t,w,.084,.22,0,plan.trim);
        if(opening){
          strip(u,.012,w,.024,.33,0,metal);
          strip(r-.06,1.04,.045,.34,.058,.134,0xd6af6b);
          continue;
        }
        strip(u,b,w,.084,.22,0,plan.trim);
        strip(u,b-.07,w+.22,.068,.32,.052,timber);
        const glass=strip(u,v,w,h,.014,-.038,0x93ccea,true);
        Object.assign(glass.material,{transparent:true,opacity:.115,depthWrite:false,side:T.FrontSide});
        glass.castShadow=false;
        glass.name='home-glass';
        const n=w>2.3?3:2;
        for(let i=1;i<n;i++)strip(l+w*i/n,v,.049,h,.128,.018,white);
        if(!wide)strip(u,v+h*.22,w,.048,.12,.021,white);
      }
      wall(start,length,0,homeRise);
    }
    if(up){
      const B=a.balcony,D=a.depth;
      piece(0,-.107,-Y-D/2,B*2,.18,D,timber);
      for(let j=0;j<14;j++)piece(0,-.009,-Y-(j+.5)*D/14,2*B,.018,D/14-.006,j%2?0xb98152:0xca9364);
      for(const s of [-1,1]){
        piece(s*B,1.1,-Y-D/2,.095,.07,D,metal);
        for(let j=1;j<=10;j++)piece(s*B,.54,-Y-D*j/10,.04,1.08,.04,metal);
      }
      piece(0,1.1,-Y-D,B*2+.09,.07,.095,metal);
      const count=Math.ceil(2*B/.17);
      for(let j=1;j<count;j++)piece(B*(2*j/count-1),.54,-Y-D,.036,1.08,.036,metal);
      for(const s of [-1,1]) {
        piece(s*.93,2.06,-Y-.19,.135,.38,.115,metal);
        piece(s*.93,2.06,-Y-.26,.098,.28,.05,0xffdb94,false,true);
      }
    }
    else {
      piece(0, 1.23, -Y + 0.07, 1.5, 2.46, 0.17, metal);
      piece(0, 1.17, -Y + 0.17, 1.25, 2.34, 0.1, timber);
      piece(0, 1.76, -Y + 0.23, 0.91, 0.72, 0.03, 0x92bece, false, true);
      piece(0.45, 1.04, -Y + 0.27, 0.22, 0.07, 0.07, 0xf2bc62);
      piece(0, 2.59, -Y + 0.15, 0.88, 0.093, 0.1, 0x80ffc9, false, true);
    }
    // Low-profile ceiling light and furniture, placed clear of the stair landings and front door.
    const lampZ = up ? -0.55 : 0.25;
    const ceiling = !up && levels === 2 ? homeRise - 0.206 : homeRise;
    piece(center, ceiling - 0.024, lampZ, 0.72, 0.052, 0.72, metal);
    piece(center, ceiling - 0.061, lampZ, 0.63, 0.026, 0.63, 0xffe6be, false, true);
    const bulb = new T.PointLight(0xffdbab, 1.46, 10);
    bulb.position.set(center, H + 2.25, -lampZ);
    roomScene.add(bulb);
    const rugW = min(4.5, span * 0.64);
    piece(center, 0.012, 0, rugW, 0.024, 3.42, hue);
    piece(center, 0.027, 0, rugW - 0.25, 0.009, 3.13, oat);
    for (let i = 0; i < 8; i++) piece(center, 0.033, -1.34 + 0.38 * i, rugW - 0.32, 0.006, 0.054, hue);
    if(plan.villa&&!up&&!a.penthouse)garagePassage(piece,false,Y);
    if(plan.villa) buildLift(piece,Y,(a.penthouse?3:1)+k);
    if(plan.villa) mansionDecor(piece,X,Y,up,a.penthouse);
    if(a.penthouse) continue;
    if (!up) {
      const z = Y - 1.52;
      piece(center, 0.39, z, 3.02, 0.58, 1.03, hue, true);
      piece(center, 0.89, z + 0.44, 3.02, 0.92, 0.26, hue);
      for (let s of [-1, 0, 1]) {
        piece(center + s * 0.92, 0.66, z - 0.05, 0.89, 0.23, 0.79, 0xd5c4a4);
        piece(center + s * 0.92, 1.01, z + 0.27, 0.88, 0.57, 0.23, 0xe5d4ba).rotation.x = 0.12;
      }
      for (let s of [-1, 1])
        piece(center + s * 1.14, 1, z - 0.025, 0.46, 0.48, 0.21, s === 1 ? plan.wall : 0xd7854b).rotation.z =
          s * 0.23;
      piece(center, 0.47, z - 1.59, 1.84, 0.12, 0.87, timber, true);
      piece(center + 0.28, 0.57, z - 1.57, 0.46, 0.074, 0.31, 0xcbdfd1);
      for (let s of [-1, 1])
        for (let t of [-1, 1]) piece(center + s * 0.75, 0.22, z - 1.59 + t * 0.32, 0.085, 0.45, 0.085, metal);
      if (levels === 1) {
        const deskX = -X + 1.5;
        piece(deskX, 0.84, -Y + 0.73, 2.1, 0.13, 0.86, timber, true);
        for (let s of [-1, 1]) piece(deskX + s * 0.89, 0.4, -Y + 0.73, 0.12, 0.8, 0.79, metal);
        addPC(piece, deskX, -Y + 0.54, 0.89, false, 1);
      }
      // Kitchen on the east wall.
      piece(X - 0.43, 0.456, -0.54, 0.79, 0.91, 4.14, 0x546861, true);
      piece(X - 0.46, 0.95, -0.54, 0.92, 0.092, 4.24, white);
      for (let i = 0; i < 5; i++) {
        piece(X - 0.84, 0.46, -2.14 + i * 0.8, 0.055, 0.75, 0.765, 0xbfc6b7);
        piece(X - 0.884, 0.69, -2.14 + i * 0.8, 0.056, 0.055, 0.32, metal);
      }
      piece(X - 0.5, 1.004, -1.63, 0.66, 0.025, 0.79, metal);
      piece(X - 0.5, 1.004, 0.62, 0.56, 0.037, 1.01, 0x758188);
      piece(X - 0.26, 1.2, 0.62, 0.053, 0.4, 0.053, metal);
      piece(X - 0.37, 1.39, 0.62, 0.27, 0.055, 0.055, metal);
    } else {
      const bedX = X - 1.8,
        z = Y - 1.75;
      piece(bedX, 0.36, z, 2.04, 0.47, 2.42, timber, true);
      piece(bedX, 0.68, z, 2, 0.29, 2.4, white);
      piece(bedX, 0.85, z - 0.4, 2.03, 0.22, 1.64, hue);
      piece(bedX, 0.95, z - 0.91, 2.08, 0.085, 0.44, 0xd89958);
      piece(bedX, 0.81, z + 1.21, 2.1, 1.52, 0.11, timber);
      for (let s of [-1, 1]) piece(bedX + s * 0.49, 0.93, z + 0.77, 0.91, 0.24, 0.63, white);
      const deskX = min(-1.48,rail+1.61);
      piece(deskX, 0.84, -Y + 0.73, min(2.28,2*(-deskX-.7)), 0.13, 0.86, timber, true);
      for (let s of [-1, 1]) piece(deskX + s * min(.97,-deskX-.8), 0.4, -Y + 0.73, 0.12, 0.8, 0.79, metal);
      addPC(piece, deskX, -Y + 0.54, 0.89, true, 1);
      piece(X - 0.49, 1.12, -Y + 0.66, 0.89, 2.24, 1.19, timber, true);
      for (let j = 0; j < 4; j++) piece(X - 0.95, 0.41 + j * 0.49, -Y + 0.66, 0.06, 0.43, 1.13, 0xe6d6bd);
    }
  }
  box(0, levels * homeRise + 0.08, 0, X * 2, 0.16, Y * 2, 0xf6ecdb);
  if (levels === 2) {
    const W = X + rail,
      dt = (hi - lo) / stairCount,
      dh = homeRise / stairCount;
    for (let i = 0; i < stairCount; i++) {
      const t = (i + 0.5) * dh,
        y = lo + (i + 0.5) * dt;
      box((rail - X) / 2, t / 2, y, W, t, dt + 0.002, timber);
      box((rail - X) / 2, t - 0.028, y - 0.018, W + 0.038, 0.056, dt + 0.048, 0xe4b67d);
      if (!(i % 2)) box(rail, t + 0.45, y, 0.05, 0.93, 0.05, metal);
    }
    box((rail - X) / 2, homeRise / 2 - 0.1, (hi + Y) / 2, W, homeRise - 0.2, Y - hi, timber);
    box(rail, homeRise / 2, (hi + Y) / 2, 0.09, homeRise, Y - hi, hue);
    box(rail, 0.92 + homeRise / 2, (hi + lo) / 2, 0.086, 0.084, hypot(hi - lo, homeRise), timber).rotation.x =
      atan2(homeRise, hi - lo);
    for (let y = -Y + 0.04; y < hi; y += 0.23) box(rail, homeRise + 0.5, y, 0.041, 1, 0.041, metal);
    box(rail, homeRise + 1, (hi - Y) / 2, 0.096, 0.085, hi + Y, timber);
  }
}

const liftNames=['Suuri sali','Striimaamo','Elokuvasali','Sviitti'];
function liftNear(){
  return room?.plan?.villa && !onStairs() && hypot(player.x-2.28,player.y+layoutNow().Y-.36)<1.86;
}
function buildLift(piece,Y,floor){
  const x=2.28,y=-Y;
  piece(x,1.34,y+.17,2.38,2.68,.34,0x152332,true);
  for(const s of [-1,1]){
    piece(x+s*1.11,1.31,y+.36,.10,2.62,.08,0xc79954);
    piece(x+s*.46,1.11,y+.36,.89,2.21,.055,0x758594);
    for(let i=0;i<5;i++)piece(x+s*(.1+.165*i),1.11,y+.395,.016,2.17,.01,0x99acb6);
    piece(x+s*.96,1.12,y+.404,.035,2.22,.018,0xffdb91,false,true);
  }
  piece(x,2.64,y+.38,2.38,.08,.08,0xdab16d);
  piece(x+1.28,1.19,y+.18,.22,.52,.11,0x172334);
  for(const h of [1.09,1.29])piece(x+1.28,h,y+.25,.10,.10,.05,0x6effcc,false,true).rotation.z=PI/4;
  const c=canvas(768,128);
  c.fillStyle='#102130';c.fillRect(0,0,768,128);
  c.textAlign='center';c.font='bold 86px Segoe UI';c.fillStyle='#a1ffda';
  c.fillText('↕  HISSI    '+floor+' / 4    F3',384,94);
  const sign=piece(x,2.43,y+.405,1.94,.33,.02,0xffffff,false,true);
  sign.material.map=texture(c);
}
function mansionLift() {
  if (!room?.plan?.villa || player.jumpY || onStairs() || finder.open || paused) return;
  const a=layoutNow(), current=(a.penthouse?3:1)+Number(a.upper);
  const panel=$('lift-panel');
  openMenu(false);
  $('guide').hidden=true;
  panel.hidden=false;
  panel.replaceChildren();
  ui(panel,'h1','Hissi · '+current+'. kerros');
  for(const f of [4,3,2,1]){
    const b=btn(panel,f+'  ·  '+liftNames[f-1]+(f===current?'  ·  Olet tässä':''),()=>{
      if(!paused||panel.hidden||f===current)return;
      const door=room;
      resume();
      roomScene.remove(player.group);
      disposeGroup(roomScene);
      interior(door,{storey:f,x:2.28,y:-a.Y+1.32,heading:PI});
      toast(f+'. kerros · '+liftNames[f-1]);
    },f===current);
    b.id='lift-'+f;
  }
  btn(panel,'Peru',resume);
}
function mansionDecor(piece,X,Y,up,high) {
  const brass=0xd9ac63, ink=0x202c38, cream=0xf6e8ce, oak=0x784633;
  for(const s of [-1,1]){
    piece(0,2.77,s*(Y-.24),X*2-.25,.07,.095,brass,false,true);
    piece(s*(X-.24),2.77,0,.095,.07,2*Y-.4,brass,false,true);
  }
  for(let i=0;i<9;i++){
    const a=TAU*i/9,h=.29+.18*(i%3);
    piece(.9+.69*cos(a),2.84-h/2,.7*sin(a),.024,h,.024,brass);
    piece(.9+.69*cos(a),2.84-h,.7*sin(a),.135,.19,.135,0xffdb94,false,true);
  }
  if(!high && !up){
    // Marble dining table and six upholstered chairs.
    piece(-2.25,.78,.85,1.22,.11,2.65,cream,true);
    piece(-2.25,.4,.85,.67,.8,1.82,brass);
    for(const s of [-1,1]) for(const y of [-.04,.85,1.74]){
      piece(-2.25+s*.87,.26,y,.46,.52,.52,ink,true);
      piece(-2.25+s*1.07,.72,y,.085,.67,.52,oak);
      piece(-2.25+s*.35,.855,y,.35,.035,.35,0xcac1ab);
    }
    piece(1,1.1,Y-.19,3.8,2.2,.27,ink,true);
    piece(1,1.6,Y-.35,3.42,.78,.08,0x26373c);
    const g=roomScene.userData;
    g.flames=[];
    g.hearth=new T.PointLight(0xff933b,1.7,4);
    g.hearth.position.set(1,1.45,-Y+1);
    roomScene.add(g.hearth);
    for(let i=0;i<19;i++){
      const h=.14+.26*abs(sin(i*3.7));
      g.flames.push(piece(-.45+.16*i,1.22+h/2,Y-.4,.13,h,.06,i%2?0xff822c:0xffcb65,false,true));
    }
    setFire(!homeStudio()?.fireOff);
  }
  if(high&&!up){
    // Large framed cinema screen with a backlit night skyline.
    piece(.9,1.62,Y-.26,5.75,2.56,.19,ink,true);
    piece(.9,1.62,Y-.37,5.49,2.31,.04,0x445583,false,true);
    piece(2.33,2.21,Y-.41,.56,.56,.03,0xffce88,false,true);
    for(let i=0;i<23;i++){
      const h=.4+abs(sin(i*2.7))*.83;
      piece(-1.72+i*.236,.48+h/2,Y-.45,.24,h,.08,ink);
      for(let j=0;j<3;j++)piece(-1.72+i*.236,.62+j*.11,Y-.5,.094,.035,.02,brass,false,true);
    }
    for(const x of [-2.32,4.12])piece(x,1,Y-.35,.4,2,.42,ink,true);
    for(const y of [-1.25,.5])for(const x of [-.64,.9,2.44]){
      piece(x,.32,y,1.24,.57,1.09,0x742f44,true);
      piece(x,.8,y-.46,1.24,.88,.18,0x963c51);
      for(const s of [-1,1]) piece(x+s*.59,.54,y,.15,.45,.98,ink);
    }
    for(let i=0;i<5;i++){
      piece(X-.34,.15+i*.48,0,.64,.065,5.4,oak,true);
      for(let j=0;j<24;j++)piece(X-.36,.36+i*.48,-2.5+j*.21,.41,.29+.08*sin(j),.17,[ink,brass,cream,0x45675a][(i+j)%4]);
    }
  }
  if(high&&up){
    // Master suite and private spa.
    piece(2.45,.32,1.85,3.18,.54,3.4,oak,true);
    piece(2.45,.7,1.85,3.14,.36,3.32,cream);
    piece(2.45,.93,1.36,3.2,.17,2.37,0x275360);
    piece(2.45,1.05,3.55,3.4,1.88,.18,ink);
    for(const s of [-1,1]){
      piece(2.45+s*.73,1,2.93,1.33,.27,.68,cream);
      piece(2.45+s*2,.4,3.1,.64,.8,.7,oak,true);
      piece(2.45+s*2,1.19,3.1,.075,.76,.075,brass);
      piece(2.45+s*2,1.58,3.1,.47,.41,.47,0xffdfa8,false,true);
    }
    piece(-1.81,.36,-1.3,3.04,.72,2.9,cream,true);
    for(const s of [-1,1]){
      piece(-1.81+s*1.43,.78,-1.3,.19,.15,2.94,brass);
      piece(-1.81,.78,-1.3+s*1.36,2.71,.15,.19,brass);
      piece(-1.81+s*.99,.69,.34,.64,1.38,.33,oak,true);
      piece(-1.81+s*.99,1.49,.34,.24,.25,.24,0xffe6be,false,true);
    }
    piece(-1.81,.735,-1.3,2.7,.04,2.56,0x45b6c3,false,true);
    for(let i=0;i<17;i++)piece(-1.81+1.1*cos(i*4),.768,-1.3+1.1*sin(i*3),.12,.025,.085,0xbbf2f1,false,true);
  }
}
