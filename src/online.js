// The browser submits controls only. All persistent gameplay comes from the server.
const multiplayer=window.NET_ACCOUNT?(()=>{
 const user=window.NET_ACCOUNT,peers=new Map();
 let worldSeconds=0;
 let ws,seq=0,self,action='',ended=false,received=0;
 const panel=document.createElement('div');
 panel.className='glass';
 panel.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:90;display:flex;align-items:center;gap:8px;max-width:96vw;padding:6px 10px;color:#adf8de;font:12px system-ui;border-radius:12px';
 const info=document.createElement('span');info.id='network-state';
 const logout=document.createElement('button');logout.id='net-logout';logout.textContent='Kirjaudu ulos';
 logout.style.cssText='font-size:12px;padding:5px 8px;white-space:nowrap';
 panel.append(info,logout);document.body.append(panel);
 const instructions=document.createElement('div');
 instructions.className='glass';
 instructions.style.cssText='position:fixed;right:12px;bottom:85px;max-width:min(290px,40vw);padding:12px;font:13px/1.6 system-ui;color:#fff;pointer-events:none';
 instructions.textContent='M Myrsky · Shift + M Sankarit · Shift + G Eleet · Shift + F Lamautin (8 m) · WASD Liiku · C Kyykky · X Makuu · Shift Juokse / jarruta · Välilyönti Hyppää · E Ajoneuvo · R Ryöstä jalankulkija · G Anna 10 € palkasta · T Tavarat · J Lähettityö · 1 Osta auto 120 € · 2 Osta pyörä 80 € · F2 / V Kamera · H Piilota ohje · U Puhelin · L Alahalli / paluu hissillä';
 instructions.id='net-instructions';
 const help=document.createElement('button');help.id='net-help';panel.append(help);
 function helpState(hide){
  instructions.style.setProperty('display',hide?'none':'block','important');
  help.textContent=hide?'H · Ohje':'H · Piilota';store('hideNetHelp',hide);
 }
 help.onclick=()=>{helpState(instructions.style.display!=='none');help.blur()};
 document.body.append(instructions);helpState(!!read('hideNetHelp'));
 for(const id of ['bookBtn','garage','help','route','mission','chase','keys'])if($(id))$(id).style.display='none';
 $('travel').disabled=true;$('phone-key').style.pointerEvents='auto';$('map').style.pointerEvents='none';
 const bindings={KeyL:'spa',KeyR:'rob',KeyG:'gift',KeyE:'ride',Space:'jump',Digit1:'buy',Digit2:'bike',KeyJ:'work'};
 addEventListener('keydown',e=>{
  if(e.target?.closest?.('dialog'))return;
  if(e.ctrlKey||e.altKey||e.metaKey||!ready)return;
  if(e.target?.matches?.('input,textarea,select,[contenteditable=true]')&&e.code!=='Escape')return;
  if(paused){if(!e.repeat&&(e.code==='Escape'||e.code==='KeyT'&&$('bag-tabs')&&!$('shop').hidden))resume();return}
  if(e.code==='Space'&&e.target?.tagName==='BUTTON')return;
  if(e.code==='Space'||e.code==='F2'||e.code.startsWith('Arrow'))e.preventDefault();
  keys[e.code]=true;
  if(e.repeat)return;
  if(e.shiftKey&&e.code==='KeyF'){action='zap';return}
  if(['KeyC','KeyX'].includes(e.code)){
   if(player.inCar||e.shiftKey)return extraKey(e);
   action=e.code==='KeyC'?'crouch':'prone';return;
  }
  if(e.code==='KeyH'){help.onclick();return}
  if(e.code==='KeyM'&&self){
   if(e.shiftKey){
    const menu=document.createElement('dialog');
    menu.style.cssText='color:white;background:#101c30;border:1px solid #5ea899;border-radius:16px;padding:22px;max-width:90vw';
    menu.textContent='Supersankarit · '+self.money+' €';
    const add=(label,fn)=>{
     const b=document.createElement('button');b.textContent=label;
     b.style.cssText='display:block;width:100%;margin-top:10px;padding:12px;background:#1e3952;color:white;border:0;border-radius:8px;cursor:pointer';
     b.onclick=()=>{menu.close();fn()};menu.append(b);
    };
    stormRules.heroes.forEach((h,i)=>{
     const owned=i?self.heroes?.includes(i):self.ownsStorm;
     const on=self.outfit?.[0]==='storm'&&self.outfit[1]===i;
     add(h.name+' · '+h.perk+' · '+(on?'Riisu':owned?'Pue':'6 667 €'),()=>{
      if(!owned&&!confirm('Osta '+h.name+' hintaan 6 667 €?'))return;
      action=!i&&!owned?'stormBuy':'hero'+i;
     });
    });
    add('Sulje',()=>{});menu.onclose=()=>menu.remove();
    menu.onkeydown=ev=>ev.stopPropagation();release();document.body.append(menu);menu.showModal();return;
   }
   if(self.ownsStorm)action='hero0';
   else if(self.money<6667)toast('Myrsky · Puuttuu '+(6667-self.money)+' €');
   else if(confirm('Osta ja pue Myrsky 6 667 eurolla? Ulkona juoksunopeus ×2 ja hyppykorkeus ×3.'))action='stormBuy';
   return;
  }
  if(e.code==='KeyU')return openPhone();
  if(nearBaseLift()&&e.code==='KeyB')return deckMenu();
  if(station()>=0&&e.code==='KeyE')return useStation();
  if(atTable()&&e.code==='KeyK')return workshop();
  if(atTable()&&e.code==='KeyO')return openComputer();
  if(atTable()&&e.code==='KeyT'&&!e.shiftKey)return openPhone('Muistio');
  if(e.code==='KeyT')return openInventory();
  if(nearBaseLift()&&e.code==='KeyE'){action='spa';return}
  if(e.code==='KeyV'||e.code==='F2')return cycleView();
  if(bindings[e.code])action=bindings[e.code];
 },true);
 logout.onclick=async()=>{
  try{
   const r=await fetch('/api/logout',{method:'POST',headers:{'Content-Type':'application/json','X-Player':String(user.id)},body:'{}'});
   if(r.ok||r.status===401){ended=true;ws?.close();location.replace('/')}
   else info.textContent='Kirjaudu uudelleen';
  }catch{info.textContent='Yhteys katkesi'}
 };
 function drop(id){
  const o=peers.get(id);
  if(o.label){o.label.material.map.dispose();o.label.material.dispose()}
  disposeGroup(o.actor.g);peers.delete(id);
 }
 function make(m){
  const actor=m.kind==='foot'?person(m.role==='cop'?7:m.role==='ped'?1+Number(m.id.slice(1))%6:1,true):
    (m.kind==='car'?vehicle:motorcycle)(m.x,m.y,m.a,m.name?'player':'parked',m.paint,true);
  Object.assign(actor,{x:m.x,y:m.y,heading:m.a,jumpY:m.z});
  if(m.kit){fitRide(actor,fleet[m.kit[1]*5]);applyCarStyle(actor,kitFrom(m.kit))}
  if(m.outfit&&(actor.rider||m.kind==='foot'))stylePerson(actor.rider||actor,outfitFrom(m.outfit),m.outfit[4]);
  if(actor.rider)actor.rider.g.visible=!!m.name;
  (room?.lower?roomScene:level).add(actor.g);return actor;
 }
 function show(m){
  let o=peers.get(m.id);
  const style=JSON.stringify([m.kit,m.outfit]);
  if(o&&o.kind==='foot'&&m.kind==='foot'&&m.outfit&&o.style!==style&&
     (m.outfit[0]==='storm'||o.goal.outfit?.[0]==='storm')){
   const on=m.outfit[0]==='storm',actor=o.actor;
   heroChange(actor,stormRules.heroes[(on?m:o.goal).outfit[1]].id,on,()=>stylePerson(actor,outfitFrom(m.outfit),m.outfit[4]));
   o.style=style;
  }
  if(o&&(o.kind!==m.kind||o.style!==style)){drop(m.id);o=null}
  if(!o){
   const actor=make(m);
   let label;
   if(m.name||m.role==='cop'){
    const c=canvas(512,88);c.fillStyle=m.name?'#061728dc':'#14377dde';c.fillRect(0,0,512,88);
    c.fillStyle='#a1ffdb';c.font='bold 49px sans-serif';c.textAlign='center';c.fillText(m.name||'POLIISI',256,61,488);
    label=new T.Sprite(new T.SpriteMaterial({map:texture(c),transparent:true,depthWrite:false}));
    label.scale.set(3.1,.54,1);label.position.y=2.35;actor.g.add(label);
   }
   o={actor,label,style,kind:m.kind};peers.set(m.id,o);
  }
  o.goal=m;
 }
 function receive(data){
  const m=data.self;
  if(!m){if(data.id!==user.id){ended=true;ws.close()}return}
  if(m.id!==user.id)return;
  received=performance.now();
  const changed=presets[m.city]!==world;
  if(changed){
   for(const id of peers.keys())drop(id);
   mount(presets[m.city]);
  }
  if(m.spa!==!!room?.lower||m.deck!==(room?.deck||0)){
   for(const id of peers.keys())drop(id);
   if(room?.lower&&m.spa)leaveRoom(false);
   if(m.spa)interior({deck:m.deck,lower:true,garage:true,bunker:true,name:'Alahalli',b:{id:0},bay:{deed:{dig:3}},x:player.x,y:player.y,angle:player.heading},{x:m.x,y:m.y,heading:m.a});
   else leaveRoom(false);
   lastMap=-1;cam.yaw=m.a;
  }
  if(!self||changed||dist(player,m)>5){
   player.x=m.x;player.y=m.y;cam.yaw=m.a;cam.reach=null;cam.orbit=0;
   if(changed)toast(world.name);
  }
  if(m.outfit&&JSON.stringify(m.outfit)!==JSON.stringify(self?.outfit)){
   Object.assign(book.look,outfitFrom(m.outfit));book.jacket=m.outfit[4];
   if(self&&(m.outfit[0]==='storm'||self.outfit?.[0]==='storm')){
    const on=m.outfit[0]==='storm';
    heroChange(player,stormRules.heroes[(on?m:self).outfit[1]].id,on,applyJacket);
   }else applyJacket();
  }
  worldSeconds=data.tick/30;
  for(const key of ['effects','recharge']){
   player[key]=Object.fromEntries(Object.entries(m[key]||{}).map(([id,end])=>[id,clock+end-worldSeconds]));
  }
  book.prefs.hour=(16.5+worldSeconds/120)%24;
  self=m;
  paintStreet(data.marks||[]);
  if(m.trip||planetTrip)syncTrip(m.trip,data.list,m);
  player.zapReady=clock+(m.reload||0)/30;player.zapWarning=m.warning;
  if((player.inCar?.kind||'foot')!==m.kind){
   if(player.inCar)disposeGroup(player.inCar.g);
   player.inCar=m.kind==='foot'?null:make(m);cam.orbit=0;
  }
  player.money=m.money;player.wanted=m.wanted;
  book.tools=m.tools||[];
  if($('bag-tabs')&&!$('shop').hidden)syncToolCards();
  if(m.note)toast(m.note);
  if(m.trip)return;
  const ids=new Set(data.list.map(m=>m.id));
  for(const id of peers.keys())if(!ids.has(id))drop(id);
  data.list.forEach(show);
  const count=data.list.filter(o=>o.name).length;
  info.textContent=user.name+(m.air?.id===m.id?(m.air.locked?' | Ilmapartio seuraa':' | Ilmapartio etsii'):'')+(m.bush?' | Puskassa'+(m.wanted?' · '+m.escape+' s':''):m.wanted?(m.seen?' | N\u00e4kyviss\u00e4':' | Piilossa · '+m.escape+' s'):'')+' · '+(data.healthy?'Lähellä '+count+(count===1?' pelaaja':' pelaajaa')+' · Automaattitallennus':'Tallennusvirhe · peli pysäytetty');
 }
 function connect(){
  book.memo=read('networkMemo')||'';
  info.textContent='Yhdistetään…';seq=0;action='';release();
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/world');
  ws.onmessage=e=>receive(JSON.parse(e.data));
  ws.onclose=e=>{
   if(ended)return;
   ended=[4001,4002,1008].includes(e.code);
   info.textContent=e.code===4002?'Tili on jo pelissä':ended?'Istunto päättyi. Päivitä sivu.':'Yhteys katkesi';
   if(!ended)setTimeout(connect,2500);
  };
 }
 setInterval(()=>{
  if(ws?.readyState!==1||ws.bufferedAmount>4096||document.hidden)return;
  if(performance.now()-received>5000){info.textContent='Odotetaan palvelinta…';release();action='';}
  const idle=paused||document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
  ws.send(JSON.stringify({seq:++seq,f:idle?0:driveAxis(),s:idle?0:sideAxis(),yaw:cam.yaw%TAU,lift:idle?0:planetTrip?Number(!!keys.Space)-Number(!!keys.KeyC):self?.flying?flightLift():0,run:!idle&&!!(keys.ShiftLeft||keys.ShiftRight),action}));
  action='';
 },60);
 function frame(dt){
  if(!self)return;
  const blend=damp(24,dt);
  function follow(p,m){
   p.wall=m.wall?{d:m.wall}:null;
   p.sizeIndex=m.sizeIndex||0;
   p.flying=!!m.flying;
   if(m.flip&&m.flip.tick!==p.flipTick){
    p.flipTick=m.flip.tick;p.flipKey=m.flip.key;p.flipStart=clock-Math.max(0,worldSeconds-m.flip.tick/30);
   }
   p.down=(m.stun||0)/30;
   if(p.gestureTick!==m.gestureTick){
    p.gestureTick=m.gestureTick;p.emote=m.emote;
    p.emoteStart=clock-(m.age||0)/30;
   }
   if(m.splash&&p.splashTick!==m.splash.tick){p.splashTick=m.splash.tick;showSplash(m,m.splash)}
   if(m.arc&&p.arcTick!==m.arc.tick){p.arcTick=m.arc.tick;zapArc(m.arc,m)}
   p.stance=m.stance||0;
   p.x=mix(p.x,m.x,blend);p.y=mix(p.y,m.y,blend);p.heading=turn(p.heading,m.a,blend);p.speed=m.v;p.jumpY=m.z;
  }
  follow(player,self);
  const air=self.air;
  if(air&&(!flight||flight.root.parent!==level)){
   flight=buildPatrol();flight.root.position.set(air.x,airGround(air.x,air.y)+18,-air.y);
  }
  if(flight){
   const f=flight;
   f.root.visible=!!air;
   f.pool.visible=f.beam.visible=f.ring.visible=false;
   if(air){
    const p=f.root.position;
    p.lerp(V(air.x,height(air.x,air.y)+18,-air.y),damp(7,dt));
    p.y=max(p.y,airGround(p.x,-p.z)+4);
    f.root.rotation.y=turn(f.root.rotation.y,-atan2(air.sx-p.x,air.sy+p.z),damp(5,dt));
    f.rotor.rotation.y+=dt*24;f.tailRotor.rotation.x+=dt*32;
    f.lights.forEach((v,i)=>v.visible=floor(clock*6)%2===i);
    searchLight(f,air.sx,air.sy,air.locked);
   }
  }
  if(player.inCar){follow(player.inCar,self);placeCar(player.inCar,dt)}
  else pose(player,player.speed,dt);
  for(const {actor:p,goal:m,label} of peers.values()){
   follow(p,m);
   if(m.kind==='foot'){pose(p,m.v,dt);if(label)label.position.y=(2.35-stanceDrop(p))*(p.visualSize||1)+m.z}
   else placeCar(p,dt);
  }
  const x=player.x,y=player.y,reach=max(abs(x),abs(y)),east=abs(x)>=abs(y);
  const next=!room&&reach>365&&neighbour(east?Math.sign(x):0,east?0:Math.sign(y));
  const destination=next?next.name+' · '+(self.wanted?'Karista poliisi':max(0,Math.ceil(489-reach))+' m'):world.name;
  if($('locname').textContent!==destination)$('locname').textContent=destination;
  if(room?.lower){
   $('prompt').hidden=false;
   $('prompt').textContent=nearBaseLift()?'B · Valitse kerros   E · Kadulle':room.deck?deckHint():atTable()?'K · Autot ja vaatteet   T · Muistio   O · Tietokone':nearBaseLift()?'E · Hissillä kadulle':'Uimahalli · Palaa kultaiselle hissille';
   return;
  }
  $('prompt').hidden=!self.job;
  if(self.job)$('prompt').textContent='Lähettityö · '+self.meters+' / 60 m · '+
    (self.meters<60?'Jäljellä '+(60-self.meters)+' m':self.wanted?'Karista poliisi':player.inCar?'Pysähdy ja poistu · E':'J · Lunasta 35 €');
 }
 addEventListener('blur',()=>{release();action=''});
 return {frame,peers,connect,hasStorm:()=>!!(self?.ownsStorm||self?.heroes?.length),gesture:i=>{action='emote'+i},time:()=>worldSeconds,design:d=>{action=d},snapshot:()=>null,load:async()=>null,queue:()=>true};
})():null;