// Editable colours are classified once from the original Blender vertex colours.
// Geometry is private to each player, preview and seated motorcycle rider.
const looks = {
  skin: ['Ihonsävy', 0xbd805d],
  hair: ['Hiukset', 0x482d25],
  hat: ['Lippis', 0x171e2b],
  jacket: ['Takki', 0xd8872c],
  pants: ['Housut', 0x263345],
  shoes: ['Kengät', 0x171e2b],
  bag: ['Reppu', 0x171e2b],
};
const haircuts = { cap: 'Lippis', short: 'Lyhyt', curly: 'Kiharat', bun: 'Nuttura', tail: 'Ponnari' };
const clothingRack = [
  ['puffer','jacket','Toppatakki',95,0xb32d45,0x331627],
  ['sail','jacket','Raitapaita',32,0x19304e,0xffefd5],
  ['tank','jacket','Hihaton paita',18,0x277850,0xeaffd6],
  ['blazer','jacket','Pikkutakki',85,0x22304a,0xfffbef],
  ['pilot','jacket','Lentäjäntakki',105,0x683f31,0xffddb1],
  ['fleece','jacket','Fleece',52,0x337c87,0x132c42],
  ['rain','jacket','Sadetakki',65,0xffbe24,0x41494b],
  ['varsity','jacket','College-takki',74,0x8b243c,0xffefcf],
  ['cargo','pants','Reisitaskuhousut',55,0x687450,0x39402e],
  ['wide','pants','Leveät farkut',46,0x46628c,0xabbad5],
  ['capri','pants','Caprihousut',32,0xc8b395,0x755547],
  ['ski','pants','Lasketteluhousut',72,0xed6127,0x293449],
  ['sport','pants','Pelishortsit',24,0x9e233d,0xffe6bf],
  ['work','pants','Työhousut',49,0x303948,0xe0f559],
  ['rubber','shoes','Kumisaappaat',35,0x394f37,0xf5c03a],
  ['hike','shoes','Vaelluskengät',62,0x985938,0xf8d697],
  ['high','shoes','Varsitennarit',48,0xb52842,0xfff8ee],
  ['snow','shoes','Karvasaappaat',70,0x88604e,0xffeed9],
  ['runner','shoes','Juoksukengät',42,0x244587,0x39fbd2],
  ['hood','jacket','Huppari',45,0x743c99,0xffeed9],
  ['coat','jacket','Pitkä takki',90,0xbc895a,0x523626],
  ['tee','jacket','T-paita',20,0x238886,0xd7faf4],
  ['shorts','pants','Shortsit',30,0x234579,0x91ceff],
  ['meri','jacket','Saaristo',55,0x174369,0xf6e9ce],
  ['palo','jacket','Revontuli',80,0x532394,0x45ebbf],
  ['ralli','jacket','Ralli',110,0xb51e32,0x181a24],
  ['kulta','jacket','Yökulta',195,0x171622,0xf0ad41],
  ['farkku','pants','Vaalea denim',35,0x6182a0,0x334a6a],
  ['metsä','pants','Havu',45,0x46593d,0x212e2a],
  ['juoksu','pants','Sprintti',60,0x242434,0xeb5941],
  ['lumi','pants','Tunturi',85,0xf0eada,0x8294aa],
  ['tossu','shoes','Minttu',25,0x2aab93,0xfff3dd],
  ['katu','shoes','Kortteli',40,0xb52f33,0xffffff],
  ['taivas','shoes','Pilvi',50,0xfafafa,0x489de2],
  ['ilta','shoes','Neon',75,0x241d37,0xf944ad],
  ['beanie','hat','Pipo',15,0x296281,0x296281],
  ['pom','hat','Tupsupipo',22,0xc73149,0xffefd7],
  ['bucket','hat','Kalastajahattu',28,0x667847,0x394123],
  ['fedora','hat','Lierihattu',48,0xb47c51,0x412624],
  ['beret','hat','Baskeri',32,0xae203b,0x261423],
  ['backcap','hat','Lippis takaperin',19,0x1e2947,0xf4cb57],
  ['poncho','jacket','Poncho',64,0x964632,0xf4ca86],
  ['polo','jacket','Poolopaita',39,0x334664,0xdbeafa],
  ['hiVis','jacket','Huomioliivi',42,0xe6e835,0xe8f5ff],
  ['denim','jacket','Farkkutakki',58,0x376083,0xcacdd0],
  ['jog','pants','Verkkarit',28,0x38295f,0xf8e8d1],
  ['chaps','pants','Ratsastushousut',54,0xc8ae88,0x513728],
  ['bell','pants','Lahjehousut',44,0x5b4574,0xe9aa82],
  ['patch','pants','Paikkafarkut',36,0x43637d,0x96bad1],
  ['reflect','pants','Sadehousut',32,0xd5a329,0x243b52],
  ['biker','pants','Ajohousut',89,0x242431,0xe03932],
  ['zip','pants','Vetoketjuhousut',50,0x284539,0xd0b26c],
  ['sailor','pants','Merimieshousut',46,0x18263a,0xffd473],
  ['court','shoes','Tenniskengät',34,0xefe9dc,0x157455],
  ['loaf','shoes','Loaferit',58,0x5d352d,0xeec369],
  ['clog','shoes','Puukengät',27,0xd75c36,0xc8945b],
  ['skate','shoes','Skeittikengät',48,0x191b21,0xefeade],
  ['cowboy','shoes','Lännenbootsit',88,0x793f24,0xe1b069],
  ['moon','shoes','Kuusaappaat',110,0xadbccb,0x58638c],
  ['buckle','shoes','Solkikengät',60,0x492b41,0xeec579],
  ['velcro','shoes','Tarralenkkarit',33,0x224f6c,0x80e8de],
  ['chelsea','shoes','Nilkkurit',72,0x674733,0x241914],
  ['platform','shoes','Paksupohjaiset',54,0xbd5292,0x2d1f39],
  ['top','hat','Silinteri',85,0x222432,0xa9344f],
  ['western','hat','Lännenhattu',59,0x966134,0x493122],
  ['straw','hat','Olkihattu',24,0xd8ae6a,0x962733],
  ['ears','hat','Kissapipo',26,0x423756,0xee8fbb],
  ['fur','hat','Karvalakki',49,0x593e32,0xb68b64],
  ['elf','hat','Tonttulakki',29,0xbc2332,0xfff4dd],
  ['chef','hat','Kokin hattu',35,0xf4f3e7,0xc8c8c0],
  ['news','hat','Lätsä',27,0x796659,0x413b30],
  ['helmet','hat','Työkypärä',40,0xffaf21,0x734225],
  ['santa','hat','Juhlahattu',17,0x7637bd,0xf7cb49],
  ['crown','hat','Kruunu',155,0xe3aa29,0xc32242],
  ['sailcap','hat','Merimieslakki',39,0xf0f0ec,0x152744],
  ['wizard','hat','Velhonhattu',64,0x342568,0xf8c251],
].map(([id,slot,title,price,base,trim])=>({id,slot,title,price,base,trim}));
function clothingShop(fields,draft,draw){
  const title=ui(fields,'h2');
  const tabs=row(fields),list=ui(fields,'div'),summary=ui(fields,'p');
  list.style.cssText='max-height:min(32vh,246px);overflow-y:auto;padding-right:6px;scrollbar-color:#77d7bf #132634';
  const colors=row(fields);
  const picker=ui(colors,'input');
  picker.type='color';
  picker.id='wear-color';
  picker.setAttribute('aria-label','Vaatteen pääväri');
  picker.oninput=()=>dye(parseInt(picker.value.slice(1),16));
  for(const hex of ['202535','faf3db','d73648','ffab22','25ad80','3583ed','945ad7']){
    const b=btn(colors,'',()=>dye(parseInt(hex,16)));
    b.style.cssText='background:#'+hex+';width:23px;height:23px;border:1px solid #fff6;padding:0;border-radius:50%';
    b.setAttribute('aria-label','Väri #'+hex);
  }
  btn(colors,'Alkuperäinen',()=>dye(selected.base));
  function dye(value){
    if(!selected.id)return;
    draft.dyes[selected.id]=value;
    updateOffer(selected);
  }
  const buy=btn(fields,'',purchase,false,'positive');
  buy.id='wear-buy';
  const status=ui(fields,'p');
  status.setAttribute('role','status');
  btn(fields,'Valmis',()=>resume());
  let slot='jacket', selected;
  for(const [key,label] of Object.entries({jacket:'Yläosat',pants:'Housut',shoes:'Kengät',hat:'Päähineet'})){
    const tab=btn(tabs,label,()=>{slot=key;list.scrollTop=0;refresh()});
    tab.dataset.slot=key;
  }
  function refresh(message=''){
    title.textContent='Vaatekauppa · '+player.money+' €';
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.slot===slot));
    list.replaceChildren();
    const items=clothingRack.filter(x=>x.slot===slot);
    items.push({id:'',title:'Oma perusasu',price:0});
    const current=book.look.worn[slot]||'';
    for(const x of items){
      const owned=!x.id||book.clothes.includes(x.id);
      const b=btn(list,x.title+' · '+(current===x.id?'Päällä':owned?'Omistat':x.price+' €'),()=>preview(x));
      b.dataset.wear=x.id;
      b.style.cssText='display:block;width:100%;margin:5px 0;text-align:left';
      if(x.id){
        const swatch=document.createElement('span');
        const hex=n=>'#'+n.toString(16).padStart(6,'0');
        swatch.style.cssText='display:inline-block;width:28px;height:14px;border:1px solid #ffffff66;border-radius:4px;margin-right:10px;background:linear-gradient(115deg,'+hex(x.base)+' 60%,'+hex(x.trim)+' 60%)';
        b.prepend(swatch);
      }
    }
    preview(items.find(x=>x.id===current));
    status.textContent=message;
  }
  function preview(x){
    selected=x;
    draft.worn={...book.look.worn,[slot]:x.id};
    for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.wear===x.id));
    draft.dyes={...book.look.dyes};
    updateOffer(x);
  }
  function updateOffer(x){
    colors.style.display=x.id?'flex':'none';
    const color=draft.dyes[x.id]??x.base;
    if(x.id)picker.value='#'+color.toString(16).padStart(6,'0');
    const on=(book.look.worn[slot]||'')===x.id;
    const wearing=on&&color===(book.look.dyes[x.id]??x.base);
    const cost=book.clothes.includes(x.id)?0:x.price;
    summary.textContent=wearing?'Valitse vaate sovitettavaksi.': 'Sovituksessa · '+x.title;
    buy.disabled=wearing||cost>player.money;
    buy.textContent=wearing?'Päällä':on?'Tallenna väri maksutta':cost>player.money?'Puuttuu '+(cost-player.money)+' €':cost?'Osta ja pue · '+cost+' €':'Pue ilmaiseksi';
    status.textContent='';
    draw();
  }
  function purchase(){
    const {id,price}=selected;
    if(id&&!book.clothes.includes(id)){
      if(player.money<price)return;
      player.money-=price;
      book.clothes.push(id);
    }
    book.look.worn={...draft.worn};
    book.look.dyes={...draft.dyes};
    applyJacket();
    updateJournalBalance();
    refresh(saveGame()?selected.title+' puettu ja tallennettu.':'Vaate puettu. Tallennus estetty.');
  }
  refresh();
}
function cleanLook(src,owned=book?.clothes||[]) {
  const worn={};
  for(const x of clothingRack)if(owned.includes(x.id)&&src?.worn?.[x.slot]===x.id)worn[x.slot]=x.id;
  const out = {
    worn,
    dyes:Object.fromEntries(owned.filter(id=>validPaint(src?.dyes?.[id])).map(id=>[id,src.dyes[id]])),
    cut: Object.hasOwn(haircuts, src?.cut) ? src.cut : 'cap',
    pose: Number.isInteger(src?.pose) && src.pose >= 0 && src.pose < 5 ? src.pose : 0,
    pack: src?.pack !== false,
    glasses: src?.glasses === true,
    name: typeof src?.name === 'string' ? src.name.trim().slice(0, 20) : '',
  };
  for (const key of Object.keys(looks)) if (key !== 'jacket' && validPaint(src?.[key])) out[key] = src[key];
  return out;
}
function makeStyle(rig) {
  const groups = [];
  for (const [name, o] of Object.entries(rig.parts)) {
    const g = (o.geometry = o.geometry.clone());
    g.userData = {};
    const c = g.attributes.color,
      pos = g.attributes.position;
    const mask = [],
      hidden = new Set();
    for (let i = 0; i < c.count; i++) {
      const tag = Math.round(c.getX(i) * 1000),
        ink = tag === 5,
        denim = tag === 33;
      let part,
        shade = 1,
        remove = false;
      if (tag === 515) part = 'skin';
      else if (tag === 694 || tag === 347) {
        part = 'jacket';
        shade = tag === 694 ? 1 : 0.48;
      } else if (name === 'head') {
        // The eyes and the cap use the same dark colour in the GLB.
        const eye = ink && pos.getY(i) < 0.008 && pos.getZ(i) < -0.082;
        if ((ink || denim) && !eye) {
          // The original cap shares the head mesh. Shift only its vertices once.
          const capY=pos.getY(i);
          pos.setY(i,capY-.018*clamp((.138-capY)/.072,0,1));
          part = 'hat';
          shade = ink ? 1 : 1.55;
          remove = true;
        } else if (tag === 61 || tag === 36) {
          part = 'hair';
          shade = tag === 61 ? 1 : 0.62;
        }
      } else if (name === 'chest' && (pos.getZ(i) > 0.105 || abs(pos.getX(i)) > 0.08)) {
        remove = true;
        if (ink || denim) {
          part = 'bag';
          shade = ink ? 1 : 1.4;
        }
      } else if (tag === 15 || denim) {
        part = 'pants';
        shade = denim ? 1.5 : 1;
      } else if (name.endsWith('Foot') && ink) part = 'shoes';
      if (part) {
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const originalShade=shade;
        if(part==='skin' && name==='head'){
          const cheek=Math.exp(-((abs(x)-.042)**2/.00055+(y+.043)**2/.0005));
          shade*=.91+.1*cheek-.28*clamp((-y-.086)*22,0,1)-.13*clamp((y+.015)*22,0,1);
        } else if(part==='jacket'||part==='pants'){
          const fold=sin(39*y+14*x+12*z)*.064+sin(93*y-19*z)*.038;
          shade*=.81+fold;
          if(name==='chest')shade*=1-.24*clamp((y-.35)*9,0,1);
        }
        const ao=shade/originalShade;
        mask.push([i, part, shade, c.getX(i)*ao, c.getY(i)*ao, c.getZ(i)*ao]);
      }
      if (remove) hidden.add(i);
    }
    const original = g.index.array.slice(),
      clipped = [];
    if (hidden.size)
      for (let i = 0; i < original.length; i += 3) {
        if (!hidden.has(original[i]) && !hidden.has(original[i + 1]) && !hidden.has(original[i + 2]))
          clipped.push(original[i], original[i + 1], original[i + 2]);
      }
    groups.push({ g, c, mask, name, original, clipped });
  }
  const hair = new T.MeshLambertMaterial({ color: col(looks.hair[1]) }),
    frame = new T.MeshPhongMaterial({ color: col(0x152338), shininess: 85 });
  const extras = {};
  const add = (mode, x, y, z, w, h, d, m = hair) => {
    const meshPart = mesh(new T.SphereGeometry(1, 12, 9), m, rig.parts.head, false);
    meshPart.scale.set(w, h, d);
    meshPart.position.set(x, y, z);
    (extras[mode] ??= []).push(meshPart);
    return meshPart;
  };
  add('base', 0, 0.085, 0.004, 0.105, 0.065, 0.113);
  add('short', 0.009, 0.111, -0.051, 0.095, 0.052, 0.082).rotation.z = 0.21;
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12;
    add('curly', 0.091 * cos(a), 0.088 + 0.013 * cos(a * 3), 0.098 * sin(a), 0.043, 0.054, 0.047);
  }
  add('curly', 0, 0.133, 0, 0.097, 0.063, 0.1);
  add('bun', 0, 0.15, 0.082, 0.08, 0.08, 0.08);
  add('tail', 0, 0.003, 0.138, 0.059, 0.139, 0.058).rotation.x = -0.37;
  add('tail', 0, 0.063, 0.123, 0.048, 0.045, 0.055);
  for (const x of [-1, 1]) {
    add('glasses', 0.046 * x, 0.004, -0.103, 0.046, 0.032, 0.011, frame);
    add('glasses', 0.088 * x, 0.009, -0.047, 0.005, 0.006, 0.056, frame);
  }
  add('glasses', 0, 0.011, -0.107, 0.023, 0.005, 0.005, frame);
  return { groups, hair, extras };
}
// Build each garment once per rig. Joint-local lengths are in metres.
function fitGarments(rig,style,look){
  const models=style.garments??={};
  for(const item of clothingRack){
    const id=item.id;
    if(['meri','palo','ralli','kulta','farkku','metsä','juoksu','lumi','tossu','katu','taivas','ilta'].includes(id))continue;
    const on=look.worn?.[item.slot]===id;
    if(models[id]){
      for(const o of models[id])o.visible=on;
      if(on)style.fabrics[id].color.copy(col(look.dyes?.[id]??item.base));
      continue;
    }
    if(!on)continue;
    const pieces=models[id]=[];
    const cloth=new T.MeshLambertMaterial({color:col(item.base),side:T.DoubleSide});
    (style.fabrics??={})[id]=cloth;
    cloth.color.copy(col(look.dyes?.[id]??item.base));
    const edge=new T.MeshLambertMaterial({color:col(item.trim)});
    function part(joint,geo,x,y,z,w,h,d,m=cloth){
      const o=mesh(geo,m,rig.parts[joint],false);
      o.position.set(x,y,z);
      o.scale.set(w,h,d);
      pieces.push(o);
      return o;
    }
    const puff=(...a)=>part(a.shift(),new T.SphereGeometry(1,20,14),...a);
    const band=(...a)=>part(a.shift(),new T.CylinderGeometry(1,1,1,24),...a);
    const box=(...a)=>part(a.shift(),new T.BoxGeometry(1,1,1),...a);
    const torso=(y,h,m=cloth)=>band('chest',0,y,0,.196,h,.161,m);
    if(item.slot==='hat'){
      const brim=(r,y=.043)=>band('head',0,y,0,r,.016,r*1.05);
      const dome=()=>puff('head',0,.078,0,.127,.097,.135);
      if(['top','western','straw'].includes(id)){
        const high=id==='top';
        brim(high ? .166:id==='straw' ? .228:.213);
        band('head',0,high ? .147:.104,0,.125,high ? .212:.139,.134);
        band('head',0,.075,0,.128,.037,.137,edge);
        if(id==='western')for(const s of [-1,1])puff('head',s*.184,.064,0,.038,.02,.128).rotation.z=s*.68;
      }
      if(['ears','fur','helmet','news','sailcap'].includes(id)){
        dome();
        band('head',0,.046,0,.126,.041,.134,edge);
        if(id==='ears')for(const s of [-1,1])
          part('head',new T.ConeGeometry(1,1,12),s*.09,.17,0,.053,.101,.05).rotation.z=-s*.32;
        if(id==='fur')for(const s of [-1,1])puff('head',s*.115,.013,0,.038,.104,.081,edge);
        if(id==='helmet'){brim(.15);puff('head',0,.117,0,.019,.073,.131);}
        if(id==='news'){puff('head',0,.103,-.022,.134,.075,.16);puff('head',0,.035,-.121,.099,.009,.071,edge);}
        if(id==='sailcap')band('head',0,.114,0,.153,.092,.158);
      }
      if(['elf','santa','wizard'].includes(id)){
        if(id==='wizard')brim(.21);
        part('head',new T.CylinderGeometry(.013,.146,.267,24),0,.178,0,1,1,1.05);
        band('head',0,.052,0,.146,.042,.151,edge);
        if(id!=='wizard')puff('head',0,.31,0,.033,.033,.033,edge);
        if(id==='santa')band('head',0,.144,0,.102,.018,.104,edge);
      }
      if(id==='chef'){
        band('head',0,.103,0,.123,.14,.133);
        for(let i=0;i<8;i++)puff('head',.093*sin(i*PI/4),.185,.093*cos(i*PI/4),.068,.081,.068);
      }
      if(id==='crown'){
        band('head',0,.088,0,.123,.115,.134);
        for(let i=0;i<9;i++){
          const a=i*TAU/9;
          part('head',new T.ConeGeometry(1,1,8),.111*sin(a),.177,-.119*cos(a),.041,.1,.041);
          puff('head',.123*sin(a),.093,-.134*cos(a),.014,.021,.014,edge);
        }
      }
      if(id==='beanie'||id==='pom'){
        puff('head',0,.104,0,.127,.106,.133);
        band('head',0,.079,0,.131,.05,.139,id==='pom'?edge:cloth);
        if(id==='pom')puff('head',0,.219,0,.046,.048,.046,edge);
      }
      if(id==='bucket'||id==='fedora'){
        const bucket=id==='bucket';
        part('head',new T.CylinderGeometry(.104,.128,.116,28),0,.136,0,1,1,1.08);
        band('head',0,.103,0,.13,.033,.141,edge);
        part('head',new T.CylinderGeometry(.13,bucket ? .167 : .193,bucket ? .059 : .015,32),0,.075,0,1,1,1.07);
      }
      if(id==='beret'){
        band('head',0,.072,0,.12,.028,.132,edge);
        puff('head',.025,.122,0,.151,.066,.148).rotation.z=-.19;
        puff('head',.02,.185,0,.012,.013,.012);
      }
      if(id==='backcap'){
        puff('head',0,.097,0,.121,.101,.13);
        puff('head',0,.062,.133,.107,.013,.097);
        band('head',0,.069,0,.124,.023,.132,edge);
      }
      // Keep the brim just above the eyebrows, including the sloping bucket brim.
      const drop={beanie:.028,pom:.028,bucket:.022,fedora:.043,beret:.036,backcap:.035}[id]??0;
      for(const piece of pieces)piece.position.y-=drop;
      continue;
    }
    if(id==='poncho'){
      part('chest',new T.CylinderGeometry(.154,.36,.404,28),0,.27,0,1,1,.71);
      band('chest',0,.072,0,.361,.034,.258,edge);
    }
    if(id==='polo')band('chest',0,.485,0,.133,.105,.132);
    if(id==='hiVis')for(const y of [.12,.2])torso(y,.046,edge);
    if(id==='denim')box('chest',0,.215,-.153,.014,.421,.012,edge);
    for(const s of [-1,1]){
      const leg=(s<0?'l':'r')+'Leg',shin=leg[0]+'Knee',foot=leg[0]+'Foot';
      if(id==='hiVis')box('chest',s*.11,.338,-.138,.046,.242,.029,edge);
      if(id==='denim'){
        box('chest',s*.085,.258,-.148,.111,.094,.027);
        box('chest',s*.085,.29,-.166,.112,.017,.013,edge);
      }
      if(id==='polo')band(leg[0]+'Elbow',0,-.214,0,.059,.047,.062,edge);
      if(id==='jog')for(const joint of [leg,shin])for(const x of [.02,.049])
        box(joint,s*x,-.19,-(joint===leg ? .089:.067),.014,.389,.017,edge);
      if(id==='chaps')puff(leg,-s*.05,-.27,-.052,.041,.167,.033,edge);
      if(id==='bell')part(shin,new T.CylinderGeometry(.069,.123,.36,20),0,-.21,0,1,1,1.12);
      if(id==='patch')box(leg,0,s===1?-.303:-.208,-.086,.104,.123,.022,edge).rotation.z=s*.23;
      if(id==='reflect'){band(shin,0,-.19,0,.082,.408,.107);band(shin,0,-.308,0,.085,.081,.11,edge);}
      if(id==='biker')for(let j=0;j<4;j++)puff(shin,0,-.033*j,-.086,.065,.016,.027,edge);
      if(id==='zip')box(leg,s*.041,-.151,-.083,.014,.191,.021,edge).rotation.z=s*.35;
      if(id==='sailor')for(let j=0;j<3;j++)puff(leg,0,-.06-j*.04,-.092,.012,.012,.012,edge);
      if(id==='court')for(let j=0;j<3;j++)box(foot,s*.062,0,-.04-j*.029,.017,.059,.016,edge).rotation.x=.32;
      if(id==='loaf')box(foot,0,.046,-.093,.132,.022,.021,edge);
      if(id==='clog'||id==='platform'){
        puff(foot,0,-.049,-.067,.084,id==='clog' ? .022:.039,.151,edge);
        puff(foot,0,.004,-.11,.079,.055,.098);
      }
      if(id==='cowboy')for(const k of [-1,1])box(shin,k*.029,-.201,-.091,.015,.089,.013,edge).rotation.z=-k*.68;
      if(id==='moon')for(let j=0;j<4;j++)puff(shin,0,-.17-j*.073,0,.095,.054,.116);
      if(id==='buckle')box(foot,0,.056,-.073,.068,.025,.048,edge);
      if(id==='velcro')for(const z of [-.067,-.12])box(foot,0,.05,z,.127,.024,.027,edge);
      if(id==='chelsea')puff(shin,s*.069,-.349,0,.019,.076,.059,edge);
    }
    if(id==='puffer'){
      band('chest',0,.218,0,.204,.453,.178);
      for(let j=0;j<5;j++)puff('chest',0,.035+j*.094,0,.224,.096,.194);
      box('chest',0,.22,-.195,.019,.48,.012,edge);
    }
    if(id==='sail')for(let j=0;j<6;j++)torso(.033+j*.068,.025,edge);
    if(id==='tank')torso(.015,.032,edge);
    if(id==='blazer'){
      part('chest',new T.CylinderGeometry(.104,.005,.235,3),0,.333,-.153,1,1,.21,edge);
      for(let j=0;j<3;j++)puff('chest',0,.186-j*.069,-.151,.011,.011,.012,edge);
    }
    if(id==='pilot'){
      puff('chest',0,.444,0,.2,.068,.168,edge);
      box('chest',0,.183,-.155,.017,.441,.012,edge);
      torso(.005,.055,edge);
    }
    if(id==='fleece'){
      band('chest',0,.451,0,.145,.105,.15,edge);
      box('chest',.069,.287,-.151,.097,.106,.019,edge);
      box('chest',.069,.305,-.163,.086,.009,.005);
    }
    if(id==='rain'){
      part('hips',new T.CylinderGeometry(.192,.217,.22,28),0,-.013,0,1,1,.81);
      puff('chest',0,.435,.144,.203,.176,.129);
      for(let j=0;j<7;j++)puff('chest',0,.376-j*.078,-.16,.012,.012,.02,edge);
    }
    if(id==='varsity'){
      torso(.01,.048,edge);
      torso(.01,.015);
      box('chest',.077,.292,-.161,.055,.076,.009,edge).rotation.z=.15;
    }
    for(const s of [-1,1]){
      const side=s<0?'l':'r',arm=side+'Arm',elbow=side+'Elbow',leg=side+'Leg',shin=side+'Knee',foot=side+'Foot';
      if(id==='puffer')for(let j=0;j<6;j++)puff(j<3?arm:elbow,0,-.018-j%3*.1,0,.088,.092,.093);
      if(id==='sail')for(let j=0;j<5;j++)band(j<3?arm:elbow,0,-.058-j%3*.087,0,j<3?.076:.063,.024,j<3?.081:.069,edge);
      if(id==='tank')band(arm,0,.004,0,.081,.036,.087,edge);
      if(id==='blazer')box('chest',s*.082,.328,-.166,.047,.236,.02).rotation.z=-s*.48;
      if(id==='pilot'||id==='rain'||id==='varsity')band(elbow,0,-.205,0,.062,.047,.069,id==='varsity'?cloth:edge);
      if(id==='cargo'){
        box(leg,s*.071,-.201,-.033,.079,.153,.144);
        box(leg,s*.072,-.146,-.035,.088,.045,.151,edge);
      }
      if(id==='wide'){
        band(leg,0,-.198,0,.099,.462,.119);
        band(shin,0,-.184,0,.099,.419,.126);
        band(shin,0,-.383,0,.1,.036,.127,edge);
      }
      if(id==='capri'){
        band(shin,0,-.084,0,.074,.206,.091);
        band(shin,0,-.176,0,.076,.035,.092,edge);
      }
      if(id==='ski'){
        band(shin,0,-.175,0,.09,.43,.115);
        puff(shin,0,-.018,-.091,.077,.112,.04,edge);
      }
      if(id==='sport'){
        band(leg,0,-.106,0,.102,.292,.121);
        box(leg,s*.088,-.106,-.04,.025,.296,.028,edge);
        band(leg,0,-.241,0,.104,.026,.122,edge);
      }
      if(id==='work'){
        box(shin,0,-.018,-.083,.116,.141,.032);
        for(const y of [-.23,-.29])band(shin,0,y,0,.069,.028,.075,edge);
      }
      if(item.slot==='shoes'){
        const h={rubber:.335,hike:.119,high:.093,snow:.223,runner:.05,cowboy:.29,moon:.31,chelsea:.166}[id]??.056;
        band(shin,0,-.427+h/2,0,.077,h,.09);
        band(shin,0,-.43+h,0,.081,.023,.093,edge);
        if(id==='snow')puff(shin,0,-.21,0,.102,.059,.112,edge);
        if(id==='high')puff(foot,0,-.012,-.151,.07,.044,.067,edge);
        if(id==='runner')box(foot,s*.063,0,-.093,.012,.025,.116,edge).rotation.x=.31;
        if(['runner','high','hike'].includes(id))for(let j=0;j<4;j++)box(foot,0,.057-.009*j,-.06-.021*j,.087,.014,.011,edge).rotation.y=(j%2?1:-1)*.19;
      }
    }
    if(id==='hood'){
      puff('chest',0,.447,.113,.208,.153,.127);
      const rim=part('chest',new T.TorusGeometry(.144,.049,12,32),0,.46,.014,1,.84,1);
      rim.rotation.x=1.29;
      puff('chest',0,.106,-.128,.137,.065,.028);
      band('chest',0,.024,0,.184,.049,.153);
    }
    if(id==='coat'){
      part('hips',new T.CylinderGeometry(.194,.234,.365,36,1,true,Math.PI+.14,TAU-.28),0,-.077,0,1,1,.82);
      band('hips',0,.098,0,.201,.037,.164,edge);
      for(let i=0;i<5;i++)puff('hips',-.054,.32-i*.11,-.158-i*.006,.011,.011,.009,edge);
    }
    for(const s of [-1,1]){
      const side=s<0?'l':'r';
      if(id==='hood'){
        band('chest',s*.048,.323,-.161,.006,.173,.006,edge).rotation.z=s*.07;
        puff('chest',s*.055,.236,-.161,.009,.014,.009,edge);
        band(side+'Elbow',0,-.219,0,.059,.046,.062,edge);
      }
      if(id==='coat'){
        part('chest',new T.BoxGeometry(1,1,1),s*.072,.328,-.151,.066,.247,.023,edge).rotation.z=-s*.49;
        band(side+'Elbow',0,-.204,0,.063,.029,.065,edge);
      }
      if(id==='shorts'){
        band(side+'Leg',0,-.135,0,.101,.38,.119);
        band(side+'Leg',0,-.316,0,.102,.022,.12,edge);
      }
      if(id==='tee'){
        puff(side+'Arm',0,.001,0,.082,.08,.09);
        band(side+'Arm',0,-.056,0,.081,.179,.088);
        band(side+'Arm',0,-.143,0,.082,.021,.089,edge);
      }
    }
  }
}
function stylePerson(rig, look, jacket) {
  const style = (rig.style ??= makeStyle(rig));
  fitGarments(rig,style,look);
  const palette = { ...look, jacket };
  for (const k in looks) palette[k] = validPaint(palette[k]) ? col(palette[k]) : null;
  const trims={};
  for(const x of clothingRack)if(look.worn?.[x.slot]===x.id){
    palette[x.slot]=col(look.dyes?.[x.id]??x.base);
    if(!style.garments[x.id])trims[x.slot]=col(x.trim);
  }
  for (const { g, c, mask, name, original, clipped } of style.groups) {
    const sleeve=look.worn?.jacket==='varsity'&&(name.endsWith('Arm')||name.endsWith('Elbow'))?col(0xffefcf):null;
    for (const [i, part, shade, r, v, b] of mask) {
      const bare=(look.worn?.jacket==='tank' && (name.endsWith('Arm')||name.endsWith('Elbow'))) ||
        (look.worn?.pants==='capri' && name.endsWith('Knee')) ||
        (look.worn?.pants==='sport' && (name.endsWith('Knee')||(name.endsWith('Leg')&&g.attributes.position.getY(i)<-.15))) ||
        (look.worn?.pants==='shorts' && (name.endsWith('Knee')||(name.endsWith('Leg')&&g.attributes.position.getY(i)<-.24))) ||
        (look.worn?.jacket==='tee' && (name.endsWith('Elbow')||(name.endsWith('Arm')&&g.attributes.position.getY(i)<-.09)));
      if(bare && (part==='pants'||part==='jacket')){
        const skin=palette.skin||col(looks.skin[1]);
        c.setXYZ(i,skin.r,skin.g,skin.b);
        continue;
      }
      const accent=trims[part];
      const pos=g.attributes.position;
      const contrast=accent && (part==='jacket'?name.endsWith('Arm'):part==='pants'?abs(pos.getX(i))>.056:pos.getZ(i)<-.09);
      const tint = sleeve&&part==='jacket'?sleeve:contrast?accent:palette[part];
      if (tint) c.setXYZ(i, tint.r * shade, tint.g * shade, tint.b * shade);
      else c.setXYZ(i, r, v, b);
    }
    c.needsUpdate = true;
    if (clipped.length) {
      const hide = name === 'head' ? !!look.worn?.hat || look.cut !== 'cap' : !look.pack;
      // Preserve the GLB index buffer allocation while changing triangle count.
      g.index.array.set(hide ? clipped : original);
      g.index.needsUpdate = true;
      g.setDrawRange(0, hide ? clipped.length : original.length);
    }
  }
  style.hair.color.copy(palette.hair || col(looks.hair[1]));
  for (const [tag, items] of Object.entries(style.extras))
    for (const o of items)
      o.visible = tag === 'glasses' ? look.glasses : !look.worn?.hat && (tag === 'base' ? look.cut !== 'cap' : tag === look.cut);
}
function applyJacket() {
  stylePerson(player, book.look, book.jacket);
  for (const car of cars) if (car.rider) stylePerson(car.rider, book.look, book.jacket);
}
let closeFitting = null;
function disposeFitting() {
  if (closeFitting) {
    closeFitting();
    closeFitting = null;
  }
}
function openFitting(shop=false) {
  if (!ready || inCustody()) return;
  if (!paused) openBook('stuff');
  disposeFitting();
  const root = $('sheet');
  root.replaceChildren();
  $('notice').textContent = '';
  const body = ui(root, 'div', '', 'fit-layout');
  const podium = ui(body, 'div', '', 'fit-photo');
  const screen = ui(podium, 'canvas');
  screen.id = 'mirror';
  screen.width = 500;
  screen.height = 612;
  screen.setAttribute('aria-label', 'Käännettävä hahmon esikatselu');
  const ctx = screen.getContext('2d');
  const frame = row(podium);
  const fields = ui(body, 'div', '', 'fit-fields');
  const sample = person(0, true);
  sample.parts.hips.position.y = 0.914;
  sample.parts.rArm.rotation.z = 0.12;
  sample.parts.lArm.rotation.z = -0.12;
  sample.parts.rLeg.rotation.x = -0.12;
  sample.parts.lLeg.rotation.x = 0.12;
  const scene2 = new T.Scene(),
    eye = new T.PerspectiveCamera(33, 500 / 612, 0.05, 12);
  scene2.add(sample.g, new T.HemisphereLight(0xfffaf0, 0xacc7dd, 1.15));
  const lamp = new T.DirectionalLight(0xfff1de, 1.52);
  lamp.position.set(-3, 4, 3);
  scene2.add(lamp);
  const rim = new T.DirectionalLight(0xbdeaff, 0.93);
  rim.position.set(2, 1, -2);
  scene2.add(rim);
  const target = new T.WebGLRenderTarget(500, 612, { encoding: T.sRGBEncoding });
  const pixels = ctx.createImageData(500, 612);
  const rgba = new Uint8Array(pixels.data.buffer);
  let angle = PI + 0.41,
    portrait = false;
  let draft = { ...book.look, jacket: book.jacket };
  const draw = () => {
    stylePerson(sample, draft, draft.jacket);
    sample.g.rotation.y = angle;
    eye.position.set(0, portrait ? 1.63 : 1.14, portrait ? 1.29 : 3.49);
    eye.lookAt(0, portrait ? 1.57 : 0.92, 0);
    const old = renderer.getRenderTarget(),
      color = renderer.getClearColor(new T.Color()),
      alpha = renderer.getClearAlpha();
    try {
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0);
      renderer.render(scene2, eye);
      renderer.readRenderTargetPixels(target, 0, 0, 500, 612, rgba);
      ctx.putImageData(pixels, 0, 0);
    } finally {
      renderer.setRenderTarget(old);
      renderer.setClearColor(color, alpha);
    }
  };
  closeFitting = () => {
    disposeGroup(sample.g);
    target.dispose();
  };
  let drag = null;
  screen.onpointerdown = (e) => {
    drag = e.clientX;
    screen.setPointerCapture(e.pointerId);
  };
  screen.onpointermove = (e) => {
    if (drag !== null) {
      angle += (e.clientX - drag) * 0.016;
      drag = e.clientX;
      draw();
    }
  };
  screen.onlostpointercapture = () => (drag = null);
  btn(frame, '↶', () => {
    angle -= PI / 4;
    draw();
  }).setAttribute('aria-label', 'Käännä vasemmalle');
  const zoom = btn(frame, 'Kasvot', () => {
    portrait = !portrait;
    zoom.textContent = portrait ? 'Koko hahmo' : 'Kasvot';
    draw();
  });
  btn(frame, '↷', () => {
    angle += PI / 4;
    draw();
  }).setAttribute('aria-label', 'Käännä oikealle');
  $('dialog').scrollTop=0;
  if(shop===true)return clothingShop(fields,draft,draw);
  draft.worn={...draft.worn};
  draft.dyes={...draft.dyes};
  function paintLook(key,value){
    const id=draft.worn[key];
    if(id)draft.dyes[id]=value;
    else draft[key]=value;
  }
  ui(fields, 'h2', 'Oma hahmo');
  const label = ui(fields, 'input');
  label.id = 'hero-name';
  label.maxLength = 20;
  label.type = 'text';
  label.placeholder = 'Hahmon nimi';
  label.setAttribute('aria-label', 'Hahmon nimi');
  label.value = draft.name;
  label.oninput = () => (draft.name = label.value);
  const cuts = ui(fields, 'div', '', 'fit-options'),
    toggles = row(fields);
  const cutButtons = {};
  for (const [key, title] of Object.entries(haircuts))
    cutButtons[key] = btn(cuts, title, () => {
      delete draft.worn.hat;
      draft.cut = key;
      sync();
    });
  const pack = btn(toggles, 'Reppu', () => {
    draft.pack = !draft.pack;
    sync();
  });
  const shades = btn(toggles, 'Aurinkolasit', () => {
    draft.glasses = !draft.glasses;
    sync();
  });
  const inputs = {};
  const swatches = [0x243445, 0xedc375, 0x437465, 0xe05b45, 0x3e81cf, 0x996cbe, 0xf4eee2];
  const tones = [0xfad0b0, 0xe2a77b, 0xbd805d, 0xa76547, 0x804d37, 0x5d392f, 0x38241e];
  for (const [key, [title, def]] of Object.entries(looks)) {
    const line = ui(fields, 'div', '', 'fit-tone');
    const text = ui(line, 'label', title);
    const colors =
      key === 'skin'
        ? tones
        : key === 'hair'
          ? [0x181818, 0x482d25, 0x884527, 0xc45d26, 0xe5bd73, 0xaaaaaa, 0xeae6df]
          : swatches;
    for (const value of colors) {
      const chip = btn(line, '', () => {
        paintLook(key,value);
        sync();
      });
      chip.style.background = '#' + value.toString(16).padStart(6, '0');
      chip.setAttribute('aria-label', title + ' ' + value.toString(16));
    }
    const input = (inputs[key] = ui(line, 'input'));
    input.type = 'color';
    input.id = 'look-' + key;
    text.htmlFor = input.id;
    input.oninput = () => {
      paintLook(key,parseInt(input.value.slice(1),16));
      draw();
    };
  }
  function sync() {
    for (const [k, b] of Object.entries(cutButtons)) b.setAttribute('aria-pressed', String(draft.cut === k));
    pack.setAttribute('aria-pressed', String(draft.pack));
    shades.setAttribute('aria-pressed', String(draft.glasses));
    for (const [k, input] of Object.entries(inputs))
      input.value = '#' + (draft.dyes[draft.worn[k]] ?? clothingRack.find(x=>x.id===draft.worn[k])?.base ?? draft[k] ?? looks[k][1]).toString(16).padStart(6, '0');
    draw();
  }
  btn(fields, 'Palauta alkuperäinen', () => {
    draft = {...cleanLook(null),dyes:{...book.look.dyes}};
    label.value = '';
    sync();
  });
  const actions = row(root);
  btn(actions, 'Vaatekauppa',()=>openFitting(true));
  btn(actions, 'Peruuta', () => showPage('stuff'));
  btn(
    actions,
    'Tallenna hahmo',
    () => {
      book.look = cleanLook(draft);
      book.jacket = validPaint(draft.jacket) ? draft.jacket : null;
      applyJacket();
      const ok = saveGame();
      resume();
      toast(ok ? 'Hahmo tallennettu' : 'Hahmo muuttui · Tallennus estetty');
    },
    false,
    'positive',
  ).id = 'save-look';
  $('dialog').scrollTop = 0;
  sync();
}
