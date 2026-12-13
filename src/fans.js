// Stream tips accrue separately from wages. One named donor at a time, paid only by finishWork.
const tipValues = [10, 15, 5, 20, 10, 25, 5, 10, 15, 20, 10, 30];
function tipCountAt(t) {
  return clamp(1 + floor((t - 15 + 1e-7) / 60), 0, min(regulars.length, tipValues.length));
}
function streamTips(w) {
  return streamJob(w) ? tipValues.slice(0, w.tipCount || 0).reduce((a, b) => a + b, 0) : 0;
}
function awardTips(w) {
  const count = tipCountAt(w.onAir);
  if (count <= (w.tipCount || 0)) return;
  for (let i = w.tipCount || 0; i < count; i++) {
    const actor = (i + book.streams * 3) % regulars.length;
    chatLine(
      actor,
      '♥ Tippi +' +
        tipValues[i] +
        ' € · ' +
        ['Hyvä lähetys!', 'Tässä vähän matkakassaan!', 'Kiva kun oot taas linjoilla!', 'Kiitos striimistä!'][
          i % 4
        ],
    );
    $('live-history').lastElementChild.classList.add('tip-line');
  }
  w.tipCount = count;
  saveGame();
}
function fanCount() {
  return min(regulars.length, 2 + 2 * book.streams);
}
function canMeet() {
  return (
    !activeDispute() &&
    !room &&
    !player.inCar &&
    !player.wanted &&
    !player.robbing &&
    !player.jumpY &&
    !inCustody()
  );
}
function nearFan() {
  if (!canMeet() || finder.open) return null;
  let found = null,
    d = 3.5;
  for (const p of peds) {
    if (p.fan === undefined || p.flee > 0 || p.down > 0 || !clearReach(p, d)) continue;
    found = p;
    d = dist(player, p);
  }
  return found;
}
function fanSays(p, line, seconds = 5) {
  const end = clock + seconds;
  conversation = { place: level, friend: p, own: '', answer: line, switchAt: clock, end };
  p.chatUntil = end;
  nextRemark = end + 12;
}
function askForGift() {
  if (!canMeet()) return toast('Pyydä apua jalan kadulla ilman etsintää.');
  const person = nearFan() || listenerNear(3.2);
  if (!person) return toast('Mene lähemmäs ohikulkijaa ja paina 4.');
  const now = Date.now(),
    key = 'gift:' + lootKey(person);
  const wait = Math.ceil((max(cooldowns[key] || 0, cooldowns.gift || 0) - now) / 1000);
  if (wait > 0) {
    fanSays(person, 'Autoin jo. Hyvää päivänjatkoa!', 2.6);
    return toast('Voit pyytää uudelleen ' + wait + ' s kuluttua');
  }
  if (!available(person)) return toast('Hänellä ei ole nyt rahaa mukana.');
  const fan = regulars[person.fan];
  const amount = fan ? 15 + (person.fan % 4) * 5 : 3 + (person.cash % 8);
  cooldowns[key] = now + 180000;
  cooldowns.gift = now + 20000;
  player.money += amount;
  book.gifts += amount;
  const name = fan?.name || 'Ohikulkija';
  fanSays(
    person,
    (fan ? name + ' · Tässä tukea sun kanavalle!' : 'Tässä vähän matkarahaa!') + ' +' + amount + ' €',
  );
  note(name + ' antoi ' + amount + ' €');
  saveGame();
  $('toast').hidden = true;
  tone(725, 0.15, 0.25);
}
function spawnFan(id, x, y) {
  const guest = spawnPed(x, y, false, true);
  guest.fan = id;
  guest.mind.name=regulars[id].name;
  guest.mind.index=id;
  guest.id = 'fan-' + id;
  const look = cleanLook({
    cut: ['tail', 'curly', 'bun', 'short', 'cap'][id % 5],
    pack: false,
    glasses: id % 3 === 1,
    hair: [0x673c2e, 0x231e21, 0xc58543, 0xe6ba72][id % 4],
    skin: [0xeaaf84, 0x8c4d33, 0xbd805d, 0xc28464][id % 4],
    hat: 0x394765,
  });
  stylePerson(guest, look, [0x168785, 0x994465, 0x3c65ae, 0x963c22, 0x6a4997, 0x49543e][id % 6]);
  return guest;
}
function inviteFan(id) {
  if (!canMeet() || !Number.isInteger(id) || id < 0 || id >= fanCount()) return;
  const fan = regulars[id],
    p = peds.find((v) => v.fan === id);
  let spot;
  for (const distance of [2.15, 1.52, 2.85]) {
    for (let j = 0; j < 20; j++) {
      const a = cam.yaw + ((j % 2 ? 1 : -1) * Math.ceil(j / 2) * PI) / 10;
      const x = player.x + sin(a) * distance,
        y = player.y + cos(a) * distance;
      if (
        max(abs(x), abs(y)) > 485 ||
        footBlocked(x, y) ||
        !clearReach({ x, y }, 3) ||
        abs(height(x, y) - height(player.x, player.y)) > 0.36
      )
        continue;
      if (peds.some((q) => q !== p && hypot(q.x - x, q.y - y) < 0.84)) continue;
      spot = { x, y, a };
      break;
    }
    if (spot) break;
  }
  if (!spot) {
    $('fan-info').textContent = 'Vieressä on ahdasta. Kokeile avoimemmalla paikalla.';
    return;
  }
  resume();
  stopMotion();
  autoWalk = false;
  const guest = p || spawnFan(id, spot.x, spot.y);
  Object.assign(guest, {
    x: spot.x,
    y: spot.y,
    heading: spot.a + PI,
    speed: 0,
    flee: 0,
    down: 0,
    stayUntil: clock + 60,
  });
  guest.g.visible = true;
  cam.yaw = spot.a + 0.58;
  cam.reach = null;
  cam.pitch = 0.15;
  pose(guest, 0, 0);
  fanSays(
    guest,
    fan.name +
      ' · ' +
      [
        'Hei! Otetaanko fanikuva yhdessä?',
        'Oon nähnyt sun kanavan! Pääsenkö kuvaan?',
        'Moikka! Olispa hauska saada yhteiskuva.',
      ][id % 3],
    7,
  );
  $('toast').hidden = true;
}
function fanPanel(root, album) {
  const top = ui(root, 'div', '', 'album-row');
  ui(
    top,
    'strong',
    fanCount() +
      ' / ' +
      regulars.length +
      ' fania · ' +
      book.fanPhotos +
      (book.fanPhotos === 1 ? ' fanikuva' : ' fanikuvaa'),
  );
  btn(top, 'Fanikuvat', album, false, 'accent').id = 'fan-album';
  ui(
    root,
    'p',
    canMeet()
      ? 'Kutsu fani viereesi. Paina kadulla 5 yhteiskuvaa varten tai 4 pyytääksesi rahaa.'
      : 'Tapaaminen onnistuu ulkona jalan ilman etsintää.',
  ).id = 'fan-info';
  const grid = ui(root, 'div', '', 'fan-grid');
  for (const [id, fan] of regulars.entries()) {
    const available = id < fanCount(),
      card = ui(grid, 'article');
    const label = ui(card, 'div', '', 'fan-line');
    ui(label, 'span', fan.icon, 'fan-icon').style.background = fan.color + '30';
    const text = ui(label, 'div');
    ui(text, 'b', fan.name).style.color = fan.color;
    ui(text, 'small', fan.bio);
    const threshold = floor(id / 2);
    const title = available
      ? 'Kutsu tapaamiseen'
      : threshold === 1
        ? 'Tee yksi striimi'
        : 'Tee ' + threshold + ' striimiä';
    btn(card, title, () => inviteFan(id), !available || !canMeet()).id = 'fan-' + id;
  }
}
function fanPicture() {
  const guest = nearFan();
  if (!guest) return toast('Kutsu fani · U → Mun Tube → Fanit');
  const name = regulars[guest.fan].name;
  const aspect = camera.aspect,
    distance = max(1.16, 1.86 / aspect);
  const center = V(player.x, height(player.x, player.y) + 1.4, -player.y);
  let view;
  // Find a free side of the pair, facing the street, without moving the real actors.
  for (let i = 0; i < 32; i++) {
    const a = cam.yaw + PI + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * PI) / 16;
    const f = V(sin(a), 0, -cos(a)),
      side = V(cos(a), 0, sin(a));
    const eye = center.clone().addScaledVector(f, distance);
    eye.y += 0.31;
    let free = true;
    for (let j = 0; j <= 12 && free; j++) {
      const v = center.clone().lerp(eye, j / 12);
      for (const edge of [-0.52, 0, 0.52]) {
        const u = v.clone().addScaledVector(side, edge * (1 - j / 12));
        if (footBlocked(u.x, -u.z) || peds.some((o) => o !== guest && hypot(o.x - u.x, o.y + u.z) < 0.48)) {
          free = false;
          break;
        }
      }
    }
    if (free) {
      view = { a, side, eye };
      break;
    }
  }
  if (!view) return toast('Siirry fanin kanssa avoimemmalle paikalle.');
  const lens = new T.PerspectiveCamera(54, aspect, 0.04, 990);
  lens.position.copy(view.eye);
  lens.lookAt(center.clone().addScaledVector(view.side, -0.07));
  const pair = [player, guest],
    copies = [];
  // Clone the current styled poses. Only the temporary transforms change.
  try {
    for (const [i, p] of pair.entries()) {
      const rig = p.body.clone(true);
      const pos = center.clone().addScaledVector(view.side, i === 0 ? 0.3 : -0.3);
      rig.position.set(pos.x, center.y - 1.4, pos.z);
      rig.rotation.set(0, -view.a + (i === 0 ? 0.19 : -0.19), 0);
      rig.getObjectByName('hips').position.y = 0.915;
      rig.getObjectByName('head').rotation.set(0.188, 0, i === 0 ? 0.06 : -0.06);
      rig.getObjectByName('chest').rotation.set(-0.04, 0, 0);
      for (const side of ['l', 'r']) {
        const sign = side === 'l' ? -1 : 1;
        const arm = rig.getObjectByName(side + 'Arm'),
          elbow = rig.getObjectByName(side + 'Elbow');
        const wave = i === 1 && side === 'l';
        arm.rotation.set(wave ? 0.18 : -0.13, 0, sign * (wave ? 0.86 : 0.115));
        elbow.rotation.set(wave ? 0.35 : 0.34, 0, wave ? -2.04 : 0);
      }
      scene.add(rig);
      copies.push(rig);
      p.body.visible = false;
    }
    renderer.render(scene, lens);
    savePicture(name);
  } finally {
    for (const rig of copies) scene.remove(rig);
    for (const p of pair) p.body.visible = true;
  }
  fanSays(guest, name + ' · Kiitos kuvasta! Laita se Mun Tubeen!', 4);
}
