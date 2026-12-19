function lightRideShelf(items){
 ui(items,'p','Kutsu ulkona jalan. E kyytiin ja pois · WASD aja · Välilyönti jarruta.');
 for(const m of [...urbanRides,...lightRides]){
  const card=ui(items,'article'),owned=ownsModel(m.id,'bike');
  ui(card,'div',m.icon||({skate:'🛹',scoot:'🛴',cycle:'🚲'})[m.lightRide],'grocery-art');
  const label=ui(card,'div');ui(label,'strong',m.title);ui(label,'small',m.kmh+' km/h · '+(owned?'Oma':m.price+' €')+(rideSpecial(m.lightRide)?' · Shift+Z '+rideSpecial(m.lightRide):''));
  btn(card,owned?'Kutsu':'Osta ja kutsu',()=>{
   if(room||player.inCar||!card.isConnected)return;
   if(!owned){
    if(player.money<m.price)return;
    if(!parkingSpot('bike',m.id))return shopNote('Siirry avoimelle kadulle.');
    player.money-=m.price;
    property.collection[m.id]=m.paint;
    property.vehicles.bike??=m.paint;property.wear.bike??=newRideCondition();
   }
   summon('bike',m.id,property.collection[m.id],property.finishes[m.id]||0);
  },!!room||!!player.inCar||!owned&&player.money<m.price,'buy').id='call-'+m.id;
 }
}
function bagTools(){
 const tools=[],add=(group,icon,name,desc,use)=>tools.push({group,icon,name,desc,use});
 const change=(fn,msg)=>{fn();saveGame();resume();toast(msg)};
 for(const id of [48,52,53,54,55,56,58,59,60,61,62,63,64,65,66,67,74,75,93,94]){
  add('Harrastukset',id>=58&&id<=67?'🎶':'🏅',gestureItems.get(id),'Näytä ele · '+gestureNames[id],()=>{
   resume();
   if(!canGesture())return toast('Seiso kuivalla maalla jalan');
   chooseGesture(id);
  });
 }
 arcadeTitles.forEach((name,i)=>add('Pelikasetit','🎮',name,i<3?['Hyppää katolta toiselle','Löydä parit','Sytytä ruudut'][i]:bunkerGames[i-3][2],()=>{
  resume();openPhone('Pelit');
  const root=$('phone').querySelector('.ph-body');
  if(root)arcadeMenu(root,false,i);
 }));
 for(const [name,app] of [
  ['Muistivihko','Muistio'],['Taskulaskin','Laskin'],['Pankkikortti','Lompakko'],['Kaupungin opas','Palvelut'],['Auton avain','Talli'],
  ['Avainnippu','Kodit'],['Kuulokkeet','Musiikki'],['Reseptikirja','Keittiö'],['Kasvio','Luontokirja'],['Matkakortti','Bussi'],
  ['Ilmapuntari','Sää'],['Taskukello','Kello'],['Ajanotin','Sekuntikello'],['Suuntakompassi','Kompassi'],['Ostosopas','Liikkeet']
 ])add('Taskuvälineet','📒',name,'Avaa puhelimesta · '+app,()=>{resume();openPhone(app)});
 for(const [name,find] of [
  ['Pankin esite',()=>doors.filter(d=>d.bank)],['Nostokortti',()=>doors.map(d=>d.atm)],
  ['Kauppakassi',()=>doors.filter(d=>d.market)],['Tonttikartta',()=>level.userData.lots],
  ['Pysäköintilippu',()=>cars.filter(c=>c.owned)],['Kotikaupungin kartta',()=>[start]],
  ...['pool','station','school','prison'].map((key,i)=>[['Uimakortti','Poliisilaitoksen osoite','Lukujärjestys','Vankilan vierailulupa'][i],()=>level.userData.civic.filter(d=>d.civic===key)])
 ])add('Reitit','📍',name,'Opasta lähimpään kohteeseen',()=>{
  if(room||book.work)return shopNote('Käytä ulkona tehtävän päätyttyä.');
  const point=find().filter(inArea).sort((a,b)=>dist(player,a)-dist(player,b))[0];
  if(!point)return shopNote('Kohdetta ei löytynyt tästä kaupungista.');
  change(()=>{book.pin={...safePoint(point),city:cityKey()};workSpot(book.pin,'pin')},name+' · '+Math.round(dist(player,point))+' m');
 });
 for(const [name,color] of [['Sahrami',0xe8a31c],['Jää',0x86e5ff],['Kirsikka',0xbe1835],['Lila',0xb689ff],['Havu',0x167559],['Yö',0x161926],['Helmi',0xf3ede1],['Meri',0x1467ce],['Koralli',0xff684e],['Minttu',0x42ebbf]]){
  add('Kangasvärit','🎨',name+' · kangasväri','Värjää päällä oleva takki',()=>{
   if(book.look.worn.outfit)return shopNote('Vaihda ensin tavalliseen takkiin.');
   change(()=>{const id=book.look.worn.jacket;if(id)book.look.dyes[id]=color;else book.jacket=color;applyJacket()},'Takin väri · '+name);
  });
 }
 for(const [name,cut] of Object.entries({Lippalakki:'cap',Hiuskone:'short',Kiharrin:'curly',Hiusneula:'bun',Hiuslenkki:'tail'})){
  add('Tyyli','🪞',name,'Vaihda tyyli · '+haircuts[cut],()=>change(()=>{delete book.look.worn.hat;book.look.cut=cut;applyJacket()},haircuts[cut]));
 }
 for(const [name,color] of [['Kupari',0xb14321],['Vaalea',0xe8c982],['Hopea',0xbfc6ce],['Musta',0x19191b],['Ruskea',0x674029]])
  add('Tyyli','💈',name+' · hiusväri','Värjää hiukset',()=>change(()=>{book.look.hair=color;applyJacket()},'Hiukset · '+name));
 for(const [name,weather] of [['Aurinkokivi','sun'],['Sadesauva','rain'],['Sumupullo','fog'],['Sääviiri','auto']])
  add('Aika ja sää','🌤️',name,'Sää · '+({sun:'pouta',rain:'sade',fog:'sumu',auto:'vaihteleva'})[weather],()=>change(()=>book.prefs.weather=weather,name));
 for(const [name,hour] of [['Aamukello',6],['Aurinkokello',12],['Iltalyhty',18],['Yökynttilä',0]])
  add('Aika ja sää','🕰️',name,'Siirrä pelikello aikaan '+hour+'.00',()=>change(()=>book.prefs.hour=hour,name));
 add('Aika ja sää','⏳','Tiimalasi','Pysäytä tai käynnistä vuorokausi',()=>change(()=>book.prefs.freeze=!book.prefs.freeze,book.prefs.freeze?'Aika jatkuu':'Kello pysähtyi'));
 add('Aika ja sää','⏰','Herätyskello','Siirrä pelikelloa tunti eteenpäin',()=>change(()=>book.prefs.hour=(book.prefs.hour+1)%24,'Tunti eteenpäin'));
 const meter=(name,read)=>add('Mittarit','📟',name,'Mittaa paikan päällä',()=>{const message=name+' · '+read();shopNote(message);$('dialog').scrollTop=0});
 meter('Korkeusmittari',()=>Math.round(floorY(player.x,player.y)+player.jumpY)+' m');
 meter('GPS-vastaanotin',()=>Math.round(player.x)+' / '+Math.round(player.y)+' m');
 meter('Nopeustutka',()=>Math.round(Math.max(0,...cars.filter(c=>dist(c,player)<60).map(c=>abs(c.speed)*3.6)))+' km/h lähistön nopein');
 meter('Askelmittari',()=>Math.round(book.walk)+' m jalan');
 meter('Matkamittari',()=>Math.round(book.car+book.bike)+' m ajettu');
 meter('Kaikuluotain',()=>Math.round((room?poolDepth:lakeDepth)(player.x,player.y)*100)+' cm vettä');
 meter('Etäisyysmittari',()=>guide?.target?Math.round(dist(player,guide.target))+' m kohteeseen':'Valitse ensin opastuskohde');
 meter('Henkilölaskuri',()=>peds.filter(p=>dist(player,p)<50).length+' ihmistä 50 m säteellä');
 meter('Kaltevuusmittari',()=>Math.round(100*(floorY(player.x+sin(cam.yaw),player.y+cos(cam.yaw))-floorY(player.x,player.y)))+' % eteenpäin');
 meter('Kulutusmittari',()=>book.market.spent+' € lähikauppaan');
 add('Katutaide','🎨','Spraymaali','Maalaa katuun · klikkaa · X pois',()=>equipSprayer(100));
 add('Katutaide','💦','Vesipyssy','Pese maalijäljet · klikkaa · X pois',()=>equipSprayer(101));
 return tools;
}
function syncToolCards(){
 const wallet=$('bag-wallet');
 if(!wallet)return;
 const balance='Saldo '+player.money.toLocaleString('fi-FI')+' € · Omat esineet '+book.tools.length+' / '+(multiplayer?47:102);
 if(wallet.textContent===balance)return;
 wallet.textContent=balance;
 for(const button of $('bag-items').querySelectorAll('[data-tool]'))refreshToolButton(button);
}
function refreshToolButton(button){
 const i=Number(button.dataset.tool),price=stormRules.toolPrices[i];
 const owned=book.tools.includes(i),missing=price-player.money;
 button.disabled=!owned&&missing>0;
 button.textContent=owned?'Käytä':missing>0?'Puuttuu '+missing+' €':'Osta '+price+' €';
 button.id=(owned?'tool-':'buy-tool-')+i;
 button.parentNode.querySelector('.tool-price').textContent=owned?'✓ Oma · käytä rajatta':price+' € · kertaostos';
}
function toolShelf(root,combined=false,ownedOnly=false){
 const tools=bagTools(),row=ui(root,'div','','market-tools'),group=ui(row,'select'),search=ui(row,'input');
 group.setAttribute('aria-label','Esineryhmä');search.type='search';search.placeholder='Hae esinettä';
 for(const key of ['Kaikki',...new Set(tools.map(t=>t.group))])group.add(new Option(key,key));
 if(combined)row.remove();
 const info=ui(root,'p'),list=ui(root,'div');
 if(combined)info.remove();
 function display(){
  list.replaceChildren();
  for(const [index,t] of [...tools.entries()].sort(([i],[j])=>Number(j>=100)-Number(i>=100))){
   if(ownedOnly&&!book.tools.includes(index))continue;
   if(group.value!=='Kaikki'&&group.value!==t.group||!(t.name+' '+t.desc).toLowerCase().includes(search.value.trim().toLowerCase()))continue;
   const card=ui(list,'article');
   ui(card,'div',t.icon,'grocery-art');const body=ui(card,'div');
   ui(body,'strong',t.name);ui(body,'small',t.desc);
   card.dataset.search='esineet '+t.group;
   if(multiplayer&&!stormRules.onlineTool(index)){ui(body,'small','Vain yksinpelissä');continue}
   ui(body,'small','','tool-price');
   const button=btn(card,'',()=>{
    if(!card.isConnected)return;
    if(book.tools.includes(index)){t.use();return}
    const price=stormRules.toolPrices[index];
    if(player.money<price)return;
    if(multiplayer){multiplayer.design('tool'+index);return}
    const before=player.money;
    player.money-=price;book.tools.push(index);
    if(!saveGame()){
      player.money=before;book.tools.pop();shopNote('Tallennus estyi · ostos peruttu');return;
    }
    syncToolCards();shopNote(t.name+' ostettu · −'+price+' €');
   },false,'buy');
   button.dataset.tool=index;refreshToolButton(button);
  }
  info.textContent=ownedOnly&&!book.tools.length?'Ei vielä ostoksia. Avaa Esineet ja valitse Osta.':list.childElementCount+' / '+tools.length+' esinettä';
 }
 group.onchange=search.oninput=display;display();
}
