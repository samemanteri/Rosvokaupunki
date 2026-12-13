// The art is bundled with the game. Saves contain only known photo IDs, never JPEGs or chat.
const tubeEntries = [
  ['liisa', 10, 'Tänään piirrän itseni sarjikseen. Tunnistaako mut näistä laseista?', 32],
  ['amber', 0, 'Ehdin katolle juuri ennen kuin aurinko katosi talojen taa.', 54],
  ['moto', 1, 'Uusi väri! Näyttää vähän mandariinilta, just niin kuin halusin.', 46],
  ['shop', 2, 'Pysähdyin ihan vain katsomaan. Lähdin kolmen pullan kanssa.', 17],
  ['pool', 8, 'Koko rata mulle! Uin tänään ekaa kertaa kilometrin putkeen.', 29],
  ['class', 11, 'Viimeinen tunti ohi. Seuraavaksi futiskentälle!', 21],
  ['room', 7, 'Siirsin maton keskelle ja nyt täällä mahtuu jo tanssimaan.', 27],
  ['late', 9, 'Kotimatkalla ehdin laskea seitsemän tähteä. Montako sä näet?', 19],
  ['desk', 3, 'Ennätys meni uusiksi tällä koneella! Vielä yksi kierros Kattoloikkaa.', 42],
  ['dawn', 4, 'Heräsin rastaan lauluun jo kuudelta. Aika hyvä herätyskello.', 24],
  ['kajo', 6, 'Kävin äänittämässä askelia uudelle biisille. Uudet lenkkarit vinkuu.', 26],
  ['roofs', 5, 'Suunnistin tänne ihan ilman karttaa. Paluumatkasta en vielä tiedä.', 18],
  ['pete', 11, 'Punainen joukkue voitti, mutta mä sain syötettyä yhden maalin!', 35],
  ['sky', 0, 'Turussa koko kortteli hehkui oranssina. Onneksi kamera oli mukana.', 38],
  ['minttu', 2, 'Eka pellillinen on jo jäähtymässä, nyt haen lisää kanelia.', 22],
  ['blue', 1, 'Kaveri toi sinisen auton näytille. Tykkäättekö enemmän tästä vai prätkästä?', 28],
  ['rain', 6, 'Kuuntele miten sade naputtaa kattoihin. Siinä on mun seuraava rumpuraita.', 24],
  ['forest', 4, 'Puissa kävi tänään sellainen sirkutus, ettei liikennettä edes kuullut.', 19],
  ['stop', 3, 'Uskallanko aloittaa pelin, jos bussi tulee kolmen minuutin päästä?', 14],
  ['avenue', 10, 'Harjoittelen piirtämään katuja. Kaikki viivat tuntuu päätyvän samaan pisteeseen.', 23],
  ['otso', 8, 'Uinnin jälkeen kävellen kotiin. Tekisi mieli mennä jo takaisin altaaseen.', 18],
  ['map', 5, 'Tuon punatiilisen talon kulmalla käännyin kahdesti väärään suuntaan.', 21],
  ['evening', 9, 'Ehdin nähdä ilta-auringon ennen vuoron alkua.', 36],
  ['wind', 7, 'Jos saisin valita uuden kodin, ottaisin tuon kulmahuoneiston.', 19],
].map(([id, actor, caption, hearts]) => ({ id, actor, caption, hearts, ...tubePhotos[id] }));
const tubeById = new Map(tubeEntries.map((p) => [p.id, p]));
const tubeInitial = tubeEntries.slice(0, 12).map((p) => p.id);
function readTube(src) {
  const ids = (a) => (Array.isArray(a) ? a.filter((id) => tubeById.has(id)) : []);
  const order = [...new Set([...ids(src?.order), ...tubeInitial])];
  return {
    order,
    movies: Number.isInteger(src?.movies) ? clamp(src.movies,2,5) : 2,
    movieLikes: Array.isArray(src?.movieLikes) ? src.movieLikes.filter(i=>Number.isInteger(i)&&i>=0&&i<5) : [],
    likes: [...new Set(ids(src?.likes))].filter((id) => order.includes(id)),
    unread: [...new Set(ids(src?.unread))].filter((id) => order.includes(id)),
    due: Number.isFinite(src?.due) ? clamp(src.due, 0, 60) : 60,
  };
}
function publishFriend(post) {
  const t = book.tube;
  t.order = [post.id, ...t.order.filter((id) => id !== post.id)];
  if (!t.unread.includes(post.id)) t.unread.push(post.id);
}
function tickTube(dt) {
  tickMovies(dt);
  const t = book.tube;
  if (t.order.length === tubeEntries.length || (t.due -= dt) > 0) return;
  t.due = 60;
  publishFriend(tubeEntries.find((p) => !t.order.includes(p.id)));
  saveGame();
}
// Handle an explicit photo request before routing ordinary questions to the shared audience.
function askForPhotos(message, index) {
  if (
    /\bsanokaa\b/i.test(message) ||
    !/(?:laita|laittakaa|laitatko|laitatteko|laittaisitko|lähetä|lähettäkää|julkaise|julkaiskaa|jaa|jakakaa|näytä|näyttäkää)(?=\s).{0,42}\b(?:kuv(?:a|ia|an|iahan|at)|selfie(?:n|itä)?|valokuv(?:a|an|ia))\b/iu.test(
      message,
    )
  )
    return null;
  const words = message.toLowerCase().split(/[^a-zäöå]+/i);
  const person = index >= 0 ? index : regulars.findIndex((r) => words.includes(r.name.toLowerCase()));
  const t = book.tube;
  // Prefer unseen pictures, then share an earlier one without duplicating its likes.
  const rank = (p) => (t.order.includes(p.id) ? t.order.length - t.order.indexOf(p.id) : 0);
  const candidates = tubeEntries
    .filter((p) => person < 0 || person === p.actor)
    .sort((a, b) => rank(a) - rank(b));
  const count = person >= 0 ? 1 : words.includes('kaikki') ? regulars.length : 3;
  const lines = [];
  for (const p of candidates) {
    if (lines.some(([who]) => who === p.actor)) continue;
    const old = t.order.includes(p.id);
    publishFriend(p);
    lines.push([p.actor, old ? 'Tässä mun aiempi kuva!' : 'Laitoin uuden kuvan Mun Tubeen!', p.id]);
    if (lines.length >= count) break;
  }
  saveGame();
  return lines;
}
function tubePreview(root, open) {
  const wrap = ui(root, 'section', '', 'tube-preview');
  const head = ui(wrap, 'div', '', 'tube-preview-head');
  ui(head, 'strong', 'Uusimmat muilta');
  btn(head, 'Näytä kaikki ›', () => open()).id = 'tube-more';
  const strip = ui(wrap, 'div', '', 'tube-strip');
  for (const id of book.tube.order.slice(0, 4)) {
    const p = tubeById.get(id);
    const tile = btn(strip, '', () => open(id));
    const image = ui(tile, 'img');
    image.src = p.src;
    image.alt = p.caption;
    ui(tile, 'span', regulars[p.actor].name);
  }
}
function openTubeFeed(root, chat, initial) {
  const t = book.tube;
  const fresh = new Set(t.unread);
  if (fresh.size) {
    t.unread = [];
    saveGame();
  }
  const panel = ui(root, 'section', '', 'tube-feed');
  panel.setAttribute('aria-label', 'Muiden kuvat');
  const grid = ui(panel, 'div', '', 'tube-cards');
  const full = ui(panel, 'div', '', 'tube-full');
  let previous = 0;
  function build(parent, id, large) {
    const p = tubeById.get(id),
      actor = regulars[p.actor];
    const card = ui(parent, 'article', '', 'tube-card');
    card.dataset.photo = id;
    const header = ui(card, 'div', '', 'tube-author');
    tubeAvatar(header, p.actor);
    ui(header, 'b', actor.name).style.color = actor.color;
    ui(header, 'span', p.city);
    if (fresh.has(id)) ui(header, 'small', 'Uusi');
    const wrap = large ? card : btn(card, '', () => detail(id), false, 'tube-enlarge');
    const img = ui(wrap, 'img');
    img.alt = p.caption;
    img.src = p.src;
    ui(card, 'p', p.caption);
    const bar = ui(card, 'div', '', 'tube-card-actions');
    const like = btn(
      bar,
      '',
      () => {
        t.likes = t.likes.includes(id) ? t.likes.filter((v) => v !== id) : [...t.likes, id];
        for (const button of panel.querySelectorAll('[data-photo="' + id + '"] .tube-heart'))
          paintHeart(button);
        saveGame();
      },
      false,
      'tube-heart',
    );
    function paintHeart(b) {
      const on = t.likes.includes(id);
      b.textContent = (on ? '♥ ' : '♡ ') + (p.hearts + Number(on));
      b.setAttribute('aria-label', (on ? 'Peru tykkäys' : 'Tykkää kuvasta') + ' · ' + actor.name);
      b.setAttribute('aria-pressed', String(on));
    }
    paintHeart(like);
    const talk = btn(bar, 'Viesti', () => chat(p.actor), false, 'tube-dm');
    talk.setAttribute('aria-label', 'Lähetä viesti · ' + actor.name);
  }
  function detail(id) {
    previous = $('dialog').scrollTop;
    grid.hidden = true;
    full.hidden = false;
    const back = btn(full, '‹ Muiden kuvat', () => {
      full.replaceChildren();
      full.hidden = true;
      grid.hidden = false;
      $('dialog').scrollTop = previous;
      grid.querySelector('[data-photo="' + id + '"] .tube-enlarge')?.focus({ preventScroll: true });
    });
    back.id = 'tube-back';
    build(full, id, true);
    $('dialog').scrollTop = 0;
    back.focus({ preventScroll: true });
  }
  full.hidden = true;
  for (const id of t.order) build(grid, id, false);
  if (initial) detail(initial);
}
