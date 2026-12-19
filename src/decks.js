const deckNames=['Katu','Jättihalli','Uimahalli ja paja','Komentokeskus','Pelihalli','Mediastudio'];
const deckUses=[
 ['Sää','Kello','Sekuntikello','Kompassi','Muistilista','Laskin','Muistio'],
 arcadeTitles.slice(0,7),
 ['Musiikki','Edellinen kappale','Seuraava kappale','Toisto / tauko','Galleria','Mun Tube','Kuoripaja']
];
function deckMenu(){
 if(!nearBaseLift())return;
 openMenu(false);$('guide').hidden=true;$('shop').hidden=false;
 const root=$('offers');root.replaceChildren();shopNote('');
 $('balance').textContent='Hissi  /  Valitse kerros';
 for(let i=multiplayer?0:1;i<=5;i++){
  if(multiplayer&&i===1)continue;
  const title=(i?'−0'+i+'   ':'')+deckNames[i];
  btn(root,title,()=>{
   resume();
   if(multiplayer)return multiplayer.design(i?'floor'+i:'spa');
   rideBaseLift(i);
  },i===(room.deck||(room.lower?2:1)),'buy').id='deck-'+i;
 }
}
function station(){
 if(!room?.deck)return -1;
 return deckPoints.findIndex(([x,y])=>hypot(player.x-x,player.y-y)<3.15);
}
function deckHint(){
 const i=station();
 return i>=0?'E · '+deckUses[room.deck-3][i]:'−0'+room.deck+' · '+deckNames[room.deck]+' · Kävele laitteen luo';
}
function useStation(){
 const i=station();
 if(i<0)return;
 if(room.deck===3)return openPhone(deckUses[0][i]);
 if(room.deck===4){openComputer();arcadeMenu($('desktop'),true,i);return}
 const fn=[()=>openPhone('Musiikki'),()=>skipTune(-1),()=>skipTune(1),toggleTune,()=>openGallery('phone'),()=>openGallery('tube'),()=>openPhone('Kuoripaja')];
 fn[i]();
}
function buildDeck(box,sign){
 const n=room.deck-3,glow=[0x57f7e0,0xfd5eaf,0xffcb66][n],dark=0x101926;
 box(0,-.12,0,64,.24,48,[0x1d343c,0x331933,0x382f28][n]);
 sign(deckNames[room.deck].toUpperCase(),'#ffffff',12,2.4,0,4,23.4);
 for(const s of [-1,1]){
  box(s*27,3,0,.2,6,40,dark,true);
  box(s*26.85,3,0,.08,.08,40,glow,false,true);
  box(0,.01,s*18,53,.02,.1,glow,false,true);
 }
 deckPoints.forEach(([x,y],i)=>{
  const h=[1,2.45,1.3][n];
  box(x,h/2,y,3,h,1.8,dark,true).name='station-'+i;
  box(x,h,y,3.05,.08,1.84,glow,false,true);
  if(n===0)addPC(box,x,y,h,false,-1,1.35);
  if(n===1){
   box(x,1.63,y-.93,2.55,1.2,.08,0x2d1652);
   for(let j=0;j<7;j++)box(x+(j-3)*.32,1.6+.23*sin(j+i),y-1,.21,.21,.06,j%2?glow:0x84ebff,false,true);
  }
  if(n===2)for(const s of [-1,1]){
   const disc=mesh(new T.CylinderGeometry(.56,.56,.07,32),new T.MeshPhongMaterial({color:0x121212}),roomScene);
   disc.position.set(x+s*.77,h+.09,-y);
   box(x+s*.77,h+.14,y,.23,.02,.23,glow,false,true);
  }
  sign(deckUses[n][i],'#ffffff',4.4,.95,x,3.28,y-.93);
  box(x,.02,y-1.6,3,.035,.15,glow,false,true);
 });
}
