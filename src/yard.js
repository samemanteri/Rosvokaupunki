// Slot numbers and product IDs are stable save keys. Local +Z points toward the street.
const yardPrices=new Map([
 [65,85],[66,18],[69,22],[101,120],[100,95],[80,220],[81,240],[83,35],
 [86,44],[70,125],[71,135],[72,75],[75,55],[77,180],[50,32],[55,15],
 [58,27],[39,65],[33,55],[31,38],[98,150],[99,115],[90,90],[85,40]
]);
const yardSlots=[
 [-3.6,7.85,'Etupiha vasen'],[3.6,7.85,'Etupiha oikea'],
 ...[-1,1].flatMap(s=>[4.4,1.35,-1.7,-4.75].map((v,i)=>[s*7.85,v,(s<0?'Vasen':'Oikea')+' sivu '+(i+1)])),
 ...[-5,-1.7,1.7,5].map((u,i)=>[u,-7.45,'Takapiha '+(i+1)])
];
function readYard(data){
 const slots=new Set();
 return (Array.isArray(data)?data:[]).filter(o=>{
   if(!o||!yardPrices.has(o.id)||!Number.isInteger(o.slot)||!yardSlots[o.slot]||slots.has(o.slot))return false;
   slots.add(o.slot);return true;
 }).map(o=>({id:o.id,slot:o.slot,turn:[1,2,3].includes(o.turn)?o.turn:0}));
}
function yardName(id){
 return id===100?'Pihagrilli':id===101?'Puutarhapenkki':parkModel(id).name;
}
function yardModel(id){
 const group=new T.Group();
 if(id<100){
   const geo=parkModel(id).geometry,b=geo.boundingBox,size=b.getSize(V(0,0,0)),center=b.getCenter(V(0,0,0));
   const scale=min(1.25,2.25/max(size.x,size.z),3.7/size.y);
   const item=mesh(geo,new T.MeshLambertMaterial({vertexColors:true}),group);
   item.scale.setScalar(scale);
   item.position.set(-center.x*scale,-b.min.y*scale,-center.z*scale);
 }else{
   const dark=0x223342,wood=0xb36a37;
   function box(x,y,z,w,h,d,color){
     const piece=mesh(new T.BoxGeometry(w,h,d),new T.MeshPhongMaterial({color:col(color)}),group);
     piece.position.set(x,y,z);return piece;
   }
   for(const s of [-1,1]){
     for(const z of [-1,1])box(s*(id===100 ? .42:.76),.24,z*.23,.076,.48,.075,dark);
     if(id===101){
       box(s*.76,.69,-.23,.077,.59,.071,dark);
       box(s*.76,.56,.18,.07,.29,.07,dark);
       box(s*.76,.72,0,.11,.053,.59,wood);
     }
   }
   if(id===101){
     for(let j=0;j<4;j++)box(0,.466,-.24+.16*j,1.83,.078,.147,wood);
     for(let j=0;j<3;j++)box(0,.64+j*.15,-.176,1.84,.132,.065,wood);
   }else{
     box(0,.54,0,.94,.59,.57,dark);
     box(0,.87,0,1.66,.08,.72,0x959c9c);
     box(0,1.04,0,1.05,.31,.68,0x973b28);
     box(0,1.05,.36,.78,.05,.11,dark);
     for(let j=-1;j<=1;j++)box(j*.27,.74,.3,.085,.085,.064,0xffcf80);
   }
 }
 const size=new T.Box3().setFromObject(group).getSize(V(0,0,0));
 group.userData.radius=clamp(max(size.x,size.z)*.48,.21,1.08);
 group.userData.center=size.y/2;
 group.userData.zoom=12/max(size.y,size.x,size.z,.65);
 return group;
}
function yardPoint(p,slot){
 const [u,v]=yardSlots[slot];
 return lotPoint(p,u,v);
}
function yardAvailable(p,slot){
 if(p.door.plan.villa&&slot===1)return false;
 const q=yardPoint(p,slot),road=roadAt(q.x,q.y);
 return !blocked(q.x,q.y,1.16)&&road.d>road.r.w/2+1.12&&lakeDepth(q.x,q.y)===0&&
   doors.every(d=>dist(q,d)>2.05)&&level.userData.shops.every(d=>dist(q,d)>1.65);
}
function installYard(p,o){
 const q=yardPoint(p,o.slot),{x,y}=q,item=yardModel(o.id),radius=item.userData.radius;
 const up=V(height(x-.5,y)-height(x+.5,y),1,height(x,y+.5)-height(x,y-.5)).normalize();
 item.position.set(x,height(x,y)-.012,-y);
 item.rotation.y=PI-p.angle+o.turn*PI/2;
 item.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(V(0,1,0),up));
 level.add(item);
 const block={x,y,radius,x0:x-radius,x1:x+radius,y0:y-radius,y1:y+radius};
 indexBlock(block);
 (p.yardItems??=new Map()).set(o.slot,{item,block});
}
function removeYard(p,slot){
 const placed=p.yardItems?.get(slot);
 if(!placed)return;
 disposeGroup(placed.item);
 for(const cells of grid.values()){
   const i=cells.indexOf(placed.block);
   if(i>=0)cells.splice(i,1);
 }
 p.yardItems.delete(slot);
}
function yardShop(){
 disposeCatalogue();
 const root=$('offers');root.replaceChildren();shopNote('');
 $('dialog').scrollTop=0;
 btn(root,'← Kauppaan',()=>showOffers());
 ui(root,'h2','Pihapuoti');
 const lots=level.userData.lots.filter(p=>p.door&&lotDeed(p)).sort((a,b)=>dist(a,room||player)-dist(b,room||player));
 if(!lots.length){
   ui(root,'p','Rakenna ensin talo omalle tontille tässä kaupungissa.');
   if(level.userData.lots.length)btn(root,'Tontit ja talot',plotShop);
   return;
 }
 function menu(id,label){
   const e=ui(root,'select');e.id=id;e.setAttribute('aria-label',label);
   e.style.cssText='width:100%;padding:9px;margin:4px 0;border-radius:8px;background:#233b4b;color:white';
   return e;
 }
 const site=menu('yard-site','Talo');
 lots.forEach((p,i)=>ui(site,'option',p.number+' · '+p.street+' · '+p.door.plan.name).value=i);
 const screen=ui(root,'canvas');screen.width=600;screen.height=330;
 screen.style.cssText='display:block;width:100%;transform:scaleY(-1);touch-action:none;border-radius:12px;background:linear-gradient(#1b3946,#10222b)';
 const preview=planPreview(screen,true);
 const slot=menu('yard-slot','Paikka'),product=menu('yard-product','Tavara');
 for(const [id,price] of yardPrices)ui(product,'option',yardName(id)+' · '+price+' €').value=id;
 const status=ui(root,'p'),actions=row(root);
 const rotate=btn(actions,'Käännä 90°',()=>{turns=(turns+1)%4;draw()});
 const buy=btn(actions,'',()=>commit(),false,'buy');buy.id='yard-buy';
 const sell=btn(actions,'',()=>commit(true));sell.id='yard-sell';
 const visit=btn(root,'Käy pihassa',()=>visitLot(p));visit.disabled=!!lotLock();
 let p,deed,turns=0,current;
 function refresh(prefer){
   p=lots[Number(site.value)];deed=lotDeed(p);deed.yard??=[];
   slot.replaceChildren();
   yardSlots.forEach(([, ,name],i)=>{
     const entry=deed.yard.find(o=>o.slot===i);
     if(entry||yardAvailable(p,i))ui(slot,'option',name+' · '+(entry?yardName(entry.id):'Vapaa')).value=i;
   });
   if(prefer!=null)slot.value=String(prefer);
   $('balance').textContent='Saldo  '+player.money+' €';
   pickSlot();
 }
 function pickSlot(){
   current=deed.yard.find(o=>o.slot===Number(slot.value));
   if(current)product.value=current.id;
   turns=current?.turn||0;product.disabled=!!current;draw();
 }
 function draw(){
   const id=Number(product.value),price=yardPrices.get(id);
   preview.show({yard:id,turns});
   status.textContent=!slot.value?'Ei sopivaa paikkaa.':yardName(id)+' · '+turns*90+'° · '+deed.yard.length+' pihatuotetta';
   buy.textContent=current?'Tallenna suunta':player.money<price?'Puuttuu '+(price-player.money)+' €':'Osta · '+price+' €';
   buy.disabled=!slot.value||(current?turns===current.turn:player.money<price);
   sell.hidden=!current;sell.textContent='Myy · '+floor(price/2)+' €';
 }
 function commit(selling=false){
   if(!root.contains(buy)||!paused||!slot.value)return;
   const i=Number(slot.value),id=Number(product.value),price=yardPrices.get(id),q=yardPoint(p,i);
   if(!price||!yardSlots[i]||deed.yard.find(o=>o.slot===i)!==current)return;
   if(selling===true){
     if(!current)return;
     removeYard(p,i);deed.yard.splice(deed.yard.indexOf(current),1);player.money+=floor(price/2);
   }else if(current){
     removeYard(p,i);current.turn=turns;installYard(p,current);
   }else{
     if(player.money<price||!yardAvailable(p,i))return;
     if((!room&&dist(q,player)<1.6)||cars.some(c=>dist(c,q)<3.8)||peds.some(a=>dist(a,q)<1.6)){
       status.textContent='Paikalla on este. Valitse toinen paikka tai siirry kauemmas.';return;
     }
     const entry={id,slot:i,turn:turns};
     installYard(p,entry);deed.yard.push(entry);player.money-=price;
   }
   refresh(i);
   status.textContent=saveGame()?'Tallennettu · '+yardName(id):'Tallennus estetty';
 }
 site.onchange=()=>refresh();slot.onchange=pickSlot;product.onchange=draw;
 refresh();
}

