// Coordinates use the same local metres as furnishPlan. Only the current floor is active.
function homeActivities() {
  if (!homeNow() || room.bank || room.civic || room.market || onStairs()) return [];
  const a=layoutNow(), actions=[];
  function add(id,label,x,y,w,d) {
    const gap=hypot(max(0,abs(player.x-x)-w/2),max(0,abs(player.y-y)-d/2));
    actions.push({id,label,x,y,gap});
  }
  if(!a){
    add('sofa','Sohva · musiikki ja videot',0,3.51,3.6,1.1);
    for(const s of [-1,1]) add('books','Kirjahylly · lue tai pelaa',s*3.43,4,1.7,.7);
    add('table','Keittiön pöytä · tee ruokaa ja juomia',.75,1.28,1.3,1.12);
  } else {
    const {X,Y,upper,penthouse}=a;
    if(penthouse && upper){
      add('spa','Poreallas · rentoudu',-1.81,-1.3,3.04,2.9);
      add('bed','Sviitti · nuku',2.45,1.85,3.18,3.4);
    } else if(penthouse){
      add('books','Kirjasto · lue tai pelaa',X-.34,0,.64,5.4);
      add('cinema','Elokuvasali · Mun Tube',.9,-.35,4.42,2.9);
    } else if(upper){
      add('bed','Sänky · nuku',X-1.8,Y-1.75,2.04,2.42);
      add('closet','Vaatekaappi · vaihda tyyliä',X-.49,-Y+.66,.89,1.19);
    } else {
      const center=a.levels===2 ? .93 : 0;
      add('kitchen','Keittiö · tee ruokaa ja juomia',X-.43,-.54,.79,4.14);
      add('sofa','Olohuone · musiikki ja videot',center,Y-1.52,3.02,1.03);
      add('table','Pöytä · syö eväitä',center,Y-3.11,1.84,.87);
      if(room.plan.villa){
        add('dining','Ruokasali · tarjoile ateria',-2.25,.85,2.26,2.65);
        add('fire','Takka · sytytä tai sammuta',1,Y-.19,3.8,.27);
      }
    }
  }
  const pc=roomScene.userData.computer;
  if(pc && pc.up===!!a?.upper) add('pc','Tietokone · pelit ja studio',pc.x,pc.y,1.3,.65);
  return actions.sort((a,b)=>a.gap-b.gap);
}
function nearActivity(){
  const item=homeActivities()[0];
  return item?.gap<=1.55 && (item.id!=='pc'||computerReady()) ? item : null;
}
function setFire(on){
  const g=roomScene.userData;
  if(!g.flames)return;
  for(const flame of g.flames) flame.visible=on;
  g.hearth.intensity=on?1.7:0;
}
function homePanel(title,desc){
  openMenu(false);
  $('guide').hidden=true;
  const panel=$('home-activity');
  panel.replaceChildren();
  panel.hidden=false;
  ui(panel,'h1',title);
  ui(panel,'p',desc);
  return panel;
}
function homeGuide(){
  const panel=homePanel('Oman kodin opas','Kävele kalusteen viereen ja paina E. Valitse alta kohde, niin kamera kääntyy sitä kohti.');
  for(const item of homeActivities()){
    btn(panel,item.label+' · '+Math.ceil(item.gap)+' m',()=>{
      resume();
      cam.yaw=player.heading=atan2(item.x-player.x,item.y-player.y);
      cam.reach=null;
      toast(item.label+' · E');
    }).dataset.home=item.id;
  }
  if(room.plan?.villa)ui(panel,'p','F3 · Hissi  |  1 Ruokasali ja keittiö  ·  2 Makuuhuone ja studio  ·  3 Elokuvasali ja kirjasto  ·  4 Sviitti ja poreallas');
  if(onStairs())ui(panel,'p','Siirry ensin pois portailta.');
  btn(panel,'Takaisin',resume);
}
function useActivity(){
  const item=nearActivity();
  if(!item)return homeGuide();
  if(item.id==='pc')return openComputer();
  if(item.id==='closet')return openFitting();
  if(item.id==='kitchen'||(item.id==='table'&&!layoutNow()))return openPhone('Keittiö');
  if(item.id==='cinema')return openGallery('videos');
  const deco=book.decor[nickKey(homeNow())]??={};
  function finish(msg){
    if(paused)resume();
    toast(msg+(saveGame()?'':' · Tallennus estyi'));
  }
  if(item.id==='fire'){
    deco.fireOff=!deco.fireOff;
    setFire(!deco.fireOff);
    return finish(deco.fireOff?'Takka sammutettu':'Takka sytytetty');
  }
  const m=book.market;
  if(item.id==='spa'){
    m.boost.hyppy=max(m.boost.hyppy,120);
    m.boost.askel=max(m.boost.askel,120);
    return finish('Poreallas · Hyppy +10 % ja kävely +20 % · 2 min');
  }
  const panel=homePanel(item.label.split(' · ')[0],item.label.split(' · ')[1]);
  const action=(id,label,fn,disabled=false)=>{btn(panel,label,()=>{if(panel.hidden||!homeNow())return;if(id!=='read')panel.hidden=true;fn();},disabled).id='home-'+id;};
  if(item.id==='bed'){
    ui(panel,'p','Lepo siirtää pelikelloa ja antaa juoksuun 15 % lisää vauhtia 3 minuutiksi. Työ tai etsintä estää nukkumisen.');
    for(const n of [1,8])action('sleep-'+n,n===1?'Ota tunnin päiväunet':'Nuku 8 tuntia',()=>{
      book.prefs.hour=(book.prefs.hour+n)%24;
      m.boost.juoksu=max(180,m.boost.juoksu);
      finish('Heräsit klo '+hourText()+' · Juoksu +15 %');
    },!!book.work||!!player.wanted);
  }else if(item.id==='sofa'){
    action('music','Avaa musiikkisoitin',()=>openPhone('Musiikki'));
    action('videos','Katso Mun Tubea',()=>openGallery('videos'));
    action('games','Pelaa sohvalla',()=>openPhone('Pelit'));
  }else if(item.id==='books'){
    action('quiz','Pelaa maavisaa',()=>openPhone('Maavisa'));
    action('notes','Avaa oma muistio',()=>openPhone('Muistio'));
    action('read','Lue kaupunkiopasta',()=>{
      const i=(presets.indexOf(world)+1+presets.length)%presets.length;
      const town=presets[i];
      ui(panel,'p',town.name+' · Tontit löytyvät näiltä kaduilta — '+townLots(town).map(l=>l.street).join(', ')+'. Avaa koko kartta M-näppäimellä ulkona.');
      $('home-read').disabled=true;
    });
  }else{
    if(item.id==='dining') action('meal','Tarjoile illallinen · 15 € · kaikki liikkumisedut 2 min',()=>{
      if(player.money<15)return;
      mealAnimation('dinner','Illallinen',()=>{
      player.money-=15;
      m.hunger=m.thirst=0;
      for(const k of Object.keys(boosts))m.boost[k]=min(300,m.boost[k]+120);
      finish('Illallinen tarjoiltu · Kävely, juoksu ja hyppy tehostuivat');
      });
    },player.money<15||!m.hunger&&!m.thirst&&Object.values(m.boost).every(v=>v>=300));
    for(const [id,icon,label,,k,seconds] of groceries)if(m.bag[id])action(id,icon+' '+label+' × '+m.bag[id]+' · '+boosts[k],()=>{
      if(!m.bag[id])return;
      mealAnimation(id,label,()=>{
      consumePortion(m,id);m.boost[k]=min(300,m.boost[k]+seconds);
      finish(label+' · '+boosts[k]);
      });
    },m.boost[k]>=300&&!m[portions.get(id).key]);
    action('shop','Tilaa ruokaa lähikaupasta',()=>{resume();openShop();marketPage();});
  }
  action('cancel','Takaisin',resume);
}
