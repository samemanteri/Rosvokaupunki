// Same ability durations and collision rules on both sides. Times are simulation seconds.
globalThis.stormRules=(()=>{
 const sizes=[1,3,.45,.001];
 const heroes=[
  {id:'myrsky',name:'Myrsky',base:0x142954,trim:0xffbd49,cape:0xba2438,mark:'⚡︎',light:0x91faff,perk:'12 voimaa'},
  {id:'kuura',name:'Kuura',base:0x1589ae,trim:0xd9fcff,cape:0x1675d4,mark:'❄',light:0x92ffff,perk:'Jääaalto 24 m · 10 s'},
  {id:'loimu',name:'Loimu',base:0xa42118,trim:0xffad29,cape:0xff530c,mark:'☀',light:0xffde72,perk:'Rakettihyppy kaksinkertaiseen korkeuteen'},
  {id:'haive',name:'Häive',base:0x27144d,trim:0xb992ff,cape:0x602fa0,mark:'☾',light:0xe798ff,perk:'Varjoviitta 14 s'},
  {id:'koko',name:'Koko-mies',base:0x096252,trim:0xf1df86,cape:0x008468,mark:'↕',light:0x79ffd5,perk:'Shift + B · koko · Shift + W seinäjuoksu'}
 ];
 const hero=id=>heroes.find(h=>h.id===id);
 const list=[
  ['Salamasyöksy','Kiihdy liikesuuntaan',.62,5],
  ['Sähkökilpi','Estä poliisin lamautus',10,23],
  ['Varjoviitta','Piiloudu poliisin katseelta',7,25],
  ['Ukkosisku','Lamauta lähivartio 9 m säteellä',3,18],
  ['Jääaalto','Pysäytä tekoälyliikenne 16 m',6,20],
  ['Tuulenpuuska','Saa ohikulkijat väistämään 12 m',5,12],
  ['Hämäys','Poista yksi etsintätähti',0,60],
  ['Höyhenaskel','Hidasta putoamista',12,18],
  ['Rakettihyppy','Ponnista korkealle maasta',0,9],
  ['Kaikuluotaus','Näytä lähin poliisi ja etäisyys',15,22],
  ['Kotkansilmä','Zoomaa kauas',10,12],
  ['Pimeänäkö','Kirkasta hämärä maisema',20,24]
 ];
 function cast(p,i,now,actors,id=heroes[p.outfit?.[1]]?.id){
  const [name,,base,delay]=list[i];
  const duration=id==='kuura'&&i===4?10:id==='haive'&&i===2?14:base;
  if((p.recharge?.[i]||0)>now)return name+' latautuu';
  if(i===6&&!p.wanted)return 'Ei etsintätähtiä';
  if(i===8&&(p.z||p.flying))return 'Laskeudu ensin';
  if(i>=3&&i<=5){
   const role=['cop','traffic','ped'][i-3],range=[9,id==='kuura'?24:16,12][i-3];
   const targets=actors.filter(q=>q.role===role&&Math.hypot(q.x-p.x,q.y-p.y)<=range);
   if(!targets.length)return 'Ei kohteita lähellä';
   for(const q of targets){
    if(i===5)q.a=Math.atan2(q.x-p.x,q.y-p.y);
    q.affect(i,duration);
   }
  }
  if(i===6)p.wanted--;
  if(i===8)p.vz=id==='loimu'?15*Math.SQRT2:15;
  (p.effects??={})[i]=now+duration;
  (p.recharge??={})[i]=now+delay;
  return name;
 }
 function fly(p,axis,dt,clearance,boost=false){
  const minZ=clearance>0?clearance:0;
  if(p.landing&&minZ>0)p.landing=false;
  const vertical=boost?Math.min(390,48+p.z*1.6):Math.min(80,12+p.z*.23);
  const rate=p.landing?-Math.min(450,10+p.z*1.9):axis?axis*vertical:p.z<3&&!p.descending?8:0;
  if(axis)p.descending=axis<0;
  p.z=Math.max(minZ,Math.min(2400,p.z+rate*dt));
  p.vz=0;
  if(!p.z&&(p.landing||p.descending))p.flying=p.descending=p.landing=false;
 }
 // Only projected facade segments facing the runner qualify.
 function wallAt(p,yaw,nearby,ground){
  const reach=.34*Math.max(1,sizes[p.sizeIndex||0])+.25;
  let best=null;
  for(const b of nearby(p.x,p.y)){
   if(!b.levels||!b.g||b.broken)continue;
   for(let i=0;i<b.g.length;i++){
    const [x,y]=b.g[i],[u,v]=b.g[(i+1)%b.g.length];
    const dx=u-x,dy=v-y,len=dx*dx+dy*dy;
    if(len<1)continue;
    const k=((p.x-x)*dx+(p.y-y)*dy)/len;
    if(k<0||k>1)continue;
    const a=x+k*dx-p.x,c=y+k*dy-p.y,d=Math.hypot(a,c);
    if(d<.01||d>reach||d>=best?.d||a*Math.sin(yaw)+c*Math.cos(yaw)<.67*d)continue;
    const top=(b.roofTop??(ground+b.levels*3.45+.55))-ground;
    best={a:Math.atan2(a,c),d,top};
   }
  }
  return best;
 }
 const planets=[
  ['Merkurius',0x908679,0x151527,3.7],['Venus',0xd99846,0xffb752,8.9],
  ['Mars',0xc15b35,0xeb9273,3.7],['Jupiter',0xd9996b,0xfbc989,24.8],
  ['Saturnus',0xe8c384,0xe3bd83,10.4],['Uranus',0x75dede,0x62bed9,8.7],
  ['Neptunus',0x4777ec,0x355198,11.2],
  ['Kuu',0x9398a4,0x070b1b,1.62]
 ];
 const bearings=[-.81,-1.44,-.24,1.23,.36,-2.75,2.17,0,2.78];
 function aim(yaw,from=-1){
  return bearings.findIndex((a,i)=>(from>=0||i!==8)&&i!==from&&Math.cos(a-yaw)>Math.cos(.112));
 }
 function voyage(id){return {id,x:0,y:0,a:0,z:0,vz:0,v:0,age:0,fly:true,landing:false}}
 function explore(q,input,action,dt){
  const {f,s,yaw,run,lift=0}=input;
  q.age+=dt;
  if(q.age<4){q.z=32;return}
  if(action==='stormFly'){if(!q.fly){q.z=Math.max(3,q.z);q.vz=0}q.landing=q.fly&&!q.landing;q.fly=true}
  if(action==='jump'&&!q.fly&&!q.z)q.vz=5;
  if(q.fly){
   q.z=Math.max(0,Math.min(75,q.z+dt*(q.landing?-10:lift*12)));
   if(q.z===0&&(q.landing||lift<0)){q.fly=q.landing=false;q.vz=0}
  }else{
   q.vz-=planets[q.id][3]*dt;q.z=Math.max(0,q.z+q.vz*dt);if(!q.z)q.vz=0;
  }
  const target=q.fly&&!q.landing&&q.z>=55&&f===1&&!s?aim(yaw,q.id):-1;
  q.lock=target<0?0:(target===q.target?q.lock:0)+dt;
  q.target=target;
  if(q.lock>=1.4){if(target===8)return true;Object.assign(q,voyage(target),{z:32,target:-1,lock:0});return}
  q.v=f||s?q.fly?(run?25:10):run?6:2.6:0;
  if(q.v)q.a=yaw+Math.atan2(s,f);
  const x=q.x+Math.sin(q.a)*q.v*dt,y=q.y+Math.cos(q.a)*q.v*dt;
  if(Math.hypot(x,y)<(q.id<3||q.id===7?175:48)){q.x=x;q.y=y}else q.v=0;
 }
 // Permanent catalogue slots, in bagTools order. Append new items without renumbering.
 const toolPrices=[
  35,95,85,18,40,25,120,28,180,145,12,65,240,16,30,110,15,5,45,8,
  12,8,10,5,7,6,9,10,11,14,5,4,8,9,15,
  4,12,8,6,20,10,35,7,9,5,25,30,18,15,5,
  5,8,3,12,10,6,15,4,7,9,
  12,15,14,16,12,18,20,15,14,13,
  20,35,32,8,4,15,16,20,14,15,
  90,100,110,125,30,40,35,45,65,50,
  38,80,95,18,32,65,44,40,36,25,15,35
 ];
 const onlineTool=i=>Number.isInteger(i)&&i>=0&&(i<35||i>=90&&i<toolPrices.length);
 const starSeconds=30;
 function splash(marks,p,yaw,water,wall,tick){
  const dx=Math.sin(yaw),dy=Math.cos(yaw);
  let length=0;
  for(let i=1;i<=(water?40:12);i++){
   const d=i*.2;
   if(wall(p.x+d*dx,p.y+d*dy,.08))break;
   length=d;
  }
  if(length<.6)return null;
  if(water){
   for(let i=marks.length-1;i>=0;i--){
    const x=marks[i].x-p.x,y=marks[i].y-p.y,d=x*dx+y*dy;
    if(d>0&&d<=length+.01&&Math.abs(x*dy-y*dx)<.85){
     length=d;marks.splice(i,1);
    }
   }
  }
  const hit={x:p.x+length*dx,y:p.y+length*dy,tick,water,color:tick%6};
  if(!water){marks.push(hit);if(marks.length>40)marks.shift()}
  return hit;
 }
 return {splash,starSeconds,toolPrices,onlineTool,aim,bearings,planets,voyage,explore,wallAt,sizes,heroes,hero,list,cast,fly,sprint:300/3.6,boost:120};
})();
