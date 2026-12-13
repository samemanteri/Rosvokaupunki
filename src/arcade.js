// The PC and the phone use exactly the same games and persistent best scores.
// A single active game owns its animation frame and key handler. The main simulation stays paused.
const arcadeTitles = ['Kattoloikka', 'Muistiparit', 'Valoruudukko'];
const arcadeKeys = ['roofs', 'pairs', 'lights'];
function readArcade(saved) {
  return Object.fromEntries(
    arcadeKeys.map((key) => [key, Number.isSafeInteger(saved?.[key]) ? clamp(saved[key], 0, 1e7) : 0]),
  );
}
function addPC(box, x, y, base, up, front, scale = 1) {
  const piece = (u, v, z, w, h, d, p, bright = false) =>
    box(
      x + u * scale,
      base + v * scale,
      y + z * front * scale,
      w * scale,
      h * scale,
      d * scale,
      p,
      false,
      bright,
    );
  const c = canvas(480, 256);
  const sky = c.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#1d224d');
  sky.addColorStop(0.7, '#b8547f');
  sky.addColorStop(1, '#efa65a');
  c.fillStyle = sky;
  c.fillRect(0, 0, 480, 256);
  c.fillStyle = '#ffcb81';
  c.beginPath();
  c.arc(246, 150, 62, 0, TAU);
  c.fill();
  for (let i = 0; i < 13; i++) {
    const h = 56 + 35 * sin(i * 1.67);
    c.fillStyle = '#17233d';
    c.fillRect(38 * i, 256 - h, 41, h);
  }
  c.textAlign = 'center';
  c.font = '900 48px Segoe UI';
  c.fillStyle = 'white';
  c.fillText('PELIT', 240, 82);
  c.font = '700 30px Segoe UI';
  c.fillText('[ O ]', 240, 225);
  piece(0, 0.1, 0, 0.49, 0.06, 0.33, 0x263344);
  piece(0, 0.27, 0, 0.11, 0.44, 0.08, 0x223041);
  piece(0, 0.56, 0, 1.22, 0.74, 0.1, 0x172633);
  const m = piece(0, 0.56, 0.059, 1.14, 0.65, 0.022, 0xffffff, true);
  m.material.map = texture(c);
  piece(0, 0.058, 0.36, 0.78, 0.073, 0.25, 0x253444);
  for (let j = 0; j < 3; j++) piece(0, 0.099, 0.29 + j * 0.068, 0.7, 0.01, 0.024, 0x83cee3, true);
  piece(0.53, 0.06, 0.36, 0.13, 0.087, 0.19, 0x1d2c37);
  roomScene.userData.computer = { x, y, up, base, front, scale };
}
function computerReady() {
  const target = roomScene?.userData.computer;
  return !!(
    target &&
    homeNow() &&
    target.up === !!layoutNow()?.upper &&
    !onStairs() &&
    dist(target, player) < 2.35
  );
}
function openComputer() {
  if(layoutNow()?.penthouse) return toast('Pelitietokone on 2. kerroksessa');
  if (!computerReady()) {
    if (room?.plan?.floors === 2 && !layoutNow().upper) return toast('Tietokone on yläkerrassa');
    return toast(homeNow() ? 'Kävele tietokoneen viereen' : 'Tietokone on omassa kodissa · U avaa puhelimen');
  }
  openMenu(false);
  $('guide').hidden = true;
  $('desktop').hidden = false;
  $('dialog').classList.add('pc-mode');
  arcadeMenu($('desktop'), true);
}
let arcadeCleanup = null;
function stopArcade() {
  if (arcadeCleanup) arcadeCleanup();
  arcadeCleanup = null;
}
function closeComputer() {
  stopArcade();
  $('desktop').replaceChildren();
  $('desktop').hidden = true;
  $('dialog').classList.remove('pc-mode');
}
function arcadeMenu(root, pc = false, index = -1) {
  stopArcade();
  root.replaceChildren();
  $('dialog').scrollTop = 0;
  const wrapper = ui(root, 'div', '', 'arcade');
  if (index < 0) {
    ui(wrapper, 'small', pc ? 'KOTIKONE   /   PELIT' : 'PUHELIN   /   PELIT');
    ui(wrapper, 'h2', 'Pelihylly');
    if (pc && studioReady())
      btn(
        wrapper,
        streamJob() ? 'Jatka striimiä' : 'Striimaa · Taso ' + studioTier(),
        studioLaunch,
        !!book.work && !streamJob(),
        'studio-link',
      ).id = 'pc-stream';
    const desc = ['Hyppää katolta toiselle.', 'Etsi kuusi kuvaparia.', 'Sytytä kaikki ruudut.'];
    for (let i = 0; i < 3; i++) {
      const b = btn(wrapper, '', () => arcadeMenu(root, pc, i), false, 'game-pick g' + i);
      b.id = 'play-' + arcadeKeys[i];
      ui(b, 'span', ['↗', '◆', '✦'][i], 'game-sign');
      const name = ui(b, 'div');
      ui(name, 'strong', arcadeTitles[i]);
      ui(name, 'span', desc[i]);
      ui(name, 'small', 'Ennätys  ' + book.arcade[arcadeKeys[i]]);
    }
    ui(wrapper, 'p', 'Samat ennätykset puhelimessa ja kotikoneella.');
    return;
  }
  const key = arcadeKeys[index];
  const bar = ui(wrapper, 'div', '', 'game-top');
  btn(bar, '‹ Pelit', () => arcadeMenu(root, pc)).id = 'game-back';
  const record = ui(bar, 'span', 'Ennätys  ' + book.arcade[key]);
  record.id = 'game-record';
  ui(wrapper, 'h2', arcadeTitles[index]);
  const status = ui(wrapper, 'div', '', 'game-score');
  status.id = 'game-score';
  status.setAttribute('role', 'status');
  const board = ui(wrapper, 'div', '', 'game-board');
  const instructions = ui(wrapper, 'p');
  const restart = btn(wrapper, 'Uusi peli', () => arcadeMenu(root, pc, index));
  restart.id = 'game-reset';
  const end = (score, words) => {
    const high = score > book.arcade[key];
    let saved = true;
    if (high) {
      book.arcade[key] = score;
      saved = saveGame();
      record.textContent = 'Ennätys  ' + score;
    }
    status.textContent =
      words + ' · ' + score + ' p' + (high ? ' · Uusi ennätys!' : '') + (saved ? '' : ' · Tallennus estetty');
    status.dataset.finished = 'yes';
    restart.textContent = 'Pelaa uudestaan';
  };
  arcadeCleanup = [playRoofs, playPairs, playGrid][index](board, status, instructions, end);
}
function playPairs(board, status, info, end) {
  const faces = ['☀', '◆', '♠', '✿', '★', '♫'],
    deck = [...faces, ...faces];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  let first = null,
    pairs = 0,
    tries = 0,
    timeout = null;
  board.classList.add('pair-board');
  info.textContent = 'Valitse kaksi korttia. Mitä vähemmän yrityksiä, sitä enemmän pisteitä.';
  function update() {
    status.textContent = 'Parit ' + pairs + '/6 · Yritykset ' + tries;
  }
  update();
  function flip(b, v) {
    b.textContent = v;
    b.setAttribute('aria-label', v === '?' ? 'Piilokortti ' + (cards.indexOf(b) + 1) : v);
    b.classList.toggle('face', v !== '?');
  }
  const cards = deck.map((face, i) => {
    const b = btn(board, '?', () => {
      if (timeout || b.disabled || first === i) return;
      flip(b, face);
      if (first === null) {
        first = i;
        return;
      }
      const a = first;
      first = null;
      tries++;
      if (deck[a] === face) {
        pairs++;
        b.disabled = cards[a].disabled = true;
        update();
        if (pairs === 6) end(max(10, 1000 - (tries - 6) * 35), 'Kaikki parit löytyivät!');
      } else {
        update();
        timeout = setTimeout(() => {
          flip(cards[a], '?');
          flip(b, '?');
          timeout = null;
        }, 700);
      }
    });
    b.setAttribute('aria-label', 'Piilokortti ' + (i + 1));
    return b;
  });
  return () => clearTimeout(timeout);
}
function playGrid(board, status, info, end) {
  // Start at the solved position and toggle a reversible set of crosses.
  board.classList.add('switch-board');
  const lamps = Array(25).fill(true);
  let moves = 0,
    done = false;
  function invert(i) {
    const x = i % 5,
      y = floor(i / 5);
    for (const [u, v] of [
      [0, 0],
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const a = x + u,
        b = y + v;
      if (a >= 0 && b >= 0 && a < 5 && b < 5) lamps[a + 5 * b] = !lamps[a + 5 * b];
    }
  }
  const patterns = [
    [6, 8, 17],
    [2, 11, 13, 22],
    [0, 4, 12, 20, 24],
    [7, 10, 14, 17],
    [1, 9, 15, 23, 12],
  ];
  for (const i of patterns[floor(Math.random() * patterns.length)]) invert(i);
  const buttons = lamps.map((_, i) =>
    btn(board, '', () => {
      if (done) return;
      moves++;
      invert(i);
      draw();
      if (lamps.every(Boolean)) {
        done = true;
        end(max(10, 1200 - 25 * moves), 'Kaikki valot palavat!');
      }
    }),
  );
  function draw() {
    status.textContent = 'Valot ' + lamps.filter(Boolean).length + '/25 · Siirrot ' + moves;
    buttons.forEach((b, i) => {
      b.textContent = lamps[i] ? '✦' : '·';
      b.setAttribute('aria-pressed', String(lamps[i]));
      b.setAttribute('aria-label', 'Rivi ' + (floor(i / 5) + 1) + ' sarake ' + ((i % 5) + 1));
    });
  }
  info.textContent = 'Sytytä kaikki valot. Painallus vaihtaa ruudun ja sen neljän naapurin tilan.';
  draw();
}
function playRoofs(board, status, info, end) {
  const c = ui(board, 'canvas');
  c.width = 720;
  c.height = 480;
  c.tabIndex = 0;
  c.id = 'runner';
  c.setAttribute('aria-label', 'Kattoloikka · napauta hypätäksesi');
  const ctx = c.getContext('2d');
  ctx.scale(2, 2);
  const towers = [
    { x: -18, w: 179, id: 0 },
    { x: 216, w: 133, id: 1 },
  ];
  let elapsed = 0,
    points = 0,
    height = 0,
    velocity = 0,
    air = false,
    started = false,
    over = false,
    request = 0,
    prev = 0;
  info.textContent = 'Napauta pelikuvaa tai paina välilyöntiä. Hyppää vähän ennen katon reunaa.';
  status.textContent = 'Aloita napauttamalla pelikuvaa';
  function jump() {
    if (over || air) return;
    if (!started) {
      started = true;
      status.textContent = 'Katot  0';
      return;
    }
    air = true;
    velocity = 290;
  }
  function keyboard(e) {
    if (['Space', 'ArrowUp'].includes(e.code)) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) jump();
    }
  }
  c.onpointerdown = (e) => {
    e.preventDefault();
    jump();
  };
  addEventListener('keydown', keyboard, true);
  function stepRoof(dt) {
    elapsed += dt;
    const speed = min(179, 122 + points * 3);
    for (const t of towers) t.x -= speed * dt;
    if (towers[0].x + towers[0].w < 0) towers.shift();
    const last = towers.at(-1);
    if (last.x + last.w < 383)
      towers.push({
        x: last.x + last.w + 52 + Math.random() * 13,
        w: 110 + Math.random() * 50,
        id: last.id + 1,
      });
    const under = towers.find((t) => t.x <= 74 && t.x + t.w >= 64);
    if (air) {
      velocity -= 740 * dt;
      height += velocity * dt;
    }
    if (!air && !under) {
      air = true;
      velocity = 0;
    }
    if (air && height <= 0 && height > -3 && under && velocity <= 0) {
      height = 0;
      air = false;
      velocity = 0;
      if (under.id > points) {
        points = under.id;
        status.textContent = 'Katot  ' + points;
      }
    }
    if (height < -56) {
      over = true;
      end(points, 'Peli päättyi');
    }
  }
  function draw() {
    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, '#222558');
    sky.addColorStop(0.6, '#cf527a');
    sky.addColorStop(1, '#ffb16b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 360, 240);
    ctx.fillStyle = '#ffe895';
    ctx.beginPath();
    ctx.arc(271, 102, 39, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      let x = i * 39 - ((elapsed * 10) % 39) - 30,
        h = 54 + 32 * sin(i * 2.7);
      ctx.fillStyle = '#543c6a';
      ctx.fillRect(x, 187 - h, 38, h + 58);
      ctx.fillStyle = '#d27388';
      for (let j = 2; j < h - 5; j += 12) ctx.fillRect(x + 8, 190 - h + j, 4, 6);
    }
    for (const t of towers) {
      ctx.fillStyle = '#16253c';
      ctx.fillRect(t.x, 185, t.w, 60);
      ctx.fillStyle = '#94ebdb';
      ctx.fillRect(t.x, 185, t.w, 5);
      for (let x = t.x + 9; x < t.x + t.w - 12; x += 19) {
        ctx.fillStyle = '#f9c978';
        ctx.fillRect(x, 203, 9, 14);
        ctx.fillStyle = '#42738e';
        ctx.fillRect(x, 226, 9, 12);
      }
    }
    const y = 185 - height;
    ctx.fillStyle = '#ffe1b7';
    ctx.fillRect(65, y - 32, 12, 11);
    ctx.fillStyle = '#19334b';
    ctx.fillRect(63, y - 35, 17, 5);
    ctx.fillStyle = '#ffb337';
    ctx.fillRect(61, y - 22, 15, 15);
    ctx.fillStyle = '#172437';
    for (let s of [-1, 1]) ctx.fillRect(67 + s * (air ? 7 : 4 + 2 * sin(elapsed * 20)), y - 9, 5, 9);
    if (!started || over) {
      ctx.fillStyle = '#10213bd4';
      ctx.fillRect(43, 60, 274, 45);
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      ctx.font = 'bold 17px Segoe UI';
      ctx.fillText(over ? 'Katot  ' + points : '▶  Aloita', 180, 88);
    }
  }
  function frame(t) {
    const dt = min(0.08, (t - prev) / 1000);
    prev = t;
    if (started && !document.hidden && !over) {
      const n = Math.ceil(dt * 120);
      for (let i = 0; i < n && !over; i++) stepRoof(dt / n);
      draw();
    }
    if (!over) request = requestAnimationFrame(frame);
  }
  draw();
  request = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(request);
    removeEventListener('keydown', keyboard, true);
  };
}
