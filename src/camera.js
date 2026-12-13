// The scene comes exclusively from the game. Audio is local, opt-in and never recorded.
const shootSeconds = 3600,
  streamPayAt = 30;
const finder = { open: false, zoom: 1, pitch: 0, selfie: false, side: 0, anchor: null };
const liveVoice = { request: 0, pending: false, track: null, level: 0, replyUntil: 0, nextBonus: 0 };
function streamJob(w = book?.work) {
  return !!w && contracts[w.type][4] === 'stream';
}
function streamTime(w) {
  const t = floor(w.onAir + 1e-7);
  return (
    [floor(t / 3600), floor(t / 60) % 60, t % 60].map((n) => String(n).padStart(2, '0')).join(':') +
    ' / 1:00:00'
  );
}
function streamAudience(w) {
  return regulars.length + floor(42 * Math.sqrt(w.onAir / 30)) + min(120, book.streams * 3) + w.engagement;
}
function endStream() {
  const w = book.work;
  if (!streamJob(w) || !finder.open || paused) return;
  if (w.onAir + 1e-7 < streamPayAt) {
    finder.anchor = null;
    if (confirm('Palkka ja tipit vaativat 30 sekuntia lähetysaikaa. Lopetetaanko ilman niitä?'))
      stopWork('Lähetys lopetettu');
    return;
  }
  book.peakViewers = max(book.peakViewers, streamAudience(w));
  book.streams++;
  closeFinder();
  finishWork(w);
}
$('live-end').onclick = endStream;
function advanceStream(dt) {
  const w = book.work;
  if (!streamJob(w) || paused || !finder.open || document.hidden || liveVoice.pending || inCustody()) return;
  // Account for active real time even when rendering runs below the physics frame cap.
  const now = performance.now();
  if (finder.anchor === null) finder.anchor = now - w.onAir * 1000;
  const oldTime = w.onAir;
  w.onAir = min(shootSeconds, max(w.onAir + dt, (now - finder.anchor) / 1000));
  if (tour.site) trackSight(w);
  updateBroadcast(w, min(0.5, w.onAir - oldTime));
  awardTips(w);
  if (w.onAir + 1e-7 >= shootSeconds) {
    w.onAir = shootSeconds;
    endStream();
  }
}
function stopVoice(label = 'Mikrofoni pois') {
  liveVoice.request++;
  liveVoice.pending = false;
  liveVoice.input?.disconnect();
  liveVoice.analyser?.disconnect();
  liveVoice.media?.getTracks().forEach((t) => t.stop());
  Object.assign(liveVoice, { media: null, track: null, input: null, analyser: null, data: null, level: 0 });
  $('mic-level').value = 0;
  $('mic-state').textContent = label;
  $('mic-toggle').setAttribute('aria-pressed', 'false');
  $('mic-label').textContent = 'Avaa mikki';
}
async function toggleVoice() {
  $('mic-toggle').blur();
  if (liveVoice.pending || liveVoice.track) return stopVoice();
  if (!finder.open || !streamJob() || paused || document.hidden) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext)
    return stopVoice('Mikki ei ole käytettävissä');
  const id = ++liveVoice.request;
  liveVoice.pending = true;
  breakSight();
  finder.anchor = null;
  $('mic-state').textContent = 'Odotetaan lupaa…';
  $('mic-label').textContent = 'Peruuta';
  try {
    audioStart();
    const media = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    if (id !== liveVoice.request || !finder.open || !streamJob() || paused || document.hidden) {
      media.getTracks().forEach((t) => t.stop());
      if (id === liveVoice.request) stopVoice();
      return;
    }
    liveVoice.media = media;
    const track = media.getAudioTracks()[0];
    if (!track || track.readyState !== 'live') throw Error('No audio input');
    liveVoice.track = track;
    track.onended = () => {
      if (id === liveVoice.request) stopVoice('Mikki irrotettu');
    };
    const source = (liveVoice.input = soundContext.createMediaStreamSource(media));
    const analyser = (liveVoice.analyser = soundContext.createAnalyser());
    analyser.fftSize = 1024;
    liveVoice.data = new Float32Array(analyser.fftSize);
    source.connect(analyser); // No speaker connection, recording, speech service or upload.
    liveVoice.pending = false;
    $('mic-toggle').setAttribute('aria-pressed', 'true');
    $('mic-label').textContent = 'Sulje mikki';
  } catch (e) {
    if (id === liveVoice.request)
      stopVoice(e.name === 'NotAllowedError' ? 'Lupaa ei annettu' : 'Mikki ei toimi');
  }
}
function audienceBonus(w) {
  if (w.onAir >= liveVoice.nextBonus) {
    w.engagement = min(30, w.engagement + 3);
    liveVoice.nextBonus = w.onAir + 2;
  }
  liveVoice.replyUntil = w.onAir + 10;
}
function liveReply(w, who, line) {
  audienceBonus(w);
  chatLine(who, line);
}
function micFrame(w) {
  if (!liveVoice.track) return;
  const { analyser, data, track } = liveVoice;
  if (track.readyState !== 'live') return stopVoice('Mikki irrotettu');
  analyser.getFloatTimeDomainData(data);
  let squares = 0;
  for (const sample of data) squares += sample * sample;
  const volume = track.muted ? 0 : Math.sqrt(squares / data.length);
  liveVoice.level = max(min(1, volume * 9), liveVoice.level * 0.76);
  $('mic-level').value = liveVoice.level;
  $('mic-state').textContent = track.muted
    ? 'Mikki mykistetty'
    : volume > 0.015
      ? 'Ääni kuuluu'
      : 'Mikki auki';
  if (
    !channelChat.chorus.length &&
    volume > 0.015 &&
    w.onAir > liveVoice.replyUntil &&
    w.onAir >= liveVoice.nextBonus
  ) {
    replyToSound(w);
  }
}
function focusLiveChat() {
  release();
  $('live-input').focus();
}
$('live-form').onsubmit = (e) => {
  e.preventDefault();
  const field = $('live-input'),
    message = field.value.trim().slice(0, 100);
  if (!message || !finder.open || !streamJob()) return;
  field.value = '';
  field.blur();
  $('live-send').blur();
  replyToText(book.work, message);
};
$('live-input').onfocus = () => release();
$('mic-toggle').onclick = toggleVoice;
addEventListener('pagehide', closeFinder);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) closeFinder();
});
function lensZoom(value) {
  finder.zoom = clamp(Math.round(value * 10) / 10, 1, 3);
  camera.zoom = finder.zoom;
  camera.updateProjectionMatrix();
  $('lens-scale').textContent = finder.zoom.toLocaleString('fi-FI') + '×';
}
function viewMode() {
  return finder.open ? finder.mode : cam.mode;
}
function viewLabels() {
  const names = ['Takaa','Edestä','Silmin'];
  $('view-mode').textContent = 'F2 · ' + names[cam.mode || 0];
  $('lens-mode').textContent = 'F2 · ' + (finder.selfie ? 'Selfie' : names[finder.mode ?? 2]);
}
function cycleView() {
  if (!ready || paused || tour.site) return;
  if (finder.open) {
    if (finder.selfie) flipLens();
    finder.mode = (finder.mode + 1) % 3;
    finder.pitch = 0.025;
  } else {
    cam.mode = (cam.mode + 1) % 3;
    saveGame();
  }
  cam.eyePitch = 0;
  cam.reach = null;
  cam.orbit = 0;
  if (player.inCar) cam.yaw = player.heading;
  viewLabels();
  updateCamera(0);
  placeLens();
}
$('view-mode').onclick = $('lens-mode').onclick = function(){ this.blur(); cycleView(); };
function openFinder() {
  if (activeDispute()) return;
  if (!ready || paused || finder.open) return;
  if (inCustody()) return lockedNotice();
  if (player.robbing) return toast('Päätä nykyinen toiminto ensin');
  finder.open = true;
  finder.mode = player.inCar ? 0 : 2;
  viewLabels();
  finder.anchor = null;
  finder.selfie = false;
  finder.side = 0;
  $('lens-flip').hidden = !!player.inCar;
  $('lens-flip').setAttribute('aria-pressed', 'false');
  $('flip-label').textContent = 'Käännä';
  finder.pitch = 0.025;
  dragging = false;
  lensZoom(1);
  $('toast').hidden = true;
  $('viewfinder').hidden = false;
  document.body.classList.add('filming');
  finderHud();
  updateCamera(0);
  placeLens();
}
function closeFinder() {
  stopMovie();
  if (!finder.open) return;
  leaveSight();
  finder.deskTime = 0;
  finder.open = false;
  stopVoice();
  liveVoice.replyUntil = liveVoice.nextBonus = 0;
  resetLiveChat();
  finder.anchor = null;
  finder.selfie = false;
  if ($('viewfinder').contains(document.activeElement)) document.activeElement.blur();
  release();
  dragging = false;
  lensZoom(1);
  $('viewfinder').hidden = true;
  document.body.classList.remove('filming', 'onstream', 'lens-route');
  if (objectiveArt) objectiveArt.visible = true;
  if (ready) updateCamera(0);
}
function toggleFinder() {
  if (finder.open) closeFinder();
  else openFinder();
}
function flipLens() {
  if (!finder.open || player.inCar || tour.site) return;
  finder.deskTime = 0;
  finder.selfie = !finder.selfie;
  finder.mode = 2;
  viewLabels();
  finder.side = 0;
  finder.pitch = finder.selfie ? 0.12 : 0.025;
  lensZoom(1);
  $('lens-flip').setAttribute('aria-pressed', String(finder.selfie));
  $('flip-label').textContent = finder.selfie ? 'Maisema' : 'Käännä';
  $('lens-flip').blur();
  placeLens();
}
$('lens-flip').onclick = flipLens;
function placeLens() {
  if (!finder.open || player.inCar || finder.mode !== 2) return;
  const y = floorY(player.x, player.y) + player.jumpY;
  player.group.visible = finder.selfie;
  if (finder.selfie) {
    const view = player.heading + finder.side;
    const target = V(
      player.x,
      y + (streamJob() ? 1.54 : 1.44) + ((streamJob() ? 0.06 : 0.15) * (finder.zoom - 1)) / 2,
      -player.y,
    );
    let distance = 0.93;
    // Keep the lens on the player's side of the studio equipment.
    if (studioReady()) {
      const pc = roomScene.userData.computer;
      distance = clamp(dist(player, pc) - 0.42 * pc.scale, 0.54, 0.93);
    }
    for (let d = 0.23; d < distance + 0.04; d += 0.06) {
      const x = player.x + sin(view) * d,
        z = player.y + cos(view) * d;
      if (
        room?.plan
          ? homeCameraHit(layoutNow(), x, z, target.y)
          : room
            ? roomBlockedCamera(x, z)
            : blocked(x, z, 0.12)
      ) {
        distance = max(0.35, d - 0.09);
        break;
      }
    }
    camera.position.set(
      player.x + sin(view) * distance,
      target.y + 0.08 + finder.pitch * distance,
      -player.y - cos(view) * distance,
    );
    camera.lookAt(target);
  } else {
    camera.position.set(player.x, y + 1.62, -player.y);
    camera.rotation.set(-finder.pitch, -cam.yaw, 0, 'YXZ');
  }
  sky.position.copy(camera.position);
}
function finderHud() {
  if (!finder.open) return;
  const w = book.work,
    live = streamJob(w);
  document.body.classList.toggle('onstream', live);
  document.body.classList.toggle('lens-route', !!activeStop() && !room);
  $('lens-city').textContent = tour.site?.name || (studioReady() ? 'Striimaamo' : world.name);
  $('lens-type').textContent = live ? 'STRIIMI' : recording ? 'VIDEO' : 'KUVA';
  $('lens-job').hidden = !!w;
  $('live-data').hidden = $('live-chat').hidden = !live;
  if (!live) return;
  chatFrame(w);
  micFrame(w);
  $('live-data').classList.toggle('running', !liveVoice.pending);
  $('live-mode').textContent = liveVoice.pending ? 'TAUKO' : '● LIVE';
  $('live-time').textContent = streamTime(w);
  $('live-fill').max = shootSeconds;
  $('live-fill').value = w.onAir;
  $('live-viewers').textContent = streamAudience(w) + ' katsojaa';
  const booth = !tour.site && studioReady() && finder.selfie;
  $('live-studio').hidden = !booth && !studioIncome(w);
  $('live-studio').textContent =
    booth && studioIncome(w) < studioTier() * 40
      ? 'Studiolisään ' + Math.ceil(5 - (finder.deskTime || 0)) + ' s'
      : 'Studio +' + studioIncome(w) + ' €';
  $('live-tips').textContent = streamTips(w) ? 'Tipit +' + streamTips(w) + ' €' : '';
  $('live-tips').hidden = !streamTips(w);
  $('live-pay').textContent =
    w.onAir + 1e-7 < streamPayAt
      ? 'Palkkaan ' +
        Math.ceil(streamPayAt - w.onAir) +
        ' s' +
        (sightPay(w) ? ' · +' + sightPay(w) + ' €' : '')
      : 'Palkka ' + (contracts[w.type][2] + sightPay(w) + streamTips(w) + studioIncome(w)) + ' €';
}
$('lens-exit').onclick = closeFinder;
$('lens-photo').onclick = () => {
  snapPicture();
  $('lens-photo').blur();
};
$('lens-less').onclick = () => lensZoom(finder.zoom - 0.5);
$('lens-more').onclick = () => lensZoom(finder.zoom + 0.5);
$('lens-scale').onclick = () => lensZoom(1);
$('lens-job').onclick = () => {
  if (!finder.open || book.work || player.robbing) return;
  const id = contracts.findIndex((c) => c[4] === 'stream');
  startWork(id);
  $('lens-job').blur();
};
