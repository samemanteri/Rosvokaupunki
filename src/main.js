let dragging = false,
  lx = 0,
  ly = 0;
addEventListener('keydown', (e) => {
  if (!ready) return;
  if ($('sight-menu').open) return;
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
  if (e.repeat) return;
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
  if (e.code === 'KeyF') {
    const bay = villaBay();
    if (bay) return useVillaBay(bay);
  }
  keys[e.code] = true;
  if (room?.market && e.code === 'KeyT') {
    if (atMarketTill()) {
      openShop();
      marketPage();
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
$('c').onpointerdown = (e) => {
  dragging = true;
  lx = e.clientX;
  ly = e.clientY;
  $('c').setPointerCapture(e.pointerId);
};
$('c').onlostpointercapture = () => (dragging = false);
$('c').onpointermove = (e) => {
  if (!dragging || paused) return;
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
  else cam.pitch = clamp(cam.pitch + delta, -0.06, 0.78);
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
  updateGuide();
  extraHud();
  $('street').textContent = room
    ? homeNow()
      ? homeLabel(homeNow())
      : (room.market
          ? 'Lähikauppa'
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
  if (clock - lastMap > 0.15 || lastMap < 0) {
    drawMap();
    lastMap = clock;
  }
  const c = player.inCar;
  const action = getActions();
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
        : room.market
          ? 'Lähikauppa'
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
        ? c.kind === 'bike'
          ? 'Moottoripyörä'
          : 'Autossa'
        : 'Jalan';
  $('stars').textContent = '★'.repeat(player.wanted) + '☆'.repeat(5 - player.wanted);
  $('money').textContent = player.money.toLocaleString('fi-FI');
  $('speed').textContent = c ? Math.round(abs(c.speed) * 3.6) : '';
  $('unit').textContent = c ? 'km/h' : '';
  if (clock - lastSave > 4) {
    saveGame();
    lastSave = clock;
  }
  const reach = max(abs(player.x), abs(player.y));
  const eastWest = abs(player.x) >= abs(player.y);
  const nextDistrict = !room && reach > 365 && neighbour(eastWest ? Math.sign(player.x) : 0, eastWest ? 0 : Math.sign(player.y));
  const locationLabel = nextDistrict && edgeReady
    ? nextDistrict.name + ' · ' + Math.max(0, Math.ceil(489 - reach)) + ' m'
    : world.name;
  if ($('locname').textContent !== locationLabel) $('locname').textContent = locationLabel;
  if (edgeReady && !room && reach > 489 && !paused) {
    if (crossDistrict()) return;
    openMenu(true);
    $('error').textContent = 'Olet kartan reunalla. Voit jatkaa verkon kautta lähialueelle.';
    const btn = document.createElement('button');
    btn.textContent = 'Jatka lähialueelle';
    btn.onclick = () =>
      travel(world.name, [
        world.lat + player.y / 111320,
        world.lon + player.x / (111320 * cos(world.lat * toRad)),
      ]);
    $('error').append(document.createElement('br'), btn);
    edgeReady = false;
  }
}
let previous = 0,
  acc = 0,
  edgeReady = true;
function frame(t) {
  requestAnimationFrame(frame);
  let dt = clamp((t - previous) / 1000, 0, 0.1);
  previous = t;
  if (paused || !ready || document.hidden) return;
  if (tour.site) return sightFrame(dt);
  acc += dt;
  while (acc >= 1 / 90) {
    step(1 / 90);
    acc -= 1 / 90;
  }
  if (!room && max(abs(player.x), abs(player.y)) < 465) edgeReady = true;
  if (!player.inCar) pose(player, player.speed, dt);
  tickEntrance(dt);
  followCompanion(dt);
  if (!room) {
    paintNear(player.x, player.y);
    for (let p of peds) {
      p.g.visible = dist(p, player) < 80;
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
    let s = snapshot(),
      legacy = read('rosvo_money');
    player.money = s?.money ?? (Number.isFinite(legacy) && legacy >= 0 ? legacy : 150);
    // The test wallet never depletes. Infinity is only used in memory.
    if (testMode) Object.defineProperty(player,'money',{get:()=>Infinity,set:()=>{}});
    player.wanted = s?.wanted || 0;
    cooldowns = s?.cooldowns || {};
    cam.mode = [1,2].includes(s?.viewMode) ? s.viewMode : 0;
    viewLabels();
    restoreProperty(s?.property);
    readBook(s?.book);
    const savedMap =
      s && [...presets, read(SLOT + '.map')].find((m) => m && m.lat === s.lat && m.lon === s.lon);
    const params = new URLSearchParams(location.search);
    let data = savedMap || presets[0];
    if (params.has('lat') && params.has('lon') && !s) {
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
      if (data === presets[0]) throw error;
      mount(presets[0]);
      toast('Alueen palautus epäonnistui. Palattiin Helsinkiin.');
    }
    $('loading').style.display = 'none';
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
