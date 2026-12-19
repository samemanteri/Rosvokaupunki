// Rooms are private local spaces. The street scene stays paused outside.
let room = null,
  roomScene,
  doors = [],
  furniture = [],
  exitSpot = null;
function floorY(x, y) {
  if(room?.bunker&&y< -24)return rampHeight(y);
  if (room?.plan) return homeHeight(layoutNow(), y);
  return room ? -poolDepth(x, y) : height(x, y);
}
function entrance() {
  let best,range=Infinity;
  for(const list of [doors,level.userData.shops||[]])for(const d of list){
    const dx=d.x-player.x,dy=d.y-player.y;
    if(abs(dx)>2.7||abs(dy)>2.7)continue;
    const distance=dx*dx+dy*dy;
    if(distance<range&&inFront(d,2.7)){best=d;range=distance}
  }
  return best;
}
function findDoors() {
  doors = [];
  const trim = [],
    wood = [],
    windowLight = [],
    frames = [],
    handles = [];
  for (const b of buildings) {
    const g = b.g;
    let best = null;
    for (let i = 0; i < g.length; i++) {
      const a = g[i],
        c = g[(i + 1) % g.length],
        dx = c[0] - a[0],
        dy = c[1] - a[1],
        l = hypot(dx, dy);
      if (l < 5) continue;
      for (let sign of [1, -1]) {
        let nx = (sign * dy) / l,
          ny = (-sign * dx) / l,
          x = (a[0] + c[0]) / 2,
          y = (a[1] + c[1]) / 2;
        if (blocked(x + nx * 1.35, y + ny * 1.35, 0.55) || blocked(x + nx * 0.5, y + ny * 0.5, 0.25))
          continue;
        const { r, d } = roadAt(x, y);
        if (d > 22 || d < r.w / 2 + 0.5 || (best && best.d <= d)) continue;
        best = {
          edge: i,
          x: x + nx * 1.35,
          y: y + ny * 1.35,
          nx,
          ny,
          b,
          d,
          name: r.name || world.name,
          angle: atan2(nx, ny),
        };
      }
    }
    if (!best) continue;
    const { x, y, nx, ny, angle } = best;
    let u = x - nx * 1.2,
      v = y - ny * 1.2,
      h = height(u, v);
    doors.push(best);
    trim.push([u, h + 1.26, -v, 1.95, 2.7, 0.24, -angle]);
    wood.push([u + nx * 0.13, h + 1.16, -v - ny * 0.13, 1.55, 2.43, 0.12, -angle]);
    trim.push([u + nx * 0.48, h + 2.64, -v - ny * 0.48, 2.5, 0.14, 1.24, -angle]);
    windowLight.push([u + nx * 0.21, h + 1.63, -v - ny * 0.21, 1.21, 0.96, 0.06, -angle]);
    for (let s of [-1, 0, 1])
      frames.push([
        u + nx * 0.25 + ny * 0.61 * s,
        h + 1.63,
        -v - ny * 0.25 + nx * 0.61 * s,
        0.056,
        1.03,
        0.047,
        -angle,
      ]);
    for (let y0 of [1.14, 1.8, 2.1])
      frames.push([u + nx * 0.25, h + y0, -v - ny * 0.25, 1.26, 0.05, 0.05, -angle]);
    frames.push([u + nx * 0.223, h + 0.54, -v - ny * 0.223, 1.22, 0.81, 0.05, -angle]);
    handles.push([
      u + nx * 0.295 + ny * 0.54,
      h + 1.03,
      -v - ny * 0.295 + nx * 0.54,
      0.043,
      0.37,
      0.056,
      -angle,
    ]);
    handles.push([u + nx * 0.151, h + 0.1, -v - ny * 0.151, 1.52, 0.15, 0.145, -angle]);
    windowLight.push([u + nx * 0.5, h + 2.55, -v - ny * 0.5, 1.87, 0.04, 0.48, -angle]);
  }
  stand(new T.BoxGeometry(), new T.MeshLambertMaterial({ color: col(0x263e40) }), trim);
  stand(new T.BoxGeometry(), new T.MeshLambertMaterial({ color: col(0x482d1e) }), frames);
  stand(new T.BoxGeometry(), new T.MeshPhongMaterial({ color: col(0xd4b478) }), handles);
  stand(new T.BoxGeometry(), new T.MeshLambertMaterial({ color: col(0x835036) }), wood);
  stand(new T.BoxGeometry(), new T.MeshBasicMaterial({ color: 0xffa53a }), windowLight);
}
function roomBlocked(x, y, r = 0.34) {
  if(room?.lower&&y< -23.85+r)return true;
  if(room?.bunker&&abs(y-12)<r+.06&&abs(x-19)<2.1&&abs(x-19)+r>1.92*(roomScene.userData.lift?.open||0))return true;
  if(room?.bunker&&y< -23.85+r)return rampBlocked(x,y,r);
  if(room?.garage&&!room.bunker&&room.bay.deed.dig===3&&y>4.45-r&&y<4.6&&abs(x+3)<1.76-r)return false;
  if (room?.plan) return homeBlocked(layoutNow(), x, y, r);
  return (
    abs(x) > (room?.bunker?31.9:4.95) - r ||
    abs(y) > (room?.bunker?23.9:4.45) - r ||
    furniture.some((b) => abs(x - b.x) < b.w / 2 + r && abs(y - b.y) < b.d / 2 + r)
  );
}
function interior(door, saved) {
  closeFinder();
  if (guide?.target === door) guide = null;
  room = door;
  $('toast').hidden = true;
  exitSpot = { x: door.x, y: door.y, heading: door.angle };
  level.visible = false;
  roomScene = new T.Group();
  scene.add(roomScene);
  furniture = [];
  const box = (x, h, y, w, l, d, c, solid = false, lit = false) => {
    let m = mesh(
      new T.BoxGeometry(w, l, d),
      lit ? new T.MeshBasicMaterial({ color: col(c) }) : new T.MeshLambertMaterial({ color: col(c) }),
      roomScene,
    );
    m.position.set(x, h, -y);
    if (!door.bank && c === hue) m.userData.decor = true;
    if (solid) furniture.push({ x, y, w, d });
    return m;
  };
  const hue = door.civic
    ? publicSites[door.civic].tint
    : door.bank
      ? 0x103b40
      : ((homeNow() && book.decor[nickKey(homeNow())]?.tone) ??
        door.plan?.tone ??
        [0x40655f, 0x38536b, 0x6a4041, 0x4a6152][Math.abs(door.b.id) % 4]);
  if(door.bunker)bunkerInterior(box);
  else if(door.garage)garageInterior(door.bay,box);
  else if (door.plan) {
    roomScene.userData.penthouse = !!(door.plan.villa && [3,4].includes(saved?.storey));
    furnishPlan(door, box, hue);
  } else {
    if (!door.bank && !door.civic && !door.market)
      for (let i = 0; i < 35; i++)
        box(0, -0.055, i * 0.26 - 4.42, 10, 0.1, 0.258, [0xb08056, 0xa67851, 0xb98559, 0xbb8b62][i % 4]);
    box(0, 1.66, 4.52, 10, 3.38, 0.14, hue);
    box(0, 1.68, -4.52, 10, 3.4, 0.15, 0xe7d9bb);
    box(0, 3.4, 0, 10, 0.14, 9, 0xeee7d9);
    for (let k of [-1, 1]) {
      box(5 * k, 1.67, 0, 0.14, 3.35, 9, 0xece1c8);
      box(4.91 * k, 0.1, 0, 0.12, 0.21, 9, 0x62432e);
      box(4.89 * k, 1.85, 1.1, 0.12, 2.15, 3.4, 0xffe6bd, false, true);
      for (let i = -1; i <= 1; i++) box(4.8 * k, 1.85, 1.1 + i * 1.6, 0.16, 2.2, 0.074, 0x353c3e);
      box(4.8 * k, 2.3, 1.1, 0.16, 0.08, 3.37, 0x353c3e);
      box(4.73 * k, 0.78, 1.1, 0.43, 0.105, 3.68, 0x906949);
      if (!door.bank && !door.civic && !door.market)
        for (let j = 0; j < 4; j++) box(k * (0.9 + j * 0.63), 0.49, 3.53, 0.61, 0.25, 1.02, 0xbc8e60);
    }
    box(0, 1.24, -4.39, 1.6, 2.5, 0.18, 0x513529);
    box(0.6, 1.12, -4.25, 0.18, 0.06, 0.12, 0xffb946);
    box(0, 2.65, -4.35, 0.66, 0.14, 0.12, 0x7affc9, false, true);
    if (door.market) marketInside(box);
    else if (door.civic) civicInterior(box);
    else if (door.bank) bankHall(box);
    else {
      box(0, 0.012, 1.22, 5.2, 0.025, 4.46, 0x742f2a);
      box(0, 0.031, 1.22, 4.9, 0.015, 4.16, 0xd4a15b);
      box(0, 0.04, 1.22, 4.72, 0.012, 3.98, 0x994336);
      const legColor = 0x3e3024;
      for (let side of [-1, 1]) {
        const at = side * 3.47;
        if ((door.b.id + side + 1) % 3 === 0) {
          box(at, 0.69, -1.7, 0.98, 1.38, 0.75, 0x503b28, true);
          for (let i = 0; i < 4; i++) {
            box(at, 0.23 + i * 0.32, -1.31, 0.91, 0.26, 0.07, 0x966347);
            box(at, 0.23 + i * 0.32, -1.25, 0.25, 0.04, 0.05, 0xc19d63);
          }
        } else {
          box(at, 0.46, -1.7, 1.3, 0.22, 0.68, 0x6c4938, true);
          for (let k of [-1, 1]) box(at + 0.52 * k, 0.24, -1.7, 0.09, 0.48, 0.61, legColor);
          box(at, 0.85, -1.7, 0.1, 0.6, 0.1, 0xaa7c4c);
          box(at, 1.23, -1.7, 0.51, 0.36, 0.51, 0xffcf88, false, true);
        }
      }
      box(0, 0.35, 3.51, 3.6, 0.56, 1.11, hue, true);
      box(0, 0.81, 4, 3.6, 0.93, 0.32, hue);
      for (let i = -1; i <= 1; i++) {
        box(i * 1.07, 0.65, 3.43, 1.04, 0.23, 0.9, 0xb5b39a);
        box(i * 1.07, 1, 3.78, 1.04, 0.67, 0.26, 0x98a499).rotation.x = 0.15;
      }
      for (let k of [-1, 1])
        box(k * 1.12, 1.01, 3.5, 0.55, 0.49, 0.25, k === 1 ? 0xa44929 : 0xe1b469).rotation.z = k * 0.2;
      box(0, 0.51, 1.28, 2.6, 0.15, 1.12, 0x714832, true);
      for (let k of [-1, 1])
        for (let n of [-1, 1]) box(k * 1.12, 0.28, 1.28 + n * 0.41, 0.085, 0.48, 0.085, 0x292823);
      addPC(box, -0.36, 1.43, 0.585, false, -1, 0.87);
      box(0.75, 0.67, 1.39, 0.16, 0.18, 0.16, 0xf0dfbb);
      for (let k of [-1, 1]) {
        box(k * 3.43, 1.1, 4.03, 1.7, 2.2, 0.68, 0x674430, true);
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 12; i++) {
            let h = 0.24 + ((i * 31 + j * 66) % 18) / 100;
            box(
              k * 3.43 - 0.7 + i * 0.126,
              0.12 + j * 0.51 + h / 2,
              3.66,
              0.114,
              h,
              0.26,
              [0xbc8f64, 0x713b36, 0x354956, 0xe1cf94, 0x536560][(i + j) % 5],
            );
          }
      }
      box(0, 2.18, 4.39, 2, 0.97, 0.06, 0x553826);
      box(0, 2.18, 4.35, 1.86, 0.85, 0.042, 0x93afba);
      box(0, 2.03, 4.31, 1.86, 0.38, 0.04, 0x263e47);
      box(0.43, 2.32, 4.3, 0.28, 0.28, 0.034, 0xe4ab60);
    }
    const bulb = new T.PointLight(0xffcb89, 1.9, 11);
    bulb.position.set(-1.6, 2.52, 1);
    roomScene.add(bulb);
  }
  if(!door.lower&&door.garage&&door.bay.deed.dig===3)buildRamp(box,door);
  furnishStudio();
  roomScene.add(player.group);
  player.x = door.garage&&!door.bunker?2.05:0;
  player.y = door.bunker?-15:door.garage?-3.2:door.plan ? -layoutNow().Y + 2.05 : -2.1;
  player.heading = cam.yaw = cam.orbit = 0;
  if (door.plan?.floors === 2 && [2,4].includes(saved?.storey)) layoutNow().upper = true;
  if(!door.lower&&door.bunker&&saved&&abs(saved.y+24)<2.7)setHallDoor(1);
  if (saved && !roomBlocked(saved.x, saved.y)) {
    player.x = saved.x;
    player.y = saved.y;
    cam.yaw = player.heading = saved.heading;
    if (door.plan) homeStep();
  } else if (door.plan) layoutNow().upper = false;
  cam.reach = null;
  stopMotion();
  pose(player, 0, 0);
  updateCamera(0);
  saveGame();
}
function leaveRoom(persist = true) {
  if (inCustody()) return lockedNotice();
  if (!room) return;
  // Leaving cover alone does not count as a sighting.
  if(room.shell){
    room.shell.visible=true;
    level.position.set(0,0,0);
    level.rotation.set(0,0,0);
  }
  level.visible = true;
  level.add(player.group);
  Object.assign(player, exitSpot);
  room=null;
  if (footBlocked(player.x, player.y)) {
    for (let i = 0; i < 32; i++) {
      const x = player.x + 2 * sin(i * 0.2),
        y = player.y + 2 * cos(i * 0.2);
      if (!footBlocked(x, y)) {
        player.x = x;
        player.y = y;
        break;
      }
    }
  }
  cam.yaw = player.heading + PI;
  cam.orbit = 0;
  cam.reach = null;
  stopMotion();
  disposeGroup(roomScene);
  roomScene = null;
  pose(player, 0, 0);
  updateCamera(0);
  if (persist) saveGame();
}
function garagePassage(box,garage,Y){
  const put=(u,h,z,w,b,d,color,lit=false)=>garage
    ?box(4.84-z,h,-1.6+u,d,b,w,color,false,lit)
    :box(-1.43+u,h,-Y+z,w,b,d,color,false,lit);
  put(0,1.15,.09,1.19,2.3,.14,0x21182a).name='garage-passage';
  for(const side of [-1,1]){
    put(side*.56,1.15,.175,.05,2.3,.045,0xe6b969,true);
    put(side*.44,1.13,.17,.018,1.98,.02,0xc99851);
  }
  put(0,2.28,.18,1.17,.06,.05,0xffdb94,true);
  put(.34,1.02,.224,.19,.05,.09,0xffc566,true);
  const c=canvas(512,128);
  c.fillStyle='#192132';c.fillRect(0,0,512,128);
  c.fillStyle='#ffe0a2';c.font='bold 72px sans-serif';c.textAlign='center';
  c.fillText(garage?'F · KOTI':'F · TALLI',256,90);
  const sign=mesh(new T.PlaneGeometry(.86,.215),new T.MeshBasicMaterial({map:texture(c)}),roomScene,false);
  sign.position.set(garage?4.63:-1.43,1.64,garage?1.6:Y-.21);
  sign.rotation.y=garage?-PI/2:PI;
}
function passageNear(){
  if(room?.garage)return !room.bunker&&hypot(player.x-4.7,player.y+1.6)<1.55;
  if(!room?.plan?.villa)return false;
  const a=layoutNow();
  return !a.upper&&!a.penthouse&&!onStairs()&&player.x<-.79&&hypot(player.x+1.43,player.y+a.Y-.18)<1.48;
}
function useDoor() {
  if (inCustody()) return lockedNotice();
  if (player.inCar || player.jumpY > 0 || player.robbing) return;
  if (room) {
    if(room.bunker)return changeBase(false);
    if(passageNear()){
      const home=room.garage,p=home?room.bay.p:level.userData.lots.find(l=>l.door===room);
      if(!p)return;
      leaveRoom(false);
      if(home)interior(p.door,{x:-1.43,y:-houseLayout(p.door.plan).Y+1.25,heading:0});
      else interior(garageDoor(p),{x:3.58,y:-1.6,heading:-PI/2});
      return;
    }
    if(room.garage)return leaveRoom();
    if(liftNear() || (layoutNow()?.penthouse && roomExitNear())) mansionLift();
    else if (roomExitNear()) leaveRoom();
    else toast(layoutNow()?.upper ? 'Laskeudu portaita ulko-ovelle' : 'Palaa vihreälle ulko-ovelle');
    return;
  }
  let door = entrance();
  if (door) interior(door);
  else toast('B näyttää suunnan talolle tai pankille');
}
