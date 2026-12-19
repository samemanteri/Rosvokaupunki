// Craft use the same scene, save and E interaction as road vehicles.
function makeCraft(m,x,y,heading,paint,preview=false){
 const g=new T.Group(),body=new T.Group(),ink=0x162c3b,white=0xf5f2e8,wood=0xb17a48;
 g.add(body);
 const c={panels:[],g,body,x,y,heading,paint,kind:m.kind,model:m,craft:true,owned:true,alt:0,climb:0,
   speed:0,steer:0,roll:0,ctrl:'player',...newRideCondition()};
 function part(geo,color,x,h,z){
   const o=mesh(geo,new T.MeshPhongMaterial({color:col(color??paint),shininess:65}),body);
   if(color===null)c.panels.push(o);
   o.position.set(x,h,z);return o;
 }
 const box=(x,h,z,w,t,l,color)=>part(new T.BoxGeometry(w,t,l),color,x,h,z);
 if(m.air){
   const heli=buildPatrol(paint,c.panels);
   body.add(heli.root);
   heli.root.scale.setScalar(.68);
   heli.root.position.y=1.16;
   c.rotor=heli.rotor;c.tail=heli.tailRotor;
   c.rotor.rotation.y=.48;
 }else{
   const yacht=m.kind==='yacht',jet=m.kind==='jet',w=m.w,l=m.l;
   // A tapered bow, keel, contrasting rub rail and inset teak deck.
   function shell(bottom,top,a,b,color){
     const points=[],indices=[];
     for(const [h,scale] of [[bottom,a],[top,b]]){
       for(const [u,v] of [[0,-1],[.71,-.68],[1,-.18],[.93,.89],[.72,1],[-.72,1],[-.93,.89],[-1,-.18],[-.71,-.68]])
         points.push(u*w*scale,h,v*l*scale);
     }
     for(let i=0;i<9;i++){
       const j=(i+1)%9;indices.push(i,j,i+9,i+9,j,j+9);
       if(i>0&&i<8)indices.push(9,9+i,10+i);
     }
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();
     const o=part(geo,color,0,0,0);o.material.side=T.DoubleSide;
   }
   const h=jet ? .32:yacht ? .94:.58;
   shell(-.52,h-.09,.52,1,null);shell(h-.09,h,1,1.01,ink);shell(h,h+.04,1.01,.92,white);
   box(0,h+.05,.2*l,w*1.52,.04,l*1.24,jet?ink:wood);
   if(jet){
     box(0,.54,.29,.49,.33,1.17,ink);
     box(0,.72,.29,.5,.1,1.15,null);
     box(0,.66,-.49,.62,.54,.62,null).rotation.x=.32;
     box(0,.94,-.44,.38,.16,.28,ink);
     box(0,1.01,-.33,.91,.065,.09,ink);
   }else{
     for(const s of [-1,1]){
       for(let i=0;i<=5;i++)box(s*w*.86,h+.23,l*(-.23+i*.2),.034,.46,.034,white);
       box(s*w*.86,h+.46,.27*l,.05,.05,l*1.05,white);
       box(s*w*.86,h+.47,-.23*l,.09,.07,.15,s<0?0xff3d42:0x21ff9d);
       box(s*w*.44,h+.23,.62*l,w*.64,.36,.63,white);
       box(s*w*.44,h+.53,.62*l+.27,w*.65,.52,.14,white);
     }
     if(yacht){
       box(0,1.38,-.27,2.77,.84,4.27,white);
       box(0,2.17,-.27,2.61,.78,3.8,ink);
       box(0,2.61,-.27,2.98,.16,4.38,white);
       box(0,2.79,-.54,2.12,.33,2.14,wood);
       box(0,3.1,-1.47,2.19,.43,.12,ink).rotation.x=.38;
       for(const s of [-1,1]){
         for(let j=0;j<4;j++)box(1.31*s,2.15,j-1.74,.07,.81,.083,white);
         for(let j=0;j<5;j++)box(s*1.39,1.46,j*.75-1.8,.04,.27,.54,ink);
         box(s*.77,3.42,.34,.09,1.51,.1,white);
       }
       box(0,4.16,.34,2.32,.11,1.67,white);
       box(0,4.36,.34,.17,.4,.18,ink);
       box(0,4.58,.34,1.18,.13,.21,white);
     }else{
       box(0,.93,-.62,1.47,.66,.48,white);
       box(0,1.42,-.75,1.64,.42,.12,ink).rotation.x=.37;
       box(0,.84,.19,.66,.48,.53,ink);
       box(0,.96,2.51,.55,.72,.47,ink);
       box(0,.31,2.51,.23,.96,.26,ink);
     }
   }
   if(!preview&&!yacht){
     const rider=person(0,true);rider.seated=true;stylePerson(rider,book.look,book.jacket);
     body.add(rider.g);rider.footShadow.visible=false;c.rider=rider;
     const b=rider.parts;b.hips.position.set(0,jet ? .83:1.13,.19);
     b.chest.rotation.x=-.26;
     for(const s of ['l','r']){
       b[s+'Leg'].rotation.set(1.19,0,s==='l'?-.35:.35);
       b[s+'Knee'].rotation.x=-1.52;b[s+'Arm'].rotation.x=1.08;b[s+'Elbow'].rotation.x=.67;
     }
   }
 }
 const n=m.variant,trim=n%2?ink:white;
 if(n&&m.air){
   for(const s of [-1,1]){
     if([1,4,7,9].includes(n)){
       const pod=part(new T.SphereGeometry(1,16,10),null,s*.86,.22,.02);
       pod.scale.set(.24,.21,1.52);
     }
     if([2,4,6,8].includes(n)){
       box(s*.93,.82,.39,.39,.53,1.27,trim);
       box(s*1.14,.86,.39,.048,.12,1.24,null);
     }
     if([3,5,7,8,9].includes(n)){
       box(s*.88,1.91,.54,.27,.25,1.19,null);
       box(s*.88,1.91,1.15,.22,.21,.08,ink);
     }
     if(n>=5)box(s*.69,1.53,3.8,.12,.58,.47,null);
   }
   if(n%3===0)part(new T.SphereGeometry(.21,14,10),ink,0,.62,-1.51);
   if(n===6||n===9)box(0,1.91,3.53,2.52,.092,.35,trim);
 }else if(n){
   const jet=m.kind==='jet',yacht=m.kind==='yacht',w=m.w,l=m.l,h=jet ? .32:yacht ? .94:.58;
   for(const s of [-1,1]){
     if([1,4,6,9].includes(n)){
       const tube=part(new T.SphereGeometry(1,20,10),trim,s*w*.935,h-.12,0);
       tube.scale.set(.18*w,.21*w,.81*l);
     }
     if([2,5,7,9].includes(n)){
       box(s*w*.56,h+.19,.79*l,.41*w,.32*w,.29*l,null);
       box(s*w*.56,h+.19+.16*w,.79*l,.44*w,.055,.31*l,trim);
     }
     if([3,5,8,9].includes(n)){
       const top=h+(jet ? .69:yacht?2.45:1.75);
       const z=jet ? .98:yacht?2.69:.94;
       box(s*w*.66,(top+h)/2,z,.085,top-h,.1,trim);
       if(s===1)box(0,top,z,w*1.55,.085,jet ? .18:yacht?1.54:1.38,null);
     }
     if(n>=6){
       box(s*w*.73,h+.11,-l*.19,.095,.18,.77*l,trim);
       box(s*w*.73,h+.22,-l*.19,.065,.044,.76*l,0xffb52b);
     }
   }
   if(yacht){
     box(0,2.64,-.25,3,.12,4.41,null);
     if(n%2)for(const s of [-1,1])box(s*.56,2.76,.99,.91,.16,1.46,0x34678a);
     if(n>=4)part(new T.SphereGeometry(.34,16,12),white,0,4.45,.64);
   }
   if(jet&&n%2)box(0,1.135,-.54,.48,.33,.06,0x285370).rotation.x=.42;
   if(!jet&&!yacht&&n%2)box(0,1.25,1.77,1.51,.19,.16,null);
 }
 if(m.vip)vipTrim(c,m);
 if(m.infinityHeli){
   const ice=new T.MeshBasicMaterial({color:0x41fff4}), violet=new T.MeshBasicMaterial({color:0xb26aff});
   c.rotor.children.forEach((blade,i)=>{
     const tip=mesh(new T.BoxGeometry(.83,.077,.255),i%2?ice:violet,blade,false);
     tip.position.x=5.89;
   });
   const loop=new T.CatmullRomCurve3(Array.from({length:64},(_,i)=>V(0,.14*sin(i*TAU/32),.43*sin(i*TAU/64))),true);
   for(const s of [-1,1]){
     box(s*1.164,.83,.39,.045,.43,1.14,0x100f27);
     const badge=mesh(new T.TubeGeometry(loop,64,.026,8,true),ice,body,false);
     badge.position.set(s*1.197,.83,.39);badge.name='Infinity Sky';
     const rail=mesh(new T.BoxGeometry(.035,.045,2.52),violet,body,false);
     rail.position.set(s*.82,.067,0);
     const engine=mesh(new T.TorusGeometry(.102,.022,8,24),ice,body,false);
     engine.position.set(s*.88,1.91,1.197);
   }
 }
 if(!preview){applyFinish(c,property.finishes[m.id]||0);level.add(g);cars.push(c);placeCraft(c,0)}
 return c;
}
function placeCraft(c,dt){
 const m=c.model;
 c.g.visible=dist(c,player)<180;
 c.g.position.set(c.x,height(c.x,c.y)+c.alt,-c.y);c.g.rotation.y=-c.heading;
 if(m.air){
   const moving=c.ctrl==='player'||c.alt>0;
   c.rotor.rotation.y+=dt*(moving?21:0);c.tail.rotation.x+=dt*(moving?32:0);
   c.body.rotation.x=-c.speed*.003;
 }else{
   const a=m.l*.7;
   c.body.position.y=.045*sin(clock*2.7);
   c.body.rotation.x=.016*sin(clock*2)+c.speed*.002+atan2(height(c.x+a*sin(c.heading),c.y+a*cos(c.heading))-height(c.x-a*sin(c.heading),c.y-a*cos(c.heading)),2*a);
   if(c.rider)c.rider.g.visible=c.ctrl==='player'&&viewMode()!==2;
 }
 c.body.rotation.z=c.roll;
}
function craftClear(m,x,y,angle,alt,ignore){
 if(max(abs(x),abs(y))>(m.air?501:482))return false;
 if(m.air){
   if(alt<.6&&lakeDepth(x,y)>.04)return false;
   if(alt<10&&blocked(x,y,4.4))return false;
   for(const b of nearby(x,y))if(b.levels&&(inside(b.g,x,y)||boundary(b,x,y)<5.2)&&
     height(x,y)+alt<(b.roofTop??height(x,y)+b.levels*3.6)+1)return false;
 }else{
   if(lakeDepth(x,y)<.52)return false;
   for(const t of [-.93,-.45,0,.45,.93]){
     const u=x+sin(angle)*t*m.l,v=y+cos(angle)*t*m.l;
     if(lakeDepth(u,v)<.2||blocked(u,v,m.w))return false;
     for(const s of [-1,1])if(lakeDepth(u+s*m.w*cos(angle),v-s*m.w*sin(angle))<.08)return false;
   }
 }
 return alt>3||!cars.some(o=>o!==ignore&&o.kind!==m.kind&&dist(o,{x,y})<m.l+(o.craft?o.model.l:2.3));
}
function launchSite(m){
 for(let r=0;r<1400;r+=r<30?2:6){
   const count=max(1,Math.ceil(TAU*r/(r<30?2:6)));
   for(let i=0;i<count;i++){
     const a=cam.yaw+i*TAU/count,x=player.x+r*sin(a),y=player.y+r*cos(a);
     if(!m.air&&lakeDepth(x,y)<.52)continue;
     if(!craftClear(m,x,y,a,0))continue;
     for(const offset of [0,PI/2,-PI/2,PI]){
       const heading=a+offset;
       if([0,2,4,6].every(t=>craftClear(m,x+t*sin(heading),y+t*cos(heading),heading,0)))
         return {x,y,a:heading};
     }
   }
 }
}
function launchCraft(m,spot,paint){
 const old=cars.find(c=>c.kind===m.kind);
 if(old){cars.splice(cars.indexOf(old),1);disposeGroup(old.g)}
 property.collection[m.id]=paint;
 stopMotion();
 player.inCar=makeCraft(m,spot.x,spot.y,spot.a,paint);
 Object.assign(player,{x:spot.x,y:spot.y,heading:spot.a});
 Object.assign(cam,{yaw:spot.a,orbit:0,reach:null,pitch:.29});
 paintNear(spot.x,spot.y);resume();saveGame();toast(m.title+' · '+world.name);
}
function pilotCraft(c,dt){
 const m=c.model,turnInput=sideAxis(),throttle=driveAxis();
 if(m.air){
   const lift=Number(!!keys.Space)-Number(!!(keys.ShiftLeft||keys.ShiftRight));
   c.climb=mix(c.climb,lift*10*infinityMove(),damp(6,dt));
   const next=clamp(c.alt+c.climb*dt,0,110);
   if(next>=c.alt||craftClear(m,c.x,c.y,c.heading,next,c))c.alt=next;
   else c.climb=0;
 }
 if(m.air&&c.alt<.3)c.speed=0;
 const target=m.air&&c.alt<1?0:!m.air&&keys.Space?0:throttle*infinityMove()*(throttle<0?4:m.kmh/3.6);
 c.speed=mix(c.speed,target,damp(!m.air&&keys.Space?5:throttle?m.accel:1.3,dt));
 const a=c.heading+turnInput*m.turn*dt*(c.speed<-.2?-1:1);
 const x=c.x+sin(a)*c.speed*dt,y=c.y+cos(a)*c.speed*dt;
 if(craftClear(m,x,y,a,c.alt,c)){c.heading=a;c.x=x;c.y=y}
 else {c.speed=0;if(craftClear(m,c.x,c.y,a,c.alt,c))c.heading=a}
 c.roll=mix(c.roll,-turnInput*c.speed*.006,damp(4,dt));
 Object.assign(player,{x:c.x,y:c.y,heading:c.heading});
}

