// A single fictional street dispute. No external calls. Only serializable data goes in the save.
let disputeActor = null;
function readDispute(d) {
  if (
    !d ||
    !['open', 'reported', 'resolved'].includes(d.status) ||
    typeof d.city !== 'string' ||
    typeof d.who !== 'string'
  )
    return null;
  return {
    city: d.city.slice(0, 64),
    who: d.who.slice(0, 28),
    id: typeof d.id === 'string' ? d.id.slice(0, 24) : null,
    fan: Number.isInteger(d.fan) && regulars[d.fan] ? d.fan : null,
    x: d.x,
    y: d.y,
    status: d.status,
    by: d.by === 'player' ? 'player' : 'other',
    remaining: clamp(validStat(d.remaining, 10), 0, 10),
  };
}
function activeDispute() {
  return book?.dispute?.status === 'open';
}
function disputeDialogue(p) {
  const d = book.dispute;
  $('toast').hidden = true;
  fanSays(p, d.who + ' · Voidaanko puhua rauhassa ja sopia tämä?', d.remaining);
  if (d.remaining > 3) {
    conversation.own = 'Hei! Et voi puhua minulle noin!';
    conversation.switchAt = clock + 1.65;
  }
}
// The city is rebuilt on reload, so reattach a saved dispute only to its own nearby participant.
function resumeDispute() {
  const d = book.dispute;
  if (
    !activeDispute() ||
    room ||
    player.inCar ||
    !d.remaining ||
    world.name.slice(0, 64) !== d.city ||
    !Number.isFinite(d.x) ||
    !Number.isFinite(d.y) ||
    dist(player, d) > 4 ||
    footBlocked(d.x, d.y)
  )
    return;
  const p = d.fan !== null ? spawnFan(d.fan, d.x, d.y) : peds.find((v) => v.type === 'ped' && v.id === d.id);
  if (!p) return;
  Object.assign(p, { x: d.x, y: d.y, heading: atan2(player.x - d.x, player.y - d.y), speed: 0 });
  disputeActor = p;
  disputeDialogue(p);
}
function startDispute() {
  if (player.inCar || player.robbing || player.jumpY || room || finder.open || paused || !ready) return;
  if (activeDispute()) return;
  if (cooldowns.dispute > Date.now()) return toast('Anna tilanteen rauhoittua.');
  const p = listenerNear(1.58);
  if (!p) return toast('Ketään ei ole vieressä.');
  const who = regulars[p.fan]?.name || 'Ohikulkija';
  stopMotion();
  autoWalk = false;
  player.heading = atan2(p.x - player.x, p.y - player.y);
  p.heading = player.heading + PI;
  p.speed = 0;
  disputeActor = p;
  book.dispute = {
    city: world.name,
    who,
    id: p.id,
    fan: p.fan ?? null,
    x: p.x,
    y: p.y,
    status: 'open',
    by: 'other',
    remaining: 10,
  };
  cooldowns.dispute = Date.now() + 15000;
  disputeDialogue(p);
  note('Riita alkoi · ' + who);
  saveGame();
}
function disputeStep(dt) {
  if (!activeDispute()) return;
  const d = book.dispute;
  d.remaining = max(0, d.remaining - dt);
  if (
    !d.remaining ||
    room ||
    player.inCar ||
    player.robbing ||
    !disputeActor ||
    !peds.includes(disputeActor) ||
    dist(disputeActor, player) > 4
  ) {
    reportDispute(false);
  }
}
function reportDispute(manual = true) {
  const d = book.dispute;
  if (!activeDispute())
    return toast(d?.status === 'reported' ? 'Riita on jo ilmoitettu' : 'Ei avointa riitaa.');
  d.status = 'reported';
  d.by = manual ? 'player' : 'other';
  d.remaining = 0;
  if (disputeActor && peds.includes(disputeActor)) {
    disputeActor.chatUntil = 0;
    disputeActor.stayUntil = 0;
    disputeActor.flee = 4;
    disputeActor.heading = atan2(disputeActor.x - player.x, disputeActor.y - player.y);
  }
  disputeActor = null;
  conversation = null;
  cooldowns.dispute = max(cooldowns.dispute || 0, Date.now() + 5000);
  book.reports++;
  const msg =
    (manual ? 'Ilmoitit riidasta poliisille' : d.who + ' ilmoitti poliisille') + ' · Aloitit riidan';
  wanted(1);
  note(msg);
  saveGame();
  toast(msg + ' · Etsintä ' + player.wanted + ' ★', 3600);
}
function reconcile() {
  if (!activeDispute()) return;
  if (!disputeActor || !peds.includes(disputeActor) || !clearReach(disputeActor, 3.2))
    return toast('Mene lähemmäs sopimaan.');
  book.dispute.status = 'resolved';
  book.dispute.remaining = 0;
  cooldowns.dispute = max(cooldowns.dispute || 0, Date.now() + 5000);
  book.settled++;
  note('Riita sovittu · ' + book.dispute.who);
  $('toast').hidden = true;
  fanSays(disputeActor, 'Sovittu. Jatketaan päivää rauhassa!', 4);
  disputeActor = null;
  saveGame();
}
function policeCard(body) {
  const d = book.dispute;
  if (!d) return;
  const card = phoneCard(
    body,
    'Riita · ' + d.city,
    d.who +
      ' · ' +
      (d.status === 'open'
        ? 'Selvitys kesken'
        : d.status === 'resolved'
          ? 'Sovittu'
          : (d.by === 'player' ? 'Ilmoitit poliisille' : 'Toinen osapuoli ilmoitti poliisille') +
            ' · Aloitit riidan'),
  );
  if (!activeDispute()) return;
  ui(card, 'p', 'Aloitit riidan. Jos jompikumpi ilmoittaa siitä, saat yhden etsintätähden.');
  btn(card, 'Ilmoita poliisille', () => {
    resume();
    reportDispute();
  }).id = 'phone-report';
  btn(card, 'Sovi riita', () => {
    resume();
    reconcile();
  }).id = 'phone-settle';
}
