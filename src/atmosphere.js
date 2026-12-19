// Sky and street lighting share the same sun direction and game clock.
let lamps = false,
  limiter = false,
  limitKmh = 40,
  soundContext,
  mixer,
  motor,
  nextStep = 0;
const beam = new T.SpotLight(0xffedc0, 0, 29, 0.48, 0.52, 1);
scene.add(beam, beam.target);
const tails = new T.Group();
scene.add(tails);
for (const s of [-1, 1]) {
  const light = mesh(
    new T.BoxGeometry(0.39, 0.082, 0.055),
    new T.MeshBasicMaterial({ color: 0xff2914 }),
    tails,
    false,
  );
  light.position.x = s * 0.632;
}
const drops = new T.BufferGeometry(),
  rainArray = new Float32Array(820 * 6),
  rngRain = prng(8763);
for (let i = 0; i < rainArray.length; i += 6) {
  rainArray[i] = rngRain() * 34 - 17;
  rainArray[i + 1] = rngRain() * 19;
  rainArray[i + 2] = rngRain() * 34 - 17;
}
drops.setAttribute('position', new T.BufferAttribute(rainArray, 3));
const shower = new T.LineSegments(
  drops,
  new T.LineBasicMaterial({ color: 0xbddeff, transparent: true, opacity: 0.38, depthWrite: false }),
);
shower.frustumCulled = false;
shower.visible = false;
scene.add(shower);
function hourText() {
  const h = floor(book.prefs.hour * 60) % 1440;
  return String(floor(h / 60)).padStart(2, '0') + ':' + String(h % 60).padStart(2, '0');
}
function weatherNow() {
  const w = book.prefs.weather;
  return w === 'auto' ? ['sun', 'rain', 'sun', 'fog'][floor((multiplayer?multiplayer.time():clock) / 155) % 4] : w;
}
function configure() {
  const p = book.prefs;
  qualityScale = p.quality;
  resize();
  renderer.shadowMap.enabled = p.shadows;
  document.body.classList.toggle('boldHints', p.large);
  document.body.classList.toggle('contrast', p.contrast);
  if (mixer) mixer.gain.value = paused ? 0 : p.volume;
}
function setupClimate() {
  configure();
  lamps = false;
  limiter = false;
  beam.intensity = 0;
  tails.visible = false;
  nextStep = clock;
  limitKmh = 40;
}
function atmosphere(dt) {
  const w = weatherNow(),
    wet = w === 'rain',
    fog = w === 'fog',
    p = book.prefs;
  const phase = ((p.hour - 6) * TAU) / 24,
    alt = sin(phase),
    day = clamp((alt + 0.12) * 2.65, 0, 1),
    dusk = max(0, 1 - abs(alt) * 4);
  const u = sky.material.uniforms;
  if(!u.orbit.value)u.orbitYaw.value=cam.yaw;
  u.orbit.value=clamp((player.jumpY-280)/720,0,1);
  u.sunDir.value.set(70 * cos(phase), max(0.11, alt) * 103, 34).normalize();
  u.day.value = day;
  streetLight.value.set(day,wet?1:0,dusk);
  illuminateRoad(day,wet);
  ambient.color.setHex(0x7796ca).lerp(new T.Color(0xa6c8fb),day);
  ambient.groundColor.setHex(0x756558).lerp(new T.Color(0xb69b87),day);
  for(const glow of level.userData.pathGlows||[])glow.opacity=.08+.82*(1-day);
  u.redSky.value = dusk;
  u.overcast.value = fog ? 1 : wet ? 0.77 : 0;
  u.cloudtime.value = clock * 0.002;
  sun.position.copy(sun.target.position).addScaledVector(u.sunDir.value, 82);
  sun.intensity = room ? 1.05 : 0.12 + day * (wet || fog ? 0.34 : 1.25);
  sun.color.setHex(0x7197e5).lerp(new T.Color(0xffe6c6), day).lerp(new T.Color(0xff8543), dusk);
  ambient.intensity = room ? 1.12 : 0.39 + day * 0.51;
  scene.fog.color
    .setHex(0x182338)
    .lerp(new T.Color(fog ? 0xa9bbc0 : wet ? 0x9caab5 : 0xb6cbdc), day)
    .lerp(new T.Color(0xe69774), dusk);
  scene.fog.density = room ? 0.001 : fog ? 0.019 : wet ? 0.009 : 0.0058;
  shower.visible = wet && !room;
  if (shower.visible) {
    shower.position.set(player.x, floorY(player.x, player.y) - 3, -player.y);
    for (let i = 0; i < rainArray.length; i += 6) {
      const h = (rainArray[i + 1] = (rainArray[i + 1] + 19 - dt * 15) % 19);
      rainArray[i + 3] = rainArray[i] + 0.087;
      rainArray[i + 4] = h - 0.46;
      rainArray[i + 5] = rainArray[i + 2];
    }
    drops.attributes.position.needsUpdate = true;
  }
  const car = player.inCar?.craft?null:player.inCar;
  tails.visible = !!(car && (keys.Space || (multiplayer&&(keys.ShiftLeft||keys.ShiftRight)) || driveAxis() * car.speed < 0));
  beam.intensity = car && lamps ? 4.7 : 0;
  if (car) {
    const front = car.kind === 'bike' ? 1 : 2.33;
    const x = car.x + front * sin(car.heading),
      y = car.y + front * cos(car.heading);
    beam.position.set(x, height(x, y) + 0.87, -y);
    const a = x + 11 * sin(car.heading),
      b = y + 11 * cos(car.heading);
    beam.target.position.set(a, height(a, b) + 0.1, -b);
    if (tails.visible) {
      car.body.updateWorldMatrix(true, false);
      tails.position.setFromMatrixPosition(car.body.matrixWorld);
      tails.quaternion.setFromRotationMatrix(car.body.matrixWorld);
      const bike = car.kind === 'bike';
      tails.scale.set(bike ? 0.14 : 1, 1, 1);
      for (const lamp of tails.children) {
        lamp.position.y = bike ? 0.85 : 0.71;
        lamp.position.z = bike ? 0.962 : 2.2;
      }
    }
  }
  updateAudio();
}
function audioStart() {
  if (!ready || !window.AudioContext) return;
  if (!soundContext) {
    soundContext = new AudioContext();
    mixer = soundContext.createGain();
    mixer.gain.value = 0;
    mixer.connect(soundContext.destination);
    const hum = soundContext.createOscillator(),
      gain = soundContext.createGain();
    hum.type = 'triangle';
    hum.connect(gain);
    gain.connect(mixer);
    gain.gain.value = 0;
    hum.start();
    const siren=soundContext.createOscillator(),levelGain=soundContext.createGain();
    siren.type='triangle';levelGain.gain.value=0;
    siren.connect(levelGain);levelGain.connect(mixer);siren.start();
    motor = { hum, gain, siren, levelGain };
  }
  if (soundContext.state === 'suspended') soundContext.resume().catch(() => {});
}
function silence() {
  if (mixer) mixer.gain.value = 0;
}
function tone(freq, len, volume, type = 'sine') {
  if (!mixer || !book.prefs.volume) return;
  const t = soundContext.currentTime,
    osc = soundContext.createOscillator(),
    env = soundContext.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  env.gain.setValueAtTime(volume, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(env);
  env.connect(mixer);
  osc.start(t);
  osc.stop(t + len);
}
function updateAudio() {
  if (!mixer) return;
  const t = soundContext.currentTime,
    v = player.inCar;
  mixer.gain.value = paused || !document.hasFocus() ? 0 : book.prefs.volume;
  updateGestureAudio();
  const sounding=v?.policeCar&&v.siren;
  motor.levelGain.gain.setTargetAtTime(sounding?.21:0,t,.015);
  if(sounding)motor.siren.frequency.setTargetAtTime(810+290*sin(t*5.7),t,.035);
  motor.gain.gain.setTargetAtTime(v&&!v.model?.lightRide ? 0.18 : 0, t, 0.035);
  motor.hum.frequency.setTargetAtTime(v ? (v.kind === 'bike' ? 77 : 48) + abs(v.speed) * 4 : 48, t, 0.065);
  if (!v && player.speed > 0.6 && !player.jumpY && clock >= nextStep) {
    tone(room ? 127 : 91, 0.09, 0.26, 'triangle');
    nextStep = clock + clamp(0.77 / player.speed, 0.21, 0.58);
  }
}
function extraKey(e) {
  const v = player.inCar;
  if (['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown', 'KeyR', 'Space'].includes(e.code)) autoWalk = false;
  switch (e.code) {
    case 'KeyY':
      openFitting();
      break;
    case 'KeyI':
      if (v || player.robbing) {
        toast('Pulssipistooli on käytössä vapaasti liikkuessa jalan');
        break;
      }
      book.showPulse = !book.showPulse;
      saveGame();
      toast(book.showPulse ? 'Pulssipistooli · Näkyvissä' : 'Pulssipistooli · Vain ilmapartion aikana', 1500);
      break;
    case 'KeyJ':
      openBook();
      break;
    case 'KeyN':
      openBook('atlas');
      break;
    case 'KeyT':
      checkStop('pick');
      break;
    case 'KeyP':
      snapPicture();
      break;
    case 'KeyL':
      if (v) {
        limiter = !limiter;
        toast(limiter ? 'Rajoitin päällä' : 'Rajoitin pois');
      }
      break;
    case 'KeyV':
      if (v) {
        lamps = !lamps;
        toast(lamps ? 'Ajovalot päällä' : 'Ajovalot pois');
      }
      break;
    case 'KeyF':
      if (v) {
        tone(392, 0.46, 0.45, 'triangle');
        tone(493, 0.41, 0.36, 'triangle');
      }
      break;
    case 'KeyC':
      cam.dist = cam.dist < 4 ? 5.25 : cam.dist < 7 ? 9 : 2.6;
      cam.reach = null;
      break;
    case 'KeyX':
      cam.orbit = 0;
      cam.yaw = player.heading;
      cam.eyePitch = 0;
      cam.pitch = 0.195;
      cam.reach = null;
      break;
    case 'CapsLock':
      toggleRun = !toggleRun;
      toast(toggleRun ? 'Juoksu päällä' : 'Kävely');
      break;
    case 'KeyQ':
      if(v?.model?.offroad){
        if(abs(v.speed)*3.6>=15)return toast('Hidasta alle 15 km/h ennen vaihtoa');
        v.lowRange=!v.lowRange;
        return toast(v.lowRange?'4×4 · Hidas vaihde':'4×4 · Maantievaihde');
      }
      if(v?.model?.hakker)return toggleHakker(v);
      if (!v && !player.robbing) {
        autoWalk = !autoWalk;
        toast(autoWalk ? 'Automaattikävely · Q pysäyttää' : 'Kävely pysäytetty');
      }
      break;
  }
}
addEventListener('keydown', audioStart);
addEventListener('pointerdown', audioStart);
addEventListener('blur', silence);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) silence();
});
function extraHud() {
  const v = player.inCar;
  $('gameTime').textContent = hourText() + ' · ' + { rain: 'Sade', fog: 'Sumu', sun: 'Pouta' }[weatherNow()];
  const index = ((Math.round((cam.yaw * 4) / PI) % 8) + 8) % 8;
  $('direction').textContent = ['P', 'Ko', 'I', 'Ka', 'E', 'Lo', 'L', 'Lu'][index];
  $('driveInfo').hidden = !v;
  if (v) {
    const kind = roadAt(v.x, v.y).r?.type;
    limitKmh =
      {
        pedestrian: 15,
        living_street: 20,
        service: 25,
        residential: 30,
        primary: 50,
        trunk: 60,
        motorway: 80,
      }[kind] || 40;
    $('driveInfo').textContent =
      (abs(v.speed) < 0.12 ? 'N' : v.speed < 0 ? 'R' : 'D') +
      ' · ' +
      limitKmh +
      (limiter ? ' LIM' : '') +
      (lamps ? ' · VALOT' : '') +
      ' · ' +
      (driftTuned(v) ? 'Drift-kit' : 'Kunto 100 %') +
      (v.drift ? ' · DRIFT' : v.skid ? ' · JARRU' : '');
    $('driveInfo').style.color = v.drift ? '#81f1ff' : '#ffdc91';
    $('speed').style.color = abs(v.speed) * 3.6 > limitKmh + 0.5 ? '#ff8a72' : 'white';
  }
  if(v?.craft){
    $('driveInfo').textContent=v.model.air?'Korkeus '+Math.round(v.alt)+' m':'Vesillä';
    $('speed').style.color='white';
  }
  const risk = $('risk');
  risk.hidden = !player.wanted || !!room;
  risk.textContent =
    alertTime > 0
      ? 'Kiinniotto ' + min(100, Math.round((alertTime / 1.3) * 100)) + ' %'
      : clock - lastSeen < 0.25
        ? 'Takaa-ajo'
        : 'Seuraava tähti poistuu · ' + max(0, Math.ceil(stormRules.starSeconds - clock + lastSeen)) + ' s';
  if(!room&&inBush(player,level.userData.bushes)){
    risk.hidden=false;
    risk.textContent='Puskassa piilossa'+(player.wanted?' | '+max(0,Math.ceil(stormRules.starSeconds-clock+lastSeen))+' s':'');
  }
  $('danger').hidden = risk.hidden || alertTime <= 0;
  $('danger').value = alertTime;
  taskHud();
}
