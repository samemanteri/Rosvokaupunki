// Render the cabin separately so the exterior shell never blocks the driver's view.
let cabin;
function buildCabin(){
  const interior = new T.Scene(), eye = new T.OrthographicCamera(-600,600,800,0,1,1600);
  eye.position.z=800;
  const light = new T.DirectionalLight(0xffefda,1.15);
  light.position.set(-4,7,3);
  interior.add(light,new T.HemisphereLight(0xe6f4ff,0xa3a5bf,0.87));
  const mat=(color,shine=14)=>new T.MeshPhongMaterial({color:col(color),shininess:shine,specular:0x15191f});
  const black=mat(0x171b22), slate=mat(0x303743),trim=mat(0xa6b1bc,55),skin=mat(0xbd805d),cloth=mat(0xd8872c);
  const ball=new T.SphereGeometry(1,24,16),cube=new T.BoxGeometry(1,1,1);
  function shape(parent,geo,m,x,y,z,w=1,h=1,d=1){
    const o=new T.Mesh(geo,m);
    o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
  }
  const box=(parent,...args)=>shape(parent,cube,...args);
  const oval=(parent,...args)=>shape(parent,ball,...args);
  box(interior,black,0,5,-140,4000,340,50);
  oval(interior,slate,0,159,-122,2100,29,25);
  box(interior,trim,0,124,-105,4000,5,4);
  for(const s of [-1,1]){
    box(interior,black,s*416,83,-82,172,67,20);
    for(let i=0;i<5;i++)box(interior,slate,s*416,60+i*11,-64,158,5,9);
    box(interior,trim,s*416,82,-55,25,7,8);
  }
  oval(interior,black,0,127,-80,287,145,35);
  const panel=document.createElement('canvas');panel.width=1024;panel.height=384;
  const ctx=panel.getContext('2d'),tex=new T.CanvasTexture(panel);
  tex.encoding=T.sRGBEncoding;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
  shape(interior,new T.PlaneGeometry(340,127.5),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.1}),0,171,-37);
  function dial(x,value,top,step,label){
    ctx.save();ctx.translate(x,192);
    const angle=n=>PI*(.76+1.48*n/top);
    ctx.beginPath();ctx.arc(0,0,177,0,2*PI);ctx.fillStyle='#06121b';ctx.fill();
    ctx.strokeStyle='#778998';ctx.lineWidth=7;ctx.stroke();
    for(let i=0;i<=top*2/step;i++){
      const n=i*step/2,a=angle(n);
      ctx.strokeStyle=n>=top*.85?'#ff6657':'#9ae6ff';ctx.lineWidth=i%2?3:6;
      ctx.beginPath();ctx.moveTo(cos(a)*161,sin(a)*161);ctx.lineTo(cos(a)*(i%2?150:140),sin(a)*(i%2?150:140));ctx.stroke();
      if(!(i%2)){ctx.font='bold 34px Arial';ctx.fillStyle='white';ctx.fillText(n,cos(a)*112,sin(a)*112);}
    }
    ctx.font='bold 24px Arial';ctx.fillStyle='#bed8ed';ctx.fillText(label,0,70);
    const a=angle(min(top,value));
    ctx.strokeStyle='#ff643f';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(cos(a)*147,sin(a)*147);ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,16,0,2*PI);ctx.fillStyle='#dae5ee';ctx.fill();ctx.restore();
  }
  const wheel=new T.Group();wheel.position.y=86;interior.add(wheel);
  shape(wheel,new T.TorusGeometry(200,17,16,96),black,0,0,0);
  shape(wheel,new T.TorusGeometry(187,2,8,90),slate,0,0,10);
  box(wheel,mat(0xffb538),0,200,0,11,35,34);
  for(const s of [-1,1]){
    box(wheel,slate,s*113,-6,0,156,42,19).rotation.z=s*.09;
    box(wheel,trim,s*116,-24,11,126,5,7).rotation.z=s*.09;
    for(let i=0;i<3;i++)box(wheel,black,s*(98+i*17),-3,13,13,13,6);
    box(wheel,trim,s*114,0,18,8,2,2);
  }
  box(wheel,slate,0,-118,0,48,158,20);
  oval(wheel,black,0,0,13,90,64,28);
  oval(wheel,trim,0,0,41,26,17,4);oval(wheel,slate,0,0,45,21,12,3);
  const arms=[];
  for(const s of [-1,1]){
    const hand=new T.Group();hand.position.set(s*197,27,0);wheel.add(hand);
    oval(hand,skin,s*10,-6,17,31,43,23).rotation.z=-s*.22;
    for(let i=0;i<4;i++)oval(hand,skin,s*(4-i*2),28-14*i,19,23,9,13).rotation.z=s*.12;
    oval(hand,skin,-s*16,3,34,12,29,11).rotation.z=s*.55;
    arms.push({s,hand,wrist:oval(interior,skin,0,0,0,23,1,20),sleeve:oval(interior,cloth,0,0,0,36,1,35),cuff:oval(interior,slate,0,0,0,30,18,28)});
  }
  let last='';
  function update(c){
    const width=max(760,800*camera.aspect);
    eye.left=-width/2;eye.right=width/2;eye.top=width/camera.aspect;eye.updateProjectionMatrix();
    skin.color.copy(col(book.look.skin??0xbd805d));cloth.color.copy(col(book.jacket??0xd8872c));
    wheel.rotation.z=clamp(-c.steer*2.25,-.53,.53);
    for(const {hand,s,wrist,sleeve,cuff} of arms){
      const p=hand.getWorldPosition(V(0,0,0)),dx=s*345-p.x,dy=-195-p.y,len=hypot(dx,dy),a=atan2(-dx,dy);
      for(const [part,d,r,z] of [[wrist,35,48,13],[sleeve,174,126,16],[cuff,69,18,20]]){
        part.position.set(p.x+dx*d/len,p.y+dy*d/len,z);
        part.scale.y=r;part.rotation.z=a;
      }
    }
    const speed=Math.round(abs(c.speed)*3.6),rpm=Math.round((.85+speed*.04+(keys.KeyW ? .65 : 0))*10)/10;
    const gear=c.speed<-.1?'R':speed?'D':'N';
    const key=[speed,rpm,gear].join();
    if(last===key)return;
    last=key;ctx.clearRect(0,0,1024,384);ctx.textAlign='center';ctx.textBaseline='middle';
    dial(184,rpm,8,1,'×1000 rpm');dial(840,speed,160,20,'km/h');
    ctx.fillStyle='#dafffc';ctx.font='bold 117px Arial';ctx.fillText(speed,512,161);
    ctx.fillStyle='#7bf4cd';ctx.font='bold 39px Arial';ctx.fillText(gear+'   km/h',512,244);
    tex.needsUpdate=true;
  }
  return {interior,eye,update,wheel};
}
function renderDrive(){
  const car=player.inCar;
  if(viewMode()!==2 || car?.kind!=='car') return renderer.render(scene,camera);
  const visible=car.g.visible,clear=renderer.autoClear;
  try{
    car.g.visible=false;
    renderer.render(scene,camera);
    cabin??=buildCabin();
    cabin.update(car);
    renderer.autoClear=false;
    renderer.clearDepth();
    renderer.render(cabin.interior,cabin.eye);
  }finally{car.g.visible=visible;renderer.autoClear=clear;}
}
