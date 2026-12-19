// A dedicated corner grocery. It never replaces an owned house, a bank or a civic door.
destinations.market = { name: 'Lähikauppa', symbol: 'L', color: '#baff80' };
function placeMarket(saved) {
  const choices = doors
    .filter(
      (d) =>
        !d.civic &&
        !d.plan &&
        !d.atm &&
        !d.bank &&
        !ownsHome(d.b) &&
        inArea(d) &&
        !blocked(d.x, d.y, 0.5) &&
        !blocked(d.x + d.nx, d.y + d.ny, 0.46),
    )
    .sort((a, b) => dist(a, start) - dist(b, start) || a.b.id - b.b.id);
  const d =
    (saved?.market && !saved.shopId && choices.find((p) => p.b.id === saved.door)) ||
    choices.find((p) => dist(p, start) > 64 && p.b.id !== saved?.door) ||
    choices.find((p) => p.b.id !== saved?.door);
  if (!d) return;
  level.userData.market = d;
  d.market = d.b.market = true;
  const [x, y] = localPoint(d, 0, -0.52),
    h = height(x, y);
  const shade = mesh(new T.BoxGeometry(4.5, 0.84, 0.42), new T.MeshLambertMaterial({ color: col(0x14483c) }));
  shade.position.set(x, h + 3.1, -y);
  shade.rotation.y = PI - d.angle;
  civicPlacard(
    'Lähikauppa',
    0x116c51,
    level,
    x + d.nx * 0.224,
    h + 3.1,
    y + d.ny * 0.224,
    4.32,
    PI - d.angle,
  );
  const trim = [];
  for (let i = -5; i <= 5; i++) {
    const [u, v] = localPoint(d, i * 0.4, -0.17);
    trim.push([u, h + 2.67, -v, 0.401, 0.115, 1.66, -d.angle, i % 2 ? 0xf9cb65 : 0xf8f2de]);
  }
  stand(new T.BoxGeometry(), new T.MeshLambertMaterial({ color: 0xffffff }), trim);
}
function visitMarket(d) {
  if (
    room ||
    player.inCar ||
    player.wanted ||
    book.work ||
    player.robbing ||
    !d?.market ||
    d !== level.userData.market ||
    footBlocked(d.x, d.y)
  )
    return;
  stopMotion();
  Object.assign(player, { x: d.x, y: d.y, heading: d.angle + PI });
  cam.yaw = player.heading;
  cam.reach = null;
  cam.orbit = 0;
  guide = book.pin = null;
  paintNear(d.x, d.y);
  resume();
  saveGame();
  toast('Lähikauppa · F sisään');
}
function marketInside(box) {
  const pine = 0xbd8453,
    steel = room.shopId?parseInt(shopStyles[room.kind][0].slice(1),16):0x203f41,
    cream = 0xffe6bc;
  const sign = (text, x, h, y, w) => civicPlacard(text, 0x126649, roomScene, x, h, y, w);
  sign(room.shopId?room.name:'LÄHIKAUPPA', 0, 2.77, 4.4, 4.7);
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 9; j++)
      box(i - 4.5, -0.025, j - 4, 0.998, 0.05, 0.998, (i + j) % 2 ? 0xe7d9bf : 0xd9cdb7);
  const categories=[['LEIVÄT','KAHVI'],['LEIPÄ','JUOMAT'],['PAIDAT','HOUSUT'],['KUKAT','RUUKUT'],
    ['KIRJAT','LEHDET'],['RUOKA','JUOMAT'],['HIUKSET','HOITO'],['TERVEYS','HYVINVOINTI'],
    ['ÄÄNI','LAITTEET'],['KOTI','SISUSTUS'],['KELLOT','KORUT'],['VARUSTEET','HUOLTO']];
  const colors = [0xf1ad25, 0xd94743, 0x247762, 0xffe9ad, 0x4b89bc, 0xc55833, 0xe393b4, 0x9aac47];
  // Batch cartons, labels, tins and shelf lips so the shelves stay inexpensive.
  const goods = [];
  const add = (x, h, y, w, l, d, tint) => goods.push([x, h, -y, w, l, d, tint]);
  function rack(x, y, w, tiers) {
    const top = 0.24 + tiers * 0.42;
    box(x, top / 2, y, w, top, 0.65, steel, true);
    for (let row = 0; row < tiers; row++) {
      const z = 0.2 + row * 0.42;
      add(x, z, y - 0.42, w, 0.055, 0.35, cream);
      const n = floor(w / 0.225);
      for (let k = 0; k < n; k++) {
        const u = x + (0.5 + k - n / 2) * 0.22,
          H = 0.18 + ((k + row) % 3) * 0.035;
        const color = colors[(floor(k / 3) + row * 2 + tiers) % colors.length];
        add(u, z + H / 2 + 0.0275, y - 0.423, 0.184, H, 0.187, color);
        add(u, z + H * 0.55, y - 0.52, 0.135, 0.048, 0.009, 0xffeedb);
        if (row % 2) add(u, z + H + 0.048, y - 0.43, 0.082, 0.042, 0.08, 0xfef1d4);
        if (k % 3 === 0) add(u, z - 0.046, y - 0.592, 0.152, 0.08, 0.008, 0xffc244);
      }
    }
  }
  for (const s of [-1, 1]) {
    rack(s * 3.13, 3.98, 3.23, 5);
    rack(s * 3.18, 0.27, 2.51, 3);
    box(s * 3.18, 1.52, 0.23, 2.54, 0.08, 0.83, pine);
    box(s*3.18,1.76,.21,2.37,.48,.07,steel);
    sign(categories[room.shopId?room.kind:1][s<0?0:1], s * 3.18, 1.81, 0.17, 2.35);
    for (let j = 0; j < 2; j++) {
      const x = s * (2.5 + j * 1.35);
      box(x, 0.48, -2.61, 1.28, 0.96, 1.13, pine, true);
      for (const offset of [-1, 1]) box(x, 0.99, -2.61 + offset * 0.55, 1.3, 0.17, 0.061, steel);
      if(room.shopId&&![0,1,5,7].includes(room.kind)){
        for(let k=0;k<4;k++){
          const h=.19+.05*k;
          const u=x+(k-1.5)*.277;
          box(u,.96+h/2,-2.61,.26,h,.52,colors[k+j]);
          box(u,.96+h,-2.61,.28,.05,.54,cream);
        }
        continue;
      }
      for (let k = 0; k < 5; k++)
        for (let m = 0; m < 4; m++) {
          const fruit = mesh(
            new T.SphereGeometry(0.119, 9, 7),
            new T.MeshLambertMaterial({
              color: col([0xbc3935, 0xffab30, 0x8ac84b, 0xffda73][(s < 0 ? 0 : 2) + j]),
            }),
            roomScene,
            false,
          );
          fruit.position.set(x + (k - 2) * 0.232, 1.05 + 0.025 * ((k * m) % 2), 2.61 + (m - 1.5) * 0.24);
        }
    }
    for (let lamp of [-2, 1.3]) box(s * 2.35, 3.25, lamp, 3.24, 0.056, 0.21, 0xfff3d9, false, true);
  }
  const batch = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshLambertMaterial({ color: 0xffffff }),
    goods.length,
  );
  const temp = new T.Object3D();
  goods.forEach(([x, z, y, w, h, d, color], i) => {
    temp.position.set(x, z, y);
    temp.scale.set(w, h, d);
    temp.updateMatrix();
    batch.setMatrixAt(i, temp.matrix);
    batch.setColorAt(i, col(color));
  });
  batch.frustumCulled = false;
  roomScene.add(batch);
  box(0, 0.5, 1.96, 2.85, 1, 0.91, 0x126649, true);
  box(0, 1.03, 1.96, 2.99, 0.093, 1.01, cream);
  box(-0.5, 1.084, 1.95, 1.52, 0.023, 0.8, steel);
  box(0.79, 1.25, 1.86, 0.42, 0.4, 0.15, steel);
  box(0.79, 1.29, 1.772, 0.36, 0.21, 0.03, 0x98ffd2, false, true);
  sign('KASSA', 0, 0.57, 1.49, 2.06);
  const cashier = person(3, true);
  cashier.body.traverse((o) => {
    if (o.isMesh) {
      o.geometry = o.geometry.clone();
      o.material = o.material.clone();
    }
  });
  roomScene.add(cashier.g);
  Object.assign(cashier, { x: -0.22, y: 2.99, heading: PI });
  pose(cashier, 0, 0);
  cashier.g.position.y = 0.006;
  furniture.push({ x: cashier.x, y: cashier.y, w: 0.6, d: 0.61 });
}
const groceries = [
  ['apple', '🍎', 'Omena', 2, 'askel', 25],
  ['bread', '🥖', 'Patonki', 4, 'askel', 60],
  ['banana', '🍌', 'Banaani', 3, 'juoksu', 30],
  ['milk', '🥛', 'Maito', 5, 'hyppy', 45],
  ['bun', '🥐', 'Korvapuusti', 6, 'juoksu', 70],
  ['juice', '🧃', 'Marjamehu', 7, 'hyppy', 80],
];
// Product names also identify the original save keys. Keep these keys stable.
const marketShelves=[
 ['Kotiruoka','🍲',9,'Lohikeitto|Hernekeitto|Makaronilaatikko|Kaalilaatikko|Karjalanpaisti|Poronkäristys|Lihapullat ja muusi|Kalakukko|Janssoninkiusaus|Kaalikääryleet'],
 ['Leipomo','🥯',3,'Karjalanpiirakka|Ruisleipä|Sämpylä|Ohrarieska|Voisilmäpulla|Rahkapulla|Croissant|Focaccia|Vesirinkeli|Saaristolaisleipä'],
 ['Hedelmät ja marjat','🍓',2,'Päärynä|Appelsiini|Kiivi|Mango|Ananas|Vesimeloni|Viinirypäleet|Mansikat|Mustikat|Vadelmat'],
 ['Katuruoka','🍔',7,'Juustohampurilainen|Kanahampurilainen|Falafelrulla|Ranskalaiset perunat|Makkaraperunat|Hot dog|Lihatäytteinen taco|Kanaburrito|Kebab riisillä|Kasviswrap'],
 ['Italia','🍕',10,'Pizza Margherita|Pepperonipizza|Kinkku-ananaspizza|Lasagne|Spagetti bolognese|Pasta carbonara|Sienirisotto|Pestopasta|Pinaattiraviolit|Tomaattibruschetta'],
 ['Aasia','🍜',11,'Lohinigiri|Kurkkumaki|Misokeitto|Kanaramენ|Pad thai|Vihreä curry|Voikana|Palak paneer|Paistettu riisi|Kevätkääryleet'],
 ['Jälkiruoat','🍰',4,'Mustikkapiirakka|Omenapiirakka|Juustokakku|Suklaakakku|Vaniljajäätelö|Mansikkajäätelö|Pannukakku|Vohveli|Tiramisu|Mokkapala'],
 ['Kuumat juomat','☕',3,'Suodatinkahvi|Espresso|Cappuccino|Caffè latte|Kaakao|Vihreä tee|Musta tee|Kamomillatee|Chai latte|Glögi'],
 ['Mehut ja smoothiet','🧃',4,'Omenamehu|Appelsiinimehu|Ananasmehu|Tomaattimehu|Karpalomehu|Puolukkamehu|Mustaherukkamehu|Mangosmoothie|Mansikkasmoothie|Banaanismoothie'],
 ['Kylmät juomat','🥤',2,'Lähdevesi|Kivennäisvesi|Sitruunalimonadi|Cola|Appelsiinilimonadi|Persikkajäätee|Jääkahvi|Vaniljapirtelö|Suklaapirtelö|Mansikkapirtelö']
];
const extraFoods=[
 ['Aamupalat','🥣',4,'Kaurapuuro|Riisipuuro|Marjatuorepuuro|Juustomunakas|Pekoni ja munat|Avokadoleipä|Mysli ja jogurtti|Banaaniletut|Mannapuuro|Munakokkeli','🌾 🍚 🫐 🧀 🥓 🥑 🥣 🍌 🥛 🍳'],
 ['Keitot','🍲',6,'Tomaattikeitto|Kanakeitto|Sienikeitto|Pinaattikeitto|Linssikeitto|Kurpitsakeitto|Makkarakeitto|Porkkanasosekeitto|Sipulikeitto|Kesäkeitto','🍅 🍗 🍄 🥬 🫘 🎃 🌭 🥕 🧅 🥔'],
 ['Grilli','🥩',10,'Naudanfileepihvi|Broilerivartaat|Grillimakkara|Possunkylki|Maissintähkä|Halloumivartaat|Grillatut herkkusienet|Karitsankyljykset|Grillattu paprika|BBQ-kanansiivet','🥩 🍢 🌭 🥓 🌽 🧀 🍄 🍖 🫑 🍗'],
 ['Kalapöytä','🐟',11,'Paistetut muikut|Uunikuha|Kalapuikot|Savusiika|Ahvenfileet|Katkarapuleipä|Silakkapihvit|Tonnikalapasta|Rapeat kalatacot|Kuha ja perunat','🐟 🐠 🍟 🐟 🍋 🍤 🐟 🍝 🌮 🥔'],
 ['Salaatit','🥗',6,'Kreikkalainen salaatti|Caesarsalaatti|Tonnikalasalaatti|Halloumisalaatti|Perunasalaatti|Punajuurisalaatti|Waldorfinsalaatti|Caprese|Kikhernesalaatti|Vesimeloni-fetasalaatti','🫒 🥬 🐟 🧀 🥔 🥗 🍏 🍅 🫘 🍉'],
 ['Täytetyt leivät','🥪',5,'Kinkku-juustoleipä|Kanapatonki|Tonnikalapatonki|Munaleipä|Mozzarellapanini|Pestoleipä|Pekonileipä|Kurkkuleipä|Sienileipä|Nyhtöpossuleipä','🧀 🥖 🐟 🥚 🥪 🌿 🥓 🥒 🍄 🍖'],
 ['Kasvisruoat','🥦',7,'Tofuwokki|Kasvislasagne|Punajuuripihvit|Kukkakaaligratiini|Linssipata|Täytetty munakoiso|Pinaattiletut|Bataattiranskalaiset|Kasvisrisotto|Parsakaalipasta','🥢 🍅 🧆 🧀 🫘 🍆 🥞 🍠 🍚 🥦'],
 ['Maailman maut','🥘',9,'Paella|Moussaka|Bibimbap|Chili con carne|Pierogit|Shakshuka|Poke bowl|Quesadilla|Bánh mì|Couscouspata','🥘 🍆 🍚 🫘 🥟 🍳 🥗 🫓 🥖 🥕'],
 ['Suolaiset naposteltavat','🍿',3,'Popcorn|Suolapähkinät|Nachot ja salsa|Juustonaksut|Sipulirenkaat|Suolarinkelit|Mozzarellatikut|Paahdetut mantelit|Riisikakut|Oliivit','🍿 🥜 🌽 🧀 🧅 🥨 🧀 🌰 🍘 🫒'],
 ['Makeat herkut','🍰',4,'Brownie|Suklaadonitsi|Kanelikierre|Mansikkakakku|Sitruunatorttu|Vadelmamousse|Kinuskijäätelö|Mustikkamuffini|Suklaakeksi|Marjapavlova','🍫 🍩 🥐 🍓 🍋 🍨 🍦 🧁 🍪 🍰']
];
marketShelves.push(...extraFoods);
for(const [group,icon,base,names] of marketShelves){
 names.split('|').forEach((name,i)=>{
  const price=base+i%3;
  const id='menu-'+name.toLowerCase().replaceAll(' ','-');
  groceries.push([id,icon,name,price,['askel','juoksu','hyppy'][i%3],20+price*7,group]);
 });
}
const sodaLabels=new Map();
for(const [key,name,label,color,accent] of [
 ['coke','Coca-Cola','Coca-Cola','#d71023','#fff'],
 ['sprite','Sprite','Sprite','#008541','#e9ff44'],
 ['fanta','Fanta Orange','Fanta','#ff7814','#15328c'],
 ['pepsi','Pepsi','Pepsi','#0045ae','#ff3548'],
 ['max','Pepsi Max','MAX','#141622','#008bff'],
 ['zero','Coca-Cola Zero Sugar','Zero','#bb0019','#180808'],
 ['seven','7UP','7UP','#078650','#f23a30'],
 ['jaffa','Hartwall Jaffa Appelsiini','Jaffa','#ed630c','#ffe557'],
 ['pommac','Pommac','Pommac','#7a340f','#ffce63'],
 ['mountain','Mountain Dew','Dew','#287e14','#befd44']
]){
 const id='soda-'+key;
 sodaLabels.set(id,{label,color,accent});
 groceries.push([id,'🥤',name,3,'juoksu',40,'Merkkilimsat']);
}
// Stable save keys are derived from the drink name, independent of shelf order.
const drinkShelves=[
 ['Makuvedet','Vesi',2,195,65,'Kurkkuvesi|Minttuvesi|Sitruunavesi|Limevesi|Vadelmavesi|Mustikkavesi|Vesimelonivesi|Mansikkavesi|Greippivesi|Omenavesi'],
 ['Kuplajuomat','Kupla',3,150,45,'Päärynälimonadi|Vadelmalimonadi|Inkivääriolut (0 %)|Tarhunajuoma|Veriappelsiinilimonadi|Mustikkalimonadi|Seljankukkalimonadi|Kirsikkalimonadi|Raparperilimonadi|Lime-limonadi'],
 ['Marjamehut','Marja',3,325,50,'Mustikkamehu|Mansikkamehu|Vadelmamehu|Tyrnimehu|Lakkamehu|Karviaismehu|Punaherukkamehu|Aroniamehu|Variksenmarjamehu|Kirsikkamehu'],
 ['Hedelmämehut','Mehu',3,30,50,'Päärynämehu|Mangomehu|Guavamehu|Greippimehu|Rypälemehu|Granaattiomenamehu|Persikkamehu|Passionhedelmämehu|Aprikoosimehu|Vesimelonimehu'],
 ['Jääteet','Ice tea',3,20,45,'Sitruunajäätee|Mangojäätee|Vadelmajäätee|Minttujäätee|Jasmiinijäätee|Limejäätee|Hibiskusjäätee|Omenajäätee|Litsijäätee|Mustikkajäätee'],
 ['Kahvila','Kahvi',4,18,30,'Americano|Cortado|Flat white|Caffè mocha|Latte macchiato|Jäälatte|Karamellilatte|Vaniljalatte|Nitrokahvi|Cold brew'],
 ['Pirtelöbaari','Shake',5,290,35,'Banaanipirtelö|Mustikkapirtelö|Vadelmapirtelö|Kinuskipirtelö|Keksipirtelö|Mangopirtelö|Minttusuklaapirtelö|Pistaasipirtelö|Kookospirtelö|Lakritsipirtelö'],
 ['Smoothiebaari','Mix',5,90,45,'Kiivi-omenasmoothie|Mango-passionhedelmäsmoothie|Ananas-kookossmoothie|Mustikka-kaurasmoothie|Vadelma-banaanismoothie|Avokado-limesmoothie|Pinaatti-päärynäsmoothie|Persikka-aprikoosismoothie|Mansikka-kiivismoothie|Tyrni-porkkanasmoothie'],
 ['Urheilujuomat','Sport',4,205,60,'Isotoninen sitrusjuoma|Mangoelektrolyyttijuoma|Limeurheilujuoma|Appelsiiniurheilujuoma|Marjaurheilujuoma|Kookosvesi|Vesimeloniurheilujuoma|Ananasurheilujuoma|Greippiurheilujuoma|Omenaurheilujuoma'],
 ['Mocktailit','Zero',6,345,40,'Virgin mojito|Virgin colada|Shirley Temple|Mansikkafizz|Mango sunrise|Karpalo spritz|Blue lagoon (0 %)|Kurkku cooler|Passion sour (0 %)|Vadelma tonic']
];
const drinkRelief=new Map();
for(const [group,label,base,hue,amount,names] of drinkShelves){
 names.split('|').forEach((name,i)=>{
  const id='drink-'+name.toLowerCase().replace(/[^a-zäö0-9]+/g,'-');
  const bonus=group==='Urheilujuomat'?'juoksu':['askel','hyppy','juoksu'][i%3];
  groceries.push([id,'🥤',name,base+i%2,bonus,30+base*5,group]);
  drinkRelief.set(id,amount);
  const h=(hue+i*13)%360;
  sodaLabels.set(id,{label,color:'hsl('+h+',65%,32%)',accent:'hsl('+((h+46)%360)+',90%,73%)'});
 });
}
const boosts = { askel: 'Kävely +20 %', juoksu: 'Juoksu +15 %', hyppy: 'Hyppy +10 %' };
const foodPackages=new Map();
for(const [key,name,price,color,brand,icon,shape] of [
 ['blue','Karl Fazer Maitosuklaa',4,'#1643a0','Fazer','🍫','bar'],
 ['tupla','Tupla Maxi',2,'#b82017','Tupla','🍫','bar'],
 ['kismet','Fazer Kismet',2,'#d24814','Kismet','🧇','bar'],
 ['geisha','Fazer Geisha',3,'#c83b74','Geisha','🌸','bar'],
 ['tutti','Fazer Tutti Frutti Original',4,'#129493','Tutti Frutti','🍬','bag'],
 ['mix','Malaco TV Mix Original',4,'#693596','TV Mix','🍭','bag'],
 ['taffel','Taffel Chips Original',4,'#bb2420','Taffel','🥔','bag'],
 ['dippi','Estrella Sourcream & Onion',4,'#237543','Estrella','🧅','bag'],
 ['leipa','Vaasan Ruispalat',3,'#754326','Vaasan','🍞','bag'],
 ['pizza','Saarioinen Jauhelihapizza',3,'#a0222a','Saarioinen','🍕','box'],
 ['puuro','Elovena Kaurahiutaleet',3,'#12558f','Elovena','🌾','box'],
 ['jogurtti','Valio A+ Luonnonjogurtti',3,'#1382aa','Valio A+','🥣','box']
]){
 const id='pack-'+key;
 foodPackages.set(id,[color,brand,icon,shape]);
 groceries.push([id,icon,name,price,'askel',45,'Merkkiruoat']);
}
const portions=new Map(groceries.map(([id,icon,,price])=>{
  const drink=id==='milk'||id==='juice'||['☕','🧃','🥤'].includes(icon);
  const water=id==='menu-lähdevesi'||id==='menu-kivennäisvesi';
  return [id,{key:drink?'thirst':'hunger',amount:drinkRelief.get(id)??(water?65:drink?40:Math.min(80,16+price*5))}];
}));
function consumePortion(m,id){
  const {key,amount}=portions.get(id);
  m[key]=Math.max(0,m[key]-amount);
  m.bag[id]--;
}
function needsTick(m,dt,active){
  const hungerBefore=m.hunger,thirstBefore=m.thirst;
  m.hunger=Math.min(100,m.hunger+dt*(active?1.5:1)/18);
  m.thirst=Math.min(100,m.thirst+dt*(active?2:1)/12);
  if((hungerBefore<80&&m.hunger>=80)||(hungerBefore<95&&m.hunger>=95))
    toast('Nälkä '+Math.floor(m.hunger)+' % · Syö ennen kuin häviät! T → Ruoat',4500);
  else if(thirstBefore<80&&m.thirst>=80)toast('Juo jotakin · T → Juomat');
}
function needsText(m){
  return 'Nälkä '+Math.floor(m.hunger)+' % · Jano '+Math.floor(m.thirst)+' %';
}
function readMarket(s) {
  const out = { bag: {}, boost: {}, spent: floor(validStat(s?.spent)) };
  out.hunger=validStat(s?.hunger,100);
  out.thirst=validStat(s?.thirst,100);
  for (const [id] of groceries) out.bag[id] = floor(validStat(s?.bag?.[id], 9));
  for (const k of Object.keys(boosts)) out.boost[k] = validStat(s?.boost?.[k], 300);
  return out;
}
function marketHint() {
  const pay = atMarketTill();
  return (
    (pay ? '<kbd>T</kbd> Asioi kassalla' : (room.shopId?'Liike':'Lähikauppa')+' · Kävele kassalle') +
    (roomExitNear() ? ' · <kbd>F</kbd> Ulos' : '')
  );
}
function atMarketTill() {
  return !!room?.market && abs(player.x) < 1.9 && player.y > -0.36 && player.y < 1.6;
}
function marketLink(root) {
  const d = level.userData.market;
  const card = phoneCard(
    root,
    'Lähikauppa',
    room?.market
      ? 'Olet kaupassa'
      : d
        ? d.name + ' · ' + Math.round(dist(d, phoneSpot())) + ' m'
        : 'Palvelu puhelimessa',
  );
  appButton(
    card,
    'Ostokset ja eväät',
    () =>
      phoneLaunch(() => {
        openShop();
        marketPage();
      }),
    'market-online',
  );
  if (d && !room) {
    appButton(card, 'Mene ovelle', () => visitMarket(d), 'market-visit').disabled = !!(
      player.inCar ||
      player.wanted ||
      book.work ||
      footBlocked(d.x, d.y)
    );
    appButton(card, 'Opasta', () => appRoute(d), 'market-route').disabled = !!book.work;
  }
}
function marketPage(bundle) {
  if ($('shop').hidden) return;
  const root = $('offers'),
    state = book.market,
    cart = {};
  const preset=Array.isArray(bundle);
  if(preset)for(const id of bundle)if(state.bag[id]+(cart[id]||0)<9)cart[id]=(cart[id]||0)+1;
  let category=preset?'Ostoskori':'Kaikki',query='';
  const current = () => Object.values(cart).reduce((a, b) => a + b, 0);
  function refresh(message = '') {
    root.replaceChildren();
    $('balance').textContent = 'Saldo  ' + player.money.toLocaleString('fi-FI') + ' €';
    shopNote(message);
    const head = ui(root, 'div', '', 'market-head');
    ui(head, 'strong', 'Lähikauppa');
    btn(head, '‹ Muut ostokset', () => showOffers()).id = 'market-return';
    ui(root,'p',needsText(state)+' · 0 % on paras');
    const tools=ui(root,'div','','market-tools');
    const filter=ui(tools,'select');
    filter.setAttribute('aria-label','Tuoteryhmä');
    for(const group of ['Kaikki','Reppu','Ostoskori','Merkkiruoat','Merkkilimsat','Klassikot',...marketShelves.map(row=>row[0]),...drinkShelves.map(row=>row[0])])
      filter.add(new Option(group,group));
    filter.value=category;
    const search=ui(tools,'input');
    search.type='search';search.placeholder='Hae nimellä';search.value=query;
    search.setAttribute('aria-label','Hae nimellä');
    const result=ui(root,'p');
    const grid = ui(root, 'div', '', 'market-grid');
    function applyFilter(){
      category=filter.value;query=search.value;
      const term=query.toLowerCase().trim();
      let found=0;
      for(const card of grid.children){
        const {key,group,name}=card.dataset;
        const show=category==='Kaikki'||category===group||category==='Reppu'&&state.bag[key]||category==='Ostoskori'&&cart[key];
        card.hidden=!(show&&name.includes(term));
        if(!card.hidden)found++;
      }
      result.textContent=found?found+' / '+groceries.length+' tuotetta':category==='Reppu'&&!term?'Reppu on tyhjä':category==='Ostoskori'&&!term?'Ostoskori on tyhjä':'Ei hakutuloksia';
    }
    search.oninput=filter.onchange=applyFilter;
    let total = 0;
    for (const [id, icon, name, price, bonus, seconds,group] of groceries) {
      const count = cart[id] || 0;
      total += count * price;
      const c = ui(grid, 'article');
      Object.assign(c.dataset,{key:id,name:name.toLowerCase()+(id==='soda-coke'?' koka kola coca cola kokis':''),group:group||'Klassikot'});
      groceryPicture(c,id,icon,group);
      const merchandiseName = name + ' · ' + price + ' €';
      ui(c, 'strong', merchandiseName);
      const portion=portions.get(id),drink=portion.key==='thirst';
      ui(c,'p',(drink?'Jano':'Nälkä')+' −'+portion.amount+' %-yks.');
      ui(c, 'p', boosts[bonus] + ' · ' + seconds + ' s');
      const r = ui(c, 'div', '', 'market-line');
      const dec = btn(
        r,
        '−',
        () => {
          cart[id]--;
          refresh();
        },
        !count,
      );
      dec.id = 'less-' + id;
      dec.setAttribute('aria-label', 'Poista korista · ' + name);
      ui(r, 'b', count + ' kpl');
      const add = btn(
        r,
        '+',
        () => {
          cart[id] = count + 1;
          refresh();
        },
        count + state.bag[id] >= 9,
      );
      add.id = 'add-' + id;
      add.setAttribute('aria-label', 'Lisää koriin · ' + name);
      if (state.bag[id])
        btn(
          c,
          (drink ? 'Juo' : 'Syö') + ' · ' + state.bag[id],
          () => {
            if (!c.isConnected || !state.bag[id]) return;
            mealAnimation(id,name,()=>{
            consumePortion(state,id);
            state.boost[bonus] = min(300, state.boost[bonus] + seconds);
            const ok = saveGame();
            refresh(
              name +
                ' · ' +
                boosts[bonus] +
                ' · ' +
                Math.ceil(state.boost[bonus]) +
                ' s' +
                (ok ? '' : ' · Tallennus estetty'),
            );
            });
          },
          state.boost[bonus] >= 300 && !state[portion.key],
          'eat',
        ).id = 'eat-' + id;
    }
    applyFilter();
    const bar = ui(root, 'div', '', 'market-total');
    ui(bar, 'strong', 'Kori · ' + current() + ' kpl · ' + total + ' €');
    const pay = btn(
      bar,
      total > player.money ? 'Puuttuu ' + (total - player.money) + ' €' : 'Maksa ' + total + ' €',
      () => {
        if (!pay.isConnected || !total || total > player.money) return;
        for (const [id] of groceries) if (state.bag[id] + (cart[id] || 0) > 9) return;
        for (const [id] of groceries) {
          state.bag[id] += cart[id] || 0;
          cart[id] = 0;
        }
        player.money -= total;
        state.spent += total;
        note('Lähikauppa −' + total + ' €');
        tone(750, 0.13, 0.16);
        const ok = saveGame();
        refresh('Maksettu ' + total + ' € · Eväät repussa' + (ok ? '' : ' · Tallennus estetty'));
      },
      !total || total > player.money,
      'buy',
    );
    pay.id = 'market-pay';
    ui(
      root,
      'p',
      'Enintään 9 kpl kutakin. Käytä eväät tästä valikosta. Vaikutus kestää vain pelatessa, enintään 5 minuuttia.',
    );
    const active = Object.entries(state.boost)
      .filter(([, n]) => n > 0)
      .map(([k, n]) => boosts[k] + ' · ' + Math.ceil(n) + ' s');
    if (active.length) ui(root, 'p', active.join(' / '), 'market-active');
  }
  refresh();
}
function groceryPicture(c,id,icon,group){
  const soda=sodaLabels.get(id);
  if(!soda)return drawGrocery(c,id,icon,group);
  const can=ui(c,'div',soda.label,'soda-can');
  can.style.setProperty('--can',soda.color);
  can.style.setProperty('--stripe',soda.accent);
  can.setAttribute('aria-hidden','true');
}
function openInventory(initial='Kaikki'){
  if(player.robbing)return toast('Keskeytä toiminto liikkumalla ensin');
  openMenu(false);
  $('guide').hidden=true;
  $('shop').hidden=false;
  $('shop').querySelector('h1').textContent='Tavarat';
  const root=$('offers'),m=book.market;
  root.replaceChildren();
  const tabs=ui(root,'div');tabs.id='bag-tabs';
  const items=ui(root,'div');items.id='bag-items';
  let tab=initial,term='';
  const names=multiplayer?['Kaikki','Esineet','Omat']:['Kaikki','Esineet','Omat','Arki','Kulkupelit','Ruoat','Juomat','Varusteet'];
  function paint(note=''){
    shopNote(note);
    $('balance').textContent=multiplayer?'Moninpeli · osa esineistä on vain yksinpelissä':needsText(m);
    tabs.replaceChildren();items.replaceChildren();
    for(const name of names){
      const button=btn(tabs,name,()=>{tab=name;paint();$('dialog').scrollTop=0});
      button.setAttribute('aria-pressed',String(tab===name));
    }
    btn(tabs,'Sulje · T',resume);
    if(!multiplayer&&!inCustody())btn(tabs,'Lähikauppa',()=>{resume();openShop();marketPage()});
    const wallet=ui(tabs,'small');wallet.id='bag-wallet';wallet.style.flexBasis='100%';
    syncToolCards();
    if(tab==='Arki')return dailyShelf(items);
    if(tab==='Esineet'||tab==='Omat')return toolShelf(items,false,tab==='Omat');
    if(tab==='Kulkupelit')return lightRideShelf(items);
    let filterAll;
    if(tab==='Kaikki'){
      const input=ui(items,'input');input.type='search';input.id='bag-search';
      input.placeholder='Hae kaikista tavaroista ja toiminnoista';input.value=term;
      input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
      const summary=ui(items,'p');
      const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
      filterAll=input.oninput=()=>{
        term=input.value;
        const words=term.trim().split(/\s+/).map(normalize);
        let found=0;
        for(const row of items.querySelectorAll('article')){
          const hay=normalize(row.textContent+' '+(row.dataset.search||''));
          row.hidden=!words.every(word=>hay.includes(word));
          if(!row.hidden)found++;
        }
        summary.textContent=found?found+(found===1?' tulos':' tulosta')+' · Esineet ja toiminnot':'Ei osumia. Kokeile esimerkiksi kitara.';
      };
      toolShelf(items,true);
      if(multiplayer){filterAll();return}
      const rides=ui(items,'div');lightRideShelf(rides);
      rides.querySelector('p').remove();
      for(const row of rides.querySelectorAll('article'))row.dataset.search='kulkupelit '+(row.textContent.includes('Polkupyörä')?'fillari':'');
    }
    for(const [id,icon,label,,bonus,seconds,group] of groceries){
      const {key,amount}=portions.get(id),drink=key==='thirst';
      if(!m.bag[id]||tab!=='Kaikki'&&tab!==(drink?'Juomat':'Ruoat'))continue;
      const card=ui(items,'article');
      groceryPicture(card,id,icon,group);
      const text=ui(card,'div');
      ui(text,'strong',label+' × '+m.bag[id]);
      ui(text,'small',(drink?'Jano':'Nälkä')+' −'+amount+' %-yks. · '+boosts[bonus]+' · '+seconds+' s');
      btn(card,drink?'Juo':'Syö',()=>{
        if(!card.isConnected||!m.bag[id])return;
        mealAnimation(id,label,()=>{
        consumePortion(m,id);
        m.boost[bonus]=min(300,m.boost[bonus]+seconds);
        paint(label+' · '+boosts[bonus]+(saveGame()?'':' · Tallennus estetty'));
        });
      },!m[key]&&m.boost[bonus]>=300,'buy').id='use-'+id;
    }
    if(!items.childElementCount&&tab!=='Varusteet')ui(items,'p','Ei eväitä tässä ryhmässä. Hae lisää lähikaupasta.');
    if(tab==='Kaikki'||tab==='Varusteet'){
      const gear=[['📱','Puhelin','U'],['📷','Kamera','G'],['⚡','Pulssipistooli','I · jalan']];
      if(property.crowbar)gear.push(['🛠️','Sorkkarauta','Käytössä automaateilla']);
      for(const [icon,title,hint] of gear){
        const row=ui(items,'article');
        ui(row,'div',icon,'grocery-art');ui(row,'strong',title);ui(row,'small',hint);
      }
    }
    if(filterAll){
      dailyShelf(items,true);
      filterAll();
    }
  }
  paint();
}
// Keep the original menu paused. Only commit the purchase/use after the last bite.
function mealAnimation(id,label,finish){
 if(document.getElementById('meal-view'))return;
 const drink=portions.get(id)?.key==='thirst';
 const bread=id==='bread'||id==='pack-leipa'||groceries.find(t=>t[0]===id)?.[6]==='Leipomo';
 const duration=drink?3:bread?5:id==='dinner'?7:4;
 const fromHome=!$('shop').hidden?false:$('phone').hidden;
 const panel=document.createElement('dialog');
 panel.id='meal-view';
 panel.style.cssText='padding:18px;border:1px solid #649993;border-radius:20px;background:#102633;color:white;text-align:center;width:min(330px,85vw);box-shadow:0 12px 70px #000b';
 document.body.append(panel);
 ui(panel,'strong',label);
 const canvas=ui(panel,'canvas');
 canvas.style.cssText='display:block;width:100%;max-height:48vh;object-fit:contain;transform:scaleY(-1);margin:10px auto;border-radius:14px';
 const W=canvas.width=360,H=canvas.height=312;
 const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(W,H),buffer=new Uint8Array(pixels.data.buffer);
 const bar=ui(panel,'progress');bar.max=duration;bar.value=0;
 bar.style.cssText='display:block;width:100%;accent-color:#79ebbf';
 const status=ui(panel,'p');
 const stage=new T.Scene(),eye=new T.PerspectiveCamera(33,W/H,.03,10);
 stage.background=new T.Color(0x244557);
 const actor=person(0,true),b=actor.parts;
 stylePerson(actor,book.look,book.jacket);
 b.hips.position.y=.914;b.lArm.rotation.z=-.12;
 const light=new T.DirectionalLight(0xffefd7,1.35);light.position.set(1,3,-4);
 stage.add(actor.g,light,new T.HemisphereLight(0xfffaff,0xb7d2ef,1.2));
 eye.position.set(-.83,1.62,-1.57);eye.lookAt(0,1.42,-.07);
 const item=new T.Group();actor.body.add(item);
 function part(geometry,color,x,y,z){
  const piece=new T.Mesh(geometry,new T.MeshStandardMaterial({color}));
  piece.position.set(x,y,z);item.add(piece);return piece;
 }
 if(drink){
  const can=sodaLabels.get(id);
  part(new T.CylinderGeometry(.042,.041,.14,24),can?.color||0x47aadc,0,0,0);
  for(const y of [-.07,.07])part(new T.CylinderGeometry(.042,.042,.006,24),0xdde8ee,0,y,0);
  part(new T.CylinderGeometry(.043,.043,.023,24),can?.accent||0xffffff,0,.015,0);
 }else{
  const bun=part(new T.SphereGeometry(1,28,16),bread?0xbd6b21:0xe69639,0,0,0);
  bun.scale.set(.061,bread?.146:.077,.053);
  if(bread)for(let j=-1;j<=1;j++){
   const cut=part(new T.SphereGeometry(1,12,8),0xffcf88,0,j*.06,-.049);
   cut.scale.set(.037,.009,.006);cut.rotation.z=.38;
  }
  else for(const [y,color] of [[-.015,0x743318],[.005,0x8ebe38]])
    part(new T.CylinderGeometry(.073,.073,.018,20),color,0,y,0);
 }
 const target=new T.WebGLRenderTarget(W,H,{encoding:T.sRGBEncoding});
 let elapsed=0,previous=0,frameId,done=false;
 function end(ok){
  if(done)return;
  done=true;cancelAnimationFrame(frameId);panel.close();panel.remove();
  target.dispose();disposeGroup(actor.g);
  if(ok)finish();
  else if(fromHome&&paused)resume();
 }
 btn(panel,'Keskeytä · Esc',()=>end(false));
 panel.onkeydown=e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();end(false)}};
 panel.oncancel=e=>{e.preventDefault();end(false)};
 panel.showModal();
 function frame(now){
  if(previous&&!document.hidden)elapsed+=Math.min(.2,(now-previous)/1000);
  previous=now;
  const t=Math.min(1,elapsed/duration),cycles=drink?2:3;
  const raise=Math.min(1,Math.sin(Math.PI*((t*cycles)%1))*1.36);
  const reach=raise*raise*(3-2*raise);
  b.rArm.rotation.set(.43+.46*reach,0,.14-.23*reach);
  b.rElbow.rotation.set(.86+1.26*reach,0,-.12-.46*reach);
  b.head.rotation.x=.15+(drink?-.31:.09)*reach+.026*Math.sin(elapsed*16);
  b.chest.rotation.x=-.06*reach;
  actor.g.updateMatrixWorld(true);
  item.position.copy(actor.body.worldToLocal(b.rElbow.localToWorld(V(0,-.326,-.023))));
  item.position.y+=drink?.04:.018;
  item.rotation.x=reach*(drink?1.12:.92);
  if(!drink)item.scale.y=1-.25*Math.floor(t*cycles);
  const old=renderer.getRenderTarget();
  try{
   renderer.setRenderTarget(target);renderer.render(stage,eye);
   renderer.readRenderTargetPixels(target,0,0,W,H,buffer);ctx.putImageData(pixels,0,0);
  }finally{renderer.setRenderTarget(old)}
  bar.value=elapsed;status.textContent=(drink?'Juodaan':'Syödään')+' · '+Math.ceil(Math.max(0,duration-elapsed))+' s';
  if(t===1)end(true);else frameId=requestAnimationFrame(frame);
 }
 frameId=requestAnimationFrame(frame);
}
