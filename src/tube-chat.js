// Local conversations. The phone pauses the city, so replies have their own UI timer.
const tubeTalk = { threads: new Map(), selected: -1, timer: null, pending: [], current: null };
function closeTubeChat() {
  clearTimeout(tubeTalk.timer);
  tubeTalk.timer = null;
  // Finish the conversation in its own thread, never in the newly selected room.
  if (tubeTalk.current) {
    for (const line of tubeTalk.pending) keepTubeLine(tubeTalk.current, line);
  }
  tubeTalk.pending = [];
  tubeTalk.current = null;
}
function keepTubeLine(thread, line) {
  thread.history.push(line);
  if (thread.history.length > 80) thread.history.shift();
}
function tubeThread(index) {
  if (!tubeTalk.threads.has(index)) {
    const person = regulars[index];
    const history = person
      ? [[index, person.intro]]
      : [
          [10, 'Moikka! Kiva kun tulit kanavalle. Miten sun päivä on mennyt?'],
          [11, 'Moro! Mä ehdin jutella tässä ennen futistreenejä. ⚽'],
        ];
    for(const [q,a,id] of npcRoom(npcTubeKey(index)).turns)history.push([-1,q],[id,a]);
    tubeTalk.threads.set(index, { history, draft: '', spoken: 0, turns: Object.create(null) });
  }
  return tubeTalk.threads.get(index);
}
function tubeAvatar(parent, index) {
  const who = regulars[index];
  const icon = ui(parent, 'span', who?.icon || '✦', 'tube-avatar');
  icon.setAttribute('aria-hidden', 'true');
  icon.style.setProperty('--tone', who?.color || '#ff94ad');
}
function openTubeChat(root, openPhoto) {
  closeTubeChat();
  const panel = ui(root, 'section', '', 'tube-chat-panel');
  panel.setAttribute('aria-label', 'Mun Tuben chatti');
  const rooms = ui(panel, 'nav', '', 'tube-rooms');
  rooms.setAttribute('aria-label', 'Keskustelut');
  const thread = ui(panel, 'section', '', 'tube-thread');
  const buttons = new Map();
  // Put the two familiar characters first without renumbering existing contacts.
  const order = [-1, 10, 11, ...regulars.map((_, i) => i).filter((i) => i !== 10 && i !== 11)];
  const label = (i) => regulars[i]?.name || 'Kaikki';
  for (const i of order) {
    const b = btn(rooms, '', () => select(i));
    b.id = i === -1 ? 'tube-all' : 'tube-person-' + i;
    b.setAttribute('aria-label', label(i));
    b.title = regulars[i]?.bio || 'Kaikki kanavan hahmot';
    tubeAvatar(b, i);
    ui(b, 'span', label(i));
    buttons.set(i, b);
  }
  function select(index, focus = true) {
    closeTubeChat();
    tubeTalk.selected = index;
    const chat = (tubeTalk.current = tubeThread(index));
    for (const [i, b] of buttons) b.setAttribute('aria-pressed', String(i === index));
    const selected = buttons.get(index);
    if (rooms.scrollWidth > rooms.clientWidth)
      rooms.scrollLeft = selected.offsetLeft - rooms.clientWidth / 2 + selected.offsetWidth / 2;
    else if (
      selected.offsetTop < rooms.scrollTop ||
      selected.offsetTop + selected.offsetHeight > rooms.scrollTop + rooms.clientHeight
    )
      rooms.scrollTop = selected.offsetTop - rooms.clientHeight / 2;
    thread.replaceChildren();
    const header = ui(thread, 'div', '', 'tube-chat-head');
    const title = ui(header, 'div');
    ui(title, 'h2', index < 0 ? 'Kanavachatti' : label(index));
    ui(
      title,
      'span',
      index < 0 ? regulars.length + ' pelihahmoa · Vain tässä pelissä' : regulars[index].bio + ' · Pelihahmo',
    );
    const mode=btn(header,npcEnabled?'AI · auto':'AI pois',()=>{
      npcEnabled=!npcEnabled;
      store(npcPrefix+'enabled',npcEnabled);
      mode.textContent=npcEnabled?'AI · auto':'AI pois';
    });
    mode.title='Paikallinen Qwen. Käynnistä NPC.cmd. Keskustelut tallentuvat selaimeen.';
    const clear = btn(header, 'Tyhjennä', () => {
      if (!confirm('Tyhjennetäänkö tämän keskustelun viestit?')) return;
      closeTubeChat();
      forgetNPC(npcTubeKey(index));
      tubeTalk.threads.delete(index);
      select(index);
    });
    clear.id = 'tube-clear';
    const log = ui(thread, 'div', '', 'tube-messages');
    log.id = 'tube-messages';
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Viestit');
    log.tabIndex = 0;
    function draw([id, line, photo], scrolling = true) {
      const own = id < 0,
        who = regulars[id];
      const follow = log.scrollHeight - log.scrollTop - log.clientHeight < 45;
      const item = ui(log, 'div', '', own ? 'tube-msg mine' : 'tube-msg');
      item.dataset.actor = who?.name || 'Sinä';
      if (!own) tubeAvatar(item, id);
      const bubble = ui(item, 'div', '', 'tube-bubble');
      if (!own) ui(bubble, 'b', who.name).style.color = who.color;
      ui(bubble, 'span', line);
      if (photo) {
        const p = tubeById.get(photo);
        const tile = btn(bubble, '', () => openPhoto(photo), false, 'tube-inline');
        const image = ui(tile, 'img');
        image.src = p.src;
        image.alt = p.caption;
        ui(tile, 'span', p.city + ' · Avaa kuva ›');
      }
      while (log.childElementCount > 80) log.firstElementChild.remove();
      if (scrolling && (own || follow)) log.scrollTop = log.scrollHeight;
    }
    for (const line of chat.history) draw(line, false);
    const footer = ui(thread, 'div', '', 'tube-composer');
    const typing = ui(footer, 'div', '', 'tube-typing');
    typing.id = 'tube-typing';
    typing.setAttribute('role', 'status');
    const starters = ui(footer, 'div', '', 'tube-starters');
    const form = ui(footer, 'form');
    form.id = 'tube-form';
    const field = ui(form, 'input');
    field.id = 'tube-input';
    field.autocomplete = 'off';
    field.maxLength = 160;
    field.placeholder = index < 0 ? 'Viesti kaikille…' : 'Kirjoita viesti…';
    field.setAttribute('aria-label', field.placeholder.slice(0, -1));
    field.value = chat.draft;
    const send = btn(form, 'Lähetä', null, false, 'accent');
    send.type = 'submit';
    send.id = 'tube-send';
    function updateSend() {
      send.disabled = !field.value.trim() || tubeTalk.pending.length > 36;
    }
    field.oninput = () => {
      chat.draft = field.value;
      updateSend();
    };
    field.onkeydown = (e) => {
      if (e.key === 'Enter' && (e.repeat || e.isComposing)) e.preventDefault();
    };
    function reveal() {
      if (tubeTalk.current !== chat || !thread.isConnected) return;
      const next = tubeTalk.pending.shift();
      if (next) {
        keepTubeLine(chat, next);
        draw(next);
      }
      updateSend();
      if (tubeTalk.pending.length) schedule();
      else {
        typing.textContent = '';
        tubeTalk.timer = null;
      }
    }
    function schedule() {
      typing.textContent = label(tubeTalk.pending[0][0]) + ' kirjoittaa…';
      tubeTalk.timer = setTimeout(reveal, tubeTalk.pending.length > 3 ? 145 : 305);
    }
    function submit(text) {
      const message = text.trim().slice(0, 160);
      if (!message || tubeTalk.current !== chat || tubeTalk.pending.length > 36) return;
      const own = [-1, message];
      keepTubeLine(chat, own);
      draw(own);
      const photos = askForPhotos(message, index);
      if (photos) {
        const feed = $('tube-feed');
        feed.textContent = 'Muiden kuvat';
        ui(feed, 'small', book.tube.unread.length, 'tube-badge');
      }
      const key=npcTubeKey(index);
      recallNPC(key,chat);
      const lines = photos || audienceAnswers(chat, message, index).lines;
      const deliver=answers=>{
        if(tubeTalk.current!==chat || !thread.isConnected || !log.isConnected){
          for(const line of answers)keepTubeLine(chat,line);
          if(tubeTalk.current===chat && log!==$('tube-messages'))select(index,false);
          return;
        }
        tubeTalk.pending.push(...answers);
        if(tubeTalk.timer===null && tubeTalk.pending.length)schedule();
      };
      if(npcForgetRequest(message)){
        forgetNPC(key); chat.people={};chat.history=[];log.replaceChildren();
        deliver(lines);
      }else if(photos || /sanokaa/i.test(message))deliver(lines);
      else {
        const [id,reply]=lines[0];
        typing.textContent=label(id)+' miettii…';
        npcRecord(key,chat,message,id,reply,(text,ai)=>{
          mode.textContent=!npcEnabled?'AI pois':ai?'Qwen ✓':'Perustila';
          deliver(ai?[[id,text]]:[[id,text],...lines.slice(1)]);
        });
      }
      field.focus({ preventScroll: true });
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      if (send.disabled) return;
      submit(field.value);
      field.value = chat.draft = '';
      updateSend();
    };
    const prompts =
      index < 0
        ? ['Onko kiva päivä?', 'Sanokaa 67', 'Laittakaa kuvia', 'Mitä pelaatte?']
        : ['Mitä kuuluu?', 'Laita kuva', 'Kuka olet?', index === 11 ? 'Miten koulussa meni?' : 'Mitä teet?'];
    prompts.push('Kerro tarina', 'Entä sitten?', 'Kysy jotain');
    for (const prompt of prompts) btn(starters, prompt, () => submit(prompt));
    updateSend();
    log.scrollTop = log.scrollHeight;
    if (focus && !matchMedia('(pointer:coarse)').matches) field.focus({ preventScroll: true });
  }
  select(tubeTalk.selected);
}
