import '../src/gesture-travel.js';
import '../src/spa.js';
import '../src/storm-rules.js';
import '../src/sight.js';
import {layout,presets} from './map.js';
const {sin,cos,hypot,atan2,abs,min,max}=Math;
const distance=(p,q)=>hypot(p.x-q.x,p.y-q.y);
const starTicks=stormRules.starSeconds*30;
const actions=['','sprayPaint','waterJet',...stormRules.toolPrices.map((_,i)=>'tool'+i).filter((_,i)=>stormRules.onlineTool(i)),'rob','ride','gift','buy','jump','bike','work','spa','floor2','floor3','floor4','floor5','crouch','prone','zap','hero0','stormBuy','stormToggle','hero1','hero2','hero3','hero4','resize','earth',...stormRules.planets.map((_,i)=>'planet'+i),'stormFly','flipA','flipD','flipW','flipS',...stormRules.list.map((_,i)=>'power'+i),...Array.from({length:130},(_,i)=>'emote'+i)];
function design(d){
 if(!Array.isArray(d)||!(d.length===7||d.length===8&&typeof d[7]==='string'&&/^[0-9a-f]{1024}$/.test(d[7])))return false;
 const limits=d[0]==='car'?[5,16777215,16777215,16777215,16777215,2]:
  d[0]==='suit'?[49,0,0,16777215,0,0]:
  d[0]==='wear'?[5,5,3,16777215,16777215,16777215]:null;
 return !!limits&&limits.every((n,i)=>Number.isInteger(d[i+1])&&d[i+1]>=0&&d[i+1]<=n);
}
export function accept(p,m){
 if(!m||!(Object.keys(m).length===6&&!('lift' in m)||Object.keys(m).length===7&&Number.isFinite(m.lift)&&abs(m.lift)<=1)||!Number.isSafeInteger(m.seq)||m.seq!==p.seq+1||
 ![-1,0,1].includes(m.f)||![-1,0,1].includes(m.s)||!Number.isFinite(m.yaw)||abs(m.yaw)>7||
 typeof m.run!=='boolean'||(!actions.includes(m.action)&&!design(m.action)))return false;
 p.seq=m.seq;p.input=m;p.ttl=12;
 if(m.action&&!p.cool&&!p.action)p.action=m.action;
 return true;
}
const idle={f:0,s:0,yaw:0,run:false};
const base=(id,x,y,a,kind='foot')=>({id,x,y,a,kind,v:0,z:0,vz:0,paint:0x147c97});
const radius=p=>p.kind==='car'?1:p.kind==='bike'?.46:p.sizeIndex===1&&!p.spa?1.02:.34;
const reach=p=>p.kind==='car'?1.18:p.kind==='bike'?.58:0;
function shape(p,x,y,a){
 const l=reach(p);
 return l?[-l,0,l].map(d=>[x+sin(a)*d,y+cos(a)*d]):[[x,y]];
}
export function simulation(saved={}){
 const players=new Map(),towns=new Map(),profiles=saved.profiles||{};
 let tick=saved.tick||0;
 function town(i){
  if(towns.has(i))return towns.get(i);
  const t={...layout(presets[i]),i,actors:[],crowd:[],marks:[]};
  towns.set(i,t);
  if(saved.towns?.[i])t.actors=saved.towns[i];
  else{
   const roads=t.roads.filter(r=>r.len>9&&max(abs(r.x),abs(r.y))<465).sort((a,b)=>distance(a,t.start)-distance(b,t.start));
   for(let j=0;j<68;j++){
    const role=j>=42&&j%3===0?'traffic':j===0||j===3?'car':j===1?'bike':j===4||j===9||j===21?'cop':'ped';
    const p=base('n'+j,0,0,t.start.heading,role==='traffic'?'car':['car','bike'].includes(role)?role:'foot');
    Object.assign(p,{role,cash:40+j%30,refill:0,paint:j%2?0xeca831:0x3e668e});
    const origin=j<7?t.start:roads[(j*7)%roads.length];
    if(role==='traffic')p.a=origin.angle;
    if(place(t,p,origin,role==='traffic'?0:j===2?1.7:j<7?4+j:2)){
     p.home=[p.x,p.y];t.actors.push(p);
    }
   }
  }
  return t;
 }
 function clearance(t,x,y){
  return t.blocked(x,y,.34)?Math.max(3,t.sky(x,y)-t.height(x,y)):0;
 }
 function hit(t,p,x,y,a){
  if(p.flying&&p.z>=3)return max(abs(x),abs(y))>501||clearance(t,x,y)>p.z;
  if(p.spa)return globalThis.spaRules.blocked(x,y,p.deck)||t.crowd.some(q=>q!==p&&q.spa&&q.deck===p.deck&&hypot(q.x-x,q.y-y)<.68);
  const r=radius(p),points=shape(p,x,y,a);
  for(const [u,v] of points)if(t.blocked(u,v,r))return true;
  for(const list of [t.actors,t.crowd])for(const q of list){
   if(q.trip||q.id===p.id||q.spa||q.flying&&q.z>=3||q===p||abs(q.x-x)>5||abs(q.y-y)>5)continue;
   for(const [u,v] of shape(q,q.x,q.y,q.a))for(const [i,j] of points)
    if((i-u)**2+(j-v)**2<(r+radius(q))**2)return q;
  }
  return false;
 }
 function place(t,p,o,d){
  for(let k=0;k<700;k++){
   const angle=k*2.4+(o.heading||0)+(o===t.start&&p.name?1.57:0),r=d+k*.055;
   const x=o.x+sin(angle)*r,y=o.y+cos(angle)*r;
   if(!hit(t,p,x,y,p.a)){p.x=x;p.y=y;return true}
  }
  return false;
 }
 function join(id,name){
  if(players.has(id))throw Error('already active');
  const p=profiles[id]||{...base(id,0,0,0),name,earned:0,money:150,wanted:0,city:0,cool:0,heat:0};
  const t=town(p.city);
  if(p.spa){p.spa=false;p.deck=0;Object.assign(p,p.exit)}
  if(profiles[id]&&hit(t,p,p.x,p.y,p.a)&&place(t,p,{x:p.x,y:p.y},.85)){
   p.v=0;
  }else if(!profiles[id]||hit(t,p,p.x,p.y,p.a)){
   p.a=t.start.heading;
   if(!place(t,p,t.start,t.crowd.length?2.6:0))throw Error('full');
  }
  Object.assign(p,{name,seq:0,ttl:0,input:idle,action:'',v:0,note:''});
  players.set(id,p);profiles[id]=p;t.crowd.push(p);return p;
 }
 function leave(p){
  if(players.get(p.id)!==p)return;
  players.delete(p.id);const t=town(p.city);t.crowd=t.crowd.filter(q=>q!==p);
 }
 function delivery(p){
  if(!p.job)return 0;
  const pos=p.spa?p.exit:p;
  return min(60,(p.job[2]||0)+hypot(pos.x-p.job[0],pos.y-p.job[1]));
 }
 function storm(p){return !p.spa&&p.outfit?.[0]==='storm'&&(p.outfit[1]===0?p.ownsStorm:p.heroes?.includes(p.outfit[1]))}
 function powered(p,i){return storm(p)&&p.kind==='foot'&&p.effects?.[i]>tick/30}
 function act(t,p){
  const a=p.action;p.action='';
  if(!a||p.cool)return;
  if(typeof a==='string'&&a.startsWith('tool')){
   const i=Number(a.slice(4)),price=stormRules.toolPrices[i];
   if(!stormRules.onlineTool(i)||!price)return;
   if(p.tools?.includes(i)){p.note='Omistat jo esineen';return}
   if(p.money<price){p.note='Rahat eivät riitä';return}
   p.money-=price;(p.tools??=[]).push(i);p.note='Esine ostettu · −'+price+' €';return;
  }
  if(typeof a==='string'&&a.startsWith('emote')){
   if(p.kind==='foot'&&!p.z&&!p.stance&&!p.input.f&&!p.input.s&&
      !(p.spa&&!p.deck&&globalThis.spaRules.depth(p.x,p.y)>.05)){
    p.emote=Number(a.slice(5));p.gestureTick=tick;p.cool=5;
   }
   return;
  }
  if(a==='sprayPaint'||a==='waterJet'){
   const water=a==='waterJet';
   if(!p.tools?.includes(water?101:100)||p.spa||p.z||p.flying||p.stance||p.kind!=='foot')return;
   p.cool=10;
   p.splash=stormRules.splash(t.marks,p,p.input.yaw,water,t.blocked,tick);
   return;
  }
  p.cool=12;
  if(typeof a==='string'&&a.startsWith('flip')){
   p.cool=2;
   if(p.flying&&storm(p)&&p.z>=2&&(!p.flip||tick-p.flip.tick>=26))p.flip={key:a[4],tick};
   return;
  }
  if(a==='stormFly'||typeof a==='string'&&a.startsWith('power')){
   p.cool=4;
   if(!storm(p)||p.kind!=='foot'||p.stance)return p.note='Pue Myrsky ja seiso ulkona';
   if(a==='stormFly'){
    if(p.flying)p.landing=!p.landing;
    else {p.flying=true;p.landing=p.descending=false}
    return;
   }
   const i=Number(a.slice(5));
   const actors=i>=3&&i<=5?t.actors.map(q=>({x:q.x,y:q.y,role:q.role,affect(k,d){
    if(k===3){q.stun=d*30;q.aim=0;q.arc={x:p.x,y:p.y,tick}}
    if(k===4)q.ice=tick+d*30;
    if(k===5){q.a=this.a;q.flee=d*30}
   }})):[];
   p.note=stormRules.cast(p,i,tick/30,actors);return;
  }
  if(a==='resize'){
   if(!storm(p)||p.outfit[1]!==4||p.kind!=='foot')return;
   const next=((p.sizeIndex||0)+1)%stormRules.sizes.length;
   if(next===1&&!p.flying&&hit(t,{...p,sizeIndex:next},p.x,p.y,p.a))return p.note='Siirry avoimelle paikalle';
   p.sizeIndex=next;return;
  }
  if(p.flying)return;
  if(a==='stormBuy'||a==='stormToggle'||typeof a==='string'&&a.startsWith('hero')){
   if(p.kind!=='foot'||p.z)return p.note='Seiso maassa';
   const index=a==='stormBuy'?0:a==='stormToggle'?(p.lastHero||0):Number(a[4]);
   const hero=stormRules.heroes[index];
   if(index&&!p.heroes?.includes(index)){
    if(a==='stormToggle'||p.money<6667)return p.note='Tarvitset 6 667 €';
    p.money-=6667;(p.heroes??=[]).push(index);
   }
   if(a==='stormBuy'){
    if(p.ownsStorm)return p.note='Omistat jo Myrskyn';
    if(p.money<6667)return p.note='Myrsky maksaa 6 667 €';
    p.money-=6667;p.ownsStorm=true;
   }
   if(!index&&!p.ownsStorm)return p.note='Osta Myrsky ensin';
   p.sizeIndex=0;
   if(p.outfit?.[0]==='storm'&&p.outfit[1]===index){
    p.outfit=p.beforeStorm||['base',0,0,0,0xd8872c,0,0];
    return p.note=hero.name+' riisuttu';
   }
   p.lastHero=index;
   if(p.outfit?.[0]!=='storm')p.beforeStorm=p.outfit;
   p.outfit=['storm',index,0,0,hero.base,0,0];
   return p.note=hero.name+' · '+hero.perk;
  }
  if(a==='crouch'||a==='prone'){
   if(p.kind==='foot'&&!p.z){
    const value=a==='crouch'?1:2;
    p.stance=p.stance===value?0:value;p.cool=3;
   }
   return;
  }
  if(['jump','ride','spa'].includes(a))p.stance=0;
  if(typeof a==='string'&&a.startsWith('floor')){
   if(!p.spa||hypot(p.x-19,p.y-12)>3.2||p.z)return;
   const old=p.deck;
   p.deck=+a.slice(-1)===2?0:+a.slice(-1);
   if(!place(t,p,{x:19,y:10.7},0))p.deck=old;
   p.a=-2.1;p.ttl=0;return;
  }
  if(a==='spa'){
   if(p.kind!=='foot'||p.wanted||p.z)return p.note='Tule jalan ilman etsintäkuulutusta';
   if(p.spa){
    if(hypot(p.x-19,p.y-12)>3.2)return p.note='Palaa hissille';
    p.spa=false;
    if(!place(t,p,p.exit,0)){p.spa=true;return}
    p.a=p.exit.a;p.deck=0;
   }else{
    p.exit={x:p.x,y:p.y,a:p.a};p.spa=true;p.deck=0;
    if(!place(t,p,{x:19,y:10.7},0)){p.spa=false;return}
    p.a=-2.1;
   }
   p.v=0;p.ttl=0;return;
  }
  if(Array.isArray(a)){
   if(!p.spa||p.deck||abs(p.x-21)>=6||abs(p.y-3)>=3.3)return p.note='Mene suunnittelupöydän luo';
   if(a[0]==='wear'||a[0]==='suit'){p.sizeIndex=0;p.outfit=a;return p.note='Asu puettu'}
   const existing=[...towns.values()].flatMap(t=>t.actors).concat(Object.entries(saved.towns||{}).filter(([i])=>!towns.has(+i)).flatMap(([,arr])=>arr)).find(q=>q.owner===p.id&&q.kind==='car');
   if(!existing&&p.money<120)return p.note='Tarvitset 120 €';
   const car=existing||base('design'+p.id,0,0,p.exit.a,'car');
   if(!existing){
    const street={...car};
    if(!place(t,street,p.exit,4))return p.note='Kadulla ei ole tilaa';
    Object.assign(car,street,{owner:p.id,role:'car'});t.actors.push(car);p.money-=120;
   }
   car.kit=a;car.paint=a[2];p.note=existing?'Oma auto päivitetty':'Auto odottaa kadulla';return;
  }
  if(p.spa&&a!=='jump')return;
  if(a==='zap'){
   if(p.kind!=='foot'||p.z||p.stance)return p.note='Nouse seisomaan';
   if(p.readyAt>tick)return p.note='Lamautin latautuu';
   const q=globalThis.stunTarget(p,p.input.yaw,t.actors,t.blocked,t.height,t.actors.concat(t.crowd));
   if(!q)return p.note='Tähtää hahmoon · enintään 8 m';
   p.a=p.input.yaw;p.readyAt=tick+150;q.stun=90;q.aim=0;
   q.arc={x:p.x,y:p.y,tick};p.wanted=min(5,p.wanted+1);p.heat=starTicks;
   p.report={x:p.x,y:p.y,city:t.i};p.note='Lamautettu 3 s · +1 tähti';return;
  }
  const near=(list,d)=>list.filter(q=>!q.trip&&!q.spa&&q!==p&&distance(p,q)<d&&
   ![.25,.5,.75].some(f=>t.blocked(p.x+(q.x-p.x)*f,p.y+(q.y-p.y)*f,.1))).sort((a,b)=>distance(p,a)-distance(p,b))[0];
  if(a==='gift'){
   const q=near(t.crowd,4);
   if((p.earned||0)<10){p.cool=0;return p.note='Ansaitse ensin lähettityöllä vähintään 10 €'}
   if(!q||p.money<10||p.wanted)return p.note='Tarvitset 10 € ja pelaajan lähelle';
   p.earned-=10;p.money-=10;q.money+=10;p.note='Annoit 10 € · '+q.name;q.note=p.name+' antoi 10 €';return;
  }
  if(a==='jump'&&p.wall){p.wallJump=true;return}
  if(a==='jump'&&p.kind==='foot'&&!p.z){p.vz=4.7*(storm(p)?Math.sqrt(3):1);return}
  if(a==='ride'&&p.kind!=='foot'){
   if(abs(p.v)>1)return p.note='Pysähdy ensin';
   const car={...base(p.carId,p.x,p.y,p.a,p.kind),role:p.kind,kit:p.kit,paint:p.paint,owner:p.owner};
   t.actors.push(car);p.kind='foot';
   if(!place(t,p,car,1.55)){t.actors.pop();p.kind=car.kind;return p.note='Ei tilaa poistua. Siirrä ajoneuvoa.'}
   p.v=0;p.owner=null;p.kit=null;p.carId=null;return;
  }
  if(p.kind!=='foot'||p.z)return;
  if(a==='ride'){
   const q=near(t.actors.filter(q=>q.owner===p.id),5)||near(t.actors.filter(q=>q.kind!=='foot'&&q.role!=='traffic'&&(!q.owner||q.owner===p.id)),5);
   if(!q)return p.note='Siirry lähemmäs vapaata ajoneuvoa';
   t.actors.splice(t.actors.indexOf(q),1);
   Object.assign(p,{x:q.x,y:q.y,a:q.a,kind:q.kind,paint:q.paint,owner:q.owner,kit:q.kit,carId:q.id,v:0});return;
  }
  if(a==='buy'||a==='bike'){
   const price=a==='buy'?120:80;
   if(p.money<price||[...towns.values()].some(t=>t.actors.some(q=>q.owner===p.id))||Object.entries(saved.towns||{}).some(([i,arr])=>!towns.has(+i)&&arr.some(q=>q.owner===p.id)))return p.note='Rahat eivät riitä tai omistat jo ajoneuvon';
   const car=base('owned'+p.id,0,0,p.a,a==='buy'?'car':'bike');
   if(!place(t,car,p,3))return p.note='Ei tilaa ajoneuvolle. Siirry avoimelle paikalle.';
   car.owner=p.id;car.role=car.kind;car.paint=0x9b48db;t.actors.push(car);p.money-=price;p.note='Oma violetti ajoneuvo toimitettu';return;
  }
  if(a==='work'){
   if(p.wanted)return p.note='Karista poliisi ensin';
   if(!p.job){p.job=[p.x,p.y];return p.note='Kulje 60 m ja paina J jalan'}
   if(delivery(p)<60)return p.note='Kulje vähintään 60 m lähtöpisteestä';
   p.money+=35;p.earned=(p.earned||0)+35;p.job=null;p.note='Lähettipalkkio +35 €';return;
  }
  if(a==='rob'){
   const q=near(t.actors.filter(q=>q.role==='ped'),2.3);
   if(!q||!q.cash)return p.note='Ei ryöstettävää lähellä';
   p.money+=q.cash;p.note='Saalis '+q.cash+' €';q.cash=0;q.refill=tick+3600;q.flee=180;
   q.a=atan2(q.x-p.x,q.y-p.y);p.wanted=min(5,p.wanted+1);p.heat=starTicks;p.report={x:p.x,y:p.y,city:t.i};p.cool=45;
  }
 }
 function move(t,p,dx,dy){
  const n=Math.ceil(hypot(dx,dy)/.22);
  for(let j=0;j<n;j++){
   const x=p.x+dx/n,y=p.y+dy/n,q=hit(t,p,x,y,p.a);
   if(q){
    if(!p.role&&p.kind!=='foot'&&q.role&&q.kind==='foot'&&abs(p.v)>5){
     p.wanted=min(5,p.wanted+1);p.heat=starTicks;p.report={x:p.x,y:p.y,city:t.i};
    }
    p.v=0;return false;
   }
   p.x=x;p.y=y;
  }
  return true;
 }
 function advance(p){
  const t=town(p.city);
  if(p.cool)p.cool--;
  p.seen=false;p.warning=false;
  if(p.stun>0){p.stun--;p.action='';p.v=0;p.ttl=0;return}
  if(p.heat>starTicks)p.heat=starTicks;
  if(p.trip){
   const a=p.action;p.action='';
   if(a==='earth'){delete p.trip;p.v=0;p.ttl=0;p.landing=false;return}
   if(stormRules.explore(p.trip,p.ttl>0?p.input:idle,a,1/30)){delete p.trip;p.v=0;p.ttl=0;p.landing=false;return}
   if(p.ttl)p.ttl--;
   return;
  }
  if(typeof p.action==='string'&&p.action.startsWith('planet')){
   if(p.flying&&storm(p)&&p.z>=1000&&!p.wanted&&p.kind==='foot'){
    p.trip=stormRules.voyage(Number(p.action.slice(6)));p.action='';p.v=0;return;
   }
   p.action='';p.note='Nouse kilometriin ilman etsintätähtiä';
  }
  act(t,p);
  const {f,s,yaw,run,lift=0}=p.ttl>0?p.input:idle;
  if(p.ttl)p.ttl--;
  if(p.kind==='foot'){
   p.v=f||s?p.spa?(!p.deck&&globalThis.spaRules.depth(p.x,p.y)>.2?1.87:3.6):run?(storm(p)?stormRules.sprint:5.8):1.75:0;
   if(p.spa&&!p.deck&&globalThis.spaRules.depth(p.x,p.y)>.2)p.stance=0;
   if(p.flying)p.v=f||s?run?stormRules.boost:16:0;
   if(p.v&&powered(p,0))p.v=max(34,p.v);
   if(p.v&&p.stance)p.v=p.stance===1?1.22:.65;
   if(p.v||p.flying)p.a=yaw+atan2(s,f);
   const wall=run&&f>0&&!p.flying&&!p.stance&&storm(p)&&p.outfit[1]===4&&!(p.wallKick>tick)&&
    stormRules.wallAt(p,yaw,t.nearby,t.height(p.x,p.y));
   if(wall&&(p.wall||p.z<.45)&&!p.wallJump&&p.z+.2<wall.top){
    p.wall=wall;p.a=wall.a;p.z+=.2;p.vz=0;p.v=6;return;
   }
   if(p.wall&&!p.flying&&(wall||p.wallJump)){
    p.wallKick=tick+13;p.wallYaw=p.wall.a+Math.PI;p.vz=p.wallJump?7:4;
   }
   p.wall=null;p.wallJump=false;
   if(p.wallKick>tick&&!p.flying){p.v=7;p.a=p.wallYaw}
   if(p.flying){
    const floor=clearance(t,p.x,p.y)||(p.z>=3&&hit(t,{...p,flying:false},p.x,p.y,p.a)?3:0);
    stormRules.fly(p,lift,1/30,floor,run);
   }else{
    p.vz-=10/30;if(powered(p,7))p.vz=max(-2,p.vz);
    p.z=max(0,p.z+p.vz/30);if(!p.z)p.vz=0;
   }
  }else{
   p.v=max(-7,min(p.kind==='car'?35:29,p.v+f*.36));
   if(!f||run)p.v=Math.sign(p.v)*max(0,abs(p.v)-(run?.95:.2));
   const a=p.a+s*max(-1,min(1,p.v/4))*.052;
   if(!hit(t,p,p.x,p.y,a))p.a=a;
  }
  const beforeX=p.x,beforeY=p.y;
  const travel=p.emote!=null&&p.kind==='foot'&&!p.stance&&!p.v&&!p.z&&!p.flying&&
   gestureTravel(p.emote,(tick-p.gestureTick)/30,p.a);
  if(travel)move(t,p,travel[0]/30,travel[1]/30);
  else move(t,p,sin(p.a)*p.v/30,cos(p.a)*p.v/30);
  const eastWest=abs(p.x)>=abs(p.y);
  const dx=eastWest&&abs(p.x)>489&&p.x*(p.x-beforeX)>0?Math.sign(p.x):0;
  const dy=!eastWest&&abs(p.y)>489&&p.y*(p.y-beforeY)>0?Math.sign(p.y):0;
  if((dx||dy)&&!p.wanted){
   const dest=town(t.next(dx,dy));
   const progress=delivery(p);
   if(place(dest,p,dest.start,0)){
    if(p.job)p.job=[p.x,p.y,progress];
    t.crowd=t.crowd.filter(q=>q!==p);dest.crowd.push(p);p.city=dest.i;p.v=0;p.ttl=0;
   }
  }
 }
 function ai(t,q){
  if(q.ice>tick){q.v=0;return}
  if(q.role==='traffic'){
   const v=q.reverse?-4:5;q.v=v;
   if(!move(t,q,sin(q.a)*v/30,cos(q.a)*v/30))q.reverse=!q.reverse;
   return;
  }
  if(q.kind!=='foot')return;
  if(q.stun>0){q.stun--;q.v=0;return}
  if(!q.cash&&tick>=q.refill)q.cash=55;
  const target=q.role==='cop'&&t.crowd.filter(p=>p.wanted&&!p.spa&&!powered(p,2)&&!t.inBush(p,t.bushes)&&globalThis.policeSight(q,p,t.blocked,t.height,t.actors.concat(t.crowd))).sort((a,b)=>distance(q,a)-distance(q,b))[0];
  if(q.aimId!==target?.id){q.aim=0;q.aimId=target?.id}
  if(target){
   target.seen=true;target.heat=starTicks;target.report={x:target.x,y:target.y,city:t.i};
   q.lead={x:target.x,y:target.y,id:target.id,until:tick+240};
   if(!powered(target,1)&&target.wanted>=2&&target.kind==='foot'&&!target.z&&distance(q,target)>=2.7&&
      distance(q,target)<=7&&!(target.safeUntil>tick)&&!(q.readyAt>tick)){
    q.v=0;q.a=atan2(target.x-q.x,target.y-q.y);
    q.aim=(q.aim||0)+1;
    if(q.aim<17){target.warning=true;return}
    q.aim=0;q.readyAt=tick+270;target.stun=48;target.stance=0;
    target.safeUntil=tick+210;target.arc={x:q.x,y:q.y,tick};
    target.note='Poliisi lamautti sinut';return;
   }
   q.aim=0;
   if(target.z<2&&distance(q,target)<2.7&&abs(target.v)<7&&!t.blocked((target.x+q.x)/2,(target.y+q.y)/2,.1)){
    const fine=min(target.money,target.wanted*55);target.money-=fine;target.stun=0;target.wanted=target.heat=0;target.note='Poliisi pysäytti · sakko '+fine+' €';return;
   }
   q.a=atan2(target.x-q.x,target.y-q.y);
  }else if(q.lead&&q.lead.until>tick&&t.crowd.some(p=>p.id===q.lead.id&&p.wanted)){
   if(distance(q,q.lead)<1){q.a+=.045;q.v=0;return}
   q.a=atan2(q.lead.x-q.x,q.lead.y-q.y);
  }else if(!q.flee&&tick%120===0)q.a+=1.3;
  q.v=target?5.1:q.lead?.until>tick?3.2:q.flee?4:1.1;
  if(q.flee)q.flee--;
  if(!move(t,q,sin(q.a)*q.v/30,cos(q.a)*q.v/30)){
   q.a+=target?1.45:2.1;move(t,q,sin(q.a)*.05,cos(q.a)*.05);
  }
 }
 function airPatrol(t){
  const wanted=t.crowd.filter(p=>p.wanted>=3&&!p.spa&&p.report?.city===t.i);
  const p=wanted.find(p=>p.id===t.air?.id)||wanted[0];
  if(!p){t.air=null;return}
  const r=p.report;
  if(t.air?.id!==p.id)t.air={id:p.id,x:r.x,y:r.y-80,locked:false};
  const a=t.air,time=tick/30;
  const dx=r.x+16*sin(time*.27)-a.x,dy=r.y+16*cos(time*.27)-a.y;
  const k=min(.06,.95/max(.01,hypot(dx,dy)));
  a.x+=dx*k;a.y+=dy*k;
  a.sx=r.x+8*sin(time*1.25);a.sy=r.y+6*sin(time*1.93);
  const scan=distance(p,r)<(a.locked?6:3)||hypot(p.x-a.sx,p.y-a.sy)<5;
  a.locked=scan&&!powered(p,2)&&!t.inBush(p,t.bushes)&&globalThis.policeSight(a,p,t.roof,t.height,t.actors.concat(t.crowd),t.sky(a.x,a.y));
  if(!a.locked)return;
  a.sx=p.x;a.sy=p.y;p.seen=true;p.heat=starTicks;
  p.report={x:p.x,y:p.y,city:t.i};
  for(const cop of t.actors)if(cop.role==='cop'&&distance(cop,p)<160)
    cop.lead={x:p.x,y:p.y,id:p.id,until:tick+240};
 }
 function step(){
  tick++;for(const p of players.values())advance(p);
  for(const t of towns.values())if(t.crowd.length){airPatrol(t);for(const q of t.actors)ai(t,q)}
  for(const p of players.values())if(p.emote!=null&&(p.kind!=='foot'||p.stun||p.stance||p.z||p.v||tick-p.gestureTick>=90)){
   delete p.emote;delete p.gestureTick;
  }
  for(const p of players.values())if(!p.seen&&p.wanted&&p.heat&&!--p.heat){
   p.wanted--;if(p.wanted)p.heat=starTicks;
  }
 }
 const view=({splash,trip,wall,sizeIndex,flip,flying,id,name,x,y,a,z,v,kind,paint,role,wanted,kit,outfit,stance,stun,arc,emote,gestureTick})=>({splash:splash&&tick-splash.tick<10?splash:undefined,trip,wall:wall?.d,sizeIndex,flip:flying&&flip&&tick-flip.tick<26?flip:undefined,flying,emote,gestureTick,age:emote!=null?tick-gestureTick:undefined,stun,arc:arc&&tick-arc.tick<8?arc:undefined,id,name,x,y,a,z,v,kind,paint,role,wanted,kit,outfit,stance});
 function frame(p){
  const t=town(p.city);
   const result={marks:p.spa||p.trip?[]:t.marks.filter(m=>distance(p,m)<65),self:{...view(p),tools:p.tools||[],effects:p.effects,recharge:p.recharge,heroes:p.heroes,ownsStorm:!!p.ownsStorm,meters:Math.floor(delivery(p)),escape:Math.ceil((p.heat||0)/30),reload:max(0,(p.readyAt||0)-tick),warning:p.warning,air:!p.spa&&t.air&&distance(t.air,p)<210?t.air:null,bush:t.inBush(p,t.bushes),seen:!!p.seen,spa:!!p.spa,deck:p.deck||0,city:p.city,money:p.money,note:p.note,job:p.job},tick,
   list:p.trip?[...players.values()].filter(q=>q!==p&&q.trip?.id===p.trip.id).map(view):[...t.crowd,...t.actors].filter(q=>!q.trip&&!!q.spa===!!p.spa&&(q.deck||0)===(p.deck||0)&&q!==p&&distance(p,q)<160).map(view)};
  p.note='';return result;
 }
 return {join,leave,step,frame,town,save:()=>({tick,profiles,towns:{...saved.towns,...Object.fromEntries([...towns].map(([i,t])=>[i,t.actors]))}})};
}
