// The PC and the phone use exactly the same games and persistent best scores.
// A single active game owns its animation frame and key handler. The main simulation stays paused.
const arcadeTitles = ['Kattoloikka', 'Muistiparit', 'Valoruudukko'];
const arcadeKeys = ['roofs', 'pairs', 'lights'];
const bunkerGames=[
 ['three','Ristinolla','Voita kone kolmella merkillä.'],
 ['guess','Salaluku','Arvaa luku 1–25 viidellä yrityksellä.'],
 ['sum','Pikalasku','Ratkaise viisi laskua.'],
 ['react','Lähtövalo','Paina heti kun valo vaihtuu.'],
 ['order','Numeroralli','Löydä numerot järjestyksessä.'],
 ['echo','Kaikukoodi','Toista pitenevä numerosarja.'],
 ['vault','Holvijahti','Kerää timantit ja vältä ansat.'],
 ['sticks','Viimeinen tikku','Ota 1–3 tikkua. Viimeinen voittaa.'],
 ['duel','Kivi, paperi, sakset','Voita kolme erää.'],
 ['slide','Liukupalat','Järjestä palat 1–8 siirtämällä niitä tyhjään ruutuun.'],
 ['odd','Värisilmä','Etsi poikkeava sävy viidesti.'],
 ['hit','Neonjahti','Osu kymmeneen vaihtuvaan maaliin.']
];
for(const [id,title] of bunkerGames){arcadeKeys.push(id);arcadeTitles.push(title)}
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
  if (!room?.bunker&&!computerReady()) {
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
  const bunker=pc&&room?.bunker;
  const wrapper = ui(root, 'div', '', 'arcade');
  if (index < 0) {
    ui(wrapper, 'small', bunker?'TUKIKOHTA   /   −01':pc ? 'KOTIKONE   /   PELIT' : 'PUHELIN   /   PELIT');
    ui(wrapper, 'h2', bunker?'Neon Arcade · 15 peliä':'Pelihylly');
    if (pc && studioReady())
      btn(
        wrapper,
        streamJob() ? 'Jatka striimiä' : 'Striimaa · Taso ' + studioTier(),
        studioLaunch,
        !!book.work && !streamJob(),
        'studio-link',
      ).id = 'pc-stream';
    const desc = ['Hyppää katolta toiselle.', 'Etsi kuusi kuvaparia.', 'Sytytä kaikki ruudut.'];
    for (let i = 0; i < (bunker?arcadeKeys.length:3); i++) {
      const b = btn(wrapper, '', () => arcadeMenu(root, pc, i), false, 'game-pick g' + (i%3));
      b.id = 'play-' + arcadeKeys[i];
      ui(b, 'span', ['↗', '◆', '✦'][i]||String(i+1), 'game-sign');
      const name = ui(b, 'div');
      ui(name, 'strong', arcadeTitles[i]);
      ui(name, 'span', desc[i]||bunkerGames[i-3][2]);
      ui(name, 'small', 'Ennätys  ' + book.arcade[arcadeKeys[i]]);
    }
    ui(wrapper, 'p', bunker?'Esc sulkee pelihallin. Ennätykset tallentuvat selaimeen.':'Samat ennätykset puhelimessa ja kotikoneella.');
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
  arcadeCleanup = index>=3?playBunker(index-3,board,status,instructions,end):[playRoofs, playPairs, playGrid][index](board, status, instructions, end);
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

function playBunker(index,board,status,info,end){
  const [id,,hint]=bunkerGames[index];
  info.textContent=hint;
  const random=n=>floor(Math.random()*n);
  const range=n=>Array.from({length:n},(_,i)=>i);
  function shuffle(a){
    for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}
    return a;
  }
  let timer,done=false,start=performance.now(),round=0,points=0;
  const elapsed=()=>Math.round(performance.now()-start);
  const finish=(n,text='Valmis!')=>{
    done=true;clearTimeout(timer);
    board.querySelectorAll('button').forEach(b=>b.disabled=true);
    end(n,text);
  };
  function grid(n,labels,click){
    board.replaceChildren();
    board.style.cssText='display:grid;grid-template-columns:repeat('+n+',1fr);gap:7px;max-width:360px';
    return labels.map((v,i)=>{
      const b=btn(board,String(v),()=>{if(!done)click(i,b)});
      b.style.fontSize=n===1?'22px':'20px';
      if(n===1)b.style.aspectRatio='3';
      return b;
    });
  }
  if(id==='three'){
    const a=range(9).map(()=>''),lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const wins=v=>lines.some(l=>l.every(i=>a[i]===v));
    const cells=grid(3,a,(i,b)=>{
      a[i]=b.textContent='×';b.disabled=true;b.classList.add('face');
      if(wins('×'))return finish(100,'Voitit!');
      const free=shuffle(range(9).filter(j=>!a[j]));
      if(!free.length)return finish(25,'Tasapeli');
      const win=v=>free.find(j=>{a[j]=v;const ok=wins(v);a[j]='';return ok});
      const j=win('○')??win('×')??free[0];
      a[j]=cells[j].textContent='○';cells[j].disabled=true;
      if(wins('○'))finish(0,'Kone voitti');
    });
    status.textContent='Sinä ×   ·   Kone ○';
  }else if(id==='guess'){
    const target=random(25)+1;
    status.textContent='5 yritystä';
    const cells=grid(5,range(25).map(i=>i+1),i=>{
      const v=i+1;round++;
      if(v===target)return finish((6-round)*20,'Oikein!');
      if(round===5)return finish(0,'Luku oli '+target);
      status.textContent=(v<target?'Suurempi':'Pienempi')+' kuin '+v+' · Jäljellä '+(5-round);
      cells.forEach((b,j)=>{if(v<target?j<=i:j>=i)b.disabled=true});
    });
  }else if(id==='sum'||id==='odd'){
    function next(){
      const a=10+random(40),b=1+random(9),v=round%2?a-b:a+b;
      const odd=random(16),values=shuffle([v,v+2,v-1,v+5]);
      const math=id==='sum';
      status.textContent=(round+1)+'/5 · '+(math?a+(round%2?' − ':' + ')+b+' = ?':'Valitse eri sävy');
      const cells=grid(math?2:4,math?values:range(16).map(()=>''),i=>{
        if(math?values[i]===v:i===odd)points+=20;
        if(++round===5)finish(points,points/20+'/5 oikein');else next();
      });
      if(!math)cells.forEach((c,i)=>c.style.background='hsl('+(180+round*32)+' 75% '+(i===odd?66-round*4:38)+'%)');
    }
    next();
  }else if(id==='react'){
    let green=false;
    const [b]=grid(1,['Odota…'],()=>finish(green?max(1,1500-elapsed()):0,green?elapsed()+' ms':'Liian aikaisin'));
    b.style.background='#9d2b54';
    timer=setTimeout(()=>{green=true;b.style.background='#087955';b.textContent='NYT!';start=performance.now()},1200+random(2500));
  }else if(id==='order'||id==='hit'){
    const order=id==='order',numbers=shuffle(range(16)),total=order?16:10;
    let target=random(16);
    const cells=grid(4,numbers.map(i=>order?i+1:''),(i,b)=>{
      if(order?numbers[i]!==round:i!==target){start-=500;return}
      if(order)b.disabled=true;
      if(++round===total)return finish(max(1,3000-floor(elapsed()/10)),(elapsed()/1000).toFixed(1)+' s');
      target=(target+1+random(15))%16;show();
    });
    function show(){
      status.textContent=(order?'Seuraava numero '+(round+1):round+'/10')+' · Virhe +0,5 s';
      if(!order)cells.forEach((c,i)=>{c.textContent=i===target?'◆':'';c.classList.toggle('face',i===target)});
    }
    show();
  }else if(id==='echo'){
    const code=[];let pos;
    const cells=grid(3,[1,2,3,4,5,6,7,8,9],i=>{
      if(i+1!==code[pos++])return finish((code.length-1)*10,'Koodi oli '+code.join(' '));
      status.textContent=pos+'/'+code.length;
      if(pos===code.length){if(pos===10)finish(100);else show()}
    });
    function show(){
      pos=0;code.push(1+random(9));status.textContent=code.join(' · ');
      cells.forEach(c=>c.disabled=true);
      timer=setTimeout(()=>{status.textContent='Toista sarja';cells.forEach(c=>c.disabled=false)},900+code.length*320);
    }
    show();
  }else if(id==='vault'){
    const traps=shuffle(range(16)).slice(0,3);
    status.textContent='3 ansaa · 13 timanttia';
    grid(4,range(16).map(()=>'?'),(i,b)=>{
      if(traps.includes(i)){b.textContent='✕';return finish(0,'Ansa!')}
      b.disabled=true;b.textContent='◆';b.classList.add('face');
      points+=10;status.textContent=points+' p';
      if(points===130)finish(points);
    });
    btn(board,'Lunasta',()=>finish(points)).style.cssText='grid-column:1/-1;aspect-ratio:auto;padding:10px;font-size:16px';
  }else if(id==='sticks'){
    let left=17;
    status.textContent='17 tikkua';
    const cells=grid(3,[1,2,3],i=>{
      left-=i+1;
      if(!left)return finish(100,'Voitit!');
      const take=1+random(min(3,left));left-=take;
      status.textContent='Kone otti '+take+' · Jäljellä '+left;
      if(!left)return finish(0,'Kone voitti');
      cells.forEach((c,j)=>c.disabled=j>=left);
    });
  }else if(id==='duel'){
    const names=['Kivi','Paperi','Sakset'];let losses=0;
    status.textContent='0 – 0';
    grid(3,names,i=>{
      const j=random(3);
      if((i-j+3)%3===1)points++;else if(i!==j)losses++;
      status.textContent='Kone valitsi '+names[j]+' · '+points+' – '+losses;
      if(max(points,losses)===3)finish(points===3?100-losses*20:0,points===3?'Voitit!':'Kone voitti');
    });
  }else if(id==='slide'){
    const a=[1,2,3,4,5,6,7,8,''];
    const adjacent=(i,j)=>abs(i%3-j%3)+abs(floor(i/3)-floor(j/3))===1;
    function move(i){const j=a.indexOf('');[a[i],a[j]]=[a[j],a[i]]}
    const solved=()=>a.join('')==='12345678'&&a[8]==='';
    do{for(let k=0;k<36;k++)move(shuffle(range(9).filter(i=>adjacent(i,a.indexOf(''))))[0])}while(solved());
    status.textContent='Siirtoja 0';
    const cells=grid(3,a,i=>{
      if(!adjacent(i,a.indexOf('')))return;
      move(i);cells.forEach((c,j)=>c.textContent=a[j]);
      status.textContent='Siirtoja '+(++round);
      if(solved())finish(max(1,500-round));
    });
  }
  return ()=>{done=true;clearTimeout(timer)};
}
