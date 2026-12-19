// Fictional destinations generated from usable game doors. No real business data.
let guide = null;
const destinations = {
  pin: { name: 'Kohde', color: '#ffd279', symbol: '◎' },
  stamp: { name: 'Merkki', color: '#ffd279', symbol: '◆' },
  self: { name: 'Sinä', color: '#ffffff', symbol: '▲' },
  star: { name: 'Suosikki', color: '#ffc67e', symbol: '★' },
  task: { name: 'Rasti', color: '#69ffca', symbol: 'T' },
  vehicle: { name: 'Ajoneuvo', color: '#e4b7ff', symbol: 'V' },
  bank: { name: 'Pankki', color: '#ffd475', symbol: 'P' },
  atm: { name: 'Automaatti', color: '#68ccff', symbol: '€' },
  home: { name: 'Talo', color: '#96ffd2', symbol: '⌂' },
};

function shopSign(atm = false) {
  const c = canvas(512, 128);
  c.fillStyle = atm ? '#075bb7' : '#103b40';
  c.fillRect(0, 0, 512, 128);
  c.strokeStyle = c.fillStyle = atm ? '#c3efff' : '#ffd893';
  c.lineWidth = 4;
  c.strokeRect(7, 7, 498, 114);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = atm ? 'bold 79px Segoe UI' : 'bold 77px Georgia';
  c.fillText(atm ? '€   NOSTO' : 'P A N K K I', 256, 62);
  return new T.MeshBasicMaterial({ map: texture(c) });
}
function placeTargets() {
  const sites = doors.filter(
    (d) => max(abs(d.x), abs(d.y)) < 476 && !blocked(d.x + d.nx * 1.6, d.y + d.ny * 1.6, 0.46),
  );
  // Prefer easily visible destinations near the starting street, then spread out.
  for (const d of sites) {
    d.score = dist(d, start);
    if (d.score < 110) {
      for (let j = 1; j < d.score; j++) {
        const f = j / d.score;
        if (blocked(mix(start.x, d.x, f), mix(start.y, d.y, f), 0.38)) {
          d.score += 75;
          break;
        }
      }
    }
  }
  sites.sort((a, b) => a.score - b.score);
  const banks = [],
    machines = [],
    cases = [],
    plaques = [],
    decals = [];
  for (const d of sites) {
    const { x, y, nx, ny, angle, b } = d;
    if (banks.length < 9 && banks.every((p) => dist(p, d) > 182) && machines.every((p) => dist(p, d) > 40)) {
      d.bank = b.bank = { kind: 'bank', id: 'bank-' + b.id };
      banks.push(d);
      const h = height(x - nx * 1.2, y - ny * 1.2);
      cases.push([x - nx * 0.36, h + 2.95, -y + ny * 0.36, 3.54, 0.8, 0.78, -angle, 0x15353b]);
      plaques.push([x + nx * 0.05, h + 2.95, -y - ny * 0.05, 3.41, 0.76, 1, PI - angle]);
      for (const k of [-1, 1]) {
        cases.push([
          x - nx + ny * k * 1.29,
          h + 1.23,
          -y + ny + nx * k * 1.29,
          0.54,
          2.77,
          0.48,
          -angle,
          0x164046,
        ]);
        cases.push([
          x - nx * 0.74 + ny * k * 1.29,
          h + 1.23,
          -y + ny * 0.74 + nx * k * 1.29,
          0.052,
          2.59,
          0.05,
          -angle,
          0xe5b873,
        ]);
      }
    } else if (
      machines.length < 19 &&
      machines.every((p) => dist(p, d) > 108) &&
      banks.every((p) => dist(p, d) > 17)
    ) {
      for (const s of [-1, 1]) {
        const u = x + ny * s * 1.79,
          v = y - nx * s * 1.79;
        if (
          blocked(u, v, 0.57) ||
          blocked(u + nx, v + ny, 0.52) ||
          blocked(u - nx * 0.84, v - ny * 0.84, 0.3)
        )
          continue;
        const ax = u - nx * 1.05,
          ay = v - ny * 1.05,
          radius = 0.49;
        if (hypot(ax - start.x, ay - start.y) < 3.5) continue;
        indexBlock({
          x: ax,
          y: ay,
          x0: ax - radius,
          x1: ax + radius,
          y0: ay - radius,
          y1: ay + radius,
          radius,
        });
        d.atm = { kind: 'atm', id: 'atm-' + b.id, x: u, y: v, nx, ny, angle };
        machines.push(d.atm);
        const h = height(ax, ay);
        const panel = (depth, z, w, l, thick, c) =>
          cases.push([ax + depth * nx, h + z, -ay - depth * ny, w, l, thick, -angle, c]);
        panel(0, 1.05, 1.16, 2.29, 0.65, 0x16344d);
        panel(0.31, 1.24, 1.04, 1.6, 0.11, 0x156aba);
        panel(0.39, 1.44, 0.85, 0.64, 0.09, 0x142331);
        panel(0.44, 1.44, 0.68, 0.48, 0.022, 0x83ddff);
        panel(0.47, 1.04, 1.05, 0.09, 0.41, 0xc0c9cd);
        panel(0.38, 0.8, 0.64, 0.13, 0.08, 0x142331);
        panel(0.22, 2.18, 1.49, 0.48, 0.71, 0x133858);
        decals.push([ax + nx * 0.59, h + 2.18, -ay - ny * 0.59, 1.46, 0.4, 1, PI - angle]);
        break;
      }
    }
  }
  if (cases.length) stand(new T.BoxGeometry(), new T.MeshLambertMaterial(), cases);
  if (plaques.length) stand(new T.PlaneGeometry(), shopSign(), plaques, false);
  if (decals.length) stand(new T.PlaneGeometry(), shopSign(true), decals, false);
}

// The counter and its interaction zone use the same local coordinates.
const counterY = 1.58;
function atCounter() {
  return abs(player.x) < 2.95 && player.y > counterY - 2.1 && player.y < counterY;
}
function bankHall(box) {
  const teal = 0x143c42,
    gold = 0xc39c5b,
    oak = 0xa26942;
  box(0, 0, 0, 9.92, 0.01, 8.94, 0xbbbdb2);
  for (let i = -4; i <= 4; i++) {
    box(i, 0.007, 0, 0.014, 0.004, 8.94, 0x838981);
    box(0, 0.007, i, 9.92, 0.004, 0.014, 0x838981);
  }
  box(0, 0.015, -1.7, 3.16, 0.01, 4.1, gold);
  box(0, 0.024, -1.7, 3.02, 0.012, 3.96, teal);
  box(0, 0.52, counterY, 5.99, 1.04, 0.95, teal, true);
  box(0, 1.072, counterY, 6.18, 0.085, 1.08, 0xf5ebd6);
  box(0, 0.14, counterY - 0.49, 6, 0.12, 0.04, gold);
  for (let i = -16; i <= 16; i++) box(i * 0.18, 0.61, counterY - 0.49, 0.102, 0.79, 0.056, oak);
  const sign = mesh(new T.PlaneGeometry(3.55, 0.86), shopSign(), roomScene, false);
  sign.position.set(0, 2.24, -4.41);
  for (const k of [-1, 1]) {
    const x = k * 1.91;
    box(x, 1.26, counterY, 0.08, 0.34, 0.1, teal);
    box(x, 1.51, counterY, 0.85, 0.52, 0.09, 0x27343b);
    box(x, 1.51, counterY - 0.055, 0.14, 0.065, 0.025, gold);
    box(x * 0.72, 1.16, counterY - 0.28, 0.23, 0.1, 0.27, 0x334049);
    box(x, 3.04, counterY, 0.035, 0.65, 0.035, teal);
    box(x, 2.68, counterY, 0.68, 0.27, 0.68, gold);
    box(x, 2.53, counterY, 0.59, 0.06, 0.59, 0xffeba5, false, true);
    for (let i = 0; i < 8; i++) box(k * (2.43 + i * 0.285), 1.68, 4.36, 0.16, 3.28, 0.18, oak);
    box(k * 4.15, 0.34, -1.69, 1.03, 0.61, 2.9, teal, true);
    box(k * 4.56, 0.88, -1.69, 0.24, 0.55, 2.9, teal);
    for (let i = -1; i <= 1; i++) box(k * 4.06, 0.66, -1.69 + 0.95 * i, 0.78, 0.17, 0.91, 0x427272);
    box(k * 3.86, 0.38, 3.46, 0.69, 0.76, 0.69, 0xe1d7bc, true);
    for (let i = -2; i <= 2; i++)
      box(
        k * 3.86 + i * 0.14,
        1.25,
        3.46 + cos(i * 4) * 0.18,
        0.15,
        1.48 - 0.24 * abs(i),
        0.14,
        i % 2 ? 0x476841 : 0x365746,
      ).rotation.z = -i * 0.24;
  }
  const lamp = new T.PointLight(0xffebce, 1.45, 8);
  lamp.position.set(0, 2.74, -2.31);
  roomScene.add(lamp);
}

// Interaction requires an unobstructed path from the same side of the wall.
function clearReach(p, r) {
  const n = dist(p, player);
  if (n > r) return false;
  for (let i = 0.25; i < n; i += 0.25)
    if (blocked(mix(player.x, p.x, i / n), mix(player.y, p.y, i / n), 0.08)) return false;
  return true;
}
function inFront(p, r) {
  return (player.x - p.x) * p.nx + (player.y - p.y) * p.ny > -1.07 && clearReach(p, r);
}
function guideNext() {
  if (!ready || paused) return;
  if (room) return toast('Palaa ensin vihreälle ulko-ovelle');
  book.pin = null;
  let kind = guide?.kind === 'bank' ? 'atm' : guide?.kind === 'atm' ? 'home' : guide ? null : 'bank';
  guide = null;
  lastMap = -1;
  if (!kind) return toast('Opastus pois', 900);
  let choices = doors
    .map((d) =>
      kind === 'bank' ? d.bank && d : kind === 'atm' ? d.atm : !d.bank && !d.civic && !d.market && d,
    )
    .filter((p) => p && max(abs(p.x), abs(p.y)) < 486)
    .sort((a, b) => dist(player, a) - dist(player, b));
  const target =
    choices.find((p) => (kind === 'home' ? !ownsHome(p.b) : available(p.bank || p))) || choices[0];
  if (!target) return toast('Kohteita ei löytynyt');
  guide = { kind, target };
}
function drawPoi(c, x, y, kind, dim = false) {
  const info = destinations[kind];
  c.save();
  c.translate(x, y);
  c.globalAlpha = dim ? 0.57 : 1;
  c.fillStyle = info.color;
  c.strokeStyle = '#13222b';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, 15, 0, TAU);
  c.fill();
  c.stroke();
  c.fillStyle = '#13222b';
  c.font = 'bold 23px Segoe UI';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(info.symbol, 0, -1);
  c.restore();
}
function drawSites(c, scale) {
  c.save();
  const x = (p) => (p.x - player.x) * scale,
    y = (p) => (player.y - p.y) * scale;
  for (const d of doors) {
    const p = d.atm || d;
    if (abs(x(p)) > 196 || abs(y(p)) > 141) continue;
    if (d.market) drawPoi(c, x(d), y(d), 'market');
    if (d.civic) drawPoi(c, x(d), y(d), d.civic);
    if (d.bank) drawPoi(c, x(d), y(d), 'bank', !available(d.bank));
    if (d.atm) drawPoi(c, x(p), y(p), 'atm', !available(p));
    if (ownsHome(d.b)) drawPoi(c, x(d), y(d), 'home');
  }
  for (const v of cars) if (v.owned && v !== player.inCar) drawPoi(c, x(v), y(v), 'vehicle');
  if (stamp) drawPoi(c, x(stamp), y(stamp), 'stamp');
  if (activeStop()) drawPoi(c, x(activeStop()), y(activeStop()), 'task');
  if (guide) {
    const { target, kind } = guide;
    const dx = x(target),
      dy = y(target),
      len = hypot(dx, dy);
    const k = 1 / max(1, abs(dx) / 156, abs(dy) / 101);
    c.strokeStyle = destinations[kind].color;
    c.lineWidth = 4;
    c.setLineDash([6, 6]);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(dx * k, dy * k);
    c.stroke();
    c.setLineDash([]);
    if (len > 18) {
      c.beginPath();
      c.arc(dx * k, dy * k, 20, 0, TAU);
      c.stroke();
      drawPoi(c, dx * k, dy * k, kind);
    }
  }
  c.restore();
}
function updateGuide() {
  $('route').hidden = !!room;
  if (room) return;
  $('pointer').hidden = !guide;
  if (!guide) {
    $('waypoint').textContent = 'Etsi kohde';
    $('route').style.color = 'var(--mint)';
    return;
  }
  const { kind, target } = guide,
    info = destinations[kind];
  $('route').style.color = info.color;
  $('pointer').style.transform =
    'rotate(' + (atan2(target.x - player.x, target.y - player.y) - cam.yaw) + 'rad)';
  $('waypoint').textContent = info.name + ' · ' + Math.round(dist(player, target)) + ' m';
}
function getActions() {
  if(room?.rampRide)return '<kbd>W</kbd> Aja '+(room.rampRide.out?'pihalle':'halliin')+' · <kbd>Välilyönti</kbd> Jarruta';
  if(player.inCar&&!player.inCar.craft&&villaBay()?.deed.dig===3)return '<kbd>B</kbd> Aja ramppia halliin · <kbd>F</kbd> Pysäköi talliin';
  if (room?.market) return marketHint();
  if (room?.civic) return civicHint();
  const c = player.inCar,
    a = player.robbing;
  if(atJumpRail())return '<kbd>Välilyönti</kbd> Hyppää pihalle';
  if(nearBaseLift())return '<kbd>L</kbd> Kerrokset · <kbd>E</kbd> ' +(room.lower?'↑ Jättihalli −01':'↓ Alahalli −02');
  if(room?.deck)return deckHint();
  if(atTable())return '<kbd>K</kbd> Autot ja vaatteet · <kbd>T</kbd> Suunnittelumuistio · <kbd>O</kbd> Tietokone';
  if(room?.lower)return 'Alahalli −02 · Hissi on merkitty karttaan kullalla';
  if(room?.bunker&&player.y< -22&&abs(player.x)<2.6)return '↑ Jättihalli · Liukuovi avautuu automaattisesti · Autotalli ylämäessä';
  if(room?.bunker&&nearDummy())return '<kbd>E</kbd> Vaihda asu mallinuken kanssa · <kbd>T</kbd> Sisusta';
  if(room?.bunker)return '<kbd>T</kbd> Koristeet ja asut · <kbd>B</kbd> Autopaikat · <kbd>O</kbd> Pelit · <kbd>F</kbd> Talliin · Hissi kartalla kullalla';
  if(passageNear())return '<kbd>F</kbd> '+(room.garage?'Taloon':'Autotalliin');
  if(room?.garage)return '<kbd>B</kbd> '+(room.bay.deed.dig===3?'Tukikohtaan':room.bay.deed.dig?'Kaiva '+room.bay.deed.dig+'/3':'Tukikohta 1 000 000 €')+' · '+(room.bay.deed.parked==='car'?'<kbd>T</kbd> Koristele auto · ':'')+'<kbd>F</kbd> Ulos · '+(room.bay.deed.parked?'<kbd>E</kbd> Aja ulos · '+parkedTitle(room.bay.deed):'Vapaa paikka');
  if(c?.policeCar)return '<kbd>1</kbd> Vilkut '+(c.beacons?'päällä':'pois')+' · <kbd>2</kbd> Sireeni '+(c.siren?'päällä':'pois')+(abs(c.speed)<2.6?' · E poistu':'');
  if(c?.model?.offroad&&!villaBay())return 'Louhi 4×4 · '+(c.lowRange?'Hidas':'Maantie')+' · Q vaihda alle 15 km/h · E poistu';
  if(c?.model?.hakker)return (c.pilot?'Q · Automaattikuski päällä · WASD ota ohjat':'Q · Automaattikuski')+(abs(c.speed)<2.6?' · E poistu':'');
  if(c?.craft)return (c.model.air?'Välilyönti ↑ · Shift ↓':'Välilyönti jarruttaa')+(c.alt===0&&abs(c.speed)<2.6?' · E poistu':'');
  if(c?.alarmUntil>clock)return '🚨 Varashälytin · '+Math.ceil(c.alarmUntil-clock)+' s'+(abs(c.speed)<2.6?'　<kbd>E</kbd> Poistu':'');
  const bay = villaBay();
  if (bay) return '<kbd>F</kbd> Autotalli · ' + (c ? 'Pysäköi' : bay.deed.parked ? 'Sisään · <kbd>E</kbd> Aja ulos' : 'Sisään');
  if (a) return a.label + '… · Liike keskeyttää';
  if (c)
    return abs(c.speed) < 2.6 ? '<kbd>E</kbd> Poistu ' + (c.kind === 'bike' ? 'kyydistä' : 'autosta') : '';
  const hints = [];
  const door = room ? null : entrance(),
    car = !room && nearCar();
  const target = robTarget();
  if (room) {
    if(homeNow()&&!finder.open){
      const activity=nearActivity();
      hints.push(activity?'<kbd>E</kbd> '+activity.label:'<kbd>F4</kbd> Kotiopas');
    }
    if(layoutNow()?.penthouse && !layoutNow().upper && !onStairs()) hints.push('<kbd>O</kbd> Elokuvasali');
    if (computerReady())
      hints.push(
        studioTier()
          ? '<kbd>O</kbd> Tietokone　<kbd>6</kbd> Striimaa'
          : '<kbd>O</kbd> Pelaa tietokoneella　<kbd>K</kbd> Rakenna striimaamo',
      );
    if(liftNear()) return '<kbd>F</kbd> Hissi · Valitse kerros';
    if (roomExitNear()) hints.push(layoutNow()?.penthouse?'<kbd>F</kbd> Hissi':'<kbd>F</kbd> Ulos');
    if(room.plan?.villa && !onStairs()) hints.push('<kbd>F3</kbd> Hissi');
    if (room.plan?.floors === 2)
      hints.push(
        onStairs()
          ? 'Portaat'
          : layoutNow().upper
            ? (layoutNow().penthouse ? 'Sviitti' : 'Yläkerta · Portaat kartalla')
            : (layoutNow().penthouse ? 'Portaat sviittiin' : 'Alakerta · Portaat kartalla'),
      );
    if (room.bank && !target)
      hints.push(available(room.bank) ? 'Siirry pankkitiskille' : 'Palaa ulko-ovelle');
    if (!room.bank && room.plan?.floors !== 2)
      hints.push(ownsHome(room.b) ? 'Oma koti' : '<kbd>K</kbd> Osta talo');
  } else {
    if (door)
      hints.push(
        '<kbd>F</kbd> ' +
          (door.market
            ? door.shopId?'Kauppaan':'Lähikauppaan'
            : door.civic
              ? publicSites[door.civic].name
              : door.bank
                ? 'Pankkiin'
                : ownsHome(door.b)
                  ? 'Kotiin'
                  : 'Sisään'),
      );
    if (activeDispute())
      return (
        '<kbd>V</kbd> Sovi riita (' +
        Math.ceil(book.dispute.remaining) +
        ' s)　<kbd>7</kbd> Ilmoita poliisille'
      );
    const neighbor = listenerNear(3.2);
    if (neighbor) {
      hints.push('<kbd>V</kbd> Juttele');
      if (!player.wanted) hints.push('<kbd>4</kbd> Pyydä rahaa');
      if (dist(neighbor, player) <= 1.58) hints.push('<kbd>1</kbd> Haasta riitaa');
    }
    const fan = nearFan();
    if (fan) hints.push('<kbd>5</kbd> Fanikuva · ' + regulars[fan.fan].name);
    if (car) hints.push('<kbd>E</kbd> ' + (car.policeCar?(car.ctrl==='cop'?'Varasta poliisiauto · +2 ★':'Poliisiautoon'):car.rideId&&car.kind==='car'?'Oma auto · '+(car.model||modelsForSale.car).title:car.craft?car.model.title:car.kind === 'bike' ? 'Pyörän kyytiin' : lockedCar(car)?'Riko ovi ja nouse autoon · 🚨 Hälytin':'Autoon'));
  }
  if (target && (target.kind || !hints.length || room)) {
    if (missingCrowbar(target) && available(target)) {
      hints.push('<kbd>K</kbd> Osta sorkkarauta · ' + crowbarPrice + ' €');
      return hints.join('　');
    }
    const label =
      target.kind === 'bank'
        ? 'Ryöstä pankki'
        : target.kind === 'atm'
          ? 'Ryöstä automaatti'
          : target.kind === 'ped'
            ? 'Ryöstä ohikulkija'
            : room
              ? 'Etsi saalista'
              : 'Murtaudu';
    hints.push(available(target) ? '<kbd>R</kbd> ' + label : 'Tyhjennetty · ' + waitSeconds(target) + ' s');
  }
  return hints.join('　') || parkHint();
}
