// Photos live in a separate local album. Save files and the normal autosave never contain image data.
const photoAlbum = {
  db: null,
  temporary: new Map(),
  writes: Promise.resolve(),
  view: 0,
  url: null,
};
function photoDatabase() {
  if (!photoAlbum.db)
    photoAlbum.db = new Promise((resolve, reject) => {
      const req = indexedDB.open((window.NET_ACCOUNT?'net.'+window.NET_ACCOUNT.id+'.':'')+'rosvokaupunki.gallery', 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore('pictures');
        req.result.createObjectStore('thumbnails');
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          photoAlbum.db = null;
        };
        resolve(db);
      };
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(Error('Album busy'));
    }).catch((e) => {
      photoAlbum.db = null;
      throw e;
    });
  return photoAlbum.db;
}
async function photoRequest(storeName, id) {
  const db = await photoDatabase();
  return new Promise((resolve, reject) => {
    const store = db.transaction(storeName).objectStore(storeName);
    const req = id ? store.get(id) : store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function changePhoto(meta, blob) {
  const db = await photoDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['thumbnails', 'pictures'], 'readwrite');
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error);
    for (const [name, value] of [
      ['pictures', blob],
      ['thumbnails', meta],
    ]) {
      const store = transaction.objectStore(name);
      if (blob) store.put(value, meta.id);
      else store.delete(meta.id);
    }
  });
}
function photoButton(meta) {
  const b = $('lens-gallery');
  let preview = b.querySelector('img');
  b.querySelector('svg').style.display = meta ? 'none' : '';
  if (!meta) return preview?.remove();
  if (!preview) {
    preview = document.createElement('img');
    preview.alt = '';
    b.prepend(preview);
  }
  preview.src = meta.thumb;
}
function snapPicture() {
  if (!ready || paused) return;
  if (tour.site) renderSight();
  else renderDrive();
  savePicture();
}
function savePicture(fan = null, poster = null) {
  const surface = poster || renderer.domElement,
    canvas = document.createElement('canvas');
  canvas.width = 410;
  canvas.height = 274;
  const scale = max(canvas.width / surface.width, canvas.height / surface.height);
  const w = surface.width * scale,
    h = surface.height * scale;
  canvas.getContext('2d').drawImage(surface, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  const meta = {
    id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2),
    city: tour.site?.name || world.name,
    fan,
    at: Date.now(),
    time: hourText(),
    selfie: finder.open && finder.selfie,
    width: surface.width,
    height: surface.height,
    thumb: canvas.toDataURL('image/jpeg', 0.84),
  };
  const encoded = new Promise((resolve) => surface.toBlob(resolve, 'image/png'));
  const currentBook = book;
  photoButton(meta);
  book.photos++;
  if (fan) book.fanPhotos++;
  const before = book.work;
  if (!fan && !poster) checkStop('photo');
  const notify = before === book.work;
  saveGame();
  tone(700, 0.11, 0.24);
  if (notify && !poster) toast('Kuva otettu · Tallennetaan…', 1400);
  // Start encoding in the render task, then serialize writes so immediate gallery opens see every photo.
  photoAlbum.writes = photoAlbum.writes.then(async () => {
    const blob = await encoded;
    if (!blob) {
      if (currentBook === book) toast('Kuvaa ei saatu talteen. Yritä uudelleen.');
      return;
    }
    try {
      await changePhoto(meta, blob);
      if (notify && !paused && currentBook === book)
        toast(fan ? 'Fanikuva · ' + fan + ' · U → Galleria' : 'Kuva tallennettu · U → Galleria', 2100);
    } catch {
      meta.session = true;
      photoAlbum.temporary.set(meta.id, { meta, blob });
      if (currentBook === book)
        toast('Kuva säilyy vain tämän istunnon ajan. Voit ladata sen Galleriasta.', 4500);
    }
  });
}
function releasePhoto() {
  clearMovies();
  if (photoAlbum.url) URL.revokeObjectURL(photoAlbum.url);
  photoAlbum.url = null;
}
function hideGallery() {
  closeTubeChat();
  photoAlbum.view++;
  releasePhoto();
  $('gallery').hidden = true;
  $('gallery').replaceChildren();
  $('dialog').classList.remove('album');
}
function openGallery(from = 'camera') {
  if (!ready || inCustody() || player.robbing) return;
  openMenu(false);
  $('guide').hidden = true;
  $('dialog').classList.add('album');
  let channel = from === 'tube' || from === 'videos',
    fansOnly = false;
  const root = $('gallery');
  root.hidden = false;
  function reset() {
    closeTubeChat();
    releasePhoto();
    root.replaceChildren();
    $('dialog').scrollTop = 0;
    return ++photoAlbum.view;
  }
  function show(items, index) {
    const version = reset();
    const meta = items[index];
    const top = ui(root, 'div', '', 'album-row');
    btn(top, channel ? '‹ Mun Tube' : '‹ Kaikki kuvat', list).id = 'photo-back';
    ui(top, 'strong', (meta.fan ? 'Fanikuva · ' + meta.fan + ' · ' : '') + meta.city + ' · ' + meta.time);
    ui(top, 'span', index + 1 + ' / ' + items.length);
    btn(top, '←', () => show(items, index - 1), index === 0).setAttribute('aria-label', 'Edellinen kuva');
    btn(top, '→', () => show(items, index + 1), index === items.length - 1).setAttribute(
      'aria-label',
      'Seuraava kuva',
    );
    const large = ui(root, 'img');
    large.id = 'photo-large';
    large.alt = meta.city + ' · ' + meta.time;
    const actions = ui(root, 'div', '', 'album-row');
    ui(
      actions,
      'strong',
      meta.width + ' × ' + meta.height + '  ·  ' + new Date(meta.at).toLocaleDateString('fi-FI'),
    );
    const post = btn(
      actions,
      meta.post ? 'Muokkaa julkaisua' : 'Julkaise Mun Tubessa',
      () => {
        if ($('tube-caption')) return $('tube-caption').focus();
        channelEditor(root, meta, () => {
          channel = true;
          list();
        });
      },
      true,
      'accent',
    );
    post.id = 'post-open';
    if (meta.post) {
      postComments(root, meta.post);
      btn(
        actions,
        'Poista kanavalta',
        async () => {
          if (!confirm('Poistetaanko julkaisu? Kuva jää galleriaan.')) return;
          try {
            await updatePost(meta, null);
            if (version === photoAlbum.view) list();
          } catch {
            if (version === photoAlbum.view) ui(root, 'p', 'Poisto ei onnistunut.');
          }
        },
        false,
        'danger',
      ).id = 'post-remove';
    }
    const save = btn(actions, 'Lataa PNG', null, true);
    save.id = 'photo-export';
    const remove = btn(
      actions,
      'Poista kuva',
      async () => {
        if (
          !confirm(
            meta.post
              ? 'Poistetaanko sekä kuva että sen julkaisu Mun Tubesta?'
              : 'Poistetaanko tämä kuva galleriasta?',
          )
        )
          return;
        remove.disabled = true;
        try {
          if (meta.session) photoAlbum.temporary.delete(meta.id);
          else await changePhoto(meta, null);
          if (version === photoAlbum.view) list();
        } catch {
          remove.disabled = false;
          if (version === photoAlbum.view) ui(root, 'p', 'Poisto ei onnistunut. Yritä uudelleen.');
        }
      },
      false,
      'danger',
    );
    remove.id = 'photo-remove';
    remove.hidden = channel;
    const picture = meta.session
      ? Promise.resolve(photoAlbum.temporary.get(meta.id)?.blob)
      : photoRequest('pictures', meta.id);
    picture
      .then((blob) => {
        if (version !== photoAlbum.view) return;
        if (!blob) throw Error('Missing picture');
        large.src = photoAlbum.url = URL.createObjectURL(blob);
        post.disabled = save.disabled = false;
        save.onclick = () => downloadFile(blob, 'Rosvokaupunki-' + meta.at + '.png');
      })
      .catch(() => {
        if (version === photoAlbum.view) ui(root, 'p', 'Kuvan avaaminen ei onnistunut.');
      });
  }
  async function list() {
    const version = reset();
    const heading = ui(root, 'h1', channel ? 'Mun Tube' : 'Galleria');
    if (channel) {
      heading.className = 'channel-title';
      const nav = ui(root, 'nav', '', 'tube-tabs');
      nav.setAttribute('aria-label', 'Mun Tube');
      const posts = btn(nav, 'Omat kuvat', list);
      const feed = btn(nav, 'Muiden kuvat', () => showFeed());
      const movies = btn(nav, 'Videot', () => { change(movies); moviePanel(root); });
      movies.id = 'tube-videos';
      const messages = btn(nav, 'Chatti', () => showChat());
      const fans = btn(nav, 'Fanit', () => {
        change(fans);
        fanPanel(root, () => {
          channel = false;
          fansOnly = true;
          list();
        });
      });
      fans.id = 'tube-fans';
      posts.id = 'tube-posts';
      feed.id = 'tube-feed';
      messages.id = 'tube-chat';
      posts.setAttribute('aria-current', 'page');
      function change(button) {
        clearMovies();
        ++photoAlbum.view;
        closeTubeChat();
        while (root.lastElementChild !== nav) root.lastElementChild.remove();
        for (const tab of nav.children) tab.removeAttribute('aria-current');
        button.setAttribute('aria-current', 'page');
        $('dialog').scrollTop = 0;
      }
      function showChat(actor) {
        if (messages.hasAttribute('aria-current')) return;
        if (actor !== undefined) tubeTalk.selected = actor;
        change(messages);
        openTubeChat(root, showFeed);
      }
      function showFeed(id) {
        change(feed);
        openTubeFeed(root, showChat, id);
        feed.textContent = 'Muiden kuvat';
      }
      if (book.tube.unread.length) ui(feed, 'small', book.tube.unread.length, 'tube-badge');
      if (from === 'videos') { from='tube'; movies.click(); return; }
      tubePreview(root, showFeed);
      ui(root, 'p', (book.look.name || 'Oma kanava') + ' · Pelin sisäiset julkaisut ja kommentit');
    }
    const status = ui(root, 'p', 'Haetaan kuvia…');
    await photoAlbum.writes;
    let items = [],
      unavailable = false;
    try {
      items = await photoRequest('thumbnails');
    } catch {
      unavailable = true;
    }
    if (version !== photoAlbum.view) return;
    for (const { meta } of photoAlbum.temporary.values()) items.push(meta);
    items.sort((a, b) => b.at - a.at);
    photoButton(items[0]);
    const fanTotal = items.filter((m) => m.fan).length;
    if (!channel && fansOnly) items = items.filter((m) => m.fan);
    if (channel) items = items.filter((i) => i.post).sort((a, b) => b.post.at - a.post.at);
    status.textContent = channel
      ? items.length
        ? items.length +
          (items.length === 1 ? ' julkaisu' : ' julkaisua') +
          ' · ♥ ' +
          items.reduce((s, m) => s + m.post.likes, 0) +
          ' tykkäystä'
        : 'Kanavallasi ei ole vielä julkaisuja. Lisää kuva galleriasta tai ota uusi kuva.'
      : items.length
        ? items.length + (items.length === 1 ? ' kuva' : ' kuvaa') + ' · Uusimmat ensin'
        : 'Ota ensimmäinen kuva P-näppäimellä tai kameran laukaisimella.';
    if (!channel && fansOnly && !items.length)
      status.textContent = 'Kutsu fani Mun Tubesta ja paina 5 hänen lähellään.';
    if (unavailable || photoAlbum.temporary.size)
      ui(
        root,
        'p',
        'Selaintallennus ei ole käytettävissä kaikille kuville. Lataa istuntokuvat talteen ennen sulkemista.',
      );
    const actions = ui(root, 'div', '', 'album-row');
    btn(
      actions,
      from !== 'camera' ? 'Avaa kamera' : '‹ Takaisin kameraan',
      () => {
        resume();
        openFinder();
      },
      false,
      'accent',
    ).id = 'album-camera';
    btn(
      actions,
      channel ? '+ Lisää kuva' : 'Mun Tube',
      () => {
        channel = !channel;
        fansOnly = false;
        list();
      },
      false,
      'channel-link',
    ).id = 'album-toggle';
    if (!channel) btn(actions,'Videot',()=>openGallery('videos')).id='gallery-videos';
    if (!channel && (fanTotal || fansOnly))
      btn(actions, fansOnly ? 'Kaikki kuvat' : 'Fanikuvat · ' + fanTotal, () => {
        fansOnly = !fansOnly;
        list();
      }).id = 'photo-fans';
    const grid = ui(root, 'div');
    grid.id = 'photo-grid';
    for (const [i, meta] of items.entries()) {
      const tile = btn(grid, '', () => show(items, i));
      const img = ui(tile, 'img');
      img.alt = '';
      img.loading = 'lazy';
      img.src = meta.thumb;
      ui(
        tile,
        'b',
        channel
          ? meta.post.caption || meta.city
          : meta.fan
            ? '♥ Fanikuva · ' + meta.fan
            : meta.city + ' · ' + meta.time,
      );
      if (channel) {
        ui(
          tile,
          'span',
          '♥ ' + meta.post.likes + '  ·  ' + meta.post.comments.length + ' kommenttia  ·  ' + meta.city,
        );
        continue;
      }
      if (meta.post) ui(tile, 'span', '✓ Mun Tube');
      ui(
        tile,
        'span',
        meta.session
          ? 'Vain tämä istunto'
          : new Date(meta.at).toLocaleString('fi-FI', { dateStyle: 'short', timeStyle: 'short' }),
      );
    }
  }
  list();
}
$('lens-gallery').onclick = () => openGallery('camera');
// The local channel references its gallery photos; no copy or remote service is needed.
async function updatePost(meta, post) {
  if (meta.session) {
    const row = photoAlbum.temporary.get(meta.id);
    if (!row) throw Error('Expired photo');
    row.meta = { ...row.meta, post };
    return;
  }
  const db = await photoDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('thumbnails', 'readwrite');
    const store = tx.objectStore('thumbnails'),
      req = store.get(meta.id);
    req.onsuccess = () => {
      if (!req.result) return tx.abort();
      store.put({ ...req.result, post }, meta.id);
    };
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
  });
}
function photoPost(meta, caption) {
  if (meta.post) return { ...meta.post, caption };
  const pool = meta.fan
    ? [
        'Kiitos yhteiskuvasta!',
        'Kiva nähdä teidät yhdessä!',
        'Seuraavalla kerralla minäkin haluan kuvaan!',
        'Hieno fanikuva!',
        'Missä seuraava tapaaminen on?',
      ]
    : meta.selfie
      ? [
          'Tosi kiva omakuva! Tausta sopii hyvin tähän.',
          'Sieltähän se tuttu striimaaja löytyi!',
          'Tämä sopisi sun kanavan profiilikuvaksi.',
          'Tykkään tästä tyylistä!',
          'Kiva nähdä kuka kameran takana on.',
        ]
      : [
          'Tähän maisemaan tekisi mieli lähteä kävelylle.',
          'Tuttu kaupunki uudesta kulmasta!',
          'Tästä voisi tehdä postikortin.',
          'Sait hienosti tunnelman talteen.',
          'Lisää kuvia täältä, kiitos!',
        ];
  const seed = meta.fan
    ? max(
        0,
        regulars.findIndex((f) => f.name === meta.fan),
      )
    : meta.at % regulars.length;
  return {
    caption,
    at: Date.now(),
    likes: 3 + (meta.at % 29) + min(300, book.streams * 2),
    comments: [0, 1].map((n) => ({
      who: (seed + n * 3) % regulars.length,
      line: meta.fan ? (n === 0 ? pool[0] : pool[1 + (seed % 4)]) : pool[(seed + n * 2) % pool.length],
    })),
  };
}
function channelEditor(root, meta, done) {
  const form = ui(root, 'form', '', 'post-editor');
  const label = ui(form, 'label', 'Kuvateksti · Mun Tube');
  const field = ui(form, 'input');
  field.id = 'tube-caption';
  label.htmlFor = field.id;
  field.maxLength = 160;
  field.autocomplete = 'off';
  field.placeholder = 'Kirjoita kuvateksti…';
  field.value = meta.post?.caption ?? (meta.fan ? 'Fanikuva · ' + meta.fan + ' ja minä · ' + meta.city : '');
  const actions = ui(form, 'div', '', 'album-row');
  const publish = btn(
    actions,
    meta.post ? 'Tallenna muutokset' : 'Julkaise Mun Tubeen',
    null,
    false,
    'accent',
  );
  publish.type = 'submit';
  publish.id = 'tube-publish';
  btn(actions, 'Peruuta', () => form.remove());
  ui(
    form,
    'p',
    meta.session
      ? 'Tämä kuva ja julkaisu säilyvät vain tämän istunnon.'
      : 'Julkaisu näkyy vain omassa pelissäsi.',
  );
  form.onsubmit = async (e) => {
    e.preventDefault();
    publish.disabled = true;
    try {
      await updatePost(meta, photoPost(meta, field.value.trim().slice(0, 160)));
      if (form.isConnected) done();
    } catch {
      publish.disabled = false;
      ui(form, 'p', 'Julkaiseminen epäonnistui. Tarkista selaimen tallennustila.');
    }
  };
  field.focus();
  form.scrollIntoView({ block: 'nearest' });
}
function postComments(root, post) {
  const box = ui(root, 'section', '', 'tube-comments');
  if (post.caption) ui(box, 'strong', post.caption);
  ui(box, 'p', '♥ ' + post.likes + ' tykkäystä  ·  ' + post.comments.length + ' kommenttia');
  for (const item of post.comments) {
    const person = regulars[item.who],
      line = ui(box, 'div');
    ui(line, 'b', person.icon + ' ' + person.name + '  ').style.color = person.color;
    ui(line, 'span', item.line);
  }
}
