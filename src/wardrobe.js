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
  ['gala','outfit','Juhlapuku',120,0x20273c,0xfffcf4],
].map(([id,slot,title,price,base,trim])=>({id,slot,title,price,base,trim}));
// Outfits are saved as a single purchase. Resolve the pieces only while drawing.
const outfits=new Map();
for(const [group,rows] of Object.entries({
  Kaupunki:[
    ['Katuvalo','hood','wide','high','backcap',75,0x5639ab],
    ['Torikahvit','denim','chaps','loaf','news',80,0x527392],
    ['Kivijalka','coat','zip','chelsea','fedora',125,0x53392d],
    ['Iltavuoro','pilot','farkku','buckle','beanie',105,0x2d3934],
    ['Kattoterassi','polo','bell','platform','beret',90,0xa63861],
    ['Kuvittaja','sail','patch','skate','beret',65,0x29354f],
    ['Kampuspäivä','varsity','wide','court','backcap',82,0x8a2530]
  ],
  Urheilu:[
    ['Aamulenkki','tank','sport','runner','backcap',45,0x118978],
    ['Tennistähti','tee','shorts','court','bucket',60,0xf2eed9],
    ['Skeittipuisto','hood','patch','skate','beanie',79,0xdb6038],
    ['Ratapäivä','ralli','biker','high','helmet',110,0xb9222b],
    ['Valmentaja','fleece','jog','velcro','news',85,0x22589b],
    ['Parkour','tee','zip','runner','beanie',59,0x393e47],
    ['Koripallokenttä','tank','shorts','high','ears',54,0x7851ad]
  ],
  Luonto:[
    ['Retkeilijä','fleece','cargo','hike','bucket',85,0x8b442d],
    ['Sieniretki','rain','metsä','rubber','beanie',72,0xca3925],
    ['Kalastaja','meri','reflect','rubber','bucket',83,0x1c4868],
    ['Vaellusreitti','poncho','zip','hike','fedora',92,0x546a34],
    ['Järvipäivä','sail','capri','clog','straw',62,0x186c77],
    ['Metsäkilta','pilot','cargo','cowboy','fur',99,0x655237],
    ['Auringonlasku','tee','capri','tossu','straw',48,0xe68845]
  ],
  Talvi:[
    ['Pakkasaamu','puffer','lumi','snow','pom',108,0x395b89],
    ['Laskettelija','puffer','ski','moon','beanie',125,0x237553],
    ['Revontuliyö','palo','jog','moon','ears',118,0x631c97],
    ['Tunturivahti','coat','cargo','snow','fur',132,0x7c2d31],
    ['Lumimyrsky','fleece','ski','rubber','pom',94,0xead8bb],
    ['Joulutonttu','hood','metsä','snow','elf',79,0xaa222c],
    ['Jäälinna','puffer','wide','platform','crown',145,0xb4e4ee]
  ],
  Työ:[
    ['Rakentaja','hiVis','work','hike','helmet',89,0xeecf24],
    ['Keittiömestari','blazer','sailor','clog','chef',83,0xebece5],
    ['Merikapteeni','blazer','sailor','loaf','sailcap',119,0x1c2a43],
    ['Puutarhuri','denim','cargo','rubber','straw',75,0x467c5a],
    ['Pyörälähetti','hiVis','biker','runner','backcap',70,0xf97328],
    ['Satamatyöläinen','rain','work','rubber','helmet',96,0x276990],
    ['Mekaanikko','ralli','patch','hike','news',78,0x414956]
  ],
  Juhla:[
    ['Taikuri','coat','sailor','buckle','top',139,0x351b55],
    ['Kuninkaallinen','kulta','bell','loaf','crown',180,0x632133],
    ['Diskotähti','palo','bell','platform','santa',94,0x8f3387],
    ['Jazzilta','blazer','chaps','chelsea','fedora',125,0x22554c],
    ['Gallerian avajaiset','coat','lumi','buckle','beret',118,0x293751],
    ['Laivajuhlat','sail','wide','loaf','sailcap',93,0x285281],
    ['Syntymäpäivä','varsity','shorts','velcro','santa',58,0xb23160]
  ],
  Teema:[
    ['Lännenratsastaja','denim','chaps','cowboy','western',120,0x69412c],
    ['Yövelho','poncho','bell','moon','wizard',145,0x281856],
    ['Kissaklubi','hood','jog','platform','ears',89,0xe47595],
    ['Avaruusmatkaaja','puffer','reflect','moon','helmet',150,0xd4dce8],
    ['Salapoliisi','coat','farkku','buckle','news',112,0xa48460],
    ['Sirkusjohtaja','blazer','biker','cowboy','top',135,0xb21d36],
    ['Rantafestari','tank','capri','katu','western',69,0x31a6a2]
  ]
})){
  for(const [title,jacket,pants,shoes,hat,price,base] of rows){
    const id='set-'+jacket+'-'+pants+'-'+hat;
    const trim=clothingRack.find(x=>x.id===pants).base;
    outfits.set(id,{jacket,pants,shoes,hat});
    clothingRack.push({id,title,slot:'outfit',price,base,trim,group});
  }
}
const stageLooks=[
  ['moon','MJ · Billie Jean',110,0x15141e,0xf6f5ff],
  ['red','MJ · Thriller',105,0xcb182b,0x16131e],
  ['ivory','MJ · Smooth Criminal',135,0xfff3d9,0x3c95cc],
  ['leather','MJ · Bad',115,0x21202a,0xbec9d6],
  ['gold','MJ · Dangerous',145,0x12141d,0xeab753],
  ['beat','MJ · Beat It',99,0xdd3429,0xcacdd4],
  ['royal','MJ · Remember the Time',145,0xe2a539,0x126e80],
  ['speed','MJ · Speed Demon',115,0x214487,0xffdb37],
  ['jam','MJ · Jam',85,0x191b25,0xef502b],
  ['light','MJ · Black or White',95,0xfff9eb,0x171820]
].map(([key,title,price,base,trim])=>({id:'mj-'+key,title,slot:'outfit',price,base,trim,stage:true}));
const seaLooks=[
  ['jade','Jademyrsky',90,0x126450,0x90e5b3],
  ['sun','Aurinkoseppä',75,0xe3a531,0x284862],
  ['ember','Tulipurje',85,0xbd2935,0xffcf77],
  ['tide','Vuorovesikapteeni',135,0x184758,0xffcb65],
  ['coral','Koralliluotsi',85,0xb34163,0xffdfae],
  ['wind','Tuulipurje',75,0x167e8e,0xfff0cc],
  ['night','Yökompassi',125,0x423268,0x8befdf],
  ['reef','Riuttavahti',95,0xb85424,0x1e3547]
].map(([key,title,price,base,trim])=>({id:'sea-'+key,title,slot:'outfit',price,base,trim,sea:true,stage:true}));
stageLooks.unshift({id:'infinity',title:'∞ Infinity',slot:'outfit',price:99999,base:0x100f27,trim:0xffc457,stage:true});
const hallSuits=[
 ['pulse','Neonkuski',0x12162c,0x39ffe2],
 ['royal','Kultavahti',0x301557,0xffcb50],
 ['frost','Jääpilotti',0xd6f4ff,0x168afa],
 ['ember','Liekkiralli',0x861527,0xff9020],
 ['jungle','Viidakkovahti',0x103831,0xa6ff45],
 ['star','Tähtidisko',0x462280,0xff62be]
].map(([key,title,base,trim],i)=>({id:'hall-'+key,title,base,trim,stage:true,hall:i+1,slot:'outfit',price:0}));
stageLooks.push(...seaLooks,...hallSuits);
const capeRack=[
 ['star','Tähtiyö','★',35,0x243b8d,0xffdc71,.94],
 ['fire','Tulilintu','♨',55,0xb41d26,0xffb13b,1.04],
 ['leaf','Metsänvartija','♣',40,0x0c643e,0xb2f19b,.86],
 ['frost','Jääkuningas','❄',95,0x19699a,0xcfffff,1.16],
 ['bolt','Salama','ϟ',65,0x38354b,0xffdf37,.78],
 ['moon','Kuutamo','☾',80,0x563380,0xeabaff,1.12],
 ['heart','Sydän','♥',45,0xce4278,0xffd5ec,.89],
 ['anchor','Merikapteeni','⚓',85,0x143763,0x83efff,1.02],
 ['dragon','Lohikäärme','龍',180,0x962036,0xffcc54,1.14],
 ['ace','Pataässä','♠',125,0x191725,0xd4e3fa,1],
 ['gem','Timantti','♦',460,0x057074,0x80fff7,1.13],
 ['royal','Keisari','♛',1200,0x48216a,0xffc857,1.2]
].map(([key,title,mark,price,base,trim,length])=>({id:'cape-'+key,title,mark,price,base,trim,length,slot:'cape'}));
for(const h of stormRules.heroes)stageLooks.push({...h,title:h.name+' · Supersankari',slot:'outfit',stage:true,price:6667});
clothingRack.push(...stageLooks,...capeRack);
function clothingShop(fields,draft,draw,faceBack){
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
  const search=ui(fields,'input');
  search.type='search';
  search.placeholder='Hae asua tai teemaa';
  search.setAttribute('aria-label','Hae asua tai teemaa');
  search.style.cssText='width:100%;padding:7px;box-sizing:border-box';
  fields.insertBefore(search,list);
  search.oninput=()=>{
    const query=search.value.trim().toLowerCase();
    for(const b of list.children)b.hidden=!!b.dataset.wear&&!b.dataset.search.includes(query);
    list.scrollTop=0;
  };
  const buy=btn(fields,'',purchase,false,'positive');
  buy.id='wear-buy';
  const status=ui(fields,'p');
  status.setAttribute('role','status');
  btn(fields,'Valmis',()=>resume());
  let slot='jacket', selected;
  for(const [key,label] of Object.entries({jacket:'Yläosat',pants:'Housut',shoes:'Kengät',hat:'Päähineet',outfit:'Asut',cape:'Viitat'})){
    const tab=btn(tabs,label,()=>{if(slot!==key)faceBack(key==='cape');slot=key;list.scrollTop=0;refresh()});
    tab.dataset.slot=key;
  }
  function underSuit(){
    return !!book.look.worn.outfit&&(['jacket','pants','shoes'].includes(slot)||(slot==='hat'&&book.look.worn.outfit!=='gala'));
  }
  function refresh(message=''){
    title.textContent='Vaatekauppa · '+player.money+' €';
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.slot===slot));
    search.hidden=slot!=='outfit';search.value='';
    list.replaceChildren();
    const items=clothingRack.filter(x=>x.slot===slot&&(!x.hall||book.clothes.includes(x.id)));
    if(slot==='outfit')items.sort((a,b)=>Number(!!b.perk)-Number(!!a.perk)||Number(!!b.stage)-Number(!!a.stage));
    items.unshift({id:'',title:slot==='cape'?(book.look.worn.outfit==='infinity'?'Infinity-puvun oma viitta':stormRules.hero(book.look.worn.outfit)?'Sankarin oma viitta':'Ei viittaa'):'Oma perusasu',price:0});
    const current=book.look.worn[slot]||'';
    for(const x of items){
      const owned=!x.id||book.clothes.includes(x.id);
      const b=btn(list,x.title+' · '+(current===x.id&&!underSuit()?'Päällä':owned?'Omistat':x.price+' €'),()=>preview(x));
      b.dataset.wear=x.id;
      b.dataset.search=(x.title+' '+(x.perk?'supersankariasu sankari '+x.perk:x.id==='infinity'?'vip timantti kulta luksus':x.sea?'one piece onepiece merirosvo meri seikkailu':x.stage?'Michael Jackson Mikael Jacson lava':x.group||'Juhla')).toLowerCase();
      b.style.cssText='width:100%;margin:5px 0;text-align:left';
      if(x.id==='infinity')b.style.cssText+=';background:linear-gradient(110deg,#301a50,#102946);border:1px solid #e8bb64;color:#ffe4a0';
      if(x.id){
        const swatch=document.createElement('span');
        const hex=n=>'#'+n.toString(16).padStart(6,'0');
        swatch.style.cssText='display:inline-block;width:28px;height:14px;border:1px solid #ffffff66;border-radius:4px;margin-right:10px;background:linear-gradient(115deg,'+hex(x.base)+' 60%,'+hex(x.trim)+' 60%)';
        b.prepend(swatch);
      }
    }
    if(underSuit()){
      draft.worn={...book.look.worn};
      draft.dyes={...book.look.dyes};
      colors.style.display='none';
      summary.textContent='Valitse vaate vaihtaaksesi asun pois.';
      buy.disabled=true;
      buy.textContent='Koko asu päällä';
      draw();
    }else preview(items.find(x=>x.id===current));
    status.textContent=message;
  }
  function preview(x){
    selected=x;
    draft.worn={...book.look.worn,[slot]:x.id};
    if(underSuit())delete draft.worn.outfit;
    for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.wear===x.id));
    draft.dyes={...book.look.dyes};
    updateOffer(x);
  }
  function updateOffer(x){
    colors.style.display=x.id?'flex':'none';
    const color=draft.dyes[x.id]??x.base;
    if(x.id)picker.value='#'+color.toString(16).padStart(6,'0');
    const on=!underSuit()&&(book.look.worn[slot]||'')===x.id;
    const wearing=on&&color===(book.look.dyes[x.id]??x.base);
    const cost=book.clothes.includes(x.id)?0:x.price;
    summary.textContent=wearing?'Valitse vaate sovitettavaksi.': 'Sovituksessa · '+x.title;
    if(x.perk)summary.textContent=x.name+' · '+x.perk+' · Shift + Q';
    if(x.id==='infinity')summary.textContent='∞ Infinity · 99 999 € · Liikkuminen ja hyppykorkeus +50 % · Myös ajoneuvot';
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
    if(stormRules.hero(draft.worn.outfit)&&!stormRules.hero(book.look.worn.outfit)){
      book.look.personal={...book.look.worn};
      delete draft.worn.cape;
    }
    if(stormRules.hero(draft.worn.outfit))book.look.lastHero=draft.worn.outfit;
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
    suitPrints:Object.fromEntries(owned.filter(id=>validPrint(src?.suitPrints?.[id])).map(id=>[id,src.suitPrints[id]])),
    personal:src?.personal?Object.fromEntries(clothingRack.filter(x=>owned.includes(x.id)&&!x.perk&&src.personal[x.slot]===x.id).map(x=>[x.slot,x.id])):undefined,
    lastHero:owned.includes(src?.lastHero)&&stormRules.hero(src.lastHero)?src.lastHero:undefined,
    worn,print:validPrint(src?.print)?src.print:null,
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
    const source=g.index.array;
    let original=source.slice();
    if(rig===player&&name==='head'){
      const retained=[];
      for(let j=0;j<source.length;j+=3){
        const i=source[j],tag=Math.round(c.getX(i)*1000);
        const ear=tag===323||tag===515&&abs(pos.getX(i))>.086&&pos.getY(i)<.012&&pos.getY(i)>-.052&&abs(pos.getZ(i))<.029;
        if(ear||hidden.has(i)||tag===61||tag===36&&pos.getZ(i)>-.08)
          retained.push(source[j],source[j+1],source[j+2]);
      }
      original=new source.constructor(retained);
    }
    const clipped = [];
    if (hidden.size)
      for (let i = 0; i < original.length; i += 3) {
        if (!hidden.has(original[i]) && !hidden.has(original[i + 1]) && !hidden.has(original[i + 2]))
          clipped.push(original[i], original[i + 1], original[i + 2]);
      }
    if(rig===player){
      const cloth=new T.BufferAttribute(new Float32Array(pos.count),1);
      for(const [i,part] of mask){
        if(!['jacket','pants','hat','bag','shoes'].includes(part))continue;
        cloth.setX(i,1);
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        if(part==='jacket'||part==='pants'){
          const sleeve=name.endsWith('Elbow')||name.endsWith('Arm');
          const folds=.024*sin(y*92+z*28+x*18)+.017*sin(y*147-x*47+z*33);
          const amount=folds*(sleeve?.75:name==='chest'?.52:1);
          const cuff=name.endsWith('Elbow')?clamp((y+.095)*10,0,1):0;
          pos.setXYZ(i,x*(1+amount+.09*cuff),y+.009*cuff,z*(1+amount+.09*cuff));
        }
      }
      g.setAttribute('weave',cloth);
      o.material=playerTextile(o.material);
      if(name==='head')o.scale.set(.91,.97,.96);
      if(name==='chest')o.scale.set(1.025,1,1.025);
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
function equipCape(rig,style,look){
  const hero=stormRules.hero(look.worn?.outfit);
  const item=capeRack.find(x=>x.id===look.worn?.cape)||
    (hero?{id:hero.id+'-cape',mark:hero.mark,base:hero.cape,trim:hero.trim,length:1.13}:null);
  const infinity=look.worn?.outfit==='infinity';
  style.capeActive=!rig.seated&&!!(item||infinity);
  if(style.cape)style.cape.visible=style.capeActive;
  if(!style.capeActive)return false;
  const color=item&&(look.dyes?.[item.id]??item.base);
  const key=item?item.id+'-'+color:'infinity';
  if(style.cape?.name===key)return true;
  const ctx=style.capeCtx??=canvas(512,1024);
  if(item){
    const hex=n=>'#'+n.toString(16).padStart(6,'0');
    const silk=ctx.createLinearGradient(0,0,0,1024);
    silk.addColorStop(0,hex(color));silk.addColorStop(1,'#0b0c21');
    ctx.fillStyle=silk;ctx.fillRect(0,0,512,1024);
    ctx.strokeStyle=hex(item.trim);ctx.lineWidth=17;ctx.strokeRect(10,10,492,1004);
    ctx.lineWidth=4;ctx.strokeRect(31,31,450,962);
    ctx.fillStyle=hex(item.trim);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='300px "Segoe UI Symbol"';
    ctx.fillText(item.mark,256,387,368);
    for(let i=-2;i<=2;i++){
      const x=256+i*84,y=790-abs(i)*60;
      ctx.beginPath();ctx.moveTo(x,y-50);ctx.lineTo(x+21,y);ctx.lineTo(x,y+50);ctx.lineTo(x-21,y);ctx.fill();
    }
    ctx.lineWidth=12;
    for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(256+s*208,832);ctx.lineTo(256,966);ctx.stroke();
    }
  }else{
  const silk=ctx.createLinearGradient(0,0,0,1024);
  silk.addColorStop(0,'#100f27');silk.addColorStop(.58,'#291950');silk.addColorStop(1,'#482185');
  ctx.fillStyle=silk;ctx.fillRect(0,0,512,1024);
  ctx.strokeStyle='#ffbd45';ctx.lineWidth=19;ctx.strokeRect(9,9,494,1006);
  ctx.strokeStyle='#50fff5';ctx.lineWidth=5;ctx.strokeRect(29,29,454,966);
  ctx.beginPath();
  for(let i=0;i<=120;i++){
    const a=TAU*i/120;
    ctx.lineTo(256+164*sin(a),356+59*sin(2*a));
  }
  ctx.strokeStyle='#ffbf4c';ctx.lineWidth=38;ctx.stroke();
  ctx.strokeStyle='#39fffc';ctx.lineWidth=17;ctx.stroke();
  for(const [x,y,r] of [[256,356,29],[256,694,37],[180,754,18],[332,754,18],[256,837,13]]){
    ctx.beginPath();ctx.moveTo(x,y-r*1.6);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r*1.6);ctx.lineTo(x-r,y);ctx.closePath();
    ctx.fillStyle='#b9ffff';ctx.fill();ctx.strokeStyle='#ffbc42';ctx.lineWidth=6;ctx.stroke();
  }
  }
  if(!style.cape){
  const geo=new T.PlaneGeometry(1,1,24,32);
  const cape=mesh(geo,new T.MeshPhongMaterial({map:texture(ctx),side:T.DoubleSide,shininess:13,specular:0x242036}),rig.parts.chest,false);
  style.cape=cape;
  }
  style.cape.name=key;
  style.cape.userData.length=item?.length??1.15;
  style.cape.material.map.needsUpdate=true;
  waveCape(style.cape,0,0,0);
  return true;
}
// The cloth stays in shoulder space, so reversing a quick change never spawns a second cape.
function castCape(rig,returning){
  const style=rig.style,cape=style?.cape;
  if(!cape)return;
  const from=style.cast?.distance??(returning?1:0);
  style.cast={distance:from,from,to:returning?0:1,start:clock};
  updateCastCape(style);
}
function updateCastCape(style){
  const cape=style.cape,a=style.cast;
  const t=clamp((clock-a.start)/max(.18,1.34*abs(a.to-a.from)),0,1);
  const u=a.distance=mix(a.from,a.to,t*t*(3-2*t));
  const arc=sin(PI*u);
  cape.visible=true;
  cape.position.set(1.48*arc+.54*u,.42*arc+3.1*u*u,.88*arc-1.6*u*u);
  cape.rotation.set(-.62*arc,.5*arc+u*PI,.8*arc-.47*u);
  cape.scale.setScalar(1-.94*u**5);
  cape.material.transparent=true;
  cape.material.opacity=1-clamp((u-.71)/.29,0,1);
  waveCape(cape,clock,5*arc,0);
  if(t>=1){
    style.cast=null;
    cape.visible=style.capeActive;
    cape.position.set(0,0,0);cape.rotation.set(0,0,0);cape.scale.setScalar(1);
    cape.material.opacity=1;cape.material.transparent=false;
  }
}
function waveCape(cape,time,speed,jump,flight){
  const geo=cape.geometry,pos=geo.attributes.position,uv=geo.attributes.uv;
  const wind=flight?.tilt??clamp(speed/6+jump*.45,0,1);
  const flow=flight?flight.phase*2.7:5*time;
  for(let i=0;i<pos.count;i++){
    const t=1-uv.getY(i),u=uv.getX(i)*2-1;
    const ripple=sin(flow-8*t+u*2);
    const x=u*(.176+.19*t)+t*t*(.022+.046*wind)*sin(time*3-t*4);
    const y=.43-t*(cape.userData.length-.23*wind)+t*t*(.054*abs(u)+.027*ripple);
    const z=.134-.054*u*u+.135*min(1,t*5)+t*(.09+.59*wind)
      +(.013+.025*t)*cos(10*u+t*2)+t*t*(.025+.055*wind)*ripple;
    if(flight){
      const tail=t*t;
      pos.setXYZ(i,x+tail*.22*flight.bank,y-.21*t*wind,
       z-.55*t*wind+tail*(.052*ripple+.07*u*flight.bank));
    }else pos.setXYZ(i,x,y,z);
  }
  pos.needsUpdate=true;geo.computeVertexNormals();
}
function fitGarments(rig,style,look){
  const models=style.garments??={};
  for(const item of clothingRack){
    const id=item.id;
    if(item.group||item.slot==='cape')continue;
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
    if(item.hall){
      const neon=new T.MeshBasicMaterial({color:col(item.trim)});
      torso(.221,.426);torso(.065,.04,edge);torso(.432,.035,neon);
      for(const s of [-1,1]){
        const side=s<0?'l':'r';
        puff(side+'Arm',0,.005,0,.101,.084,.111,item.hall%2?edge:cloth);
        band(side+'Elbow',0,-.21,0,.068,.05,.077,neon);
        band(side+'Knee',0,-.31,0,.084,.041,.093,edge);
        box(side+'Leg',s*.088,-.246,0,.014,.28,.035,neon);
        box(side+'Foot',0,-.036,-.07,.143,.024,.242,neon);
        for(const z of [-1,1]){
          const line=box('chest',s*.073,.27,z*.178,.027,.206,.025,neon);
          line.rotation.z=s*[.42,.8,0,-.54,-.22,.65][item.hall-1];
          if(item.hall%2===0)part('chest',new T.OctahedronGeometry(1),0,.28,z*.184,.051,.07,.032,edge);
        }
        if(item.hall===3||item.hall===6)puff('head',s*.116,.012,0,.032,.069,.061,neon);
      }
      if(item.hall===1||item.hall===3)box('head',0,.018,-.113,.202,.045,.045,neon);
      if(item.hall===2)band('head',0,.095,0,.13,.048,.14,edge);
      continue;
    }
    if(item.perk){
      const armor=new T.MeshPhongMaterial({color:0x111931,shininess:48});
      const light=new T.MeshBasicMaterial({color:item.light});
      torso(.227,.43);torso(.058,.055,edge);torso(.43,.029,edge);
      box('chest',0,.058,-.166,.104,.067,.028,armor);
      part('chest',new T.OctahedronGeometry(1),0,.058,-.189,.031,.029,.015,light);
      const bolt=new T.Shape();
      bolt.moveTo(.076,.124);bolt.lineTo(-.019,.124);bolt.lineTo(-.084,-.014);
      bolt.lineTo(-.012,-.014);bolt.lineTo(-.054,-.136);bolt.lineTo(.089,.026);
      bolt.lineTo(.015,.026);bolt.closePath();
      puff('chest',0,.277,-.15,.135,.149,.046,armor);
      if(id==='koko'){
        box('chest',0,.277,-.204,.023,.174,.017,light);
        for(const s of [-1,1])for(const d of [-1,1])
          box('chest',d*.032,.277+s*.077,-.206,.023,.093,.017,edge).rotation.z=d*s*.78;
      }else if(id==='kuura'){
        for(let i=0;i<3;i++)box('chest',0,.277,-.205,.019,.221,.012,edge).rotation.z=i*PI/3;
        part('chest',new T.OctahedronGeometry(1),0,.277,-.21,.049,.062,.032,light);
      }else if(id==='loimu'){
        puff('chest',0,.277,-.2,.063,.063,.02,light);
        for(let i=0;i<10;i++)box('chest',.09*sin(i*TAU/10),.277+.09*cos(i*TAU/10),-.204,.014,.042,.014,edge).rotation.z=-i*TAU/10;
      }else if(id==='haive'){
        part('chest',new T.TorusGeometry(.081,.019,8,32,4.4),0,.277,-.205,1,1,1,edge).rotation.z=.94;
        puff('head',0,.047,.045,.155,.16,.141,cloth);
      }else part('chest',new T.ExtrudeGeometry(bolt,{depth:.012,bevelSize:.003,bevelThickness:.003,bevelSegments:1}),0,.277,-.205,1,1,1,edge);
      band('head',0,.014,0,.127,.065,.143,armor);
      for(const s of [-1,1]){
        const side=s<0?'l':'r';
        if(id==='koko'){
          puff(side+'Arm',0,.023,0,.127,.097,.128,edge);
          puff(side+'Knee',0,-.045,-.081,.068,.084,.032,edge);
        }
        if(id==='kuura')for(let i=0;i<3;i++)part(side+'Arm',new T.OctahedronGeometry(1),s*(.035+i*.025),.067,0,.033,.135-i*.022,.06,edge).rotation.z=-s*(.16+i*.3);
        if(id==='loimu')for(let i=0;i<3;i++)band(side+'Elbow',0,-.17-i*.032,0,.072,.012,.082,light);
        if(id==='haive')box('head',s*.092,.042,-.09,.125,.024,.036,edge).rotation.z=s*.52;
        puff('head',s*.052,.014,-.132,.051,.019,.016,light).rotation.z=s*.18;
        puff(side+'Arm',0,.008,0,.104,.09,.114,armor);
        band(side+'Arm',0,-.045,0,.101,.023,.106,edge);
        band(side+'Elbow',0,-.205,0,.07,.159,.079,armor);
        for(const y of [-.137,-.268])band(side+'Elbow',0,y,0,.073,.021,.081,edge);
        band(side+'Knee',0,-.24,0,.084,.28,.092,armor);
        band(side+'Knee',0,-.117,0,.087,.032,.096,edge);
        box(side+'Foot',0,-.036,-.07,.143,.019,.242,edge);
      }
      continue;
    }
    if(id==='infinity'){

      const gold=new T.MeshPhongMaterial({color:col(0xf4ac29),specular:0xffedb5,shininess:65});
      const ice=new T.MeshPhongMaterial({color:col(0x71daff),emissive:col(0x1965b8),flatShading:true,shininess:55});
      const aqua=new T.MeshBasicMaterial({color:0x39fffc}),violet=new T.MeshBasicMaterial({color:0xc074ff});
      const gem=(joint,x,y,z,r)=>part(joint,new T.OctahedronGeometry(1),x,y,z,r,r*1.35,r*.7,ice);
      torso(.221,.426);
      torso(.05,.052,gold);
      torso(.435,.034,gold);
      band('chest',0,.46,0,.138,.049,.12);
      for(const z of (rig.seated?[-1,1]:[-1])){
        const curve=[];
        for(let i=0;i<64;i++){
          const a=i*TAU/64,x=.133*sin(a);
          curve.push(V(x,.262+.059*sin(2*a),z*(.202-.026*sin(a)**2)));
        }
        const path=new T.CatmullRomCurve3(curve,true);
        part('chest',new T.TubeGeometry(path,64,.014,7,true),0,0,0,1,1,1,gold);
        part('chest',new T.TubeGeometry(path,64,.008,6,true),0,0,z*.012,1,1,1,z<0?aqua:violet);
        gem('chest',0,.261,z*.218,.028);
        gem('chest',0,.058,z*.173,.033);
      }
      for(const s of [-1,1]){
        const side=s<0?'l':'r',neon=s<0?aqua:violet;
        puff(side+'Arm',0,.005,0,.099,.085,.109,gold);
        gem(side+'Arm',0,.038,-.094,.035);
        for(const [joint,y,r] of [['Arm',-.095,.081],['Elbow',-.21,.069],['Leg',-.12,.095],['Knee',-.31,.082]]){
          band(side+joint,0,y,0,r,.051,r+.008,gold);
          band(side+joint,0,y,0,r+.003,.017,r+.011,neon);
        }
        band(side+'Leg',0,-.2,0,.091,.437,.098);
        band(side+'Knee',0,-.183,0,.077,.4,.09);
        gem(side+'Knee',0,-.052,-.093,.045);
        box(side+'Leg',s*.088,-.246,0,.012,.279,.037,neon);
        puff(side+'Foot',0,-.005,-.073,.074,.065,.146);
        box(side+'Foot',0,-.042,-.067,.135,.021,.236,gold);
        box(side+'Foot',0,-.031,-.073,.138,.012,.24,neon);
      }
      band('head',0,.076,0,.124,.038,.139,gold);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        part('head',new T.ConeGeometry(.032,j%2 ? .067:.093,5),.107*sin(a),.12,-.12*cos(a),1,1,1,gold);
        gem('head',.123*sin(a),.08,-.14*cos(a),.019);
      }
      continue;
    }
    if(item.sea){
      const captain=id==='sea-tide',night=id==='sea-night',wind=id==='sea-wind',reef=id==='sea-reef';
      const hide=new T.MeshPhongMaterial({color:col(0x392631)});
      const brass=new T.MeshPhongMaterial({color:col(0xffc654)});
      const linen=new T.MeshLambertMaterial({color:col(0xffebc8)});
      const sash=new T.MeshLambertMaterial({color:col(0x922438)});
      const leather=new T.MeshPhongMaterial({color:col(0x321f19),shininess:12,side:T.DoubleSide});
      // Sew successive elliptical rings into a tapered garment with an open front.
      function drape(joint,rows,mat,hat=false){
        const verts=[],faces=[],n=48;
        rows.forEach(([y,w,d,gap],j)=>{
          for(let i=0;i<=n;i++){
            const angle=PI+gap+(TAU-2*gap)*i/n;
            const fold=hat?cos(3*angle):sin(13*angle)*.035;
            const k=verts.length/3;
            verts.push(w*sin(angle)*(1+fold*(hat ? .1:1)),y+(hat?fold*.039*(j?1:.1):-.032*cos(angle)),d*cos(angle)*(1+fold*(hat ? .1:1)));
            if(i&&j)faces.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
          }
        });
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
        geo.setIndex(faces);geo.computeVertexNormals();
        part(joint,geo,0,0,0,1,1,1,mat);
      }
      if(['sea-jade','sea-sun','sea-ember'].includes(id)){
        const jade=id==='sea-jade',sun=id==='sea-sun';
        torso(.212,.416);
        puff('head',0,.087,0,.129,.103,.139);
        band('head',0,.049,0,.134,.043,.144,jade?hide:edge);
        band('hips',0,.054,0,.205,.077,.176,leather);
        box('hips',0,.054,-.179,.071,.044,.014,brass);
        if(jade){
          drape('hips',[[.006,.201,.166,.22],[-.17,.23,.192,.44],[-.36,.259,.22,.85]],cloth);
          drape('hips',[[-.342,.261,.223,.82],[-.363,.262,.225,.85]],edge);
          box('chest',0,.259,-.166,.053,.465,.023,edge).rotation.z=-.49;
          band('chest',0,.444,0,.152,.091,.149,hide);
          box('head',0,.056,-.149,.035,.035,.012,brass).rotation.z=.785;
        }else if(sun){
          box('chest',0,.178,-.162,.258,.233,.025,edge);
          box('chest',0,.18,-.182,.147,.106,.022,leather);
          box('chest',0,.217,-.197,.157,.028,.012,brass);
          for(const s of [-1,1]){
            puff('head',s*.06,.094,-.126,.057,.055,.026,brass);
            puff('head',s*.06,.094,-.144,.043,.042,.016,edge);
            box('chest',s*.105,.352,-.143,.045,.217,.039,leather);
          }
        }else{
          band('head',0,.036,0,.183,.017,.19,hide);
          puff('head',.137,.152,.02,.031,.104,.024,edge).rotation.z=-.54;
          band('chest',0,.448,0,.176,.088,.161,linen);
          box('chest',.057,.323,-.174,.079,.256,.024,linen).rotation.z=.43;
          for(let j=0;j<4;j++)puff('chest',-.093,.116+j*.075,-.15,.016,.016,.016,brass);
        }
        for(const limb of ['l','r']){
          band(limb+'Elbow',0,-.17,0,.068,.134,.075,leather);
          band(limb+'Elbow',0,-.217,0,.071,.021,.078,edge);
          band(limb+'Knee',0,-.299,0,.078,.256,.096,leather);
          band(limb+'Knee',0,-.183,0,.085,.044,.102,edge);
          puff(limb+'Foot',0,-.006,-.074,.078,.068,.151,leather);
          if(!sun)puff(limb+'Arm',0,.033,0,.096,.048,.105,jade?hide:brass);
          else box(limb+'Leg',0,-.254,-.088,.12,.128,.04,edge);
        }
        continue;
      }
      band('hips',0,.113,0,.217,.074,.189,sash);
      if(captain||night){
        drape('chest',[[.018,.202,.167,.12],[.18,.19,.162,.13],[.37,.204,.177,.42],[.446,.184,.153,.65]],cloth);
        puff('chest',0,.328,-.139,.083,.15,.039,linen);
        for(let i=0;i<4;i++)puff('chest',0,.412-i*.047,-.183,.063-i*.008,.036,.027,linen);
      }else torso(.195,.441);
      band('hips',0,.061,0,.222,.067,.198,hide);
      box('hips',0,.061,-.202,.083,.055,.013,brass);
      if(captain||night){
        drape('hips',[[.091,.197,.167,.12],[-.09,.222,.187,.31],[-.305,.257,.206,.65]],cloth);
        drape('hips',[[-.294,.259,.209,.64],[-.309,.259,.209,.65]],brass);
        puff('head',0,.089,0,.135,.104,.147,leather);
        drape('head',[[.033,.125,.136,0],[.056,.232,.216,0],[.149,.199,.167,0]],leather,true);
        brass.side=T.DoubleSide;
        drape('head',[[.137,.206,.175,0],[.154,.203,.171,0]],brass,true);
        for(let i=0;i<9;i++){
          const t=i/8;
          puff('head',.141+t*.111,.124+.138*t,.034+t*.085,.011+.022*sin(PI*t),.048,.013,linen).rotation.z=-.42;
        }
        for(const s of [-1,1]){
          box('chest',s*.084,.31,-.167,.052,.28,.022,cloth).rotation.z=-s*.48;
          box('chest',s*.067,.31,-.182,.009,.28,.012,brass).rotation.z=-s*.48;
        }
        box('head',0,.105,-.14,.043,.043,.012,edge).rotation.z=.785;
      }else{
        puff('head',0,.082,0,.128,.096,.139);
        band('head',0,.05,0,.132,.048,.143,edge);
        puff('head',.127,.043,.055,.047,.044,.054,edge);
        box('head',.148,-.033,.097,.043,.18,.036,edge).rotation.z=.26;
      }
      if(wind)for(let i=0;i<5;i++)torso(.108+i*.063,.024,edge);
      if(reef||night)box('chest',0,.221,-.166,.072,.495,.026,edge).rotation.z=.68;
      if(id==='sea-coral'){
        band('chest',0,.437,0,.179,.077,.178,edge);
        box('chest',.066,.314,-.177,.066,.243,.023,edge).rotation.z=.39;
      }
      for(const s of [-1,1]){
        const limb=s<0?'l':'r';
        band(limb+'Elbow',0,-.19,0,.072,.101,.079,edge);
        band(limb+'Knee',0,-.309,0,.077,.242,.091,hide);
        part(limb+'Knee',new T.CylinderGeometry(.091,.077,.091,20),0,-.189,0,1,1,1.14,leather);
        band(limb+'Knee',0,-.232,0,.081,.013,.095,brass);
        puff(limb+'Foot',0,-.006,-.074,.078,.068,.151,leather);
        band(limb+'Elbow',0,-.219,0,.074,.013,.082,brass);
        if(captain)for(let j=0;j<7;j++)band(limb+'Arm',s*.077,.004,-.055+j*.018,.006,.071,.006,brass);
        if(captain||reef)puff(limb+'Arm',0,.039,0,.103,.057,.105,edge);
        if(captain||id==='sea-coral')for(let j=0;j<4;j++)puff('chest',s*.098,.099+j*.058,-.157,.016,.016,.016,brass);
      }
      if(night||reef){
        puff('chest',0,.206,-.193,.056,.056,.017,brass);
        box('chest',0,.206,-.211,.018,.077,.009,hide).rotation.z=-.42;
      }
      continue;
    }
    if(item.stage){
      const black=new T.MeshPhongMaterial({color:col(0x10111a),shininess:85});
      const pearl=new T.MeshPhongMaterial({color:col(0xfafaff),shininess:105});
      const white=id==='mj-ivory',moon=id==='mj-moon';
      torso(.196,.46);
      if(white||moon){
        band('head',0,.1,0,.123,.14,.133);
        band('head',0,.036,0,.189,.013,.201);
        band('head',0,.063,0,.127,.03,.137,white?black:edge);
        box('chest',0,.238,-.166,.139,.387,.019,edge);
        if(white)box('chest',0,.301,-.18,.029,.266,.012,pearl).rotation.z=.095;
        band('rArm',0,-.116,0,.079,.065,.09,white?edge:pearl);
      }
      band('hips',0,.053,0,.197,.047,.169,black);
      box('hips',0,.053,-.173,.073,.042,.012,edge);
      for(const s of [-1,1]){
        const limb=s<0?'l':'r';
        band(limb+'Knee',0,-.363,0,.062,.107,.079,white?edge:pearl);
        puff(limb+'Foot',0,-.006,-.076,.071,.061,.14,white?cloth:black);
        if(moon||white){
          box('chest',s*.082,.285,-.177,.047,.353,.018).rotation.z=-s*.18;
          if(moon)for(let j=0;j<12;j++)puff('chest',s*(.092+.021*(j%2)),.07+j*.029,-.15,.005,.005,.006,pearl);
        }
        if(id==='mj-beat'){
          for(let j=0;j<3;j++){
            box('chest',s*.105,.278+j*.044,-.15,.095,.013,.024,edge).rotation.z=s*.31;
            band(limb+'Arm',0,-.079-j*.036,0,.079,.014,.086,black);
          }
          box('chest',s*.081,.112,-.16,.11,.015,.017,edge).rotation.z=s*.55;
          band(limb+'Elbow',0,-.22,0,.06,.045,.066,black);
        }
        if(id==='mj-royal'){
          for(let j=0;j<3;j++)box('chest',s*.084,.264+j*.055,-.166,.218,.026,.02,edge).rotation.z=s*.61;
          puff(limb+'Arm',0,.036,0,.109,.062,.105);
          band(limb+'Elbow',0,-.162,0,.068,.142,.074,edge);
          for(const y of [-.22,-.1])band(limb+'Elbow',0,y,0,.072,.022,.079);
          box(limb+'Leg',s*.046,-.186,-.073,.024,.338,.031);
        }
        if(id==='mj-speed'){
          for(const joint of ['Arm','Elbow'])box(limb+joint,s*(joint==='Arm' ? .074 : .061),-.113,0,.016,.287,.049,edge);
          for(let j=0;j<4;j++)for(let k=0;k<2;k++)
            box('chest',s*(.022+j*.037),.281+k*.038,-.163,.037,.038,.019,(j+k)%2?black:pearl);
          band(limb+'Elbow',0,-.215,0,.061,.041,.067,edge);
        }
        if(id==='mj-jam'){
          for(const joint of ['Arm','Knee'])for(const y of [-.155,-.203])
            band(limb+joint,0,y,0,.079,.025,.089,edge);
          box('chest',s*.058,.267,-.166,.025,.157,.021,pearl).rotation.z=-.22;
          box('chest',s*.058-.039,.334,-.166,.065,.023,.021,pearl).rotation.z=.34;
          box(limb+'Leg',s*.048,-.18,-.072,.027,.335,.034,edge);
        }
        if(id==='mj-light'){
          box('chest',s*.065,.239,-.176,.062,.414,.022).rotation.z=-s*.136;
          box('chest',s*.074,.401,-.19,.069,.113,.019).rotation.z=-s*.59;
          band(limb+'Elbow',0,-.19,0,.07,.084,.076);
        }
        if(id==='mj-red'){
          for(const z of [-1,1])box('chest',s*.083,.307,z*.161,.053,.337,.029,edge).rotation.z=-s*.53;
          band(limb+'Arm',0,-.152,0,.078,.073,.087,edge);
          band(limb+'Elbow',0,-.22,0,.062,.05,.066,edge);
        }
        if(id==='mj-leather'){
          for(let j=0;j<3;j++){
            band(limb+'Leg',0,-.16-j*.065,0,.092,.023,.099,black);
            box(limb+'Leg',s*.036,-.16-j*.065,-.094,.045,.02,.014,edge);
            band(limb+'Elbow',0,-.095-j*.065,0,.065,.016,.069,edge);
          }
          box('chest',s*.083,.29,-.159,.016,.187,.016,edge).rotation.z=-s*.53;
        }
        if(id==='mj-gold'){
          puff(limb+'Arm',0,.051,0,.099,.033,.098,edge);
          for(let j=0;j<4;j++)band(limb+'Elbow',0,-.125-j*.032,0,.066,.015,.069,edge);
          for(let j=0;j<6;j++)puff('chest',s*.118,.117+j*.053,-.149,.014,.014,.014,edge);
        }
      }
      if(id==='mj-light')box('chest',0,.235,-.165,.129,.406,.014,black);
      if(id==='mj-jam'){torso(.024,.037,edge);band('head',0,.044,0,.122,.039,.135,edge);}
      if(id==='mj-speed')torso(.175,.056,edge);
      if(id==='mj-royal')puff('chest',0,.277,-.187,.033,.049,.016,pearl);
      if(id==='mj-beat')box('chest',0,.214,-.169,.015,.421,.015,edge);
      if(id==='mj-gold')for(let j=0;j<6;j++)box('chest',0,.117+j*.053,-.166,.229,.013,.014,edge);
      if(moon||id==='mj-gold'){
        puff('rElbow',0,-.329,0,.061,.093,.069,pearl);
        band('rElbow',0,-.253,0,.062,.034,.064,pearl);
      }
      continue;
    }
    if(id==='gala'){
      const satin=new T.MeshPhongMaterial({color:col(0x101524),shininess:85});
      const silk=new T.MeshPhongMaterial({color:col(0x9c1531),shininess:45});
      const gold=new T.MeshPhongMaterial({color:col(0xe4b765)});
      torso(.16,.42);
      part('chest',new T.CylinderGeometry(.1,.002,.269,3),0,.333,-.169,1,1,.21,edge);
      for(const s of [-1,1]){
        const side=s<0?'l':'r';
        box('chest',s*.066,.326,-.182,.048,.29,.017,satin).rotation.z=-s*.39;
        box('chest',s*.081,.415,-.186,.066,.059,.013,satin).rotation.z=s*.52;
        puff('chest',s*.038,.412,-.209,.033,.026,.014,silk).rotation.z=s*.19;
        band(side+'Elbow',0,-.238,0,.056,.03,.063,edge);
        band(side+'Leg',0,-.199,0,.091,.459,.101);
        band(side+'Knee',0,-.188,0,.078,.405,.094);
        puff(side+'Foot',0,-.006,-.076,.071,.061,.14,satin);
        for(let i=0;i<3;i++)box(side+'Foot',0,.055-i*.008,-.064-i*.021,.079,.008,.01,satin);
      }
      puff('chest',0,.414,-.222,.017,.021,.014,silk);
      box('chest',.116,.295,-.143,.071,.031,.02,edge).rotation.z=.15;
      for(let j=0;j<2;j++)puff('chest',0,.167-j*.077,-.165,.011,.011,.009,gold);
      continue;
    }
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
  shirtPrint(rig,look);
  const hasCape=equipCape(rig,style,look);
  if(hasCape)look={...look,pack:false};
  const set=outfits.get(look.worn?.outfit);
  if(set){
    const id=look.worn.outfit;
    const top=clothingRack.find(x=>x.id===id);
    look={...look,pack:false,worn:set,dyes:{[set.jacket]:look.dyes?.[id]??top.base}};
  }
  const stage=stageLooks.find(x=>x.id===look.worn?.outfit);
  if(stage)look={...look,pack:false,cut:look.cut==='cap'?'short':look.cut,worn:{outfit:stage.id,hat:stage.id==='infinity'||stage.sea||['mj-moon','mj-ivory'].includes(stage.id)?'stage':null}};
  const gala=look.worn?.outfit==='gala';
  if(gala)look={...look,pack:false,cut:look.cut==='cap'?'short':look.cut,worn:{outfit:'gala',hat:look.worn.hat}};
  fitGarments(rig,style,look);
  const palette = { ...look, jacket };
  for (const k in looks) palette[k] = validPaint(palette[k]) ? col(palette[k]) : null;
  const trims={};
  for(const x of clothingRack)if(look.worn?.[x.slot]===x.id){
    palette[x.slot]=col(look.dyes?.[x.id]??x.base);
    if(!style.garments[x.id])trims[x.slot]=col(x.trim);
  }
  if(stage){
    palette.jacket=palette.outfit;
    palette.pants=(stage.id==='infinity'||stage.perk)?palette.outfit:stage.sea?col(stage.id==='sea-wind'?0xc9a477:0x263344):['mj-red','mj-ivory'].includes(stage.id)?palette.outfit:col(0x151722);
    palette.shoes=stage.id==='mj-ivory'?palette.outfit:col(0x10111a);
  }
  if(gala){
    palette.jacket=palette.pants=palette.outfit;
    palette.shoes=col(0x101524);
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
  if(rig===player){
    const face=style.portrait??=portraitRig(rig);
    face.skin.color.copy(palette.skin||col(looks.skin[1]));
    face.hair.color.copy(palette.hair||col(looks.hair[1]));
  }
  style.hair.color.copy(palette.hair || col(looks.hair[1]));
  for (const [tag, items] of Object.entries(style.extras))
    for (const o of items)
      o.visible = tag === 'glasses' ? look.glasses : !look.worn?.hat && (tag === 'base' ? look.cut !== 'cap' : tag === look.cut);
}
function applyJacket() {
  if(book.look.worn.outfit!=='koko')player.sizeIndex=0;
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
  if(shop===true)return clothingShop(fields,draft,draw,back=>{angle=back ? .18:PI+.41;portrait=false;zoom.textContent='Kasvot'});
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
