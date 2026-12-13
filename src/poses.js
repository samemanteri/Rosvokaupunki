// Shoulder pitch, shoulder spread and elbow bend, left then right.
const poseStyles = [
  ['Salamanisku', '#88e8ff', [.95, 1.08, .95, -.25, .48, .4]],
  ['Siivet', '#ffb971', [.18,1.52,.05,.18,1.52,.05]],
  ['Voittaja', '#ffdf74', [.26,2.38,.34,.26,2.38,.34]],
  ['Tervehdys', '#7fe9bb', [-.14,.12,.19,.8,1.24,1.55]],
  ['Pyörähdys', '#dfa5ff', [.85,.67,.95,-.35,1.25,.25]],
];
let activeEntrance = null, pendingPoster = false, posterTime = 0;
function strikePose(parts, id, amount, t) {
  const values = poseStyles[id][2];
  for (const [i, side] of ['l','r'].entries()) {
    const sign = i ? 1 : -1;
    const arm = parts[side+'Arm'].rotation, elbow = parts[side+'Elbow'].rotation;
    arm.x = mix(arm.x,values[i*3],amount);
    arm.z = mix(arm.z,sign*(values[i*3+1]+(id===3 && i ? .25*sin(t*12) : 0)),amount);
    elbow.x = mix(elbow.x,values[i*3+2],amount);
  }
  parts.chest.rotation.y = mix(parts.chest.rotation.y, id===4 ? .43 : -.12,amount);
  parts.head.rotation.y = -parts.chest.rotation.y*.7;
  parts.head.rotation.x = mix(parts.head.rotation.x,id===0 ? .26 : .04,amount);
}
// Draw a separate copy of the current outfit. Leave the live skeleton and gameplay camera intact.
function posterPortrait(id) {
  const model = person(0,true);
  stylePerson(model,book.look,book.jacket);
  model.parts.hips.position.y=.914;
  model.g.rotation.y=PI+.15;
  strikePose(model.parts,id,1,.1);
  const stage=new T.Scene(), lens=new T.PerspectiveCamera(32,1,.05,12);
  const key=new T.DirectionalLight(0xffeddb,1.32);
  key.position.set(-2,3,4);
  const rim=new T.DirectionalLight(poseStyles[id][1],1.7);
  rim.position.set(1,2,-2);
  stage.add(model.g,key,rim,new T.HemisphereLight(0xfffaf0,0xacc7dd,1.1));
  lens.position.set(0,1.48,id===1||id===4 ? 3.78 : 3.12);
  lens.lookAt(0,1.24,0);
  const n=720, target=new T.WebGLRenderTarget(n,n,{encoding:T.sRGBEncoding});
  const old=renderer.getRenderTarget(), bg=renderer.getClearColor(new T.Color()), alpha=renderer.getClearAlpha();
  const c=canvas(n), pixels=c.createImageData(n,n);
  try {
    renderer.setRenderTarget(target);
    renderer.setClearColor(0,0);
    renderer.render(stage,lens);
    renderer.readRenderTargetPixels(target,0,0,n,n,new Uint8Array(pixels.data.buffer));
    c.putImageData(pixels,0,0);
    return c.canvas;
  } finally {
    renderer.setRenderTarget(old);
    renderer.setClearColor(bg,alpha);
    target.dispose();
    disposeGroup(model.g);
  }
}
function wantedPrint(id) {
  const [name,accent]=poseStyles[id], c=canvas(720,920), seed=prng(123+id);
  c.fillStyle='#101825'; c.fillRect(0,0,720,920);
  const label=(value,y,size,color,weight=800)=>{
    c.textAlign='center';
    c.font=weight+' '+size+'px "Segoe UI",sans-serif';
    c.fillStyle=color;
    c.fillText(value,360,y,635);
  };
  c.save();
  c.beginPath(); c.rect(23,125,674,554); c.clip();
  const glow=c.createRadialGradient(360,370,15,350,380,425);
  glow.addColorStop(0,accent); glow.addColorStop(.63,'#354861'); glow.addColorStop(1,'#101825');
  c.fillStyle=glow;c.fillRect(0,0,720,710);
  for(let i=0;i<13;i++){
    c.fillStyle='#0a152453';c.fillRect(0,155+i*43,720,3);
  }
  c.strokeStyle=accent;c.shadowColor=accent;c.shadowBlur=14;
  for(let k=0;k<2;k++){
    c.beginPath();
    for(let i=0;i<=36;i++){
      const y=115+i*16, x=110+seed()*64+55*sin(i*.36);
      c.lineTo(k?720-x:x,y);
    }
    c.lineWidth=4;c.globalAlpha=id===0?.97:.15;c.stroke();
  }
  c.globalAlpha=1;c.shadowBlur=0;
  c.translate(0,850);c.scale(1,-1);c.drawImage(posterPortrait(id),0,0);
  c.restore();
  c.strokeStyle=accent;c.lineWidth=5;c.strokeRect(12,12,696,896);
  label('ROSVOKAUPUNKI    /    '+world.name.toLocaleUpperCase('fi'),54,25,accent);
  label('ETSINTÄKUULUTUS',110,55,'#fff7e2',900);
  label(book.look.name || 'Tuntematon',746,53,'#fff7e2');
  label(name.toLocaleUpperCase('fi')+'   /   '+hourText(),792,30,accent);
  label('★'.repeat(player.wanted)+'☆'.repeat(5-player.wanted),869,56,'#ffce5b');
  return c.canvas;
}
function poseMenu(){
  if(inCustody() || player.robbing) return toast('Viimeistele toiminto ensin');
  if(!paused) openBook('stuff');
  disposeFitting();
  const root=$('sheet');
  root.replaceChildren();
  $('notice').textContent='';
  const layout=ui(root,'div');layout.id='pose-layout';
  const frame=ui(layout,'div'), options=ui(layout,'div');options.id='pose-options';
  let choice=book.look.pose??0, poster;
  const buttons=poseStyles.map(([name],i)=>btn(options,name,()=>show(i)));
  function show(i){
    choice=i;
    poster=wantedPrint(i);
    poster.id='pose-print';
    poster.setAttribute('aria-label','Etsintäkuulutus · '+poseStyles[i][0]);
    frame.replaceChildren(poster);
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
  }
  show(choice);
  ui(options,'p','Tähdet näyttävät nykyisen etsintätason. Poseeraus ei lisää tähtiä.');
  btn(options,'Kuva galleriaan',()=>{
    savePicture(null,poster);
    $('notice').textContent='Kuva löytyy kohdasta U → Galleria';
  }).id='pose-photo';
  btn(options,'Valitse ja esitä',()=>{
    book.look.pose=choice; saveGame();resume();playEntrance();
  },false,'positive').id='pose-play';
  $('dialog').scrollTop=0;
}
function flashPoster(id) {
  posterTime=3.2;
  $('pose-hud')?.remove();
  const poster=wantedPrint(id);
  poster.id='pose-hud';
  document.body.append(poster);

}
function stopEntrance() {
  $('pose-hud')?.remove();
  if(!activeEntrance)return;
  player.body.rotation.y=0;
  player.body.visible=true;
  player.body.position.y=player.jumpY||0;
  disposeGroup(activeEntrance.fx);
  activeEntrance=null;
}
function playEntrance(){
  if(player.inCar || player.jumpY || player.robbing || room || activeDispute() || inCustody())
    return toast('Poseeraa ulkona jalan rauhallisessa paikassa');
  stopEntrance();
  autoWalk=false;
  const id=book.look.pose??0, fx=new T.Group();
  scene.add(fx);
  const ink=new T.MeshBasicMaterial({color:poseStyles[id][1],transparent:true,depthWrite:false,side:T.DoubleSide});
  const ring=mesh(new T.RingGeometry(.95,1,64),ink,fx,false);
  ring.rotation.x=-PI/2;
  ink.polygonOffset=true;
  ink.polygonOffsetFactor=-2;
  const bolt=new T.Group();fx.add(bolt);
  const seed=prng(48);
  if(id===0){
    for(let j=0;j<3;j++){
      let a=V(0,1.56,0);
      for(let k=1;k<=15;k++){
        const b=V((seed()-.5)*.81+j*k*.07*(j===1?-1:1),1.56+k*.53,(seed()-.5)*.62);
        const segment=mesh(new T.CylinderGeometry(.026,.019,a.distanceTo(b),5),ink,bolt,false);
        segment.position.lerpVectors(a,b,.5);
        segment.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
        a=b;
      }
    }
  }
  const spark=new T.OctahedronGeometry(.034);
  const particles=Array.from({length:34},()=>mesh(spark,ink,fx,false));
  activeEntrance={id,t:0,fx,bolt,ink,ring,particles,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches};
  flashPoster(id);
}
function tickEntrance(dt){
  if(posterTime>0 && (posterTime-=dt)<=0) $('pose-hud')?.remove();
  if(pendingPoster){
    pendingPoster=false;
    if(player.wanted && !paused) flashPoster(book.look.pose??0);
  }
  if(!activeEntrance)return;
  const {id,fx,bolt,ink,ring,particles,reduce}=activeEntrance;
  const t=activeEntrance.t+=dt;
  if(t>2.65 || player.inCar || room || player.jumpY || player.robbing || finder.open || player.speed>.55 || paused)
    return stopEntrance();
  const amount=clamp(min(t/.28,(2.65-t)/.34),0,1);
  strikePose(player.parts,id,amount,t);
  const spin=id===4 && !reduce ? TAU*min(1,t/1.26) : 0;
  player.body.rotation.y=amount*(player.heading-cam.yaw+PI)+spin;
  fx.position.copy(player.g.position);
  fx.position.y+=.075;
  if(id===0 && !reduce){
    player.body.visible=t>.09;
    player.body.position.y=.6*Math.pow(max(0,1-t/.36),2);
  }
  bolt.visible=t<.64;
  ring.scale.setScalar(reduce?.85:.22+.96*(1-Math.exp(-4*t)));
  ink.opacity=reduce?.46:min(.95,(2.65-t)*1.6);
  particles.forEach((s,i)=>{
    const a=TAU*i/particles.length+(reduce?0:t*1.6);
    const f=reduce?i/particles.length:(t*.54+i*.618)%1;
    const r=.62+.46*f;
    s.position.set(r*cos(a),.04+f*2.15,r*sin(a));
    s.scale.setScalar(sin(PI*f));
  });
}
