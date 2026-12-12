// A short, local conversation. The speaker remains in world space, the text is DOM-only.
let conversation = null,
  nextRemark = 10,
  phraseNo = 0;
function listenerNear(maxDistance = 4.5) {
  if (room || player.inCar || player.robbing) return null;
  let best = null,
    near = maxDistance;
  for (const p of peds) {
    if (p.type !== 'ped' || p.down > 0 || p.flee > 0) continue;
    const d = dist(player, p);
    if (d < near && clearReach(p, near)) {
      best = p;
      near = d;
    }
  }
  return best;
}
function sayLine(line = '') {
  if (inCustody() || player.inCar || player.robbing) return;
  $('toast').hidden = true;
  const friend = listenerNear();
  const answers = [
    [
      'Moi! Mitä kuuluu?',
      weatherNow() === 'rain' ? 'Ei tässä, sadetta pitelen.' : 'Hyvää! Kiva nähdä sinua.',
    ],
    ['Mistä täältä saa töitä?', 'Katso puhelimen Työt. Kaupunkikierros on hyvä alku.'],
    ['Pelataanko jotain?', 'Kokeile Kattoloikkaa! Monelleko katolle pääset?'],
    ['Mistä löytäisin oman kodin?', 'Avaa puhelimesta Tontit. Käy ensin katsomassa pihaa.'],
    ['Minne kannattaisi mennä?', 'Kävin juuri uimassa. Hallin löydät Palveluista.'],
    ['Mitä täällä tapahtuu?', 'Täällä on paljon tutkittavaa. Merkitse lempipaikkasi karttaan!'],
  ];
  const [greeting, reply] = answers[phraseNo++ % answers.length];
  const response = line
    ? /pel|piste|ennäty/i.test(line)
      ? 'Kokeile Valoruudukkoa. Siinä riittää haastetta!'
      : /moi|hei|terve/i.test(line)
        ? 'No terve! Hauska tavata.'
        : 'Kuulostaa kiinnostavalta!'
    : reply;
  const delay = line ? clamp(line.length * 0.05, 1.9, 5.5) : 1.88;
  conversation = {
    place: roomScene || level,
    friend,
    own: line || (friend ? greeting : 'Onpa täällä paljon nähtävää!'),
    answer: response,
    switchAt: clock + delay,
    end: clock + delay + (friend ? 3.7 : line ? 1.4 : 1.1),
  };
  if (friend) friend.chatUntil = conversation.end;
  nextRemark = conversation.end + 12;
}
function openSpeech() {
  if (inCustody() || player.inCar || player.robbing || paused) return;
  openMenu(false);
  $('guide').hidden = true;
  $('speech-form').hidden = false;
  $('speech-input').value = '';
  $('speech-input').focus();
}
$('speech-form').onsubmit = (e) => {
  e.preventDefault();
  const text = $('speech-input').value.trim().slice(0, 100);
  if (!text) return;
  resume();
  sayLine(text);
};
function speechFrame() {
  const b = $('speech');
  if (
    conversation &&
    (clock > conversation.end ||
      conversation.place !== (roomScene || level) ||
      player.inCar ||
      player.robbing ||
      conversation.friend?.flee > 0)
  )
    conversation = null;
  if (!conversation && clock >= nextRemark && !room && !player.inCar && !player.robbing && !player.wanted) {
    nextRemark = clock + 2;
    const p = listenerNear(6.5);
    if (p) {
      const snippets = [
        'Moi!',
        'Oletko jo käynyt uimassa?',
        'Kokeile puhelimen pelejä!',
        'Mihin olet matkalla?',
        'Täällä on hyvä lenkkireitti.',
        'Lähdetkö kävelylle?',
      ];
      conversation = {
        place: level,
        friend: p,
        own: '',
        answer: snippets[floor(clock / 7) % snippets.length],
        switchAt: clock,
        end: clock + 3.1,
      };
      nextRemark = clock + 19;
    }
  }
  if (!conversation) {
    b.hidden = true;
    return;
  }
  const other = conversation.friend && clock >= conversation.switchAt;
  const speaker = other ? conversation.friend : player;
  if (!speaker.g.visible || speaker.down > 0 || dist(player, speaker) > 8) {
    b.hidden = true;
    return;
  }
  const v = speaker.parts.head.getWorldPosition(V());
  v.y += 0.39;
  if (other) {
    const from = camera.position;
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      if (blocked(mix(from.x, v.x, t), -mix(from.z, v.z, t), 0.045)) {
        b.hidden = true;
        return;
      }
    }
  }
  v.project(camera);
  if (v.z < -1 || v.z > 1 || abs(v.x) > 0.97 || v.y < -0.93 || v.y > 1.1) {
    b.hidden = true;
    return;
  }
  const words = other ? conversation.answer : conversation.own;
  if (b.textContent !== words) b.textContent = words;
  b.classList.toggle('reply', !!other);
  b.hidden = false;
  const left = (v.x + 1) * 0.5 * innerWidth,
    half = b.offsetWidth / 2;
  const cx = clamp(left, half + 8, innerWidth - half - 8);
  b.style.left = cx + 'px';
  b.style.top = max(b.offsetHeight + 12, ((1 - v.y) * innerHeight) / 2) + 'px';
  b.style.setProperty('--tail', clamp(left - cx, -half + 14, half - 14) + 'px');
}
