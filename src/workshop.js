const patterns=[['hood','puffer','coat','denim','pilot','varsity'],['cargo','wide','shorts','ski','capri','work'],['high','hike','rubber','snow']];
const suitPatterns=clothingRack.filter(x=>x.slot==='outfit'&&!x.stage);
function outfitFrom(d){
 if(d[0]==='base')return cleanLook({},[]);
 if(d[0]==='storm')return {worn:{outfit:stormRules.heroes[d[1]].id},dyes:{},cut:'short',pack:false};
 if(d[0]==='suit'){
  const id=(suitPatterns[d[1]]||stageLooks.filter(x=>book.clothes.includes(x.id))[d[1]-suitPatterns.length]).id;
  return {worn:{outfit:id},dyes:{[id]:d[4]},cut:'short',pack:false,suitPrints:{[id]:d[7]||null}};
 }
 const worn={},dyes={};
 ['jacket','pants','shoes'].forEach((slot,i)=>{const id=patterns[i][d[1+i]];worn[slot]=id;dyes[id]=d[i+4]});
 return {print:d[7]||null,worn,dyes,cut:'short',pack:false};
}
function kitFrom(d){return cleanCarStyle({print:d[7],door:d[3],rim:d[4],stripe:d[5],light:d[5],spokes:[5,8,12][d[6]]})}
function workshop(car=true,suit=false,index=0){
 if(!atTable())return;
 openMenu(false);disposeCatalogue();$('guide').hidden=true;$('shop').hidden=false;
 const root=$('offers');root.replaceChildren();shopNote('');
 $('balance').textContent='Suunnittelupaja  /  −02    ·    '+player.money+' €';
 btn(root,'Auto',()=>workshop(true),car).id='design-car';
 btn(root,'Vaatteet',()=>workshop(false),!car&&!suit).id='design-clothes';
 btn(root,'Asut',()=>workshop(false,true,max(0,suitPatterns.findIndex(x=>x.id===book.look.worn.outfit))),suit).id='design-suits';
 const screen=ui(root,'canvas');screen.width=600;screen.height=400;
 screen.style.cssText='display:block;width:100%;height:32vh;object-fit:contain;transform:scaleY(-1);touch-action:none;background:radial-gradient(#35516a,#101825);border-radius:14px;margin:10px 0';
 const preview=planPreview(screen,true);
 const suits=multiplayer?suitPatterns:[...suitPatterns,...stageLooks.filter(x=>book.clothes.includes(x.id))];
 const item=suits[index];
 const d=suit?['suit',index,0,0,book.look.dyes[item.id]??item.base,0,0]:car?['car',0,0x2455dc,0x15213c,0xffc05c,0x55ffe0,1]:['wear',0,0,0,0xcd374a,0x253750,0xeed080];
 const grid=ui(root,'div');grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px';
 function field(i,name,list){
  const label=ui(grid,'label',name);
  const el=ui(label,list?'select':'input');el.id='design-'+i;
  el.style.cssText='display:block;width:100%;height:38px;color:white;background:#203449;border:1px solid #587086;border-radius:6px;padding:4px';
  if(list)list.forEach((v,k)=>ui(el,'option',v).value=k);
  else{el.type='color';el.value='#'+d[i].toString(16).padStart(6,'0')}
  if(list)el.value=d[i];
  el.onchange=()=>{if(suit&&i===1)return workshop(false,true,+el.value);d[i]=list?Number(el.value):parseInt(el.value.slice(1),16);draw()};
 }
 if(car){
  field(1,'Korimalli',Array.from({length:6},(_,i)=>fleet[i*5].group));
  field(6,'Vanteet',['5 puolaa','8 puolaa','12 puolaa']);d[6]=0;
  ['Kori','Ovet','Vanteiden väri','Raidat ja valot'].forEach((n,i)=>field(2+i,n));
 }else if(suit){
  field(1,'Asu',suits.map(x=>x.title));
  field(4,'Asun väri');
 }else ['Yläosa','Housut','Kengät'].forEach((n,i)=>{
  field(1+i,n,patterns[i].map(id=>clothingRack.find(x=>x.id===id).title));
  field(4+i,n+' · väri');
 });
 const price=()=>suit&&!multiplayer&&!book.clothes.includes(item.id)?item.price:0;
 drawPad(root,d,draw,suit?item.id:'');
 ui(root,'p','Pyöritä esikatselua vetämällä. '+(car?(multiplayer?'Auto toimitetaan kadulle lähtöpaikkaasi. Oman auton muokkaus on maksuton.':'Auto lisätään kokoelmaan. Kutsu se ulkona tallista.'): 'Valmis asu puetaan heti.'));
 const done=btn(root,'',finish,false,'buy');done.id='design-make';
 function draw(){
  const m=fleet[d[1]*5];
  preview.show(car?{ride:m,paint:d[2],styleKit:kitFrom(d)}:{garment:outfitFrom(d)});
  done.textContent=car?(multiplayer?'Valmista 120 € / muokkaa omaa':ownsModel(m.id,'car')?'Päivitä '+m.title:'Valmista '+m.title+' · '+m.price+' €'):price()?'Osta ja pue · '+price()+' €':'Ompele ja pue asu';
 }
 function finish(){
  if(!atTable())return;
  if(multiplayer){multiplayer.design(d);resume();return}
  if(car){
   const m=fleet[d[1]*5],id=m.id,cost=ownsModel(id,'car')?0:m.price;
   if(player.money<cost)return shopNote('Rahat eivät riitä.');
   player.money-=cost;property.activeRide.car=id;property.collection[id]=property.vehicles.car=d[2];
   property.styles[id]=kitFrom(d);property.finishes[id]=0;property.wear.car??=newRideCondition();
   for(const c of [...cars])if(c.rideId===id){
    const {x,y,heading}=c;cars.splice(cars.indexOf(c),1);disposeGroup(c.g);ownedRide('car',x,y,heading,'parked',id);
   }
  }else{
   if(player.money<price())return shopNote('Rahat eivät riitä.');
   player.money-=price();
   const look=outfitFrom(d);
   if(suit)look.suitPrints={...book.look.suitPrints,...look.suitPrints};
   for(const id of Object.values(look.worn))if(!book.clothes.includes(id))book.clothes.push(id);
   Object.assign(book.look,{...look,dyes:{...book.look.dyes,...look.dyes}});applyJacket();
  }
  resume();toast(saveGame()?(car?'Auto on kokoelmassa':'Asu puettu'):'Tallennus estetty');
 }
 draw();
}
