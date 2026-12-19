// Blender hierarchy + analytic two-link leg solver. Distances are in metres.
let variants, blobTex, carContact;
function makePeople() {
  variants = [GLB.actor];
  for (let color of [0x29495a, 0x843d39, 0x3e7660, 0x8493a3, 0xd1bb93, 0x51384b, 0x193455]) {
    let root = GLB.actor.clone(true);
    const parts = {};
    root.traverse(o => { if (o.isMesh) parts[o.name] = o; });
    const i = variants.length - 1;
    // Bake shared outfits once per pedestrian type, keeping the leg solver unchanged.
    const rig = {parts};
    stylePerson(rig, {
      cut: ['short','tail','bun','cap','short','curly','cap'][i],
      pack: i === 0 || i === 3,
      glasses: i === 2 || i === 4,
      skin: [0xb87854,0xe5ac85,0x854d34,0xd19670,0xc58b6a,0x995e42,0xd49b77][i],
      hair: [0x34241c,0x9c5030,0x271e20,0x73432a,0xb9a892,0x33231f,0x423629][i],
      pants: [0x374155,0x232334,0x414442,0x314866,0x584236,0x242b37,0x172638][i],
      shoes: [0x292931,0xd4cabc,0x713925,0x262733,0x452a24,0xc0ad8e,0x141820][i],
      bag: i ? 0x7d4835 : 0x233440,
    },color);
    // Vary the torso and jaw without scaling the feet or changing leg lengths.
    const build = [1.08,.88,.95,1.04,1.14,.91,1.07][i];
    const stature = [1.03,.96,1.01,1.08,.95,.94,1.02][i];
    parts.chest.scale.set(build,stature,.45+.55*build);
    parts.head.scale.set((.9+.1*build)/build,1/stature,1/(.45+.55*build));
    const pos = parts.head.geometry.attributes.position;
    for(let k=0;k<pos.count;k++){
      const jaw = clamp(-pos.getY(k)*11,0,1);
      pos.setX(k,pos.getX(k)*(1+(build-1)*jaw));
    }
    for(const items of Object.values(rig.style.extras))
      for(const item of items) if(!item.visible) item.parent.remove(item);
    variants.push(root);
  }
  const c = canvas(128),
    gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, '#130e0acc');
  gr.addColorStop(0.55, '#1d19164d');
  gr.addColorStop(1, '#24141000');
  c.fillStyle = gr;
  c.fillRect(0, 0, 128, 128);
  blobTex = texture(c);
  const contact=canvas(256);
  for(let i=0;i<32;i++){
    const a=26+i*1.65,b=18+i*1.2;
    contact.fillStyle='rgba(12,14,21,.055)';
    contact.fillRect(a,b,256-a*2,256-b*2);
  }
  for(const x of [65,191])for(const y of [70,186]){
    const spot=contact.createRadialGradient(x,y,1,x,y,24);
    spot.addColorStop(0,'#06070cff');spot.addColorStop(1,'#06070c00');
    contact.fillStyle=spot;contact.fillRect(x-24,y-24,48,48);
  }
  carContact=texture(contact);carContact.userData={keep:true};
}
function blob(root, w, l) {
  const m = mesh(
    new T.PlaneGeometry(w, l),
    new T.MeshBasicMaterial({
      map: blobTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    root,
    false,
  );
  m.rotation.x = -PI / 2;
  m.position.y = 0.019;
  return m;
}
function person(n, detached = false) {
  const g = new T.Group(),
    body = variants[n].clone(true),
    parts = {};
  g.add(body);
  body.traverse((o) => {
    if (o.isMesh) {
      if (o.name) parts[o.name] = o;
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  if (!detached) level?.add(g);
  let footShadow = blob(g, 1.15, 0.85);
  return { g, group: g, parts, body, footShadow, phase: 0, stride: 0 };
}
function stanceDrop(p){
 return (p.low||0)*.39+(p.flat||0)*.65;
}
// Pivot at the hips so the camera stays centred while the body pitches forward.
function stormPose(p,speed,dt,jump){
 const b=p.parts;
 if(!p.flying||!jump){
  if(p.glidePose){
   b.hips.rotation.y=b.hips.rotation.z=0;p.flipKey=null;
   p.glidePose=null;
   for(const plume of p.thrusters||[])plume.visible=false;
  }
  return;
 }
 const a=p.glidePose??={yaw:p.heading,h:jump,bank:0,tilt:0,rise:0,boost:0,phase:0};
 const rate=1/max(.008,dt),delta=p.heading-a.yaw;
 const turnRate=atan2(sin(delta),cos(delta))*rate;
 const climb=clamp((jump-a.h)*rate/10,-1,1);
 a.yaw=p.heading;a.h=jump;
 const ground=clamp(jump/1.65,0,1);
 const w=ground*ground*(3-2*ground);
 a.rise=mix(a.rise,climb,damp(7,dt));
 a.bank=mix(a.bank,clamp(turnRate*.23,-.83,.83)*clamp(speed/10,0,1),damp(7,dt));
 a.boost=mix(a.boost,clamp((speed-20)/75,0,1),damp(6,dt));
 a.tilt=mix(a.tilt,clamp(speed/15,0,1),damp(speed>4?6:9,dt));
 a.phase+=dt*(2.9+3*a.boost);
 const glide=a.tilt*w,bank=a.bank*w,boost=a.boost*w;
 const phase=clamp((clock-(p.flipStart??-2))/.86,0,1);
 const trick=p.flipKey&&phase<1?sin(PI*phase)**2:0;
 const lift=max(0,a.rise)*w,brake=max(0,-a.rise)*w;
 const float=sin(a.phase),reach=max(lift,glide);
 b.hips.position.y=mix(b.hips.position.y,.94+.055*float*(1-glide),w);
 b.hips.position.x*=1-w;
 b.hips.rotation.set(-glide*(1.17+.28*boost-.55*lift+.15*brake),-bank*glide,-bank*(1-glide));
 if(trick){
  const angle=TAU*phase*phase*(3-2*phase);
  if(p.flipKey==='A'||p.flipKey==='D')b.hips.rotateOnAxis(V(0,glide,1-glide).normalize(),angle*(p.flipKey==='A'?1:-1));
  else b.hips.rotateX(angle*(p.flipKey==='W'?-1:1));
 }
 b.chest.rotation.set(-.08*w-.13*glide+.17*brake,.13*reach,-.05*bank);
 b.head.rotation.set(.16*w+1.02*glide+.24*lift-.31*brake,-.12*reach+.18*bank,.24*bank);
 for(const side of ['l','r']){
  const s=side==='r'?1:-1,lead=s===1;
  const swing=sin(a.phase+s*.84);
  const arm=b[side+'Arm'].rotation,elbow=b[side+'Elbow'].rotation;
  const open=.44+.08*swing+.66*brake;
  arm.x=mix(arm.x,lead?-.15+3.16*reach+.27*boost:-.32-.27*glide+.22*lift,w);
  arm.z=s*mix(.5,lead?mix(open,.12,reach):mix(open,.41+.42*abs(bank),glide),w);
  elbow.x=mix(elbow.x,lead?.46-.34*reach:.45+.13*swing-.2*boost,w);
  arm.x=mix(arm.x,.62,trick);arm.z*=1-.8*trick;elbow.x=mix(elbow.x,1.1,trick);
  const tuck=(p.flipKey==='W'||p.flipKey==='S'?trick*.88:0)+(1-glide)*(lead?.12:.49)+.12*brake;
  const leg=b[side+'Leg'].rotation;
  leg.x=mix(leg.x,tuck-.1*glide+.048*swing,w);
  leg.z=s*w*(.105-.06*boost+.035*swing);
  const knee=b[side+'Knee'].rotation;
  knee.x=mix(knee.x,-.14-1.42*tuck-.1*glide*(1-boost),w);
  b[side+'Foot'].rotation.x=mix(b[side+'Foot'].rotation.x,-.23-.45*glide+.18*brake,w);
 }
 if(!p.thrusters){
  p.thrusters=['l','r'].map(side=>{
   const jet=new T.Group();b[side+'Foot'].add(jet);jet.position.set(0,-.078,-.038);
   for(const [r,len,color,opacity] of [[.079,1,0x249cff,.38],[.042,.7,0xb6ffff,.91]]){
    const part=mesh(new T.CylinderGeometry(r,.001,len,12),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}),jet,false);
    part.position.y=-len/2;
   }
   return jet;
  });
 }
 for(const [i,jet] of p.thrusters.entries()){
  jet.visible=w>.05;
  jet.rotation.x=-b[(i?'r':'l')+'Foot'].rotation.x*.84;
  jet.scale.y=w*(.21+.19*lift+.21*glide+.67*boost)*(.94+.06*sin(clock*34+i));
 }
}
// Swap the visible clothes at the crest of the effect. Ownership changes immediately.
function heroSound(p,id,on){
 if(p===player)audioStart();
 if(!mixer)return;
 const now=soundContext.currentTime,old=p.heroVoice;
 if(old){
  old.gain.gain.setTargetAtTime(0,now,.006);
  old.source.stop(now+.035);p.heroVoice=null;
 }
 const volume=p===player?1:.4*max(0,1-dist(player,p)/18)**2;
 if(!volume||!book.prefs.volume)return;
 const source=soundContext.createBufferSource(),gain=soundContext.createGain();
 source.buffer=gestureClip(id+(on?'/on':'/off'));
 gain.gain.value=volume;source.connect(gain);gain.connect(mixer);
 p.heroVoice={source,gain};
 source.onended=()=>{
  source.disconnect();gain.disconnect();
  if(p.heroVoice?.source===source)p.heroVoice=null;
 };
 source.start();
}
function heroChange(p,id,on,apply){
 const hero=stormRules.hero(id);
 if(!hero){apply();return}
 if(!p.heroFX){
  const group=p.heroFX=new T.Group();p.body.add(group);
  for(let i=0;i<18;i++){
   const geo=i<2?new T.TorusGeometry(1,.018,6,56):new T.OctahedronGeometry(1);
   mesh(geo,new T.MeshBasicMaterial({transparent:true,depthWrite:false}),group,false);
  }
 }
 p.heroFX.visible=true;
 p.change={hero,on,apply,start:clock};
 if(!on&&p.style?.capeActive)castCape(p,false);
 heroSound(p,id,on);
}
function heroFrame(p,b,jump){
 const a=p.change;
 if(!a)return;
 const t=clamp((clock-a.start)/1.52,0,1),w=sin(PI*t)**2;
 if(a.apply&&t>=.45){
  a.apply();a.apply=null;
  if(a.on)castCape(p,true);
  else if(p.style?.capeActive&&p.style.cast){
   p.style.cast.start=clock-2;updateCastCape(p.style);
  }
 }
 if(t>=1){p.heroFX.visible=false;p.change=null;return}
 const id=a.hero.id,u=a.on?t:1-t;
 const frost=id==='kuura',fire=id==='loimu',shade=id==='haive',giant=id==='koko';
 p.heroFX.children.forEach((o,i)=>{
  const k=(i-2)/16,angle=k*TAU+(shade?9:3)*u;
  const r=(.36+.38*w)*(giant?1.38:1);
  o.material.color.setHex(i%3?a.hero.light:a.hero.trim);
  o.material.opacity=.92*w;
  if(i<2){
   o.position.y=.12+1.68*(i?u:1-u);
   o.rotation.set(PI/2+(shade?.84:.19)*sin(angle),0,angle);
   o.scale.setScalar(r);return;
  }
  const h=frost?1-u:fire?(u*1.7+k)%1:(u+k)%1;
  o.position.set(r*cos(angle),.05+1.97*h,r*sin(angle));
  o.rotation.set(.16*cos(angle),angle,(shade?1.2:.26)*sin(angle));
  o.scale.set(.043*w,(fire?.23:frost?.17:giant?.065:shade?.11:.14)*w,.04*w);
 });
 if(jump||p.stance||p.wall||p.emote!=null||p.flying)return;
 b.chest.rotation.y+=w*(shade?1.1: .28)*sin(TAU*u);
 b.head.rotation.x+=w*(a.on?.29:-.32);
 for(const s of [-1,1]){
  const side=s<0?'l':'r',arm=b[side+'Arm'].rotation,elbow=b[side+'Elbow'].rotation;
  const reach=giant?2.77:frost?.91:fire?1.63:shade?.51:s>0?2.92:.32;
  arm.x=mix(arm.x,a.on?reach:.65,w);
  arm.z=mix(arm.z,s*(a.on?(frost?1.48:giant?.68:shade?.12:.42):-.12),w);
  elbow.x=mix(elbow.x,a.on?(shade?1.78:fire?.91:.24):2,w);
  elbow.z=-s*w*(a.on&&!shade?.08:.92);
 }
}
function pose(p, speed, dt) {
  const flightSpeed=speed;
  if(p===player&&p.style?.portrait){
    const blink=1-.96*Math.exp(-1*(((clock%4.17)-3.1)/.064)**2);
    for(const eye of p.style.portrait.lids)eye.scale.y=blink;
  }
  const b = p.parts,
    h = p.surfaceHeight || (p === player || room?.lower ? floorY : height),
    y = h(p.x, p.y),
    jump = p.jumpY || 0;
  const targetSize=room?1:stormRules.sizes[p.sizeIndex||0];
  const size=p.visualSize=mix(p.visualSize||1,targetSize,damp(7,dt));
  p.body.scale.setScalar(size);
  p.footShadow.scale.setScalar(size);
  p.footShadow.position.y=.019*min(size,1);
  p.g.position.set(p.x, y + 0.002*min(size,1), -p.y);
  p.g.rotation.y = -p.heading;
  b.lElbow.rotation.z=b.rElbow.rotation.z=b.chest.rotation.z=b.head.rotation.z=0;
  if(p.heldItems&&(p.down>0||jump||p.stance||speed>.32||p.emote==null||
    p===player&&poolDepth(p.x,p.y)>0))clearGestureItems(p);
  if(p.glidePose&&(!p.flying||!jump||p.down>0))stormPose(p,0,dt,0);
  if(p.down>0&&p.change)heroFrame(p,b,1);
  if (p.down > 0) {
    p.body.rotation.x = PI / 2;
    p.body.position.y = 0.25;
    return;
  }
  p.body.rotation.x = 0;
  p.body.position.y = jump;
  const grounded=!jump&&(!p.stance||poolDepth(p.x,p.y)<.2);
  const low=p.low=mix(p.low||0,grounded&&p.stance===1?1:0,damp(13,dt));
  const flat=p.flat=mix(p.flat||0,grounded&&p.stance===2?1:0,damp(11,dt));
  if(p.flying)speed=0;
  const pace = clamp(speed / 2.1, 0, 1),
    run = clamp((speed - 2.2) / 3.3, 0, 1);
  p.stride = mix(p.stride, pace, damp(13, dt));
  const stride = p.stride,
    cycle = mix(1.48, 2.77, run)*(1-.32*low-.48*flat);
  p.phase = (p.phase + (TAU * speed * dt) / cycle) % TAU;
  let t = p.phase,
    sway = sin(t),
    air = clamp(jump * 5, 0, 1);
  let hipY =
    0.915 - stride * (0.055 + 0.036 * cos(t * 2)) + run * 0.015 - 0.06 * air + 0.003 * sin(clock * 3);
  b.hips.position.x = 0.022 * stride * sway;
  b.chest.rotation.x = -0.04 - 0.16 * run - 0.09 * air;
  b.chest.rotation.y = -sway * stride * 0.13;
  b.head.rotation.x = 0.06 + 0.135 * run;
  b.head.rotation.y = -b.chest.rotation.y * 0.7;
  if(p===player){
    const rest=(1-stride)*(1-flat)*(1-low);
    b.chest.rotation.x+=.009*sin(clock*1.65)*rest;
    b.head.rotation.y+=.045*sin(clock*.81)*rest;
    b.head.rotation.x+=.014*sin(clock*1.45)*rest;
  }
  const moonAge=p.emote===101&&!p.stance&&!jump&&speed<.32?clock-p.emoteStart:0;
  const blendMoon=clamp(min(moonAge/.32,(3-moonAge)/.35),0,1);
  const moon=blendMoon*blendMoon*(3-2*blendMoon);
  b.hips.position.x+=.035*moon*sin(TAU*moonAge);
  hipY-=.026*moon;
  if([110,111,113,119,120,122].includes(p.emote)&&!jump&&!p.stance&&speed<.32){
    const t=clamp(clock-p.emoteStart,0,3),fade=clamp(min(t,3-t)*4,0,1);
    const dip={110:.08+.055*cos(t*TAU*2),111:.038,113:.2*(.5-.5*cos(t*TAU*2)),
      119:.27*(1-max(0,-cos(t*TAU))**3),120:.15*sin(t*PI/3),122:.24};
    hipY-=fade*dip[p.emote];
  }
  if((p.emote===128||p.emote===129)&&!jump&&!p.stance&&speed<.32){
    const t=clock-p.emoteStart;
    hipY-=.23*clamp(t/.32,0,1)*(1-hammerRise(t));
  }
  if(p.emote===103&&!jump&&!p.stance&&speed<.32){
    const dip=sin(PI*clamp((clock-p.emoteStart)/3,0,1))**4;
    hipY-=.32*dip;
  }
  let targets = [];
  for (let side of ['l', 'r']) {
    const sign = side === 'l' ? -1 : 1,
      phase = (t / TAU + (sign === 1 ? 0.5 : 0)) % 1;
    const stance = mix(0.59, 0.36, run),
      lift = clamp((phase - stance) / (1 - stance), 0, 1);
    const step = cycle * stance * 0.5 * stride;
    let forward = phase < stance ? step * (1 - (2 * phase) / stance) : -step * cos(PI * lift);
    forward = mix(forward, sign * 0.205, air);
    const raised = stride * (0.135 + 0.24 * run) * sin(PI * lift) ** 1.4 + air * (sign === 1 ? 0.32 : 0.12);
    // One shoe glides back flat while the opposite heel rises over its toe.
    const glide=(moonAge+(sign>0?.5:0))%1;
    const comicTime=clamp(clock-(p.emoteStart??clock),0,3);
    const comicStep=!jump&&!p.stance&&speed<.32?clamp(min(comicTime,3-comicTime)*4,0,1):0;
    const march=p.emote===111?comicStep:0;
    const strideGesture=({44:.12,47:.1,52:.29,98:.24,99:.14})[p.emote]||0;
    forward+=sign*strideGesture*cos(comicTime*TAU)*comicStep;
    if(p.emote===120)forward+=sign*.28*sin(comicTime*TAU)*comicStep;
    forward+=sign*.1*cos(comicTime*TAU)*march;
    const toe=moon*.79*clamp(-sin(TAU*glide)*2.8,0,1);
    forward=mix(forward,.224*cos(TAU*glide),moon);
    const ax = p.x + size*(sin(p.heading) * forward + sign * 0.094 * cos(p.heading)),
      ay = p.y + size*(cos(p.heading) * forward - sign * 0.094 * sin(p.heading));
    const stair = p === player && layoutNow()?.levels === 2 && player.x < layoutNow().rail && player.y >= -layoutNow().Y;
    const grade = stair
      ? 0
      : atan2(
          h(ax + 0.12 * sin(p.heading), ay + 0.12 * cos(p.heading)) -
            h(ax - 0.12 * sin(p.heading), ay - 0.12 * cos(p.heading)),
          0.24,
        );
    const footY =
      ((stair ? homeFootHeight(layoutNow(), ay, p.heading) : h(ax, ay))-y)/size +
      0.081 +
      raised + (strideGesture&&p.emote!==52?.11*comicStep*max(0,sign*sin(comicTime*TAU)):0) + march*.09*max(0,sign*sin(comicTime*TAU)) + .193*sin(toe)-.052*(1-cos(toe)) +
      0.1 * abs(grade);
    if (!air) hipY = min(hipY, footY + sqrt(max(0.1, 0.866 ** 2 - forward ** 2)));
    targets.push({ side, sign, forward, footY, phase, grade:grade-toe, lift });
  }
  hipY-=.34*low;
  b.hips.position.y = hipY;
  b.chest.rotation.x-=.33*low;
  b.head.rotation.x+=.26*low;
  for (let { side, sign, forward, footY, phase, grade, lift } of targets) {
    const down = hipY - footY,
      L = 0.437,
      M = 0.432,
      d = clamp(hypot(forward, down), 0.1, L + M - 0.00001);
    const knee = -Math.acos(clamp((d * d - L * L - M * M) / (2 * L * M), -1, 1));
    const angle = atan2(forward, down) + Math.acos(clamp((L * L + d * d - M * M) / (2 * L * d), -1, 1));
    b[side + 'Leg'].rotation.x = angle;
    b[side + 'Knee'].rotation.x = knee;
    b[side + 'Foot'].rotation.x = grade - knee - angle - stride * 0.26 * sin(PI * lift * 2) - 0.29 * air;
    const arm = b[side + 'Arm'];
    arm.rotation.z = sign * (0.095 + air * 0.45);
    arm.rotation.x = -cos(phase * TAU) * stride * (0.44 + 0.4 * run) - 0.14 - 0.35 * run;
    b[side + 'Elbow'].rotation.x = 0.23 + run * 0.99 + 0.23 * stride + 0.4 * air;
  }
  // Match the long axis of a prone body to the slope under shoulders and feet.
  const along=d=>h(p.x+sin(p.heading)*d,p.y+cos(p.heading)*d)-y;
  const grade=flat>.001?atan2(along(.72)-along(-.72),1.44):0;
  b.hips.rotation.x=flat*(-1.48+grade);
  b.hips.position.y=mix(hipY,.222+.018*abs(sway),flat);
  b.chest.rotation.x=mix(b.chest.rotation.x,.065,flat);
  b.head.rotation.x=mix(b.head.rotation.x,.83,flat);
  for(const side of ['l','r']){
    const s=side==='l'?-1:1,stroke=s*sway*min(1,speed*1.6);
    const arm=b[side+'Arm'],leg=b[side+'Leg'],elbow=b[side+'Elbow'];
    arm.rotation.x=mix(arm.rotation.x+.46*low,2.1+.26*stroke,flat);
    arm.rotation.z+=s*.43*flat;
    elbow.rotation.x=mix(elbow.rotation.x+.53*low,.88-.24*stroke,flat);
    leg.rotation.x=mix(leg.rotation.x,.13+.08*max(0,-stroke),flat);
    leg.rotation.z=s*flat*(.12+.27*max(0,-stroke));
    b[side+'Knee'].rotation.x=mix(b[side+'Knee'].rotation.x,-.18-.27*max(0,-stroke),flat);
    b[side+'Foot'].rotation.x=mix(b[side+'Foot'].rotation.x,-.15,flat);
  }
  if (p === player) {
    posePulse(dt);
    const age=clock-(p.strikeAt??-1);
    if(age>=0&&age<.4&&!room&&!player.inCar){
      const reach=sin(PI/2*clamp(age<.15?age/.15:(.4-age)/.25,0,1));
      b.chest.rotation.y-=.32*reach;
      b.rArm.rotation.x=mix(b.rArm.rotation.x,1.58,reach);
      b.rElbow.rotation.x=mix(b.rElbow.rotation.x,.09,reach)+.86*sin(reach*PI);
      b.lArm.rotation.x+=.45*reach;b.lElbow.rotation.x+=1.36*reach;
    }
    if(p.style?.cape)p.style.cape.visible=p.style.capeActive&&(p.flying||poolDepth(p.x,p.y)<.45);
    if (!p.flying && poolDepth(p.x, p.y) > 0) {
      if(!room)p.body.position.y-=lakeDepth(p.x,p.y);
      poolPose(p);
      return;
    }
  }
  if(p!==player&&room?.lower&&poolDepth(p.x,p.y)>0){poolPose(p);return}
  p.body.position.z=0;
  if(p.wall&&!p.flying){
    const cycle=clock*TAU*1.65;
    p.body.position.z=clamp(.47*size-p.wall.d,-.55,.55);
    b.hips.position.y=.87;b.chest.rotation.x=.15;b.head.rotation.x=.48;
    for(const s of ['l','r']){
      const k=(s==='l'?1:-1)*sin(cycle);
      b[s+'Leg'].rotation.x=.74+.61*k;
      b[s+'Knee'].rotation.x=-1.24+.52*k;
      b[s+'Foot'].rotation.x=.44-.45*k;
      b[s+'Arm'].rotation.set(1.34-1.05*k,0,s==='l'?-.24:.24);
      b[s+'Elbow'].rotation.x=1.08+.32*k;
    }
  }
  animateGesture(p);
  if(p.change)heroFrame(p,b,jump);
  if(p.flying||p.glidePose)stormPose(p,flightSpeed,dt,jump);
  if(p.style?.cast)updateCastCape(p.style);
  else if(p.style?.cape?.visible)waveCape(p.style.cape,clock,speed,jump,p.glidePose);
  if(p.emote!=null||p.heldItems)updateGestureItems(p);
  // Align contact shadow with the local grade.
  const grad = (dx, dy) => h(p.x + dx, p.y + dy) - h(p.x - dx, p.y - dy);
  const f = sin(p.heading) * 0.5,
    r = cos(p.heading) * 0.5;
  p.footShadow.rotation.set(-PI / 2 + atan2(grad(f, r), 1), -atan2(grad(r, -f), 1), 0, 'YXZ');
  p.footShadow.material.opacity = (1 - air * 0.6)*clamp(1-jump/8,0,1);
}
function prism(w, l, rows, color) {
  const g = new T.BufferGeometry(),
    pts = [],
    idx = [];
  for (let [y, half, back, front, round] of rows) {
    const ring = [
      [half, -front + round],
      [half, back - round],
      [half - round, back],
      [-half + round, back],
      [-half, back - round],
      [-half, -front + round],
      [-half + round, -front],
      [half - round, -front],
    ];
    const k = pts.length / 3;
    for (let [x, z] of ring) pts.push(x * w, y, z * l);
    if (k)
      for (let j = 0; j < 8; j++) {
        const a = k + j,
          b = k + ((j + 1) % 8);
        idx.push(a - 8, a, b, b, b - 8, a - 8);
      }
  }
  const last = pts.length / 3 - 8;
  for (let i = 1; i < 7; i++) idx.push(last, last + i + 1, last + i);
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new T.Mesh(
    g,
    new T.MeshPhongMaterial({ color: col(color), specular: 0x17181a, shininess: 58, side: T.DoubleSide }),
  );
}
const paints = [0x752d2a, 0x233d52, 0xb6b8b2, 0x2e3336, 0xcac7bb, 0x486558, 0x244d68, 0x974422];
function vehicle(x, y, heading, ctrl, paint = pick(paints),preview=false) {
  const g = new T.Group(),
    body = new T.Group(),
    tires = [],
    cop = ctrl === 'cop';
  if(!preview)level.add(g);
  g.add(body);
  const shade = blob(g, 3.6, 6.1);
  shade.material.map=carContact;
  shade.position.y = 0.045;
  const box = (x, y, z, w, h, d, c, lit = false) => {
    let obj = mesh(
      new T.BoxGeometry(w, h, d),
      lit ? new T.MeshBasicMaterial({ color: col(c) }) : new T.MeshPhongMaterial({ color: col(c) }),
      body,
    );
    obj.position.set(x, y, z);
    return obj;
  };
  body.add(
    prism(
      1,
      1,
      [
        [0.19, 0.84, 2.13, 2.19, 0.21],
        [0.38, 0.94, 2.19, 2.25, 0.18],
        [0.72, 0.92, 2.12, 2.18, 0.18],
        [0.86, 0.87, 2.1, 1.47, 0.15],
        [0.93, 0.84, 1.68, 1.22, 0.13],
      ],
      paint,
    ),
  );
  body.add(
    prism(
      1,
      1,
      [
        [0.88, 0.84, 1.81, 1.24, 0.14],
        [1.37, 0.7, 1.24, 0.53, 0.18],
        [1.42, 0.66, 1.18, 0.44, 0.17],
      ],
      0x1d3240,
    ),
  );
  body.add(
    prism(
      1,
      1,
      [
        [1.36, 0.715, 1.26, 0.55, 0.18],
        [1.46, 0.65, 1.16, 0.45, 0.2],
      ],
      paint,
    ),
  );
  glassFinish(body.children[1].material);
  const panels = [body.children[0], body.children[2]];
  for (let k of [-1, 1]) {
    box(k * 0.761, 1.14, 0.28, 0.078, 0.52, 0.11, 0x141d23).rotation.z = k * 0.26;
    panels.push(box(k * 0.955, 0.98, -0.84, 0.22, 0.11, 0.21, paint));
    box(k * 0.93, 0.48, 0, 0.032, 0.045, 2.15, 0x171d24);
    box(k * 0.612, 0.68, -2.16, 0.46, 0.104, 0.09, 0xffefc6, true);
    box(k * 0.62, 0.692, 2.117, 0.426, 0.116, 0.085, 0xc32616, true);
    box(k * 0.605, 0.71, 2.165, 0.36, 0.025, 0.02, 0xff6a44, true);
    for (let end of [-1, 1]) {
      let hub = new T.Group();
      body.add(hub);
      hub.position.set(k * 0.88, 0.337, end * 1.39);
      const wheel = mesh(
        new T.CylinderGeometry(0.343, 0.343, 0.234, 24),
        new T.MeshPhongMaterial({ color: 0x020303, specular: 0x080808 }),
        hub,
      );
      wheel.rotation.z = PI / 2;
      const rim = mesh(
        new T.CylinderGeometry(0.22, 0.22, 0.245, 20),
        new T.MeshPhongMaterial({ color: 0x151718 }),
        hub,
      );
      rim.rotation.z = PI / 2;
      for (let a = 0; a < 3; a++) {
        let bar = mesh(
          new T.BoxGeometry(0.02, 0.38, 0.04),
          new T.MeshPhongMaterial({ color: 0xcbc8bb }),
          hub,
        );
        bar.position.x = k * 0.126;
        bar.rotation.x = (a * PI) / 3;
      }
      tires.push(hub);
    }
  }
  box(0, 0.444, -2.23, 1.04, 0.22, 0.047, 0x171b1e);
  // Window seals, belt line, inset lamps, handles, front grille and rear trim.
  for (let s of [-1, 1]) {
    box(0.921 * s, 0.805, 0.17, 0.025, 0.034, 3.55, 0xb7b9b9);
    for (let z of [0.08, 1.13]) box(0.934 * s, 0.713, z, 0.042, 0.044, 0.19, 0xa7a8a6);
    box(0.93 * s, 0.563, 0.26, 0.018, 0.455, 0.014, 0x161b22);
    box(0.632 * s, 0.696, 2.12, 0.53, 0.178, 0.065, 0x581d1e);
    box(0.632 * s, 0.692, 2.17, 0.48, 0.054, 0.04, 0xff3d1c, true);
    box(0.705 * s, 0.338, 2.215, 0.32, 0.052, 0.04, 0x90150d);
    box(0.724 * s, 0.22, 2.21, 0.194, 0.09, 0.071, 0x262625);
  }
  for (let z = 0; z < 6; z++) box(0, 0.988 + z * 0.051, 1.696 - z * 0.057, 1.27, 0.008, 0.01, 0x485054);
  box(0, 0.833, 2.078, 1.67, 0.032, 0.093, 0x1b2533);
  box(0, 0.678, 2.164, 0.79, 0.023, 0.07, 0xc5c6c6);
  box(0, 0.562, 2.173, 0.55, 0.172, 0.028, 0x161817);
  box(0, 0.562, 2.197, 0.48, 0.112, 0.028, 0xfff8d7);
  for (let i = 0; i < 6; i++) box((i - 2.5) * 0.064, 0.562, 2.214, 0.028, 0.058, 0.005, 0x363839);
  box(0, 0.305, 2.182, 1.58, 0.11, 0.064, 0x1d2329);
  let lights = cop
    ? [
        box(-0.26, 1.55, 0, 0.46, 0.13, 0.22, 0x2383ff, true),
        box(0.26, 1.55, 0, 0.46, 0.13, 0.22, 0xff3434, true),
      ]
    : null;
  body.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  let c = {
    panels,
    ...newRideCondition(),
    kind: 'car',
    g,
    body,
    shade,
    tires,
    paint,
    lights,
    policeCar:cop,
    x,
    y,
    heading,
    speed: 0,
    steer: 0,
    ctrl,
    roll: 0,
    baseSpeed: range(5, 9),
    spin: 0,
  };
  if(!preview)cars.push(c);
  return c;
}
function placeCar(c, dt) {
  if(c.neon)c.neon.material.opacity=.7+.18*sin(clock*3);
  if(c.craft)return placeCraft(c,dt);
  const sx = sin(c.heading),
    sy = cos(c.heading);
  const bike = c.kind === 'bike',
    axle = bike ? 0.74 : 1.4;
  if (bike) c.rider.g.visible = c.ctrl === 'player';
  const ground=room?.rampRide&&c===player.inCar?floorY:height;
  const front = ground(c.x + sx * axle, c.y + sy * axle),
    back = ground(c.x - sx * axle, c.y - sy * axle);
  const left = ground(c.x - sy * 0.88, c.y + sx * 0.88),
    right = ground(c.x + sy * 0.88, c.y - sx * 0.88);
  c.g.position.set(c.x, (front + back) * 0.5 + 0.012, -c.y);
  c.g.rotation.y = -c.heading;
  c.body.rotation.x = atan2(front - back, axle * 2);
  c.body.rotation.z = atan2(right - left, 1.76) + c.roll;
  c.shade.rotation.set(-PI / 2 + c.body.rotation.x, 0, c.body.rotation.z, 'ZXY');
  const radius=c.model?.radius??(c.model?.offroad?.43:bike?.34:.343);
  if(c.model?.lightRide)lightRidePose(c);
  c.spin -= (c.speed * dt) / radius;
  const hubPoint=V(0,0,0);
  c.tires.forEach((o, i) => {
    // Solve the hub height in the tilted chassis frame, including body roll.
    const local=o.position;
    for(let pass=0;pass<2;pass++){
      const point=hubPoint.copy(local).applyEuler(c.body.rotation);
      const ground=(room?.rampRide&&c===player.inCar?floorY:height)(c.x+point.x*sy-point.z*sx,c.y-point.x*sx-point.z*sy);
      local.y+=(ground+radius-c.g.position.y-point.y)/(cos(c.body.rotation.x)*cos(c.body.rotation.z));
    }
    o.rotation.order = 'YXZ';
    o.rotation.y = c.model?.sideways||c.model?.deck?0:c.model?.pedal?(local.z<0?-c.steer:0):c.model?.lightRide==='skate'?0:c.model?.wheels?(local.z<-.4?-c.steer:0):i % 2 ? 0 : -c.steer;
    o.rotation.x = c.spin;
  });
  if(c.stuntRig)poseTrick(c);
  if (c.lights) c.lights.forEach((o, i) => (o.visible = (c.ctrl==='cop'?!!c.chasing:c===player.inCar&&!!c.beacons) && floor(clock * 7) % 2 === i));
  c.g.visible = dist(c, player) < (c.ctrl==='cop'?165:145);
}
