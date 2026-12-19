let sprayer=null,paintLevel=null,localMarks=[],nextSpray=0;
const streetPaint=new Map(),paintColors=[0xf83e77,0x10ddd2,0xffc527,0xad58ff,0x5edf49,0x3288ff];
const sprayHelp=document.createElement('div');
sprayHelp.className='glass';sprayHelp.hidden=true;
sprayHelp.style.cssText='position:fixed;left:50%;bottom:18%;transform:translateX(-50%);color:white;padding:9px 14px;pointer-events:none';
document.body.append(sprayHelp);
function putSprayerAway(){
 if(sprayer)disposeGroup(sprayer.prop);
 sprayer=null;sprayHelp.hidden=true;
}
addEventListener('keydown',e=>{
 if(sprayer&&!paused&&e.code==='KeyX'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  e.stopImmediatePropagation();putSprayerAway();
 }
},true);
function equipSprayer(id){
 if(!book.tools.includes(id))return;
 if(room||player.inCar||player.stance||player.jumpY||player.down||player.flying)return shopNote('Käytä seisten ulkona jalan.');
 resume();putSprayerAway();
 const water=id===101,prop=new T.Group();
 player.parts.rElbow.add(prop);
 prop.position.set(0,-.335,-.042);
 function piece(geo,color,y,z){
  const part=mesh(geo,new T.MeshStandardMaterial({color}),prop);
  part.position.set(0,y,z);return part;
 }
 if(water){
  piece(new T.BoxGeometry(.091,.11,.32),0x06abd9,.085,-.055);
  piece(new T.BoxGeometry(.07,.15,.07),0xff8a15,0,0);
  piece(new T.CylinderGeometry(.036,.036,.065,14),0xff9318,.095,-.23).rotation.x=PI/2;
  piece(new T.SphereGeometry(.068,16,10),0xffde49,.16,.012).scale.z=1.6;
 }else{
  piece(new T.CylinderGeometry(.049,.049,.166,24),0xe13373,.025,0);
  piece(new T.CylinderGeometry(.046,.049,.027,24),0xb6bac2,.117,0);
  piece(new T.BoxGeometry(.037,.024,.044),0x222431,.14,0);
 }
 sprayer={prop,water};player.emote=null;player.strikePending=false;
 sprayHelp.textContent=(water?'💦 Vesipyssy · Pese':'🎨 Spraymaali · Maalaa')+' klikkaamalla · X pois';
 sprayHelp.hidden=false;
}
function updateSprayer(){
 if(!sprayer)return;
 if(room||player.inCar||player.stance||player.jumpY||player.flying||player.down||finder.open||player.emote!=null)return putSprayerAway();
 const b=player.parts;
 b.rArm.rotation.x=.64;b.rElbow.rotation.x=.61;
 sprayer.prop.rotation.x=-1.25;
}
function fireSprayer(){
 if(clock<nextSpray||player.stance||!sprayer)return;
 nextSpray=clock+.36;player.heading=cam.yaw;
 const water=sprayer.water;
 if(multiplayer)return multiplayer.design(water?'waterJet':'sprayPaint');
 if(level!==paintLevel)paintStreet([]);
 const hit=stormRules.splash(localMarks,player,cam.yaw,water,blocked,Math.round(clock*90));
 if(!hit)return toast('Siirry kauemmas esteestä');
 showSplash(player,hit);paintStreet(localMarks);
}
function showSplash(from,hit){
 const points=[],water=hit.water;
 for(let i=0;i<=12;i++){
  const t=i/12;
  points.push(V(mix(from.x,hit.x,t),mix(height(from.x,from.y)+1.08,height(hit.x,hit.y)+.08,t)+(water?1.8:.3)*t*(1-t),-mix(from.y,hit.y,t)));
 }
 const group=new T.Group();level.add(group);
 const mat=new T.MeshBasicMaterial({color:water?0x55deff:paintColors[hit.color],transparent:true,opacity:.87});
 mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),16,water?.029:.018,6,false),mat,group,false);
 const drop=new T.SphereGeometry(.041,6,5);
 for(let i=0;i<16;i++){
  const p=mesh(drop,mat,group,false);
  p.position.copy(points[12]);p.position.x+=sin(i*4)*.33;p.position.z+=cos(i*4)*.33;p.position.y+=.36*abs(sin(i));
 }
 tone(water?350:185,.12,.08,'triangle');
 setTimeout(()=>disposeGroup(group),240);
}
function paintStreet(marks){
 if(paintLevel!==level){paintLevel=level;streetPaint.clear();localMarks=[]}
 const keep=new Set();
 for(const hit of marks){
  const key=hit.tick+'/'+hit.x+'/'+hit.y;keep.add(key);
  if(streetPaint.has(key))continue;
  const g=new T.CircleGeometry(.58,36);g.rotateX(-PI/2);
  const pos=g.attributes.position,h=height(hit.x,hit.y);
  for(let i=1;i<pos.count;i++){
   const k=.86+.19*sin(i*TAU*7/36),x=pos.getX(i)*k,z=pos.getZ(i)*k;
   pos.setXYZ(i,x,height(hit.x+x,hit.y-z)-h,z);
  }
  const o=mesh(g,new T.MeshBasicMaterial({color:paintColors[hit.color],polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),level,false);
  o.position.set(hit.x,h+.042,-hit.y);streetPaint.set(key,o);
 }
 for(const [key,o] of streetPaint)if(!keep.has(key)){disposeGroup(o);streetPaint.delete(key)}
}
