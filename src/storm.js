const stormPanel=document.createElement('section'),stormBar=document.createElement('button');
stormPanel.className=stormBar.className='glass';
stormPanel.style.cssText='position:fixed;z-index:91;right:3%;top:16%;width:min(380px,92vw);max-height:64vh;overflow:auto;padding:14px;color:white;background:#09172bf5;border-radius:16px';
stormBar.style.cssText='position:fixed;right:3%;bottom:12%;z-index:31;background:#0a1a31ec;color:#ffdc81;border:1px solid #d5ab56;border-radius:12px;padding:10px;cursor:pointer;max-width:90vw';
stormPanel.hidden=stormBar.hidden=true;
document.body.append(stormPanel,stormBar);
const stormButtons=[];
function flightLift(){
 if(keys.Space||keys.KeyC)return Number(!!keys.Space)-Number(!!keys.KeyC);
 const tilt=viewMode()===2?(cam.eyePitch||0):cam.pitch-.208;
 if(!driveAxis()||abs(tilt)<.075)return 0;
 return -driveAxis()*clamp(tilt,-1,1)*.31;
}
let lastWingTap='',lastWingTime=0;
addEventListener('keydown',e=>{
 if(e.repeat||!stormEligible()||!player.flying||player.jumpY<2||!/^Key[WASD]$/.test(e.code)||e.target?.matches?.('input,textarea,select'))return;
 const now=performance.now();
 if(lastWingTap===e.code&&now-lastWingTime<340&&clock-(player.flipStart??-2)>.86){
  const key=e.code.slice(-1);
  if(multiplayer)multiplayer.design('flip'+key);
  else {player.flipStart=clock;player.flipKey=key}
  lastWingTap='';return;
 }
 lastWingTap=e.code;lastWingTime=now;
},true);
function stormEligible(){return ready&&!paused&&!room&&!player.inCar&&!player.down&&!player.stance&&!player.robbing&&!finder.open&&!tour.site&&!!stormRules.hero(book.look?.worn?.outfit)}
function stormEffect(i){return stormEligible()&&player.effects?.[i]>clock}
function stormCast(i){
 stormPanel.hidden=true;
 if(!stormEligible())return;
 if(multiplayer){multiplayer.design(i<0?'stormFly':'power'+i);return}
 if(i<0){
  if(player.flying)player.landing=!player.landing;
  else {player.flying=true;player.landing=player.descending=false;jumpRequest=0}
  return;
 }
 const actors=[];
 if(i>=3&&i<=5)for(const q of [...peds,...cars]){
  const role=q.ctrl?q.ctrl==='ai'?'traffic':'car':q.type==='cop'?'cop':'ped';
  actors.push({x:q.x,y:q.y,role,affect(k,d){
   if(k===3){q.down=d;q.zapAim=0;zapArc(player,q)}
   if(k===4)q.iceUntil=clock+d;
   if(k===5){q.heading=this.a;q.flee=d}
  }});
 }
 player.z=player.jumpY;
 const msg=stormRules.cast(player,i,clock,actors,book.look.worn.outfit);
 delete player.z;
 if(msg===stormRules.list[i][0]){
  if(i===8){player.vy=player.vz;delete player.vz;jumpRequest=0}
  if(i===6){syncCops();saveGame()}
  tone(460+i*24,.35,.21,'triangle');
 }
 toast(msg);
}
stormBar.onclick=()=>{stormBar.blur();stormPanel.hidden=!stormPanel.hidden};
for(let i=-1;i<12;i++){
 const b=document.createElement('button');
 b.style.cssText='display:block;width:100%;text-align:left;color:white;background:#173351;border:0;border-radius:9px;padding:9px;margin:4px 0;cursor:pointer';
 b.onclick=()=>stormCast(i);stormPanel.append(b);stormButtons.push(b);
}
// Delay individual 4/2 shortcuts until release so a chord cannot buy a bike.
addEventListener('keydown',e=>{
 if(!e.shiftKey||e.code!=='KeyB'||!stormEligible()||book.look.worn.outfit!=='koko'||e.target?.matches?.('input,textarea,select'))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat)return;
 if(multiplayer)return multiplayer.design('resize');
 const next=((player.sizeIndex||0)+1)%stormRules.sizes.length;
 if(next===1&&!player.flying&&blocked(player.x,player.y,1.02))return toast('Siirry avoimelle paikalle');
 player.sizeIndex=next;
},true);
const suitKeys=new Set();
let suitChord=false;
addEventListener('blur',()=>{suitKeys.clear();suitChord=false});
addEventListener('keyup',e=>{
 if(!suitKeys.delete(e.code))return;
 if(!suitChord&&ready&&!paused&&!room&&!player.inCar&&!player.flying){
  if(e.code==='Digit2'){if(multiplayer)multiplayer.design('bike');else poseMenu()}
  else if(!multiplayer)askForGift();
 }
 if(!suitKeys.size)suitChord=false;
},true);
addEventListener('keydown',e=>{
 if(!ready||paused||room||player.inCar||finder.open||tour.site||!gestureMenu.hidden||e.ctrlKey||e.altKey||e.metaKey||
    e.target?.matches?.('input,textarea,select,[contenteditable=true]')||
    !['Digit4','Digit2'].includes(e.code)||!(multiplayer?multiplayer.hasStorm():book.clothes.some(stormRules.hero))||(!multiplayer&&activeDispute()))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat||suitChord)return;
 suitKeys.add(e.code);
 if(suitKeys.size!==2)return;
 suitChord=true;
 if(player.flying||player.jumpY)return toast('Laskeudu ensin · Shift + E');
 if(multiplayer)return multiplayer.design('stormToggle');
 const worn=book.look.worn,off=!!stormRules.hero(worn.outfit);
 if(off)book.look.lastHero=worn.outfit;
 else book.look.personal={...worn};
 if(off){delete worn.outfit;delete worn.cape;book.look.worn={...(book.look.personal||worn)}}
 else {worn.outfit=book.clothes.includes(book.look.lastHero)?book.look.lastHero:book.clothes.find(stormRules.hero);delete worn.cape}
 stormPanel.hidden=true;heroChange(player,off?book.look.lastHero:worn.outfit,!off,applyJacket);saveGame();toast(off?'Asu riisuttu · 4 + 2 takaisin':stormRules.hero(worn.outfit).name+' puettu');
},true);
addEventListener('keydown',e=>{
 if(!stormEligible()||e.ctrlKey||e.altKey||e.metaKey||!gestureMenu.hidden||e.target?.matches?.('input,textarea,select,[contenteditable=true]'))return;
 const fly=e.shiftKey&&['KeyE','KeyL'].includes(e.code),menu=e.shiftKey&&e.code==='KeyQ';
 if(!fly&&player.flying&&['KeyE','KeyF','KeyR','KeyX'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();return}
 const lift=player.flying&&['Space','KeyC'].includes(e.code);
 if(!fly&&!menu&&!lift&&(stormPanel.hidden||e.code!=='Escape'))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(lift){keys[e.code]=true;return}
 if(e.repeat)return;
 if(fly)stormCast(-1);else stormBar.click();
},true);
function stormHUD(){
 const ok=stormEligible();
 stormBar.hidden=!ok;
 const filter=stormEffect(11)?'brightness(1.85) contrast(1.12) saturate(.72)':'';
 if(renderer.domElement.style.filter!==filter)renderer.domElement.style.filter=filter;
 if(!ok){stormPanel.hidden=true;return}
 let title=player.flying?'⚡ '+Math.round(player.jumpY)+' m · 2× WASD kiepsahdus · ⇧E laskeudu':'⚡ ⇧E Lento · ⇧Q Voimat · 4+2 Puku';
 if(book.look.worn.outfit==='koko')title+=' · ⇧B Koko '+(stormRules.sizes[player.sizeIndex||0]*100).toLocaleString('fi-FI')+' %';
 if(player.wall)title='Seinäjuoksu · '+Math.round(player.jumpY)+' m · Välilyönti irti';
 if(player.flying&&player.jumpY>=1000)title+=' · P Planeetat';
 if(stormEffect(9)){
  const cops=multiplayer?[...multiplayer.peers.values()].filter(o=>o.goal.role==='cop').map(o=>o.actor):peds.filter(q=>q.type==='cop');
  const q=cops.sort((a,b)=>dist(a,player)-dist(b,player))[0];
  if(q)title+=' · Poliisi '+Math.round(dist(q,player))+' m '+['P','Ko','I','Ka','E','Lo','L','Lu'][(8+Math.round(atan2(q.x-player.x,q.y-player.y)*4/PI))%8];
  else title+=' · Ei partioita';
 }
 if(player.flying&&player.jumpY>=1000)title='✦ Avaruus · '+title;
 if(player.speed>1||player.flying)title+=' · '+Math.round(player.speed*3.6)+' km/h';
 if(player.flying&&(keys.ShiftLeft||keys.ShiftRight))title+=' · BOOST';
 const active=stormRules.list.filter((_,i)=>stormEffect(i)).map(x=>x[0]);
 if(active.length)title+=' · '+active.join(' + ');
 if(stormBar.textContent!==title)stormBar.textContent=title;
 if(stormPanel.hidden)return;
 stormButtons[0].textContent=player.flying?'Laskeudu · avoin katu':'Nouse lentoon · Shift + E';
 stormRules.list.forEach(([name,desc],i)=>{
  const b=stormButtons[i+1],left=Math.ceil((player.recharge?.[i]||0)-clock);
  b.disabled=left>0;b.style.opacity=b.disabled?'.56':'1';
  const hero=stormRules.hero(book.look.worn.outfit);
  if(({kuura:4,loimu:8,haive:2})[hero.id]===i)desc=hero.perk;
  const label=name+'  ·  '+(left>0?left+' s':desc);
  if(b.textContent!==label)b.textContent=label;
 });
}
function stormClearance(x,y){
 if(!blocked(x,y))return 0;
 return max(3,airGround(x,y)-height(x,y)+2);
}
function stormBlocked(x,y){
 if(!player.flying)return footBlocked(x,y);
 if(max(abs(x),abs(y))>501)return true;
 return stormClearance(x,y)>player.jumpY||player.jumpY<3&&cars.some(c=>intersectsCar(c,x,y,.26));
}
