// The audio element survives navigation. No network request or playback until a player action.
const radioSaved = read(SLOT + '.radio') || {};
const radio = {
  audio: new Audio(),
  track: clamp(Number.isInteger(radioSaved.track) ? radioSaved.track : 1, 1, radioSongs.length),
  volume: Number.isFinite(radioSaved.volume) ? clamp(radioSaved.volume, 0, 1) : 0.26,
  station: 0,
  filter: 'local',
  preview: 0,
  shuffle: radioSaved.shuffle === true,
  likes: new Set(
    radioSongs
      .filter((s) => Array.isArray(radioSaved.likes) && radioSaved.likes.includes(s.n))
      .map((s) => s.n),
  ),
  imported: new Map(),
  generation: 0,
  loaded: 0,
  objectUrl: null,
  note: '',
  resume: false,
};
radio.audio.preload = 'none';
radio.audio.volume = radio.volume;
function saveRadio() {
  store(SLOT + '.radio', {
    track: radio.track,
    volume: radio.volume,
    shuffle: radio.shuffle,
    likes: [...radio.likes],
  });
}
const localSong = (s) => s.bundled || radio.imported.has(s.n);
const radioTime = (t) =>
  Number.isFinite(t) ? floor(t / 60) + ':' + String(floor(t % 60)).padStart(2, '0') : '0:00';
const radioSong = () => radioSongs[radio.track - 1];
function radioList() {
  return radioSongs.filter(
    (s) =>
      (!radio.station || Math.ceil(s.n / 5) === radio.station) &&
      (radio.filter === 'all' ||
        (radio.filter === 'local' && localSong(s)) ||
        (radio.filter === 'voice' && s.vocals) ||
        (radio.filter === 'inst' && !s.vocals) ||
        (radio.filter === 'liked' && radio.likes.has(s.n))),
  );
}
function radioChanges() {
  if ($('radio-title')) renderRadio();
  const home = $('app-music');
  if (home) home.textContent = '♫  Musiikki' + (radio.audio.paused ? '' : '  ·  ' + radioSong().name);
}
function releaseTune() {
  radio.generation++;
  radio.audio.pause();
  radio.loaded = 0;
  radio.resume = false;
  radio.audio.removeAttribute('src');
  radio.audio.load();
  if (radio.objectUrl) URL.revokeObjectURL(radio.objectUrl);
  radio.objectUrl = null;
}
async function playTune(number) {
  const song = radioSongs[number - 1],
    audio = radio.audio;
  if (!song) return;
  radio.preview = 0;
  if (!localSong(song)) {
    radio.preview = number;
    radio.note = song.name + ' · Kuuntele Sunossa tai tuo äänitiedosto tähän.';
    radioChanges();
    return;
  }
  if (number !== radio.loaded) {
    releaseTune();
    radio.track = number;
    saveRadio();
    if (radio.imported.has(number))
      audio.src = radio.objectUrl = URL.createObjectURL(radio.imported.get(number));
    else {
      const packed = $('mp3-' + number);
      audio.src = packed ? 'data:audio/mpeg;base64,' + packed.textContent.trim()
        : 'music/track-' + String(number).padStart(2, '0') + '.mp3';
    }
    radio.loaded = number;
  }
  const current = ++radio.generation;
  radio.note = !radio.volume ? 'Äänenvoimakkuus on nollassa. Nosta Ääni-liukusäädintä.' : '';
  radio.resume = false;
  try {
    await audio.play();
    if (current !== radio.generation) return;
    if (!$('radio-title')) toast('♫ ' + song.name + ' · ' + radioStations[floor((song.n - 1) / 5)][0], 2200);
  } catch (e) {
    if (current !== radio.generation || e.name === 'AbortError') return;
    releaseTune();
    radio.note = 'Ääni ei auennut. Pidä music-kansio pelin vieressä tai tuo äänitiedosto.';
    if (!$('radio-title')) toast(radio.note, 3200);
  }
  radioChanges();
}
function pauseTune() {
  radio.generation++;
  radio.resume = false;
  radio.audio.pause();
  radioChanges();
}
function toggleTune() {
  if (!radio.audio.paused) pauseTune();
  else if (localSong(radioSong()) && radioList().includes(radioSong())) playTune(radio.track);
  else skipTune(1);
}
function skipTune(dir) {
  const songs = radioList().filter(localSong);
  if (!songs.length) {
    pauseTune();
    radio.note = 'Valinnassa ei ole paikallisia kappaleita.';
    radioChanges();
    return;
  }
  let i = songs.findIndex((s) => s.n === radio.track);
  if (radio.shuffle && songs.length > 1 && dir > 0 && i >= 0)
    i = (i + 1 + floor(Math.random() * (songs.length - 1))) % songs.length;
  else if (i < 0) i = dir > 0 ? 0 : songs.length - 1;
  else i = (i + dir + songs.length) % songs.length;
  if (songs[i].n === radio.loaded) radio.audio.currentTime = 0;
  playTune(songs[i].n);
}
radio.audio.onended = () => skipTune(1);
function radioProgress() {
  const bar = $('radio-progress');
  if (!bar) return;
  const t = radio.loaded === radio.track ? radio.audio.currentTime : 0;
  const duration =
    radio.loaded === radio.track && Number.isFinite(radio.audio.duration)
      ? radio.audio.duration
      : radioSong().seconds;
  bar.max = duration;
  bar.value = t;
  bar.disabled = !radio.loaded;
  $('radio-time').textContent = radioTime(t) + ' / ' + radioTime(duration);
}
radio.audio.ontimeupdate = radioProgress;
radio.audio.ondurationchange = radioProgress;
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !radio.audio.paused) {
    radio.resume = true;
    radio.audio.pause();
    radioChanges();
  } else if (!document.hidden && radio.resume) playTune(radio.track);
});
let radioDB;
function radioStorage() {
  if (!radioDB)
    radioDB = new Promise((resolve, reject) => {
      const req = indexedDB.open((window.NET_ACCOUNT?'net.'+window.NET_ACCOUNT.id+'.':'')+'rosvokaupunki-radio', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('songs');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  return radioDB;
}
async function loadTunes() {
  try {
    const db = await radioStorage();
    const req = db.transaction('songs').objectStore('songs').openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (!c) {
        radioChanges();
        return;
      }
      if (
        Number.isInteger(c.key) &&
        radioSongs[c.key - 1] &&
        c.value instanceof Blob &&
        !radio.imported.has(c.key)
      )
        radio.imported.set(c.key, c.value);
      c.continue();
    };
  } catch {} // Bundled MP3s still work if storage is disabled.
}
async function importTune(song, file) {
  if (!file) return;
  if (!file.size || file.size > 40 * 1024 * 1024 || !/^audio\//i.test(file.type)) {
    radio.note = 'Valitse enintään 40 Mt:n äänitiedosto.';
    radioChanges();
    return;
  }
  const url = URL.createObjectURL(file),
    probe = new Audio();
  try {
    await new Promise((ok, fail) => {
      const timer = setTimeout(() => fail(Error('timeout')), 12000);
      probe.onloadedmetadata = () => {
        clearTimeout(timer);
        Number.isFinite(probe.duration) && probe.duration > 0 ? ok() : fail(Error('empty'));
      };
      probe.onerror = () => {
        clearTimeout(timer);
        fail(Error('audio'));
      };
      probe.preload = 'metadata';
      probe.src = url;
    });
  } catch {
    radio.note = 'Selaimesi ei pystynyt lukemaan äänitiedostoa.';
    radioChanges();
    return;
  } finally {
    probe.removeAttribute('src');
    probe.load();
    URL.revokeObjectURL(url);
  }
  if (radio.loaded === song.n) releaseTune();
  if (radio.preview === song.n) {
    releaseTune();
    radio.track = song.n;
    radio.preview = 0;
    saveRadio();
  }
  radio.imported.set(song.n, file);
  radio.note = 'Tuotu · ' + song.name;
  try {
    const db = await radioStorage();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('songs', 'readwrite');
      tx.objectStore('songs').put(file, song.n);
      tx.oncomplete = resolve;
      tx.onabort = reject;
    });
  } catch {
    radio.note = 'Tiedosto toimii vain tässä istunnossa. Tallennustila ei riittänyt.';
  }
  radioChanges();
}
function radioPanel(body) {
  const root = ui(body, 'section', '', 'radio-ui');
  root.id = 'radio-ui';
  const card = ui(root, 'div', '', 'radio-player');
  const mast = ui(card, 'div', '', 'radio-mast');
  ui(mast, 'div', '♫', 'radio-vinyl');
  const labels = ui(mast, 'div');
  ui(labels, 'small').id = 'radio-genre';
  ui(labels, 'strong').id = 'radio-title';
  ui(labels, 'span').id = 'radio-time';
  function slider(parent, id, label, change) {
    const r = ui(parent, 'input');
    r.type = 'range';
    r.min = 0;
    r.step = 0.1;
    r.id = id;
    r.setAttribute('aria-label', label);
    r.oninput = () => change(Number(r.value));
    return r;
  }
  slider(card, 'radio-progress', 'Kappaleen kohta', (v) => {
    if (radio.loaded) radio.audio.currentTime = v;
  });
  const controls = ui(card, 'div', '', 'radio-controls');
  function action(id, s, label, fn) {
    const b = btn(controls, s, fn);
    b.title = label;
    b.id = 'radio-' + id;
    b.setAttribute('aria-label', label);
    return b;
  }
  action('shuffle', '⤨', 'Satunnaistoisto', () => {
    radio.shuffle = !radio.shuffle;
    saveRadio();
    renderRadio();
  });
  action('prev', '◀◀', 'Edellinen kappale', () => skipTune(-1));
  action('play', '▶', 'Toista', toggleTune);
  action('next', '▶▶', 'Seuraava kappale', () => skipTune(1));
  action('like', '♡', 'Suosikki', () => {
    const n = radio.track;
    if (radio.likes.has(n)) radio.likes.delete(n);
    else radio.likes.add(n);
    saveRadio();
    renderRadio();
  });
  const line = ui(card, 'label', 'Ääni', 'radio-volume');
  const vol = slider(line, 'radio-volume', 'Musiikin voimakkuus', (v) => {
    radio.volume = radio.audio.volume = v / 100;
    if (!v || radio.note.startsWith('Äänenvoimakkuus')) {
      radio.note = v ? '' : 'Äänenvoimakkuus on nollassa. Nosta Ääni-liukusäädintä.';
      $('radio-note').textContent = radio.note;
    }
    saveRadio();
  });
  vol.max = 100;
  vol.step = 1;
  vol.value = Math.round(radio.volume * 100);
  const more = ui(card, 'div', '', 'radio-links');
  const link = ui(more, 'a', 'Kuuntele Sunossa ↗');
  link.id = 'radio-link';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const file = ui(more, 'input');
  file.type = 'file';
  file.accept = 'audio/*';
  file.hidden = true;
  file.id = 'radio-file';
  btn(more, 'Tuo tiedosto', () => {
    const target = radioSongs[radio.preview - 1] || radioSong();
    file.value = '';
    file.onchange = () => importTune(target, file.files?.[0]);
    file.click();
  }).id = 'radio-import';
  ui(root, 'div', '', 'radio-note').id = 'radio-note';
  const menu = ui(root, 'div', '', 'radio-menus');
  function select(label, name, items) {
    const s = ui(menu, 'select');
    s.id = 'radio-' + name;
    s.setAttribute('aria-label', label);
    for (const [v, title] of items) ui(s, 'option', title).value = v;
    s.value = radio[name];
    s.onchange = () => {
      radio[name] = name === 'station' ? Number(s.value) : s.value;
      radio.note = '';
      radio.preview = 0;
      renderRadio();
      $('radio-queue').scrollTop = 0;
    };
  }
  select('Kanava', 'station', [
    [0, 'Kaikki kanavat'],
    ...radioStations.map(([name, desc], i) => [i + 1, name + ' · ' + desc]),
  ]);
  select('Rajaus', 'filter', [
    ['all', 'Kaikki ja Suno-linkit'],
    ['local', 'Soitettavat'],
    ['voice', 'Laulu'],
    ['inst', 'Soitinmusiikki'],
    ['liked', 'Suosikit'],
  ]);
  ui(root, 'small').id = 'radio-count';
  ui(root, 'div', '', 'radio-queue').id = 'radio-queue';
  ui(
    root,
    'small',
    'Peli · 8 edellinen · 9 seuraava · 0 tauko / jatka',
    'radio-help',
  );
  renderRadio();
  if (!radioDB) loadTunes();
}
function renderRadio() {
  const s = radioSong(),
    active = !radio.audio.paused,
    station = radioStations[floor((s.n - 1) / 5)];
  const hue = (floor((s.n - 1) / 5) * 41 + 246) % 360;
  $('radio-ui').style.setProperty('--radio-hue', hue);
  $('radio-ui').classList.toggle('radio-on', active);
  $('radio-title').textContent = s.name;
  $('radio-genre').textContent = station[0] + ' · ' + s.genre;
  $('radio-note').textContent = radio.note;
  $('radio-link').href = 'https://suno.com/song/' + (radioSongs[radio.preview - 1] || s).id;
  $('radio-play').textContent = active ? 'Ⅱ' : '▶';
  $('radio-play').title = active ? 'Tauko' : localSong(s) ? 'Toista' : 'Toista seuraava paikallinen kappale';
  $('radio-play').setAttribute('aria-label', $('radio-play').title);
  $('radio-shuffle').setAttribute('aria-pressed', String(radio.shuffle));
  $('radio-like').setAttribute('aria-pressed', String(radio.likes.has(s.n)));
  $('radio-like').textContent = radio.likes.has(s.n) ? '♥' : '♡';
  const queue = $('radio-queue'),
    top = queue.scrollTop,
    items = radioList();
  queue.replaceChildren();
  $('radio-count').textContent =
    items.length + ' kappaletta · ' + items.filter(localSong).length + ' pelissä';
  if (!items.length) ui(queue, 'p', 'Ei kappaleita tällä valinnalla.');
  for (const item of items) {
    const row = btn(queue, '', () => playTune(item.n), false, 'radio-item');
    row.dataset.track = item.n;
    row.setAttribute('aria-current', String(item === s));
    ui(row, 'span', item === s && active ? '♫' : String(item.n).padStart(2, '0'));
    const label = ui(row, 'div');
    ui(label, 'b', item.name);
    ui(label, 'small', item.genre + ' · ' + (item.vocals ? 'Laulu' : 'Instrumentaali'));
    ui(row, 'small', localSong(item) ? radioTime(item.seconds) : 'Suno ↗');
  }
  queue.scrollTop = top;
  radioProgress();
}
