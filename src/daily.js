function readDaily(s){
 const point=p=>inArea(p)&&typeof p.city==='string'?{...safePoint(p),city:p.city}:null;
 return {stars:Array.isArray(s?.stars)?[...new Set(s.stars.filter(x=>typeof x==='string'&&x.length<80))].slice(0,100):[],
 parking:point(s?.parking),base:point(s?.base),timer:validStat(s?.timer,3600),
 reserve:validStat(s?.reserve),alarm:validStat(s?.alarm,24),remind:s?.remind===true,
 trip:validStat(s?.trip),wallet:Number.isFinite(s?.wallet)?s.wallet:null};
}
function tickDaily(dt){
 const a=book.daily;
 if(a.timer>0){
  a.timer=max(0,a.timer-dt);
  if(!a.timer){tone(880,.6,.18);toast('Ajastin päättyi',3200)}
 }
 if(a.alarm>0&&book.prefs.hour>=a.alarm&&book.prefs.hour<a.alarm+.02){
  a.alarm=0;tone(660,.8,.2);toast('Herätys · '+hourText());
 }
 if(a.remind&&max(book.market.hunger,book.market.thirst)>=60){
  a.remind=false;toast('Evästauko · T → Tavarat',3500);
 }
}
function dailyActions(){
 const actions=[],a=book.daily,p=book.prefs,m=book.market,spot=phoneSpot();
 let group;
 const add=(name,desc,use)=>actions.push({group,name,desc,use});
 const report=msg=>{shopNote(String(msg));$('dialog').scrollTop=0};
 const save=msg=>report(saveGame()?msg:'Tallennus estyi');
 const done=msg=>{const ok=saveGame();resume();toast(msg+(ok?'':' · Tallennus estyi'))};
 const nearest=points=>points.filter(inArea).sort((x,y)=>dist(spot,x)-dist(spot,y))[0];
 const route=q=>{
  if(book.work)return report('Päätä työ ennen reitin vaihtamista.');
  if(!q)return report('Kohdetta ei löytynyt tässä kaupungissa.');
  if(q.city&&q.city!==cityKey())return report('Muistipaikka on toisessa kaupungissa.');
  appRoute(q);
 };
 group='Kartta';
 for(const [key,name] of [['parking','Parkkipaikka'],['base','Tapaamispaikka']]){
  add(name+' muistiin','Tallenna nykyinen sijainti',()=>{
   if(!inArea(spot))return report('Siirry lähemmäs keskustaa.');
   a[key]={...safePoint(spot),city:cityKey()};save(name+' tallennettu');
  });
  add('Etsi '+name.toLowerCase(),'Opasta tallennettuun paikkaan',()=>route(a[key]));
 }
 add('Opastus pois','Poista oma karttaneula',()=>{if(book.work)return report('Työ on kesken');book.pin=guide=null;lastMap=-1;done('Opastus poistettu')});
 add('Lähin koti','Etsi omistamasi asunnon ovi',()=>route(nearest(doors.filter(d=>d.b&&ownsHome(d.b)))));
 add('Vapaa tontti','Etsi lähin myynnissä oleva maa-alue',()=>route(nearest(level.userData.lots.filter(d=>!lotDeed(d)))));
 add('Lähin suosikki','Opasta lähimpään merkittyyn paikkaan',()=>route(nearest(book.favorites.filter(d=>d.city===cityKey()))));
 add('Paikka suosikiksi','Tallenna sijainti kartan suosikkeihin',()=>{
  if(book.favorites.length>=40||!inArea(spot))return report('Suosikit täynnä tai paikka alueen ulkopuolella');
  if(book.favorites.some(f=>f.city===cityKey()&&dist(f,spot)<2))return report('Jo suosikeissa');
  book.favorites.push({...safePoint(spot),city:cityKey(),label:world.name+' · '+hourText()});save('Paikka lisätty');
 });
 add('Katso kohteeseen','Käännä kamera reitin suuntaan',()=>{
  const q=guide?.target;if(!q||room)return report('Valitse kohde ja siirry ulos');
  cam.yaw=atan2(q.x-spot.x,q.y-spot.y);done('Kamera kohti kohdetta');
 });
 group='Liikkeet';
 for(const kind of [0,2,3,4,5,6,8,9,10,11]){
  const title=['Kahvi ja leipä','','Vaatteet','Kukat','Kirjat ja levyt','Ruokapaikka','Kampaamo','','Elektroniikka','Sisustus','Korut ja kellot','Urheilukauppa'][kind];
  add(title,'Opasta lähimpään alan liikkeeseen',()=>route(nearest((level.userData.shops||[]).filter(s=>s.kind===kind))));
 }
 group='Ostoskorit';
 for(const [name,ids] of [
  ['Aamupala','bread milk apple'],['Retkipäivä','banana menu-lähdevesi menu-karjalanpiirakka'],
  ['Kahvitauko','menu-suodatinkahvi bun'],['Koululounas','menu-makaronilaatikko milk'],
  ['Pizzailta','menu-pepperonipizza soda-coke'],['Elokuvailta','pack-taffel pack-mix soda-sprite'],
  ['Kuntosali','banana menu-kivennäisvesi menu-mangosmoothie'],['Talvilounas','menu-lohikeitto menu-ruisleipä menu-kaakao'],
  ['Kesäherkut','menu-mansikat menu-vaniljajäätelö menu-persikkajäätee'],['Kahden piknik','apple apple bread bread juice juice']
 ]){
  const list=ids.split(' '),rows=list.map(id=>groceries.find(t=>t[0]===id));
  add(name,rows.length+' tuotetta · '+rows.reduce((n,r)=>n+r[3],0)+' € · tarkista ennen maksua',()=>{
   if(inCustody())return report('Kauppa ei ole käytössä täällä');
   if(list.some(id=>m.bag[id]+list.filter(k=>k===id).length>9))return report('Reppuun mahtuu 9 kutakin tuotetta.');
   resume();openShop();marketPage(list);
  });
 }
 group='Eväät';
 const owned=groceries.filter(r=>m.bag[r[0]]>0);
 function useBest(key,score){
  const rows=owned.filter(([id])=>portions.get(id).key===key);
  const item=rows.sort((x,y)=>score(y)-score(x))[0];
  if(!item||!m[key])return report(!item?'Repussa ei ole sopivia eväitä':'Ei tarvetta juuri nyt');
  const [id,,name,,bonus,seconds]=item;
  mealAnimation(id,name,()=>{consumePortion(m,id);m.boost[bonus]=min(300,m.boost[bonus]+seconds);done(name+' · '+needsText(m))});
 }
 for(const [key,label] of [['hunger','ruoka'],['thirst','juoma']]){
  add('Riittoisin '+label,'Käytä tehokkain repusta',()=>useBest(key,r=>portions.get(r[0]).amount));
  add('Sopivin '+label,'Minimoi vajaus ja hävikki',()=>useBest(key,r=>-abs(m[key]-portions.get(r[0]).amount)));
  add('Halvin '+label,'Käytä edullisin repusta',()=>useBest(key,r=>-r[3]));
 }
 add('Eväsmuistutus','Kerran kun nälkä tai jano on 60 %',()=>{a.remind=!a.remind;save(a.remind?'Muistutus päällä':'Muistutus pois')});
 add('Repun arvo','Laske eväiden kauppahinta',()=>report(owned.reduce((n,r)=>n+r[3]*m.bag[r[0]],0)+' €'));
 add('Riittävyys','Laske ruoan ja juomien vaikutukset',()=>report(['hunger','thirst'].map((key,i)=>(i?'Jano':'Nälkä')+' −'+owned.reduce((n,[id])=>n+(portions.get(id).key===key?m.bag[id]*portions.get(id).amount:0),0)+' %-yks.').join(' · ')));
 add('Täydennyskori','Täydennä peruseväät kahteen kappaleeseen',()=>{
  const list=['apple','bread','milk','juice'].flatMap(id=>Array(max(0,2-m.bag[id])).fill(id));
  if(!list.length||inCustody())return report('Ei täydennettävää tai kauppa suljettu');
  resume();openShop();marketPage(list);
 });
 group='Aika';
 for(const n of [1,5,15])add(n+' min ajastin','Mittaa aktiivista peliaikaa',()=>{a.timer=n*60;done('Ajastin käynnissä')});
 add('Ajastimen tilanne','Näytä jäljellä oleva aika',()=>report(Math.ceil(a.timer)+' s'));
 add('Peruuta ajastin','Poista ajanotto',()=>{a.timer=0;save('Ajastin pois')});
 for(const h of [7,12,21])add('Muistutus klo '+h,'Hälytys pelin kellon mukaan',()=>{a.alarm=h;save('Hälytys klo '+h)});
 add('Poista hälytys','Peruuta kellomuistutus',()=>{a.alarm=0;save('Hälytys poistettu')});
 add('Aikaa iltaan','Laske peliaika klo 21:een',()=>report(Math.ceil((45-p.hour)%24*60)+' peliminuuttia'));
 group='Matkat';
 const distance=()=>book.walk+book.car+book.bike;
 add('Aloita matka','Aseta matkan alkupiste',()=>{a.trip=distance();save('Matka nollattu')});
 add('Matkan pituus','Jalan ja ajoneuvoilla yhteensä',()=>report(Math.round(distance()-a.trip)+' m'));
 for(const [k,name] of Object.entries({swim:'Uintimatka',run:'Juoksumatka',air:'Lentomatka',water:'Vesimatka',rain:'Sadeajo',quad:'Mönkijämatka',patrol:'Partioajo'}))
  add(name,'Näytä kauden matka',()=>report(name+' · '+Math.round(book.season[k])+' m'));
 add('Ajotyyli','Kuinka suuri osa autoilusta on luistoa',()=>report((100*book.apps.drift/max(1,book.car)).toFixed(1)+' %'));
 group='Talous';
 add('Budjetin lähtösaldo','Muista mukana oleva käteinen',()=>{if(!Number.isFinite(player.money))return report('Testitilassa rajaton saldo');a.wallet=player.money;save('Saldo muistissa')});
 add('Budjetin muutos','Vertaa käteistä lähtösaldoon',()=>report(a.wallet===null?'Aseta lähtösaldo':(player.money-a.wallet)+' €'));
 add('Vararahasto','Varaa laskelmissa 20 % käteisestä',()=>{if(!Number.isFinite(player.money))return report('Testitilassa rajaton saldo');a.reserve=floor(player.money*.2);save('Suositeltu varaus '+a.reserve+' €')});
 add('Käyttövara','Käteinen vähennettynä varauksella',()=>report(max(0,player.money-a.reserve)+' €'));
 add('Säästötavoite','Laske puuttuva rahamäärä',()=>report(max(0,book.apps.goal-player.money-book.safe)+' € puuttuu'));
 add('Ajoneuvojen arvo','Omistettujen mallien listahinnat',()=>report(allRides.reduce((n,r)=>n+(Object.hasOwn(property.collection,r.id)?r.price:0),0)+' €'));
 add('Asujen arvo','Omistettujen vaatteiden listahinnat',()=>report(clothingRack.reduce((n,r)=>n+(book.clothes.includes(r.id)?r.price||0:0),0)+' €'));
 add('Tulot ja sakot','Palkat ja sakot rinnakkain',()=>report('Palkat '+book.wages+' € · Sakot '+book.fines+' €'));
 add('Kotikassa','Laske käteinen ja säästöt',()=>report(player.money+book.safe+' €'));
 add('Edullisin ajoneuvo','Halvin vielä hankkimaton kulkupeli',()=>{const r=allRides.filter(v=>!Object.hasOwn(property.collection,v.id)).sort((x,y)=>x.price-y.price)[0];report(r?r.title+' · '+r.price+' €':'Omistat kaikki')});
 group='Musiikki';
 add('Toisto tai tauko','Jatka soittoa tai keskeytä',()=>{toggleTune();resume()});
 for(const d of [-1,1])add(d>0?'Seuraava kappale':'Edellinen kappale','Vaihda paikallista kappaletta',()=>{skipTune(d);resume()});
 add('Kappale alusta','Palaa alkuun',()=>{radio.audio.currentTime=0;resume()});
 add('Sekoita','Vaihda satunnaistoisto',()=>{radio.shuffle=!radio.shuffle;saveRadio();report(radio.shuffle?'Satunnainen':'Järjestyksessä')});
 add('Tykkää tai poista tykkäys','Muuta nykyisen kappaleen suosikkia',()=>{if(radio.likes.has(radio.track))radio.likes.delete(radio.track);else radio.likes.add(radio.track);saveRadio();report(radio.likes.size+' suosikkia')});
 for(const [key,title] of [['liked','Soita suosikkeja'],['inst','Soita instrumentaaleja'],['voice','Soita laulettuja'],['local','Soita kaikkia']])
  add(title,'Vaihda musiikkivalikoimaa',()=>{const old=[radio.filter,radio.station];radio.filter=key;radio.station=0;if(!radioList().some(localSong)){[radio.filter,radio.station]=old;return report('Ei paikallisia kappaleita tässä ryhmässä')}skipTune(1);resume()});
 group='Näkyvyys';
 for(const [key,name] of [['contrast','Kontrasti'],['large','Suuret ohjeet'],['shadows','Varjot'],['invert','Käänteinen hiiri']])
  add(name,'Vaihda päälle tai pois',()=>{p[key]=!p[key];configure();done(name+(p[key]?' käytössä':' pois'))});
 for(const [key,n,name] of [['mini',.6,'Laaja pienoiskartta'],['mini',2.4,'Tarkka pienoiskartta'],['sensitivity',.5,'Tarkkuushiiri'],['sensitivity',1.5,'Nopea hiiri']])
  add(name,'Aseta kerroin '+n,()=>{p[key]=n;lastMap=-1;done(name)});
 add('Kamera lähelle','Kuvaa hahmoa läheltä',()=>{cam.dist=2.4;done('Lähikuva')});
 add('Kamera taakse','Palauta tavallinen seuranta',()=>{cam.yaw=player.inCar?.heading??player.heading;cam.pitch=.208;cam.dist=5.25;done('Seuranta')});
 group='Varusteet ja lemmikit';
 for(const [id,title] of companions)add('Kutsu '+title,'Oma lemmikki seuraamaan',()=>{if(!Object.hasOwn(book.pets.names,id))return report('Hanki lemmikki ensin kaupasta');book.pets.active=id;done(book.pets.names[id]+' mukana')});
 add('Lemmikki lepäämään','Keskeytä seuraaminen',()=>{book.pets.active=null;done('Lemmikki lepää')});
 for(const [key,title] of [['glasses','Silmälasit'],['pack','Selkäreppu']])add(title,'Näytä tai piilota',()=>{book.look[key]=!book.look[key];applyJacket();done(title+(book.look[key]?' päällä':' pois'))});
 add('Juoksulukko','Vaihda kävely ja juoksu',()=>{toggleRun=!toggleRun;done(toggleRun?'Juoksu':'Kävely')});
 add('Ajovalokytkin','Vaihda ajovalot',()=>{lamps=!lamps;done(lamps?'Valot päällä':'Valot pois')});
 add('Nopeusvahti','Vaihda nopeusrajoitin',()=>{limiter=!limiter;done(limiter?'Rajoitin päällä':'Rajoitin pois')});
 add('Vaatehuolto','Poista omat värjäykset päällä olevista vaatteista',()=>{for(const id of Object.values(book.look.worn))delete book.look.dyes[id];book.jacket=null;applyJacket();done('Alkuperäiset värit')});
 return actions;
}
function dailyShelf(root,combined=false){
 const actions=dailyActions(),stars=book.daily.stars;
 const top=ui(root,'div','','market-tools');
 const select=ui(top,'select'),search=ui(top,'input');
 select.setAttribute('aria-label','Arjen ryhmä');search.type='search';search.placeholder='Hae toimintoa';
 search.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
 for(const name of ['Kaikki','★ Suosikit',...new Set(actions.map(x=>x.group))])select.add(new Option(name,name));
 const count=ui(root,'p'),list=ui(root,'div');
 if(combined){top.remove();count.remove()}
 function display(){
  list.replaceChildren();
  for(const [i,t] of actions.entries()){
   const liked=stars.includes(t.name);
   if(select.value!=='Kaikki'&&!(select.value==='★ Suosikit'?liked:select.value===t.group))continue;
   if(!(t.name+' '+t.desc+' '+t.group).toLowerCase().includes(search.value.trim().toLowerCase()))continue;
   const card=ui(list,'article');
   const star=btn(card,liked?'★':'☆',()=>{
    if(liked)stars.splice(stars.indexOf(t.name),1);else stars.push(t.name);
    if(!saveGame())shopNote('Tallennus estyi');display();
   });
   star.setAttribute('aria-label','Suosikki · '+t.name);star.setAttribute('aria-pressed',String(liked));
   star.style.cssText='font-size:20px;padding:4px;color:#ffda76;background:transparent';
   const text=ui(card,'div');ui(text,'strong',t.name);ui(text,'small',t.desc);
   card.dataset.search='arki '+t.group;
   btn(card,'Käytä',t.use,false,'buy').id='daily-'+i;
  }
  count.textContent=list.childElementCount+' / '+actions.length+' · ★ '+stars.length+' suosikkia';
 }
 search.oninput=select.onchange=display;display();
}
