// In-game phone. All tools operate on this browser's save and delegate actions to game handlers.
const caseIcons=['⚡','💎','👑','🦋','🔥','🌙','🌸','🍒','❤️','⭐','🐾','🏁','🌊','🚀','🪐','∞','🦊','🐼','🐸','🐬','🦈','🐉','🍄','🌵','🍓','🍕','🍩','🎧','🎸','🎮','🏆','🛹','🚁','🚓','🏔','🌈'];
function readCases(data){
  const slots=Array.from({length:6},(_,i)=>{
    const d=data?.slots?.[i];
    if(!d)return null;
    const valid=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
    return {base:valid(d.base)?d.base:'#6035af',edge:valid(d.edge)?d.edge:'#ff9c73',
      pattern:[0,1,2,3,4,5,6,7,8,9].includes(d.pattern)?d.pattern:0,
      items:(Array.isArray(d.items)?d.items:[]).slice(0,30).filter(o=>o&&typeof o.icon==='string'&&o.icon.length<=16&&[o.x,o.y,o.size,o.angle].every(Number.isFinite))
      .map(o=>({icon:o.icon,x:clamp(o.x,22,278),y:clamp(o.y,22,578),size:clamp(o.size,24,112),angle:o.angle%360}))};
  });
  return {slots,active:Number.isInteger(data?.active)&&slots[data.active]?data.active:-1};
}
let phoneCases=readCases();
function paintCase(canvasEl,d){
  const g=canvasEl.getContext('2d');
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,300,600);
  g.save();
  function rect(x,y,w,h,r,color){
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();
  }
  rect(0,0,300,600,48,d.edge);
  const grad=g.createLinearGradient(0,0,300,600);
  grad.addColorStop(0,d.base);grad.addColorStop(.58,d.base);grad.addColorStop(1,d.edge);
  rect(8,8,284,584,41,grad);g.clip();
  g.fillStyle='#ffffff24';g.strokeStyle='#ffffff38';g.lineWidth=4;
  if(d.pattern===1)for(let y=-300;y<600;y+=54){
    g.beginPath();g.moveTo(0,y);g.lineTo(300,y+300);g.lineWidth=19;g.stroke();
  }
  if(d.pattern===2)for(let i=0;i<200;i++){
    const x=i%10,y=floor(i/10);if((x+y)%2)g.fillRect(x*30,y*30,30,30);
  }
  if(d.pattern===3)for(let i=0;i<19;i++){
    g.beginPath();g.arc(30,420,16+i*23,0,TAU);g.stroke();
  }
  if(d.pattern>=4){
    const rand=prng(726);
    for(let i=0;i<180;i++){
      const x=(i%9)*38,y=floor(i/9)*34;
      g.beginPath();
      if(d.pattern===4)g.arc(x,y,7,0,TAU);
      if(d.pattern===5){g.moveTo(x,y-16);g.lineTo(x+12,y);g.lineTo(x,y+16);g.lineTo(x-12,y);g.closePath()}
      if(d.pattern===6&&i<24)for(let k=0;k<=300;k+=3)g.lineTo(k,i*29+10*sin(k*.06));
      if(d.pattern===7&&i<40){g.moveTo(150,300);g.lineTo(150+400*cos(i*TAU/40),300+400*sin(i*TAU/40))}
      if(d.pattern===8){
        const u=(i%9)*36+floor(i/9)%2*18,v=floor(i/9)*31.18;
        for(let j=0;j<=6;j++)g.lineTo(u+20.78*sin(j*PI/3),v+20.78*cos(j*PI/3));
        g.lineWidth=1;
      }
      if(d.pattern===9){g.fillStyle='#fffc';g.font=(8+rand()*19)+'px serif';g.fillText('✦',rand()*300,rand()*600)}
      if(d.pattern<6)g.fill();else g.stroke();
    }
  }
  g.textAlign='center';g.textBaseline='middle';
  for(const item of d.items){
    g.save();g.translate(item.x,item.y);g.rotate(item.angle*PI/180);
    g.font='900 '+item.size+'px Segoe UI, sans-serif';g.fillStyle='white';
    g.shadowColor='#080c3388';g.shadowBlur=9;g.shadowOffsetY=4;
    g.fillText(item.icon,0,0,248);g.restore();
  }
  rect(20,20,124,134,30,'#0006');rect(20,18,124,132,30,d.edge);
  for(const [x,y] of [[55,54],[55,114],[110,84]]){
    for(const [r,color] of [[27,'#c6cddd'],[24,'#10151f'],[16,'#25314b'],[11,'#08101d']]){
      g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill();
    }
    rect(x-10,y-11,9,7,3,'#a8cded');
  }
  rect(100,31,20,20,10,'#fff6d8');g.restore();
}
function caseStudio(body,slot=max(0,phoneCases.active)){
  const drafts=structuredClone(phoneCases.slots);
  let selected=-1,drag=null;
  const tabs=ui(body,'div','','case-tabs');
  const buttons=drafts.map((_,i)=>btn(tabs,String(i+1),()=>{slot=i;selected=-1;loadSlot()}));
  const work=ui(body,'div','','case-work');
  const face=ui(work,'canvas');face.width=600;face.height=1200;face.id='case-art';
  const panel=ui(work,'div','','case-panel');
  const field=(title,id,type)=>{
    const label=ui(panel,'label',title);
    const el=ui(label,'input');el.type=type;el.id='case-'+id;return el;
  };
  const base=field('Pohja','base','color'),edge=field('Reuna','edge','color');
  const pattern=ui(panel,'select');pattern.setAttribute('aria-label','Kuvio');
  ['Liukuväri','Raidat','Ruutu','Renkaat','Pilkut','Salmiakki','Aallot','Säteet','Hunajakenno','Tähtitaivas'].forEach((t,i)=>ui(pattern,'option',t).value=i);
  const size=field('Koko','size','range');size.min=24;size.max=112;
  const angle=field('Käännä','angle','range');angle.min=-180;angle.max=180;
  const remove=btn(panel,'Poista tarra',()=>{draft().items.splice(selected,1);selected=-1;draw()});
  const message=ui(body,'p');
  const actions=ui(body,'div','','case-line');actions.style.flexWrap='wrap';
  const edit=fn=>()=>{if(selected<0)return;fn(draft().items,draft().items[selected]);draw()};
  const edits=[
    btn(actions,'Kopioi',edit((a,o)=>{if(a.length<30){a.push({...o,x:clamp(o.x+25,24,270),y:clamp(o.y+38,30,566)});selected=a.length-1}})),
    btn(actions,'Keskitä',edit((a,o)=>{o.x=150;o.y=300})),
    btn(actions,'Päällimmäksi',edit((a,o)=>{a.splice(selected,1);a.push(o);selected=a.length-1})),
    btn(actions,'Taakse',edit((a,o)=>{a.splice(selected,1);a.unshift(o);selected=0}))
  ];
  const icons=ui(body,'div','','case-icons');
  for(const icon of caseIcons)btn(icons,icon,()=>add(icon));
  const line=ui(body,'div','','case-line');
  const text=ui(line,'input');text.maxLength=16;text.placeholder='Oma teksti';text.id='case-text';
  btn(line,'Lisää',()=>{if(text.value.trim()){add(text.value.trim());text.value=''}});
  const save=btn(body,'Tallenna ja käytä',()=>{
    const before=phoneCases;
    phoneCases=readCases({slots:drafts,active:slot});
    if(!saveGame()){phoneCases=before;message.textContent='Tallennus estetty';return}
    openPhone();
  });save.id='case-save';
  btn(body,'Peruuta',()=>openPhone());
  function draft(){return drafts[slot]}
  function draw(){
    const d=draft(),o=d.items[selected];
    paintCase(face,d);
    size.disabled=angle.disabled=remove.disabled=!o;
    edits.forEach((b,i)=>b.disabled=!o||(!i&&d.items.length>=30));
    size.value=o?.size??66;angle.value=o?.angle??0;
    message.textContent=o?'Siirrä valittua tarraa vetämällä.':'Valitse tarra alta tai lisää oma teksti.';
    buttons.forEach((b,i)=>{
      b.style.borderBottom='4px solid '+(drafts[i]?.edge||'#617284');
      b.setAttribute('aria-pressed',String(i===slot));
    });
  }
  function loadSlot(){
    const d=drafts[slot]??={base:'#6035af',edge:'#ff9c73',pattern:0,items:[]};
    base.value=d.base;edge.value=d.edge;pattern.value=d.pattern;draw();
  }
  function add(icon){
    const items=draft().items;
    if(items.length>=30){message.textContent='30 tarraa täynnä. Poista ensin yksi.';return}
    selected=items.length;
    items.push({icon,x:150+(selected%3-1)*25,y:250+(selected%5)*54,size:66,angle:0});draw();
  }
  base.oninput=edge.oninput=pattern.onchange=()=>{
    Object.assign(draft(),{base:base.value,edge:edge.value,pattern:Number(pattern.value)});draw();
  };
  size.oninput=angle.oninput=()=>{Object.assign(draft().items[selected],{size:+size.value,angle:+angle.value});draw()};
  function point(e){
    const r=face.getBoundingClientRect();return [(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*600/r.height];
  }
  face.onpointerdown=e=>{
    const [x,y]=point(e),items=draft().items;
    selected=items.findLastIndex(o=>{
      const a=o.angle*PI/180,u=x-o.x,v=y-o.y;
      return abs(u*cos(a)+v*sin(a))<min(125,o.size*max(.58,Array.from(o.icon).length*.32))&&abs(v*cos(a)-u*sin(a))<o.size*.63;
    });
    if(selected>=0){
      const o=items[selected];drag={x:x-o.x,y:y-o.y};face.setPointerCapture(e.pointerId);
    }
    draw();
  };
  face.onpointermove=e=>{
    if(!drag)return;
    const [x,y]=point(e),o=draft().items[selected];
    o.x=clamp(x-drag.x,26,274);o.y=clamp(y-drag.y,o.x<158?176:28,566);draw();
  };
  face.onlostpointercapture=()=>drag=null;
  loadSlot();
}
function cityChallenges(body){
  const state=book.season;
  const summary=ui(body,'p'),controls=ui(body,'div','','case-line');
  const search=ui(body,'input');search.placeholder='Hae haastetta';search.type='search';
  search.style.cssText='width:100%;padding:9px;margin-bottom:8px;user-select:text';
  function menu(labels){
    const s=ui(controls,'select');s.style.cssText='min-width:0;flex:1;background:#173047;color:white;padding:7px 2px';
    labels.forEach((v,i)=>ui(s,'option',v).value=i);s.onchange=draw;return s;
  }
  const group=menu(['Aihe','Matkat','Ura','Omat','Vapaa-aika']),filter=menu(['Kaikki','Kesken','Valmiit','Lunastetut']);
  const sort=menu(['Numero','Palkkio']);
  const claim=btn(body,'',()=>pay(cityGoals.map((_,i)=>i)));claim.id='goals-all';
  const list=ui(body,'div');
  function pay(ids){
    let sum=0;
    const earned=ids.filter(i=>!state.paid[i]&&cityGoals[i][2]()>=1);
    for(const i of earned){
      sum+=cityGoals[i][1];state.paid[i]=true;
      if(state.pin===i)state.pin=-1;
    }
    if(!sum)return;
    player.money+=sum;note('Haastepalkinnot +'+sum+' €');
    const ok=saveGame();draw();
    summary.textContent='+'+sum+' € · '+(ok?'Tallennettu':'Tallennus estetty');
  }
  function draw(){
    list.replaceChildren();
    let pending=0,total=0;
    const rows=[];
    cityGoals.forEach(([name,reward,get],i)=>{
      const paid=state.paid[i],value=paid?1:clamp(Number(get())||0,0,1);
      const status=paid?3:value>=1?2:1;
      if(paid)total+=reward;else if(status===2)pending+=reward;
      if(+group.value&&floor(i/10)+1!==+group.value||+filter.value&&status!==+filter.value||
        !name.toLowerCase().includes(search.value.trim().toLowerCase()))return;
      rows.push({i,name,reward,status,value});
    });
    summary.textContent=state.paid.filter(Boolean).length+' / 40 lunastettu · Ansaittu '+total+' €';
    claim.disabled=!pending;claim.textContent='Lunasta kaikki · '+pending+' €';
    if(+sort.value)rows.sort((a,b)=>b.reward-a.reward);
    if(!rows.length)ui(list,'p','Ei osumia. Kokeile toista hakua.');
    for(const {i,name,reward,status,value} of rows){
      const card=phoneCard(list,(i+1)+'. '+name,(status===3?'✓ Lunastettu':floor(value*100)+' %')+' · '+reward+' €');
      const bar=ui(card,'progress');bar.value=value;bar.max=1;bar.style.width='100%';
      if(status===2)btn(card,'Lunasta',()=>pay([i])).id='claim-'+i;
      if(status!==3)btn(card,state.pin===i?'Irrota':'Seuraa pelissä',()=>{
        state.pin=state.pin===i?-1:i;saveGame();draw();
      }).id='pin-goal-'+i;
    }
  }
  search.oninput=draw;draw();
}
function hidePhone() {
  $('dialog').style.removeProperty('border-color');
  endPhoneApp();
  $('dialog').classList.remove('handset');
  $('phone').hidden = true;
  $('phone').replaceChildren();
  $('to-phone').hidden = true;
}
function phoneLaunch(open) {
  resume();
  open();
  if (paused) $('to-phone').hidden = false;
}
function openPhone(app = '', more = false) {
  endPhoneApp();
  const pocket = pocketApps.find((x) => x[1] === app);
  const extra = pocket || extraApps.find((x) => x[1] === app);
  const backPage = pocket ? 2 : !!extra;
  stopArcade();
  if (inCustody()) return lockedNotice();
  if (!ready || player.robbing) return toast('Päätä toiminto ennen puhelimen avaamista.');
  if (!paused) openMenu(false);
  $('guide').hidden = true;
  $('dialog').classList.add('handset');
  $('dialog').scrollTop = 0;
  const root = $('phone');
  root.hidden = false;
  root.dataset.skin = String(book.pocket.theme);
  root.replaceChildren();
  const bar = ui(root, 'div', '', 'ph-bar');
  ui(bar, 'span', hourText());
  const skin=phoneCases.slots[phoneCases.active];
  $('dialog').style.borderColor=skin?.edge||'';
  const cases=btn(bar,'Kuoret',()=>openPhone('Kuoripaja'));cases.id='app-cases';
  if(skin){
    const mini=ui(cases,'canvas');mini.width=600;mini.height=1200;paintCase(mini,skin);
  }
  if(app==='Kuoripaja')cases.hidden=true;
  btn(bar, 'Sulje ×', resume).id = 'phone-close';
  function dock() {
    if(window.NET_ACCOUNT){
      if(app)btn(root,'‹ Koti',()=>openPhone()).id='phone-home';
      return;
    }
    const r = ui(root, 'div', '', 'ph-dock');
    if (app) btn(r, '‹ Koti', () => openPhone('', backPage)).id = 'phone-home';
    else btn(r, 'Ohjeet', () => phoneLaunch(() => openMenu(false))).id = 'phone-guide';
    if (!app) btn(r, 'Galleria', () => phoneLaunch(() => openGallery('phone'))).id = 'app-gallery';
    if (!app) btn(r, 'Pelit', () => openPhone('Pelit')).id = 'app-games';
    btn(r, 'Tallenna peli', () => {
      const ok = saveGame();
      resume();
      toast(ok ? 'Peli tallennettu' : 'Tallennus estetty');
    }).id = 'phone-save';
    btn(root, '', () => (app ? openPhone('', backPage) : resume()), false, 'ph-bottom').setAttribute(
      'aria-label',
      app ? 'Aloitusnäyttö' : 'Palaa peliin',
    );
  }
  if (app) {
    const body = ui(root, 'div', '', 'ph-body');
    ui(body, 'h2', app);
    if (extra) {
      body.classList.add('ph-extra');
      extra[4](body);
    }
    if(app==='Haasteet')cityChallenges(body);
    if(app==='Kuoripaja')caseStudio(body);
    if (app === 'Pelit') arcadeMenu(body);
    if (app === 'Musiikki') radioPanel(body);
    if (app === 'Muistio') phoneNotes(body);
    if (app === 'Laskin') phoneCalculator(body);
    if (app === 'Lompakko') phoneWallet(body);
    if (app === 'Palvelut') phoneServices(body);
    if (app === 'Talli') phoneRides(body);
    if (app === 'Kodit') phoneHomes(body);
    dock();
    return;
  }
  const cover = ui(root, 'section', '', 'ph-city');
  ui(cover, 'h1', world.name);
  ui(
    cover,
    'p',
    hourText() +
      ' · ' +
      { rain: 'Sade', fog: 'Sumu', sun: 'Pouta' }[weatherNow()] +
      ' · ' +
      (book.look.name || 'Oma hahmo'),
  );
  ui(cover, 'strong', player.money.toLocaleString('fi-FI') + ' €');
  btn(cover, '▶  Mun Tube' + (book.tube.unread.length ? ' · ' + book.tube.unread.length : ''), () =>
    phoneLaunch(() => openGallery('tube')),
  ).id = 'app-tube';
  btn(root, '♫  Musiikki' + (radio.audio.paused ? '' : '  ·  ' + radioSong().name), () =>
    openPhone('Musiikki'),
  ).id = 'app-music';
  if(window.NET_ACCOUNT){
    for(const name of ['Muistio','Pelit','Laskin','Kuoripaja'])btn(root,name,()=>openPhone(name));
    btn(root,'Galleria',()=>phoneLaunch(()=>openGallery('phone')));
    return;
  }
  const readyCount=cityGoals.filter((g,i)=>!book.season.paid[i]&&g[2]()>=1).length;
  const goalBtn=btn(root,'🏆  Haasteet · '+(readyCount?readyCount+' palkintoa odottaa':'40 tavoitetta'),()=>openPhone('Haasteet'));
  goalBtn.id='app-goals';goalBtn.style.cssText='width:100%;padding:9px 14px;text-align:left;background:#ffcf79;color:#302119;margin-top:6px;border-radius:12px';
  const switcher = ui(root, 'nav', '', 'ph-switch');
  switcher.setAttribute('aria-label', 'Sovellussivut');
  for (const [alt, name] of [
    [false, 'Koti'],
    [true, 'Lisää sovelluksia'],
    [2, 'Uudet 15'],
  ]) {
    const b = btn(switcher, name, () => openPhone('', alt));
    b.id = alt === 2 ? 'phone-pocket' : alt ? 'phone-more' : 'phone-first';
    b.setAttribute('aria-pressed', String(more === alt));
  }
  const grid = ui(root, 'div', '', 'ph-apps');
  const native = (fn) => () => phoneLaunch(fn);
  const journal = (page) => native(() => openBook(page));
  function icon(id, name, color, path, fn) {
    const b = btn(grid, '', fn || (() => openPhone(name)), false, 'ph-icon');
    b.id = 'app-' + id;
    b.style.setProperty('--tile', color);
    const ns = 'http://www.w3.org/2000/svg',
      svg = document.createElementNS(ns, 'svg'),
      shape = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    shape.setAttribute('d', path);
    svg.append(shape);
    b.append(svg);
    ui(b, 'span', name);
  }
  if (more) {
    for (const [id, name, color, path] of more === 2 ? pocketApps : extraApps) icon(id, name, color, path);
    dock();
    return;
  }
  icon('map', 'Kartta', '#138063', 'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15M15 6v15', journal('atlas'));
  icon(
    'travel',
    'Matkusta',
    '#246bc2',
    'M3 19h18M5 19l-2 3M19 19l2 3M4 13V6q0-4 8-4t8 4v7q0 4-4 4H8q-4 0-4-4M4 10h16M8 13h.5M16 13h.5M12 2v8',
    native(() => openMenu(true)),
  );
  icon('jobs', 'Työt', '#bd6b21', 'M2 7h20v13H2zM8 7V4h8v3M2 11l10 3 10-3M12 12v4', journal('jobs'));
  icon(
    'camera',
    'Kamera',
    '#536477',
    'M2 7h5l1-3h8l1 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 10h.3',
    native(openFinder),
  );
  icon('shop', 'Kauppa', '#b64c59', 'M5 8h14l2 13H3zM8 11V7a4 4 0 0 1 8 0v4', native(openShop));
  icon('homes', 'Kodit', '#167b94', 'M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7');
  icon(
    'plots',
    'Tontit',
    '#4b7f33',
    'M12 2L1 8l11 6 11-6zM2 13l10 5 10-5M2 17l10 5 10-5',
    native(() => {
      openShop();
      if (level.userData.lots.length) plotShop();
      else shopNote('Valitse Matkusta-valikosta jokin 31 valmiista kaupungista.');
    }),
  );
  icon('garage', 'Talli', '#475abb', 'M3 17h18v-6l-3-6H6l-3 6zM3 11h18M6 14h2M16 14h2M5 17v3M19 17v3');
  icon(
    'look',
    'Hahmo',
    '#a5529f',
    'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0z',
    native(openFitting),
  );
  icon(
    'wallet',
    'Lompakko',
    '#137858',
    'M21 8H5a2 2 0 0 1 0-4h14v4M3 6v12a2 2 0 0 0 2 2h16V8M21 12h-6v4h6M17 14h.1',
  );
  icon('notes', 'Muistio', '#b88018', 'M4 3h16v18H4zM4 8h16M8 12h8M8 16h6');
  icon(
    'calc',
    'Laskin',
    '#52697b',
    'M4 2h16v20H4zM8 6h8v3H8zM8 13h.3M12 13h.3M16 13h.3M8 17h.3M12 17h.3M16 17h.3',
  );
  icon('services', 'Palvelut', '#246ba6', 'M2 8l10-6 10 6zM4 18h16M2 21h20M6 10v6M12 10v6M18 10v6');
  icon(
    'career',
    'Ura',
    '#ab6427',
    'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 14v5M7 21h10M9 19h6',
    journal('career'),
  );
  icon(
    'prefs',
    'Asetukset',
    '#52677a',
    'M3 6h6M13 6h8M9 4h4v4H9zM3 12h12M19 12h2M15 10h4v4h-4zM3 18h2M9 18h12M5 16h4v4H5z',
    journal('prefs'),
  );
  icon('saves', 'Tallennus', '#6051aa', 'M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8M13 6h.1', journal('saves'));
  dock();
}
function phoneNotes(body) {
  ui(body, 'p', 'Omat muistiinpanot tallentuvat tähän peliin.');
  const field = ui(body, 'textarea');
  field.id = 'phone-note';
  field.value = book.memo;
  field.maxLength = 1200;
  field.placeholder = 'Kirjoita osoite, tavoite tai seuraava tehtävä…';
  field.setAttribute('aria-label', 'Oma muistio');
  const status = ui(body, 'p', field.value.length + ' / 1 200');
  field.oninput = () => {
    book.memo = field.value.slice(0, 1200);
    if(window.NET_ACCOUNT)store('networkMemo',book.memo);
    status.textContent =
      book.memo.length + ' / 1 200 · ' + (saveGame() ? 'Tallennettu' : 'Tallennus estetty');
  };
  btn(body, 'Lisää nykyinen sijainti', () => {
    const pos = room ? exitSpot : player;
    field.value = (
      field.value +
      (field.value ? '\n' : '') +
      world.name +
      ' · ' +
      (room?.name || roadAt(pos.x, pos.y).r?.name || 'Keskusta') +
      ' (' +
      Math.round(pos.x) +
      ', ' +
      Math.round(pos.y) +
      ')'
    ).slice(0, 1200);
    field.oninput();
  }).id = 'note-location';
}
function phoneCalculator(body) {
  const hint = ui(body, 'p', 'Laske esimerkiksi tontin ja talon hinta.');
  const display = ui(body, 'output', '0');
  display.id = 'calc-result';
  const keys = ui(body, 'div', '', 'ph-keys');
  let raw = '0',
    base = null,
    op = '',
    next = false;
  function reset() {
    raw = '0';
    base = null;
    op = '';
    next = false;
  }
  function apply() {
    const x = Number(raw);
    const value =
      op === '+' ? base + x : op === '−' ? base - x : op === '×' ? base * x : op === '÷' ? base / x : x;
    if (!Number.isFinite(value)) {
      reset();
      next = true;
      return false;
    }
    raw = String(+value.toPrecision(12));
    base = null;
    op = '';
    next = true;
    return true;
  }
  for (const key of [
    'C',
    '⌫',
    '±',
    '÷',
    '7',
    '8',
    '9',
    '×',
    '4',
    '5',
    '6',
    '−',
    '1',
    '2',
    '3',
    '+',
    '0',
    ',',
    '=',
  ]) {
    const b = btn(keys, key, () => {
      if (key === 'C') reset();
      else if (key === '⌫') {
        raw = next || raw.length === 1 ? '0' : raw.slice(0, -1);
        if (raw === '-') raw = '0';
        next = false;
      } else if (key === '±') {
        if (Number(raw)) raw = String(-Number(raw));
      } else if (/[0-9,]/.test(key)) {
        if (next) {
          raw = '0';
          next = false;
        }
        if (key === ',') {
          if (!raw.includes('.') && !raw.includes('e')) raw += '.';
        } else if (raw.length < 12) raw = raw === '0' ? key : raw + key;
      } else {
        if (op && !next && !apply()) {
          display.value = 'Virhe';
          hint.textContent = 'Nollalla ei voi jakaa.';
          return;
        }
        if (key === '=') {
          next = true;
          op = '';
          base = null;
        } else {
          base = Number(raw);
          op = key;
          next = true;
        }
      }
      hint.textContent = op ? String(base).replace('.', ',') + ' ' + op : 'Vain laskutoimitus · saldo säilyy';
      display.value = raw.replace('.', ',');
    });
    if (key === '=') b.style.gridColumn = 'span 2';
  }
}
function phoneCard(body, title, desc) {
  const card = ui(body, 'section', '', 'ph-card');
  ui(card, 'strong', title);
  if (desc) ui(card, 'p', desc);
  return card;
}
function phoneWallet(body) {
  const card = phoneCard(
    body,
    player.money.toLocaleString('fi-FI') + ' € mukana',
    'Kassakaapissa ' + book.safe.toLocaleString('fi-FI') + ' €',
  );
  if (homeNow()) {
    const actions = row(card);
    for (const n of [50, -50])
      btn(
        actions,
        n > 0 ? 'Talleta 50 €' : 'Nosta 50 €',
        () => {
          stash(n);
          openPhone('Lompakko');
        },
        n > 0 ? player.money < 50 : book.safe < 50,
      );
  } else ui(card, 'p', 'Talletukset ja nostot onnistuvat omassa kodissa.');
  const total = property.plots.length;
  phoneCard(
    body,
    'Omistukset',
    total +
      ' tonttia · ' +
      property.homes.length +
      ' kotia · ' +
      Object.keys(property.vehicles).length +
      ' ajoneuvoa',
  );
  const prices = [...level.userData.lots].filter((p) => !lotDeed(p)).map((p) => p.price);
  const own = level.userData.lots.some((p) => lotDeed(p)?.model === null);
  if (own || prices.length) {
    const target = housePlans[0].price + (own ? 0 : min(...prices));
    const c = phoneCard(
      body,
      own ? 'Edullisin talo' : 'Tontti ja edullisin talo',
      target +
        ' € · ' +
        (player.money >= target ? 'Rahat riittävät' : 'Puuttuu ' + (target - player.money) + ' €'),
    );
    const bar = ui(c, 'progress');
    bar.max = target;
    bar.value = min(target, player.money);
  }
}
function phoneServices(body) {
  policeCard(body);
  marketLink(body);
  parkMenu(body);
  const locked = room || player.inCar || player.wanted || book.work;
  if (locked) ui(body, 'p', 'Siirry ulos jalan. Työn ja etsinnän pitää olla päättyneet.');
  for (const d of level.userData.civic) {
    const name = publicSites[d.civic].name;
    const c = phoneCard(body, name + ' · ' + Math.round(dist(d, room ? exitSpot : player)) + ' m');
    btn(c, 'Mene ovelle', () => visitSite(d), !!locked || footBlocked(d.x, d.y)).id = 'phone-' + d.civic;
  }
  btn(body, 'Avaa kartta', () => phoneLaunch(() => openBook('atlas')));
}
function phoneHomes(body) {
  if (!property.homes.length)
    ui(
      body,
      'p',
      'Sinulla ei ole vielä omaa kotia. Voit rakentaa tontille tai ostaa tavallisen talon sen sisältä.',
    );
  if (player.wanted) ui(body, 'p', 'Palaa kotiin etsinnän päätyttyä.');
  for (const h of property.homes) {
    const c = phoneCard(body, homeLabel(h), h.city);
    btn(
      c,
      'Kotiin',
      () =>
        phoneLaunch(() => {
          openShop();
          visitHome(h);
        }),
      !!player.wanted || homeNow() === h,
    );
  }
  btn(body, 'Tontit ja talot', () =>
    phoneLaunch(() => {
      openShop();
      if (level.userData.lots.length) plotShop();
    }),
  );
}
function phoneRides(body) {
  if (room || player.inCar) ui(body, 'p', 'Ajoneuvon voi kutsua ulkona jalan.');
  for (const [kind, m] of Object.entries(modelsForSale)) {
    const owned = Object.hasOwn(property.vehicles, kind);
    const c = phoneCard(body, m.title, owned ? 'Kunto 100 % · Kestää kolarit' : m.price + ' €');
    btn(
      c,
      owned ? 'Kutsu viereen' : 'Avaa kauppa',
      () =>
        phoneLaunch(() => {
          openShop();
          if (owned) summon(kind);
          else $('buy-' + kind)?.scrollIntoView({ block: 'center' });
        }),
      owned && !!(room || player.inCar),
    );
  }
}
$('phone-key').onclick = () => openPhone();
$('to-phone').onclick = () => {
  resume();
  openPhone();
};
