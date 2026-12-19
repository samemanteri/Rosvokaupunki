let planetTrip=null;
const planetMenu=document.createElement('dialog'),planetInfo=document.createElement('div');
planetMenu.id='planetMenu';planetInfo.id='planetInfo';
document.body.append(planetMenu,planetInfo);
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:
'body.planetVisit > :not(#c):not(#planetInfo){visibility:hidden!important;pointer-events:none!important} #planetMenu,#planetInfo{background:#081528ed;color:white;padding:18px;border:1px solid #78ead9;border-radius:16px;font:15px/1.7 system-ui} #planetInfo{position:fixed;top:15px;left:15px;z-index:500;pointer-events:none;white-space:pre-line} #planetInfo:empty{display:none} #planetMenu button{display:block;width:100%;padding:8px;margin:5px 0;background:#193452;color:white;border:0;border-radius:7px;cursor:pointer} #planetMenu button:hover{background:#126866}'}));
planetMenu.innerHTML='<strong>Valitse määränpää</strong>'+stormRules.planets.map(([name],i)=>'<button data-planet="'+i+'">'+name+' · '+(i<3||i===7?'Pinta':'Pilviasema')+'</button>').join('')+'<button>Peruuta</button>';
planetMenu.onclick=e=>{
 if(e.target.tagName!=='BUTTON')return;
 planetMenu.close();release();
 const id=e.target.dataset.planet;
 if(id!=null)multiplayer?multiplayer.design('planet'+id):syncTrip(stormRules.voyage(+id));
};
addEventListener('keydown',e=>{
 if(planetMenu.open){e.stopImmediatePropagation();return}
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;
 if(!planetTrip){
  if(k!=='KeyP'||!ready||paused||room||finder.open||!player.flying||player.jumpY<1000||e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  e.stopImmediatePropagation();release();
  if(player.wanted){planetInfo.textContent='Karista poliisit ensin';setTimeout(()=>{if(!planetTrip)planetInfo.textContent=''},2500);return}
  planetMenu.showModal();return;
 }
 e.stopImmediatePropagation();keys[k]=true;
 if(k==='Space')e.preventDefault();
 if(e.repeat)return;
 const action=k==='KeyP'||k==='Escape'?'earth':k==='KeyE'&&e.shiftKey?'stormFly':k==='Space'&&!planetTrip.q.fly?'jump':'';
 if(action)if(multiplayer)multiplayer.design(action);else if(action==='earth')syncTrip(null);else planetTrip.action=action;
},true);

let earthLock=0,earthAim=-1;
function earthCourse(dt){
 const active=player.flying&&player.jumpY>=1000&&!player.wanted&&!planetMenu.open&&!finder.open&&!room;
 const target=active?stormRules.aim(cam.yaw-sky.material.uniforms.orbitYaw.value):-1;
 if(!active){earthLock=0;earthAim=-1;planetInfo.textContent='';return}
 earthLock=target>=0&&driveAxis()===1&&!sideAxis()?(target===earthAim?earthLock:0)+dt:0;
 earthAim=target;
 planetInfo.textContent=courseLabel(target,earthLock);
 if(earthLock>=1.4){
  earthLock=0;
  if(multiplayer)multiplayer.design('planet'+target);else syncTrip(stormRules.voyage(target));
 }
}
function courseLabel(target,lock){
 return target<0?'Käänny hiirellä kohti kohdetta':(target===8?'Maa':stormRules.planets[target][0])+'  ·  Pidä W pohjassa  '+Math.min(100,Math.floor(lock*100/1.4))+' %';
}
function makeSurface(id){
 const [,color,sky]=stormRules.planets[id],rock=id<3||id===7,rand=prng(768+id);
 const world=new T.Scene(),land=new T.Group(),space=new T.Group(),eye=new T.PerspectiveCamera(60,1,.04,1100);
 const sun=new T.DirectionalLight(0xffedcc,.94);
 sun.position.set(-7,5,-4);
 world.add(land,space,sun,new T.HemisphereLight(0xfffaff,0x897895,.58));
 function mesh(parent,g,c,x,y,z,flat=false){
  const m=new T.Mesh(g,flat?new T.MeshBasicMaterial({color:c,side:T.DoubleSide}):new T.MeshStandardMaterial({color:c}));
  parent.add(m);m.position.set(x,y,z);return m;
 }
 const orb=mesh(space,new T.SphereGeometry(12,64,48),color,0,33,-80);
 function tint(g,fn){
  const pos=g.attributes.position,a=[];
  for(let i=0;i<pos.count;i++)a.push(...fn(pos.getX(i),pos.getY(i),pos.getZ(i),i).toArray());
  g.setAttribute('color',new T.Float32BufferAttribute(a,3));
 }
 const {sin,cos}=Math;
 tint(orb.geometry,(x,y,z)=>new T.Color(0xffffff).multiplyScalar(.85+.24*sin(y*2+sin(x*.6+z)*.5)+.12*cos(y*6+x*.25)));
 orb.material.vertexColors=true;
 if(id===4)mesh(orb,new T.RingGeometry(14,22,96),0xecce93,0,0,0,true).rotation.set(1.32,.08,.42);
 const routes=new T.Group();world.add(routes);
 stormRules.bearings.forEach((angle,i)=>{
  if(id===i)return;
  const ball=mesh(routes,new T.SphereGeometry(i===3?14:9,40,28),i===8?0xffffff:stormRules.planets[i][1],128*sin(angle),6,-128*cos(angle));
  tint(ball.geometry,(x,y,z)=>i===8?new T.Color(Math.abs(y)>7.8?0xffffff:sin(x*.5+y)+cos(z*.7-y*.3)>.36?0x59bb7a:0x237fed):new T.Color(0xffffff).multiplyScalar(.78+.18*sin(y*1.6+sin(x*.5+z*.15))+.13*cos(y*3+x*.35)));
  ball.material.vertexColors=true;ball.material.fog=false;
  if(i===4)mesh(ball,new T.RingGeometry(11,15,80),0xfde5ad,0,0,0,true).rotation.x=1.28;
 });
 const craters=Array.from({length:42},()=>[rand()*310-155,rand()*310-155,4+rand()*12]);
 function moon(x,y){
  let depth=0;
  for(const [a,b,r] of craters){
   const d=((x-a)**2+(y-b)**2)/(r*r);
   if(d<1.6)depth+=r*(.064*Math.exp(-32*(d-.88)**2)-.22*Math.max(0,1-d)**2);
  }
  return depth;
 }
 const h=(x,y)=>rock?(id===7?moon(x,y):0)+1.4*sin(x*.085)*cos(y*.125)+.45*sin(y*.26+x*.14)+.16*cos(x*.39-y*.24)+Math.min(1,(x*x+y*y)/7000)*(8*sin(x*.047+y*.09)+5*cos(y*.065)):0;
 function scatter(parent,geo,col,n,place){
  const batch=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:col}),n),obj=new T.Object3D();
  for(let i=0;i<n;i++){place(obj,i);obj.updateMatrix();batch.setMatrixAt(i,obj.matrix);batch.setColorAt(i,new T.Color(0xffffff).multiplyScalar(.48+rand()*.65))}
  parent.add(batch);
 }
 scatter(space,new T.OctahedronGeometry(.15),0xffffff,1600,o=>o.position.set(rand()*430-215,rand()*300-110,-170-rand()*80));
 if(rock){
  const g=new T.PlaneGeometry(420,420,280,280);g.rotateX(-Math.PI/2);
  tint(g,(x,_,z,i)=>{
   const y=h(x,-z);g.attributes.position.setY(i,y);
   return new T.Color(color).multiplyScalar(.76+.18*sin(y*3+x*.07)+rand()*.24);
  });
  g.computeVertexNormals();mesh(land,g,0xffffff,0,0,0).material.vertexColors=true;
  scatter(land,new T.DodecahedronGeometry(1),color,8500,(o,i)=>{
   const x=(rand()-.5)*(i<3000?90:410),y=(rand()-.5)*(i<3000?90:410);
   const r=Math.hypot(x,y)>178?rand()*13:.05+rand()**4*.33;
   o.position.set(x,h(x,y),-y);o.scale.set(r,r*.58,r*.86);o.rotation.y=rand()*6;
  });
 }else{
  mesh(land,new T.CylinderGeometry(49,47,3,128),0x344256,0,-1.5,0);
  for(const r of [4,5,16,32,47,48])mesh(land,new T.RingGeometry(r,r+.22,128),r<40?0x83fffb:0xffae33,0,.01,0,true).rotation.x=-Math.PI/2;
  for(let i=0;i<24;i++){
   const x=sin(i*Math.PI/12)*49,z=cos(i*Math.PI/12)*49;
   mesh(land,new T.CylinderGeometry(.28,.65,4),0x526581,x,1,z);
   mesh(land,new T.SphereGeometry(.35),0x87ffff,x,3,z,true);
  }
  scatter(land,new T.SphereGeometry(1,14,9),color,600,o=>{o.position.set(rand()*500-250,-23-rand()*13,rand()*500-250);o.scale.set(30,8+rand()*12,30)});
  if(id===4)for(const r of [270,291,300])mesh(land,new T.RingGeometry(r,r+7,180),0xffebbe,0,-70,0,true).rotation.set(1.05,0,.15);
 }
 mesh(land,new T.SphereGeometry(9),0xfff7dc,79,51,-195,true);
 return {landId:id,routes,world,eye,h,orb,space,land,sky:new T.Color(sky),actors:new Map(),yaw:cam.yaw,pitch:cam.pitch};
}
function syncTrip(q,list=[],self=null){
 if(planetTrip&&(!q||planetTrip.landId!==q.id)){
  const t=planetTrip;
  for(const a of t.actors.values()){t.world.remove(a.g);disposeGroup(a.g)}
  disposeGroup(t.world);cam.yaw=t.yaw;cam.pitch=t.pitch;
  planetTrip=null;planetInfo.textContent='';document.body.classList.remove('planetVisit');release();
 }
 if(!q)return;
 if(!planetTrip){
  planetTrip=makeSurface(q.id);release();cam.yaw=0;cam.pitch=.24;document.body.classList.add('planetVisit');
 }
 Object.assign(planetTrip,{q,list,self});
}
function planetFrame(dt){
 const t=planetTrip,{world,eye,h,orb,land,space,actors,q,list}=t;
 if(!multiplayer&&stormRules.explore(q,{f:driveAxis(),s:sideAxis(),yaw:cam.yaw,run:keys.ShiftLeft||keys.ShiftRight,lift:Number(!!keys.Space)-Number(!!keys.KeyC)},t.action,dt)){syncTrip(null);return}
 t.action='';
 if(t.landId!==q.id){syncTrip({...q},list,t.self);return}
 const transit=q.age<4,high=!transit&&q.z>=55;
 t.routes.visible=high;
 t.routes.position.set(q.x,h(q.x,q.y)+q.z,-q.y);
 land.visible=!transit;space.visible=transit;
 orb.position.z=-86+q.age*16;orb.rotation.y=q.age*.14;
 world.background=transit||high?new T.Color(0x030615):t.sky;
 world.fog=transit?null:new T.Fog(t.sky,35,235);
 function show(id,u,m){
  let a=actors.get(id);
  if(!a){
   a=person(1,true);actors.set(id,a);world.add(a.g);
   stylePerson(a,m?.outfit?outfitFrom(m.outfit):book.look,m?.outfit?.[4]??book.jacket);
  }
  Object.assign(a,{x:u.x,y:u.y,heading:u.a,jumpY:u.z,flying:u.fly,speed:u.v,surfaceHeight:h});
  pose(a,u.v,dt);
 }
 show('self',q,t.self);
 const peers=list.filter(m=>m.trip&&m.trip.age>=4&&!transit);
 for(const [id,a] of actors)if(id!=='self'&&!peers.some(m=>m.id===id)){world.remove(a.g);disposeGroup(a.g);actors.delete(id)}
 for(const m of peers)show(m.id,m.trip,m);
 const pitch=transit?.03:high?Math.max(-.32,Math.min(.24,cam.pitch)):Math.max(-.08,cam.pitch),yaw=transit?0:cam.yaw,d=5.5*Math.cos(pitch);
 const x=q.x-d*Math.sin(yaw),y=q.y-d*Math.cos(yaw),up=h(q.x,q.y)+q.z+1;
 eye.position.set(x,Math.max(h(x,y)+.6,up+5.5*Math.sin(pitch)),-y);eye.lookAt(q.x,up,-q.y);
 eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix();renderer.render(world,eye);
 planetInfo.textContent=stormRules.planets[q.id][0]+'  ·  '+(transit?'Matkalla '+Math.floor(q.age*25)+' %':(q.id<3||q.id===7?'Pinta':'Pilviasema')+'  ·  '+Math.round(q.z)+' m\nWASD Liiku  ·  Shift Juokse / kiihdytä\n'+(q.fly?(q.landing?'Laskeudutaan':'Shift + E Laskeudu  ·  Välilyönti ↑  C ↓'):'Shift + E Lentoon  ·  Välilyönti Hyppää'))+(high?'\n'+courseLabel(stormRules.aim(cam.yaw,q.id),q.lock||0):!transit&&q.fly?'\nNouse 55 metriin jatkaaksesi matkaa':'')+'\nP Palaa Maahan';
}