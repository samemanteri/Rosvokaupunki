// Places share a stage coordinate system, independent of the currently loaded city.
// Each entry holds the focal span of the model, not the size of its background.
const sights = [
  ['fuji', 'Fuji', 'Japani', 'Kawaguchi', 1, 30, 17, 'Lumi ja järvi samassa kuvassa!'],
  ['paris', 'Eiffel-torni', 'Ranska', 'Pariisi', 2, 33, 6, 'Tuonne huipulle haluaisin!'],
  ['moai', 'Moai-patsaat', 'Chile', 'Rapa Nui', 3, 23, 14, 'Näyttää siltä, että ne katsoo meitä.'],
  [
    'pisa',
    'Pisan kalteva torni',
    'Italia',
    'Pisa',
    2,
    31,
    5,
    'Kallistin jo puhelinta, mutta torni on yhä vinossa.',
  ],
  ['alps', 'Matterhorn', 'Sveitsi', 'Alpit', 2, 35, 13, 'Tulee kylmä jo tuota huippua katsellessa!'],
  ['giza', 'Gizan suuri sfinksi', 'Egypti', 'Giza', 2, 21, 17, 'Pyramiditkin näkyy!'],
  [
    'helsinki',
    'Tuomiokirkko',
    'Suomi',
    'Helsinki',
    4,
    30,
    13,
    'Senaatintorin portaat! Tuolla on tullut istuttua.',
  ],
  ['stones', 'Stonehenge', 'Englanti', 'Wiltshire', 2, 19, 17, 'Miten nuo kivet on saatu tuonne ylös?'],
].map(([id, name, country, area, low, high, radius, comment]) => ({
  id,
  name,
  country,
  area,
  low,
  high,
  radius,
  comment,
}));
const sightRate = 120,
  sightHold = 3;
const tour = {
  site: null,
  scene: null,
  lens: new T.PerspectiveCamera(45, 1, 0.15, 1200),
  yaw: 0,
  tilt: 0,
  progress: 0,
  last: null,
};
function validSights(list) {
  return Array.isArray(list) ? sights.filter((s) => list.includes(s.id)).map((s) => s.id) : [];
}
function sightPay(w) {
  return streamJob(w) ? (w.sights?.length || 0) * sightRate : 0;
}
function breakSight() {
  tour.progress = 0;
  tour.last = null;
}
function centerSight() {
  tour.yaw = tour.tilt = 0;
  lensZoom(1);
  $('sight-center').blur();
  $('sight-open').blur();
}
function dismissSights() {
  if (!$('sight-menu').open) return;
  $('sight-menu').close();
  paused = false;
  finder.anchor = null;
  document.activeElement?.blur();
}
function showSights() {
  if (!finder.open || paused) return;
  if (player.inCar || player.robbing || player.wanted || inCustody())
    return toast('Avaa kuvausmatkat jalan ilman etsintää.');
  if (book.work && !streamJob()) return toast('Päätä nykyinen työ ennen kuvausmatkaa.');
  release();
  dragging = false;
  breakSight();
  if (liveVoice.pending || liveVoice.track) stopVoice();
  paused = true;
  finder.anchor = null;
  saveGame();
  const list = $('sight-list'),
    visited = book.work?.sights || [];
  list.replaceChildren();
  for (const site of sights) {
    const b = ui(list, 'button'),
      seen = visited.includes(site.id);
    b.id = 'visit-' + site.id;
    b.classList.toggle('seen', seen);
    if (site === tour.site) b.setAttribute('aria-current', 'true');
    const card = document.createElement('img');
    card.alt = '';
    if (sightPreviews[site.id]) card.src = sightPreviews[site.id];
    b.append(card);
    ui(b, 'b', site.name);
    ui(b, 'small', site.area + ' · ' + site.country);
    ui(b, 'span', seen ? '✓ Kuvattu' : '+' + sightRate + ' €');
    b.onclick = () => visitSight(site);
  }
  $('sight-count').textContent = streamJob()
    ? visited.length + ' / ' + sights.length + ' kuvattu · +' + sightPay(book.work) + ' €'
    : 'Aloita lähetys kameran Striimaa-painikkeella.';
  $('sight-home').hidden = !tour.site;
  $('sight-home').textContent = 'Palaa · ' + world.name;
  $('sight-menu').showModal();
  $('sight-menu').scrollTop = 0;
}
function releaseScenery() {
  if (!tour.scene) return;
  tour.scene.traverse((o) => {
    if (o.isLight) o.shadow?.map?.dispose();
  });
  disposeGroup(tour.scene);
  tour.scene = null;
}
function leaveSight() {
  dismissSights();
  if (!tour.site) return;
  releaseScenery();
  tour.site = null;
  document.body.classList.remove('touring');
  $('sight-state').hidden = $('sight-center').hidden = true;
  $('lens-flip').hidden = !!player.inCar;
  centerSight();
  breakSight();
  release();
  placeLens();
  finderHud();
}
function visitSight(site) {
  const next = buildScenery(site.id);
  if (finder.selfie) flipLens();
  releaseScenery();
  tour.scene = next;
  tour.site = site;
  centerSight();
  breakSight();
  dismissSights();
  $('lens-flip').hidden = true;
  $('sight-state').hidden = $('sight-center').hidden = false;
  document.body.classList.add('touring');
  finderHud();
  positionSight();
  sightStatus();
}
function positionSight() {
  const { lens, site: s } = tour;
  const aspect = innerWidth / innerHeight;
  const mid = (s.high + s.low) * 0.5;
  // Keep the summit or spire below the live controls, even in a short window.
  let heightLimit = 0.65,
    offset = 0;
  if (streamJob()) {
    const short = innerHeight <= 520,
      compact = innerWidth <= 850;
    const top = short ? 54 : compact ? (innerHeight <= 650 ? 242 : innerWidth <= 610 ? 284 : 304) : 204;
    const bottom = short ? 80 : compact ? (innerHeight <= 650 ? 207 : innerWidth <= 610 ? 245 : 278) : 128;
    const free = max(84, innerHeight - top - bottom);
    heightLimit = clamp((0.89 * free) / innerHeight, 0.15, 0.54);
    offset = clamp((top - bottom) / innerHeight, -0.16, 0.19);
  }
  const span = max(45, (s.high - s.low) / heightLimit, (2 * s.radius) / (aspect * 0.77));
  lens.aspect = aspect;
  lens.fov = (360 / PI) * Math.atan(span / 132);
  lens.zoom = finder.zoom;
  lens.updateProjectionMatrix();
  lens.projectionMatrix.elements[9] = offset;
  lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
  lens.position.set(
    0,
    s.id === 'stones' || s.id === 'moai' || s.id === 'giza' ? 8 : s.id === 'fuji' || s.id === 'alps' ? 10 : 6,
    66,
  );
  lens.rotation.set(Math.atan((mid - lens.position.y) / 66) - tour.tilt, -tour.yaw, 0, 'YXZ');
  lens.updateMatrixWorld();
}
function inSight() {
  const { site: s, lens } = tour;
  const mid = (s.high + s.low) / 2;
  for (const [x, y] of [
    [0, s.high],
    [0, s.low],
    [-s.radius, mid],
    [s.radius, mid],
  ]) {
    const p = V(x, y, 0).project(lens);
    if (!(p.z > -1 && p.z < 1 && abs(p.x) < 0.95 && abs(p.y) < 0.9)) return false;
  }
  const center = V(0, mid, 0).project(lens);
  return abs(center.x) < 0.5 && abs(center.y) < 0.45;
}
// Count only successive, in-frame samples of the same active broadcast.
function trackSight(w) {
  const s = tour.site;
  if (!s || !finder.open || !streamJob(w) || paused || liveVoice.pending || document.hidden || !inSight())
    return breakSight();
  if (w.sights.includes(s.id)) return;
  if (tour.last !== null) tour.progress += clamp(w.onAir - tour.last, 0, 0.5);
  tour.last = w.onAir;
  if (tour.progress + 1e-7 < sightHold) return;
  w.sights.push(s.id);
  if (book.pocket.shots.includes(s.id) && !book.pocket.done.includes(s.id)) book.pocket.done.push(s.id);
  liveReply(w, (sights.indexOf(s) * 5 + 3) % regulars.length, s.comment);
  saveGame();
}
function sightStatus() {
  const w = book.work,
    s = tour.site,
    live = streamJob(w),
    seen = live && w.sights.includes(s.id);
  const title = innerWidth <= 850 ? s.name + ' · ' : '';
  const label = !live
    ? 'Striimaa tästä · +120 €'
    : seen
      ? '✓ Kuvattu · +120 €'
      : liveVoice.pending
        ? 'Tauolla'
        : !inSight()
          ? 'Keskitä kohde kuvaan'
          : 'Pidä kuvassa ' + Math.ceil(sightHold - tour.progress) + ' s · +120 €';
  if ($('sight-status').textContent !== title + label) $('sight-status').textContent = title + label;
  $('sight-meter').hidden = !live || seen;
  $('sight-meter').value = tour.progress;
}
function renderSight() {
  positionSight();
  renderer.render(tour.scene, tour.lens);
}
function sightFrame(dt) {
  const w = book.work;
  const speed = (dt * 0.6) / finder.zoom;
  tour.yaw += speed * (Number(!!keys.ArrowRight) - Number(!!keys.ArrowLeft));
  tour.tilt = clamp(tour.tilt + speed * (Number(!!keys.ArrowDown) - Number(!!keys.ArrowUp)), -1.2, 1.2);
  // WASD or arrows pan without steering the character back in the city.
  tour.yaw += speed * (Number(!!keys.KeyD) - Number(!!keys.KeyA));
  tour.yaw = atan2(sin(tour.yaw), cos(tour.yaw));
  tour.tilt = clamp(tour.tilt + speed * (Number(!!keys.KeyS) - Number(!!keys.KeyW)), -1.2, 1.2);
  positionSight();
  if (streamJob(w)) {
    const before = w.onAir;
    advanceStream(dt);
    if (!tour.site) return;
    if (floor(before / 4) !== floor(w.onAir / 4)) saveGame();
  }
  finderHud();
  sightStatus();
  renderer.render(tour.scene, tour.lens);
}
$('sight-open').onclick = showSights;
$('sight-go').onclick = () => {
  resume();
  openFinder();
  showSights();
};
$('sight-close').onclick = dismissSights;
$('sight-menu').oncancel = (e) => {
  e.preventDefault();
  dismissSights();
};
$('sight-center').onclick = centerSight;
$('sight-home').onclick = leaveSight;
