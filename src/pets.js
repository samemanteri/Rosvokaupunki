const companions=[
  ['dog','🐶 Koira','Rekku',95,'Heiluttaa häntää ja juoksee vierelläsi.'],
  ['cat','🐱 Kissa','Misu',70,'Kulkee kevyin askelin häntä pystyssä.'],
  ['rabbit','🐰 Kani','Papu',45,'Loikkii perässäsi pitkin kaupunkia.']
];
function readCompanions(src){
  const names={};
  for(const [id,,fallback] of companions){
    const value=src?.names?.[id];
    if(typeof value==='string')names[id]=value.trim().slice(0,20)||fallback;
  }
  return {names,active:Object.hasOwn(names,src?.active)?src.active:null};
}
function petShop(message=''){
  const root=$('offers'),pets=book.pets;
  root.replaceChildren();
  $('dialog').scrollTop=0;
  $('balance').textContent='Saldo  '+player.money.toLocaleString('fi-FI')+' €';
  shopNote(message);
  btn(root,'← Kauppaan',()=>showOffers());
  ui(root,'h2','Lemmikkikauppa');
  ui(root,'p','Koira seuraa sinua myös sisälle. Kissa ja kani odottavat ulkona. Ajon jälkeen lemmikki palaa vierellesi.');
  for(const [id,title,fallback,price,desc] of companions){
    const card=ui(root,'article'),header=ui(card,'header');
    const owned=Object.hasOwn(pets.names,id),active=pets.active===id;
    ui(header,'strong',title);
    ui(header,'span',active?'Mukana':owned?'Omistat':price+' €');
    ui(card,'p',desc);
    const input=ui(card,'input');
    input.maxLength=20;
    input.id='pet-name-'+id;
    input.setAttribute('aria-label',title+' · nimi');
    input.value=pets.names[id]||fallback;
    input.style.cssText='display:block;width:100%;max-width:none;box-sizing:border-box;margin:8px 0;padding:6px 10px;height:36px;background:#10212c;border:1px solid #60808c;border-radius:8px;cursor:text';
    input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
    function commit(take){
      if(!Object.hasOwn(pets.names,id)){
        if(player.money<price)return;
        player.money-=price;
      }
      pets.names[id]=input.value.trim().slice(0,20)||fallback;
      pets.active=take?id:null;
      petShop(saveGame()?pets.names[id]+(take?' lähtee mukaan!':' jää lepäämään.'):'Tallennus estetty selaimessa');
    }
    const short=!owned&&player.money<price;
    btn(card,short?'Puuttuu '+(price-player.money)+' €':active?'Tallenna nimi':owned?'Ota mukaan':'Osta ja ota mukaan · '+price+' €',()=>commit(true),short,'buy').id='pet-'+id;
    if(active)btn(card,'Jätä lepäämään',()=>commit(false)).id='pet-rest';
  }
}
function createCompanion(id,parent){
  const root=new T.Group(),body=new T.Group(),head=new T.Group(),tail=new T.Group(),legs=[];
  const dog=id==='dog',rabbit=id==='rabbit';
  parent.add(root);
  root.add(body);body.add(head,tail);
  const size=dog?1:rabbit ? .61:.75;
  root.scale.setScalar(size);
  const fur=dog?0xb86329:rabbit?0xd4b69c:0x48536a,white=0xffedd4,ink=0x201c24;
  const ball=new T.SphereGeometry(1,14,10),materials=new Map();
  function part(parent,x,y,z,w,h,d,color,geo=ball){
    if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color:col(color)}));
    const o=mesh(geo,materials.get(color),parent);
    o.position.set(x,y,z);o.scale.set(w,h,d);return o;
  }
  blob(root,1.14,1.48);
  part(body,0,.389,0,.184,.198,.355,fur);
  part(body,0,.42,-.22,.168,.204,.154,white);
  part(body,0,.528,-.243,.17,.052,.164,0x0fa797);
  part(body,0,.498,-.41,.03,.037,.012,0xf5bd47);
  head.position.set(0,.633,-.331);
  part(head,0,0,0,.202,.187,.178,fur);
  part(head,0,-.061,-.144,.125,.089,dog ? .134:.072,white);
  part(head,0,-.027,dog?-.263:-.213,.045,.032,.026,rabbit?0xd17c87:ink);
  for(const s of [-1,1]){
    part(head,s*.085,.027,-.156,.027,.035,.022,ink);
    part(head,s*.085,.039,-.175,.009,.009,.006,0xffffff);
    if(dog)part(head,s*.179,-.014,.014,.078,.164,.099,0x64331d).rotation.z=s*.21;
    else if(rabbit){
      part(head,s*.088,.244,0,.065,.201,.049,fur).rotation.z=-s*.18;
      part(head,s*.088,.25,-.032,.036,.154,.024,0xefaaa4).rotation.z=-s*.18;
    }else part(head,s*.117,.156,0,.102,.215,.099,fur,new T.ConeGeometry(1,1,10)).rotation.z=-s*.28;
    for(const z of [-1,1]){
      const leg=new T.Group();body.add(leg);legs.push([leg,s*z]);
      leg.position.set(s*.109,.327,z*.205);
      part(leg,0,-.114,0,.063,.17,.073,fur);
      part(leg,0,-.272,-.034,.071,.056,.104,white);
    }
  }
  tail.position.set(0,.427,.291);
  if(rabbit)part(tail,0,.05,.077,.102,.102,.102,white);
  else for(let j=0;j<7;j++)part(tail,0,j*(dog ? .038:.073),.04+j*.04,.052,.076,.059,j>4?white:fur);
  return {root,body,head,tail,legs,id,phase:0,x:NaN,y:NaN};
}
function followCompanion(dt){
  const id=book.pets.active;
  // Room and street have separate transforms and disposal lifetimes.
  const parent=room?roomScene:level;
  if(room&&level.userData.companion){
    level.userData.companion.root.visible=false;
    level.userData.companion.x=NaN;
  }
  let p=parent.userData.companion;
  if(p&&id!==p.id){disposeGroup(p.root);p=parent.userData.companion=null}
  if(!id||(room&&id!=='dog'))return;
  if(!p)p=parent.userData.companion=createCompanion(id,parent);
  if(player.inCar||inCustody()){
    p.root.visible=false;p.x=NaN;return;
  }
  const layout=layoutNow();
  const stair=(x,y)=>layout?.levels===2&&x<layout.rail&&y>=-layout.Y;
  const ground=(x,y)=>stair(x,y)?stairHeight(layout,y):layout?(layout.upper?homeRise:0):floorY(x,y);
  const free=(x,y)=>room?!roomBlocked(x,y,.27)&&poolDepth(x,y)===0:!blocked(x,y,.23)&&!cars.some(c=>intersectsCar(c,x,y,.13));
  const a=player.heading;
  const target={x:player.x+.89*cos(a)-.58*sin(a),y:player.y-.89*sin(a)-.58*cos(a)};
  if(onStairs()){
    target.x=layout.rail-.93;
    target.y=player.y-.85*cos(a);
  }
  if(!Number.isFinite(p.x)||dist(p,player)>(room?3:6)||(room&&!free(p.x,p.y))){
    p.root.visible=false;
    for(let i=0;i<24;i++){
      const angle=a+2.12+i*PI/6,r=i<12?1:.64,x=player.x+r*sin(angle),y=player.y+r*cos(angle);
      if(!free(x,y)||abs(ground(x,y)-floorY(player.x,player.y))>.85)continue;
      Object.assign(p,{x,y,heading:a});p.root.visible=true;break;
    }
    if(!p.root.visible)return;
  }
  const d=dist(p,target),run=d>.16?min(8,d*4):0;
  const angle=atan2(target.x-p.x,target.y-p.y);
  let moved=0;
  if(run)for(const offset of [0,.62,-.62,1.24,-1.24]){
    const x=p.x+sin(angle+offset)*run*dt,y=p.y+cos(angle+offset)*run*dt;
    if(!free(x,y)||hypot(x-player.x,y-player.y)<.47)continue;
    p.x=x;p.y=y;moved=run*dt;p.heading=turn(p.heading,angle+offset,damp(13,dt));break;
  }
  p.phase+=moved*6;
  const hop=id==='rabbit',stride=moved?sin(p.phase):0;
  p.root.position.set(p.x,ground(p.x,p.y)-(room?0:min(.39,lakeDepth(p.x,p.y)))+(stair(p.x,p.y) ? .079:.018),-p.y);p.root.rotation.y=-p.heading;
  p.body.position.y=abs(stride)*(hop ? .19:.027);
  for(const [leg,sign] of p.legs)leg.rotation.x=stride*.52*(hop?1:sign);
  p.tail.rotation.y=sin(clock*(id==='dog'?8:2))*.67;
  p.head.rotation.y=run?0:sin(clock*1.6)*.32;
  p.head.rotation.x=.055*sin(clock*3)+stride*.09;
}
