$('bag-open').onclick=()=>{
 if(ready&&!paused&&!planetTrip&&!tour.site&&!player.down)openInventory();
};
let dragging = false,
  lx = 0,
  ly = 0;
addEventListener('keydown', (e) => {
  if (!ready || multiplayer) return;
  if ($('sight-menu').open) return;
  if(e.code==='KeyT'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable=true]')){
    if(paused){
      if(!e.repeat&&!$('shop').hidden&&$('bag-tabs'))resume();
      return;
    }
    const task=book.work?.type===7&&!room&&dist(player,activeStop())<=(player.inCar?6:3.2);
    const local=task||room?.garage||room?.bunker||room?.civic==='station'||(room?.market&&atMarketTill());
    if(!local||e.shiftKey){
      if(!e.repeat&&!player.down)openInventory();
      return;
    }
  }
  if (finder.open && streamJob()) {
    if (e.target === $('live-input')) {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.target.blur();
      }
      return;
    }
    if (e.code === 'Enter' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      focusLiveChat();
      return;
    }
  }
  if (e.code === 'Escape') {
    e.preventDefault();
    if (!e.repeat) {
      if (finder.open) closeFinder();
      else paused ? resume() : openMenu(false);
    }
    return;
  }
  if (
    e.code === 'KeyU' &&
    !e.repeat &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !['INPUT', 'TEXTAREA'].includes(e.target.tagName)
  ) {
    if (!paused) openPhone();
    else if (!$('phone').hidden) resume();
    else if (!$('to-phone').hidden) $('to-phone').click();
    return;
  }
  if (paused && !$('journal').hidden && e.target.tagName !== 'INPUT' && !e.repeat) {
    if (e.code === 'KeyJ' || (e.code === 'KeyN' && pageName === 'atlas')) {
      resume();
      return;
    }
    if (e.code === 'KeyN') {
      showPage('atlas');
      return;
    }
  }
  if (paused && !$('shop').hidden && e.code === 'KeyK') {
    if (!e.repeat) resume();
    return;
  }
  if (paused || e.target.tagName === 'INPUT' || e.ctrlKey || e.altKey || e.metaKey) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat||player.down>0) return;
  if(e.code==='KeyZ'&&!finder.open&&!room&&player.inCar?.stuntRig)return startTrick(player.inCar,e.shiftKey,sideAxis());
  if(e.code==='KeyF'&&e.shiftKey)return useStunner();
  if(!player.inCar&&!finder.open&&!e.shiftKey&&['KeyC','KeyX'].includes(e.code)){
    if(player.jumpY||onStairs()||poolDepth(player.x,player.y)>.2)return;
    const stance=e.code==='KeyC'?1:2;
    player.stance=player.stance===stance?0:stance;autoWalk=false;return;
  }
  if(nearBaseLift()&&e.code==='KeyL')return deckMenu();
  if(station()>=0&&e.code==='KeyE')return useStation();
  if(atTable()&&e.code==='KeyK')return workshop();
  if(room?.rampRide){keys[e.code]=true;return}
  if(e.code==='KeyB'&&player.inCar&&!player.inCar.craft&&villaBay()?.deed.dig===3)return startDriveRamp(villaBay());
  if (['Digit8', 'Digit9', 'Digit0', 'BracketLeft', 'BracketRight'].includes(e.code)) {
    if (e.code === 'Digit0') toggleTune();
    else skipTune(e.code === 'Digit8' || e.code === 'BracketLeft' ? -1 : 1);
    return;
  }
  if (finder.open && e.code === 'KeyN') return showSights();
  if (tour.site) {
    if (e.code === 'KeyG') closeFinder();
    if (e.code === 'KeyP') snapPicture();
    if (e.code === 'KeyM') showSights();
    if (e.code === 'KeyC') centerSight();
    if (['KeyA', 'KeyD', 'KeyS', 'KeyW', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
      keys[e.code] = true;
    return;
  }
  if (homeNow() && !finder.open && !player.robbing && !player.jumpY) {
    if (e.code==='F4') { e.preventDefault(); return homeGuide(); }
    if (e.code==='KeyE') return useActivity();
  }
  if (e.code === 'F3' && room?.plan?.villa) { e.preventDefault(); mansionLift(); return; }
  if (e.code === 'F2') { e.preventDefault(); cycleView(); return; }
  if(!finder.open&&player.inCar?.policeCar&&['Digit1','Digit2','Numpad1','Numpad2'].includes(e.code)){
    const c=player.inCar,lights=e.code.endsWith('1'),key=lights?'beacons':'siren';
    c[key]=!c[key];audioStart();updateAudio();
    toast((lights?'Hälytysvalot':'Sireeni')+(c[key]?' päällä':' pois'));saveGame();return;
  }
  if (activeDispute() && ['Enter', 'Digit4', 'Digit5', 'Digit6', 'KeyR', 'KeyG'].includes(e.code)) return;
  if (e.code === 'Enter' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    openSpeech();
    return;
  }
  if (finder.open && e.code === 'KeyV' && !player.inCar) {
    flipLens();
    return;
  }
  if (!finder.open && !room?.civic && e.code === 'Digit2') return poseMenu();
  if (!finder.open && !room?.civic && e.code === 'Digit3') return playEntrance();
  if (!finder.open && !room && e.code === 'Digit1') return startDispute();
  if (!finder.open && e.code === 'Digit7') return reportDispute();
  if (!finder.open && e.code === 'Digit6') return studioLaunch();
  if (!finder.open && e.code === 'KeyV' && activeDispute()) return reconcile();
  if (!finder.open && e.code === 'Digit4') return askForGift();
  if (!finder.open && e.code === 'Digit5') return fanPicture();
  if (e.code === 'KeyV' && !player.inCar) {
    sayLine();
    return;
  }
  if(room?.bunker&&['KeyB','KeyF','KeyO','KeyT','KeyE'].includes(e.code)){
    if(finder.open)closeFinder();
    if(nearBaseLift()&&['KeyE','KeyF'].includes(e.code))return rideBaseLift();
    if(atTable()&&e.code==='KeyO')return openComputer();
    if(atTable()&&e.code==='KeyT')return openPhone("Muistio");
    if(room.lower)return toast('Palaa hissillä jättihalliin');
    if(e.code==='KeyE'&&nearDummy())return swapDummy();
    if(e.code==='KeyT')return hallStyleMenu();
    return e.code==='KeyO'||e.code==='KeyE'?openComputer():e.code==='KeyF'?changeBase(false):hallParking();
  }
  if(room?.garage&&e.code==='KeyB'){
    if(finder.open)closeFinder();
    return digBase();
  }
  if (e.code === 'KeyO' && layoutNow()?.penthouse && !layoutNow().upper && !onStairs()) return openGallery('videos');
  if (e.code === 'KeyO') {
    openComputer();
    return;
  }
  if (e.code === 'KeyG') {
    e.preventDefault();
    toggleFinder();
    return;
  }
  if (finder.open && e.code === 'KeyH') return;
  if (finder.open && ['KeyE', 'KeyF', 'KeyR', 'KeyZ'].includes(e.code)) closeFinder();
  if(e.code==='KeyT'&&room?.garage)return garageStyleMenu();
  if(e.code==='Space'&&atJumpRail()){e.preventDefault();return jumpFromDeck()}
  if(e.code==='KeyE'&&!player.inCar){
    const bay=room?.bay||villaBay();
    if(bay?.deed.parked)return useVillaBay(bay,true);
  }
  if (e.code === 'KeyF') {
    const bay = villaBay();
    if (bay) return useVillaBay(bay);
  }
  keys[e.code] = true;
  if (room?.market && e.code === 'KeyT') {
    if (atMarketTill()) {
      openShop();
      if(room.kind===2){resume();openFitting(true)}
      else if(room.kind===11)fleetShop();
      else if(room.shopId&&![0,1,5,7].includes(room.kind))showOffers();
      else marketPage();
    } else toast('Siirry lähemmäs kassaa');
    return;
  }
  if (room?.civic && (e.code === 'KeyT' || /^Digit[123]$/.test(e.code))) {
    civicAction(e.code);
    return;
  }
  extraKey(e);
  if (e.code === 'KeyB') guideNext();
  if (e.code === 'KeyK') openShop();
  if (e.code === 'KeyM') openMenu(true);
  if (e.code === 'KeyH') document.body.classList.toggle('clean');
  if (e.code === 'KeyE') enterExitCar();
  if (e.code === 'KeyR') startRob();
  if (e.code === 'KeyF') {
    useDoor();
    lastMap = -1;
  }
  if (e.code === 'Space' && !player.inCar) jumpRequest = 0.14;
});
addEventListener('keyup', (e) => (keys[e.code] = false));
addEventListener('blur', () => {
  // A browser permission prompt may take focus. Hidden tabs always stop capture.
  if (!liveVoice.pending) closeFinder();
  dragging = false;
  player.robbing = null;
  release();
  saveGame();
});
let strikeClick=null;
$('c').onpointerdown = (e) => {
  strikeClick=(!multiplayer||sprayer)&&e.isPrimary&&e.button===0&&canStrike()?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;
  dragging = true;
  lx = e.clientX;
  ly = e.clientY;
  $('c').setPointerCapture(e.pointerId);
};
$('c').onpointerup=e=>{
  const start=strikeClick;
  strikeClick=null;
  if(dragging&&start?.id===e.pointerId&&e.button===0&&hypot(e.clientX-start.x,e.clientY-start.y)<6&&canStrike()){
    if(sprayer)return fireSprayer();
    player.strikeAt=clock;player.strikePending=true;
    player.heading=cam.yaw;
  }
};
$('c').onlostpointercapture = () => {dragging=false;strikeClick=null};
$('c').onpointermove = (e) => {
  if (!dragging || paused) return;
  if(strikeClick&&hypot(e.clientX-strikeClick.x,e.clientY-strikeClick.y)>=6)strikeClick=null;
  let dx = (e.clientX - lx) * 0.005 * book.prefs.sensitivity;
  if (tour.site) tour.yaw += dx / finder.zoom;
  else if (finder.open && finder.selfie) finder.side = clamp(finder.side + dx, -1.2, 1.2);
  else if (player.inCar) cam.orbit += dx;
  else cam.yaw += dx;
  const delta = (e.clientY - ly) * 0.004 * book.prefs.sensitivity * (book.prefs.invert ? -1 : 1);
  if (tour.site) tour.tilt = clamp(tour.tilt + delta / finder.zoom, -1.2, 1.2);
  else if (finder.open && finder.selfie) finder.pitch = clamp(finder.pitch + delta, -0.5, 0.6);
  else if (viewMode() === 2 && !finder.open) cam.eyePitch = clamp((cam.eyePitch || 0) + delta, -1.2, 1.2);
  else if (finder.open && finder.mode === 2) finder.pitch = clamp(finder.pitch + delta, -1.23, 1.23);
  else cam.pitch = player.flying?clamp(cam.pitch+delta,-1.12,1.26):clamp(cam.pitch + delta, -0.06, 0.78);
  lx = e.clientX;
  ly = e.clientY;
};
$('c').onwheel = (e) => {
  if (paused) return;
  if (finder.open) {
    lensZoom(finder.zoom - Math.sign(e.deltaY) * 0.2);
    return;
  }
  cam.dist = clamp(cam.dist + e.deltaY * 0.005, 2.4, 11);
};
let lastMap = -1,
  lastSave = -1,
  previousPrompt = '';
function drawMap() {
  const c = $('map').getContext('2d');
  c.save();
  c.fillStyle = '#19282e';
  c.fillRect(0, 0, 360, 250);
  c.translate(180, 125);
  if (room?.plan) {
    paintHomeMap(c, layoutNow());
  } else if(room?.bunker&&player.y< -24){
    c.fillStyle='#324459';c.fillRect(-22,-104,44,208);
    c.fillStyle='#ffe1a0';c.fillRect(-22,-104,44,5);
    c.translate(player.x*10,-(player.y+33)*10);
  } else if(room?.bunker){
    c.fillStyle='#324459';c.fillRect(-144,-108,288,216);
    if(room.lower&&!room.deck){c.fillStyle='#0495bc';c.fillRect(-126,-81,162,162)}
    c.fillStyle='#61edda';
    for(const b of furniture)c.fillRect((b.x-b.w/2)*4.5,(-b.y-b.d/2)*4.5,b.w*4.5,b.d*4.5);
    c.fillStyle='#ffd279';c.fillRect(79,-69,13,16);
    c.translate(player.x*4.5,-player.y*4.5);
  } else if (room) {
    c.fillStyle = '#37505c';
    c.fillRect(-120, -108, 240, 216);
    c.fillStyle = '#87f6c7';
    c.fillRect(-19, 98, 38, 10);
    c.fillStyle = '#213944';
    for (let b of furniture) c.fillRect((b.x - b.w / 2) * 24, (-b.y - b.d / 2) * 24, b.w * 24, b.d * 24);
    if (room.civic === 'pool') {
      c.fillStyle = '#199dba';
      c.fillRect(-81.6, -91.2, 163.2, 127.2);
    }
    if (room.bank) drawPoi(c, 0, -counterY * 24, 'bank', !available(room.bank));
    c.translate(player.x * 24, -player.y * 24);
  } else {
    let scale = (player.inCar ? 1.5 : 2.55) * book.prefs.mini;
    c.scale(scale, scale);
    c.translate(-player.x, player.y);
    c.drawImage(minimap.canvas, -600, -600, 1200, 1200);
    for (let d of doors) {
      c.fillStyle = '#96ffd2';
      c.fillRect(d.x - 1.6, -d.y - 1.6, 3.2, 3.2);
    }
    for (let o of cars) {
      c.fillStyle = o.ctrl === 'cop' ? '#ff7755' : '#e6d9bb';
      c.fillRect(o.x - 1.4, -o.y - 1.4, 2.8, 2.8);
    }
    if(multiplayer)for(const {goal:m} of multiplayer.peers.values()){
      c.fillStyle=m.role==='cop'?'#508aff':m.name?'#04ffba':m.role==='ped'?'#fff':'#ffb541';
      c.fillRect(m.x-1,-m.y-1,2,2);
    }
    c.translate(player.x, -player.y);
    c.scale(1 / scale, 1 / scale);
    drawSites(c, scale);
  }
  c.rotate(cam.yaw);
  c.fillStyle = '#ffcb65';
  c.strokeStyle = '#13222b';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, -17);
  c.lineTo(12, 13);
  c.lineTo(0, 8);
  c.lineTo(-12, 13);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
  c.fillStyle = 'white';
  c.font = 'bold 21px Segoe UI';
  c.fillText('N', 12, 26);
  if(!multiplayer)updateGuide();
  extraHud();
  $('street').textContent = room
    ? homeNow()
      ? homeLabel(homeNow())
      : (room.market
          ? room.shopId?'Liike':'Lähikauppa'
          : room.civic
            ? publicSites[room.civic].name
            : room.bank
              ? 'Pankki'
              : 'Talo') +
        ' · ' +
        room.name
    : roadAt(player.x, player.y).r?.name || world.name;
}
function updateHUD() {
  updateSprayer();
  stormHUD();
  if(!multiplayer){
    $('needs').hidden=false;
    for(const key of ['hunger','thirst']){
      const n=Math.floor(book.market[key]),el=$(key);
      if(el.dataset.value===String(n))continue;
      el.dataset.value=n;
      el.textContent=(key==='hunger'?'Nälkä ':'Jano ')+n+' %'+(n>=80?' !':'');
      el.style.color=n>=80?'#ff8677':key==='hunger'?'#ffdc91':'#88ddff';
      el.style.background='linear-gradient(to right,currentColor '+n+'%,#ffffff26 '+n+'%) bottom / 100% 2px no-repeat';
      el.style.paddingBottom='3px';
    }
  }
  if(!gestureMenu.hidden&&!canGesture())hideGestures();
  if(player.inCar||player.down||player.stance||player.jumpY){player.emote=null;clearGestureItems(player)}
  if (clock - lastMap > 0.15 || lastMap < 0) {
    drawMap();
    lastMap = clock;
  }
  const c = player.inCar;
  $('bottom').classList.toggle('camera-only',!c&&(!$('status').textContent||!!multiplayer||innerWidth<750));
  const action = multiplayer?previousPrompt:player.flying||player.wall?'':player.inCar?.stuntRig&&!room?trickHint(player.inCar):getActions();
  if (action !== previousPrompt) {
    $('prompt').innerHTML = action;
    $('prompt').hidden = !action;
    previousPrompt = action;
  }
  $('robwrap').hidden = !player.robbing;
  if (player.robbing) $('robfill').style.width = (player.robbing.t / player.robbing.dur) * 100 + '%';
  $('mode').textContent = player.wanted
    ? 'Etsintäkuulutettu'
    : room
      ? inCustody()
        ? 'Vankila'
        : room.deck ? deckNames[room.deck] : room.lower ? poolDepth(player.x,player.y)>.45?'Ui · −02':'Alahalli −02' : room.bunker ? 'Jättihalli' : room.garage ? 'Autotallissa' : room.market
          ? room.shopId?'Kaupassa':'Lähikauppa'
          : room.civic
            ? publicSites[room.civic].name
            : layoutNow()?.upper && player.y < -layoutNow().Y ? 'Parvekkeella'
            : layoutNow()?.penthouse ? (layoutNow().upper ? '4. kerros' : '3. kerros')
            : room.plan?.floors === 2
              ? onStairs()
                ? 'Portaissa'
                : layoutNow().upper
                  ? '2. kerros'
                  : '1. kerros'
              : 'Sisällä'
      : c
        ? c.craft?c.model.type:c.model?.wheels||c.model?.lightRide?c.model.title:c.kind === 'bike'
          ? 'Moottoripyörä'
          : 'Autossa'
        : lakeDepth(player.x,player.y)>.75?'Ui':lakeDepth(player.x,player.y)>.05?'Kahlaa':'Jalan';
  if(!c&&player.stance)$('mode').textContent=player.stance===1?'Kyykyssä':player.speed>.08?'Ryömii':'Makuulla';
  if(player.wall)$('mode').textContent='Seinäjuoksu';
  else if(player.flying)$('mode').textContent=player.jumpY>=1000?'Avaruudessa':'Lennossa · '+(stormRules.hero(book.look.worn.outfit)?.name||'');
  else if(stormPower())$('mode').textContent+=' · '+stormRules.hero(book.look.worn.outfit).name;
  if(infinityMove()>1)$('mode').textContent+=' · ∞ +50 %';
  const goal=cityGoals[book.season.pin];
  if(goal)$('mode').textContent+=' · '+goal[0]+' '+min(100,floor(goal[2]()*100))+' %';
  const reload=(player.zapReady||0)-clock;
  if(player.down>0)$('mode').textContent='Lamautettu '+player.down.toFixed(1)+' s';
  else if(player.zapWarning||(!multiplayer&&peds.some(p=>p.zapAim>0)))$('mode').textContent='Lamautin! Suojaudu';
  else if(reload>0)$('mode').textContent+=' | Lamautin '+Math.ceil(reload)+' s';
  $('stars').textContent = '★'.repeat(player.wanted) + '☆'.repeat(5 - player.wanted);
  $('money').textContent = player.money.toLocaleString('fi-FI');
  $('speed').textContent = c ? Math.round(abs(c.speed) * 3.6) : '';
  $('unit').textContent = c ? 'km/h' : '';
  if (clock - lastSave > 4) {
    saveGame();
    lastSave = clock;
  }
  if(multiplayer)return;
  const reach = max(abs(player.x), abs(player.y));
  const eastWest = abs(player.x) >= abs(player.y);
  const nextDistrict = !room && reach > 365 && neighbour(eastWest ? Math.sign(player.x) : 0, eastWest ? 0 : Math.sign(player.y));
  const locationLabel = nextDistrict && edgeReady
    ? (book.work?'Keikka kesken · ':'') + nextDistrict.name + ' · ' + Math.max(0, Math.ceil(489 - reach)) + ' m'
    : world.name;
  if ($('locname').textContent !== locationLabel) $('locname').textContent = locationLabel;
  if (!edgeReady && waitingForJob && !book.work && !inCustody()) {
    edgeReady = true;
    waitingForJob = false;
  }
  if (edgeReady && !room && reach > 489 && !paused && nextDistrict) {
    // Don't teleport a player returning inland or loading a stationary save.
    const vx=c?sin(c.heading)*c.speed:player.vx;
    const vy=c?cos(c.heading)*c.speed:player.vyPlanar;
    if ((eastWest ? player.x*vx : player.y*vy)>0) crossDistrict();
  }
}
let previous = 0,
  acc = 0,
  waitingForJob = false,
  edgeReady = true;
const hungerLoss=$('hunger-loss');
hungerLoss.oncancel=e=>e.preventDefault();
addEventListener('keydown',e=>{
  if(!hungerLoss.open)return;
  e.stopImmediatePropagation();
  if(e.code!=='Enter'||e.repeat)e.preventDefault();
},true);
$('hunger-continue').onclick=()=>{
  if(!hungerLoss.open)return;
  book.market.hunger=0;
  hungerLoss.close();release();paused=false;
  if(!saveGame())toast('Tallennus estyi');
};
function checkHungerLoss(){
  if(multiplayer||book.market.hunger<100)return false;
  acc=0;release();silence();paused=true;
  if(player.inCar){player.inCar.speed=0;player.inCar.pilot=null}
  player.robbing=null;player.strikePending=false;dragging=false;strikeClick=null;
  if(!hungerLoss.open){hungerLoss.showModal();saveGame()}
  return true;
}
function frame(t) {
  requestAnimationFrame(frame);
  let dt = clamp((t - previous) / 1000, 0, 0.1);
  previous = t;
  if (paused || !ready || document.hidden) return;
  if(checkHungerLoss())return;
  if(!planetTrip)earthCourse(dt);
  if(planetTrip){clock+=dt;planetFrame(dt);return}
  if (tour.site) return sightFrame(dt);
  if(multiplayer){
    clock+=dt;multiplayer.frame(dt);if(room?.lower)tickBaseLift(dt);else paintNear(player.x,player.y);updateCamera(dt);
    atmosphere(dt);updateHUD();renderDrive();return;
  }
  acc += dt;
  while (acc >= 1 / 90) {
    step(1 / 90);
    if(checkHungerLoss())return;
    acc -= 1 / 90;
  }
  if (!room && max(abs(player.x), abs(player.y)) < 465) edgeReady = true;
  if(room?.bunker){tickReef();tickBaseLift(dt)}
  if(room?.rampRide)placeCar(player.inCar,dt);
  if (!player.inCar) pose(player, player.speed, dt);
  tickEntrance(dt);
  followCompanion(dt);
  if (!room) {
    level.userData.wave.set(player.x,player.y,clock,player.inCar?.kind==='heli'?0:lakeDepth(player.x,player.y)*min(1,.32+abs(player.inCar?.speed??player.speed)*.4));
    paintNear(player.x, player.y);
    for (let p of peds) {
      p.g.visible = dist(p, player) < (p.type==='cop'?165:80);
      if (p.g.visible) pose(p, p.speed, dt);
    }
    for (let c of cars) placeCar(c, dt);
  }
  updateCamera(dt);
  if (!room) {
    updateMarkers();
    for (const c of cars) showTyreSmoke(c);
  }
  watchPatrol(dt);
  placeLens();
  atmosphere(dt);
  updateHUD();
  finderHud();
  renderDrive();
  if (recording) recording.frame();
  speechFrame();
}
async function boot() {
  try {
    await Promise.all(
      Object.keys(ASSETS)
        .filter((k) => !ASSETS[k].startsWith('data:'))
        .map(loadModel),
    );
    makePeople();
    for (let root of variants)
      root.traverse((o) => {
        if (o.isMesh) {
          o.geometry.userData.keep = true;
          o.material.userData.keep = true;
        }
      });
    Object.assign(player, person(0));
    let s = multiplayer ? await multiplayer.load() : snapshot(),
      legacy = multiplayer ? null : read('rosvo_money');
    player.money = s?.money ?? (Number.isFinite(legacy) && legacy >= 0 ? legacy : 150);
    // The test wallet never depletes. Infinity is only used in memory.
    if (testMode) Object.defineProperty(player,'money',{get:()=>Infinity,set:()=>{}});
    player.wanted = s?.wanted || 0;
    phoneCases=readCases(s?.phoneCases);
    player.punchHits=Number.isInteger(s?.punchHits)&&s.punchHits>=0&&s.punchHits<7?s.punchHits:0;
    cooldowns = s?.cooldowns || {};
    cam.mode = [1,2].includes(s?.viewMode) ? s.viewMode : 0;
    viewLabels();
    restoreProperty(s?.property);
    readBook(s?.book);
    if(vipMode)unlockVip();
    const savedMap =
      s && [...presets, read(SLOT + '.map')].find((m) => m && m.lat === s.lat && m.lon === s.lon);
    const params = new URLSearchParams(location.search);
    let data = savedMap || presets[0];
    if (!multiplayer && params.has('lat') && params.has('lon') && !s) {
      try {
        data = await loadArea(
          +params.get('lat'),
          +params.get('lon'),
          params.get('name') || 'Oma alue',
          AbortSignal.timeout(9000),
        );
      } catch {
        toast('Aloitetaan Helsingistä');
      }
    }
    try {
      mount(data, savedMap ? s : null);
    } catch (error) {
      if (multiplayer || data === presets[0]) throw error;
      mount(presets[0]);
      toast('Alueen palautus epäonnistui. Palattiin Helsinkiin.');
    }
    $('loading').style.display = 'none';
    multiplayer?.connect();
    requestAnimationFrame(frame);
  } catch (e) {
    console.error(e);
    $('loadmsg').textContent = 'Käynnistys epäonnistui · ' + e.message;
  }
}
$('bookBtn').onclick = () => openBook();
$('map').onclick = () => openBook('atlas');
$('map').onwheel = (e) => {
  e.preventDefault();
  if (!room && ready && !paused) {
    book.prefs.mini = clamp(book.prefs.mini * (e.deltaY < 0 ? 1.18 : 0.85), 0.6, 2.4);
    lastMap = -1;
  }
};
boot();
