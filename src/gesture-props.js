// Each prop belongs to one rig. Its lifetime follows the synchronized gesture.
const gestureItems=new Map([[128,"Painava vasara"],[129,"Ukkosvasara"],[125,"Ukkosvasara"],[126,"Lentävä vasara"],[127,"Miekka"],[48,'Nyrkkeilyhanskat'],[52,'Sukset ja sauvat'],[53,'Jousi'],[54,'Koripallo'],[55,'Tennismaila ja pallo'],[56,'Mela'],[58,'Kitara'],[60,'Koskettimet'],[61,'Viulu ja jousi'],[64,'DJ-pöytä'],[66,'Huilu'],[67,'Trumpetti'],[68,'Rannekello'],[72,'Ratti'],[74,'Harava'],[77,'Kiikarit'],[94,'Konfetti'],[103,'Sukellusmaski'],[116,'Peruna'],[118,'Kärpänen'],[119,'Popcorn'],[120,'Banaaninkuori'],[59,'Rumpukapulat'],[62,'Tahtipuikko'],[63,'Mikrofoni'],[65,'Marakassit'],[69,'Puhelin'],[70,'Puhelin'],[71,'Kamera'],[75,'Pesusieni'],[76,'Kahvimuki'],[93,'Pokaali'],[115,'Kärpäslätkä'],[124,'Mattopiiska']]);
function clearGestureItems(p){
 if(!p.heldItems)return;
 for(const o of p.heldItems.objects)disposeGroup(o);
 p.heldItems=null;
}
function makeGestureItem(id,side){
 const root=new T.Group();
 const gold=0xffbe38,dark=0x172433,white=0xfff3dc,red=0xe03c35,teal=0x19bca6;
 function add(geo,color,x,y,z){
  const m=new T.MeshPhongMaterial({color:col(color),shininess:color===gold?90:28,specular:color===gold?0xffdc81:0x343434});
  const o=mesh(geo,m,root,false);o.position.set(x,y,z);return o;
 }
 const bar=(w,h,d,color,x,y,z)=>add(new T.BoxGeometry(w,h,d),color,x,y,z);
 const rod=(r,h,color,y,top=r)=>add(new T.CylinderGeometry(top,r,h,20),color,0,y,0);
 const ball=(r,color,y)=>add(new T.SphereGeometry(r,16,12),color,0,y,0);
 const hoop=(r,d,color,x,y)=>add(new T.TorusGeometry(r,d,8,28),color,x,y,0);
 if(side==='rock'){
  add(new T.DodecahedronGeometry(.52),0x526071,0,.24,0).scale.set(1,.85,.82);
  for(let i=0;i<7;i++)add(new T.IcosahedronGeometry(.16+.04*sin(i)),0x798795,.43*cos(i),.08,.36*sin(i));
  hoop(.13,.012,gold,0,.605).rotation.x=PI/2;
 }else if(id===127){
  rod(.03,.31,0x522635,0);ball(.053,gold,.17);
  bar(.38,.045,.073,gold,0,-.15,0);
  add(new T.OctahedronGeometry(.067),0x15cedb,0,-.15,0);
  rod(.007,.81,0xd1e8fa,-.57,.063).scale.z=.43;
  bar(.012,.65,.025,0x3371a2,0,-.49,0);
 }else if(id===125||id===126||id===128||id===129){
  rod(.034,.56,0x663124,.1);
  for(let j=0;j<9;j++)rod(.038,.013,gold,-.15+j*.058);
  ball(.057,gold,-.18);
  bar(.41,.235,.22,0x243b59,0,.42,0);
  for(const s of [-1,1]){
   bar(.067,.26,.25,0xaabbd3,s*.21,.42,0);
   bar(.018,.244,.23,gold,s*.147,.42,0);
   const jewel=add(new T.OctahedronGeometry(.085),teal,0,.42,s*.118);
   jewel.material.emissive.setHex(0x00baff);
  }
  if(id===125){
   const bolt=new T.Group();root.add(bolt);root.userData.bolt=bolt;
   let x=0;
   for(let j=0;j<13;j++){
    const dx=.28*sin(7.7*j+1),seg=bar(.031,Math.hypot(dx,.32)+.018,.031,white,x+dx/2,.55+.32*(j+.5),0);
    seg.rotation.z=-Math.atan2(dx,.32);seg.material.emissive.setHex(0x79dcff);bolt.add(seg);x+=dx;
   }
  }
 }else if(side==='skiL'||side==='skiR'){
  bar(.088,.028,1.66,teal,0,0,0);
  bar(.088,.025,.21,red,0,.038,-.922).rotation.x=.38;
 }else if(side==='drum'){
  rod(.26,.26,red,0);rod(.265,.021,white,.131);rod(.265,.021,gold,-.13);rod(.029,.84,dark,-.51);
 }else if(id===48){
  ball(.098,red,.02).scale.set(.91,1.22,1);
  rod(.072,.066,dark,-.084);rod(.073,.021,white,-.074);
  const thumb=ball(.049,red,.005);thumb.position.x=side==='r'?-.068:.068;
 }else if(id===52){
  rod(.012,1.48,teal,-.57);rod(.026,.19,dark,.02);rod(.072,.015,dark,-1.23);
 }else if(id===53){
  const curve=new T.CatmullRomCurve3([V(0,-.52,.19),V(0,-.31,.044),V(),V(0,.31,.044),V(0,.52,.19)]);
  add(new T.TubeGeometry(curve,24,.018,7,false),0x914423,0,0,0);
  rod(.026,.18,dark,0);
  for(const s of [-1,1])bar(.004,.56,.004,white,0,s*.26,.29).rotation.x=-s*.37;
 }else if(id===54){
  ball(.122,0xe66a21,0);
  for(const a of [0,PI/2])hoop(.121,.004,dark,0,0).rotation.y=a;
  hoop(.121,.004,dark,0,0).rotation.x=PI/2;
 }else if(id===55){
  if(side==='l')ball(.041,0xc3ee39,0);
  else{
   rod(.017,.37,dark,.085);rod(.021,.15,teal,-.025);
   hoop(.145,.014,red,0,.423).scale.y=1.34;
   for(let j=-4;j<=4;j++){
    const len=.277*sqrt(1-(j/5)**2);
    bar(.002,len*1.34,.002,white,j*.028,.423,0);
    bar(len,.002,.002,white,0,.423+j*.038,0);
   }
  }
 }else if(id===56){
  rod(.018,1.55,dark,0);
  for(const s of [-1,1])ball(.1,teal,s*.81).scale.set(1,2.4,.22);
 }else if(id===58){
  ball(.21,0xad2921,0).scale.set(1,1,.29);
  ball(.154,red,.183).scale.z=.35;
  bar(.088,.77,.045,0x542a17,0,.53,0);bar(.128,.165,.053,gold,0,.97,0);
  for(let i=-2;i<=2;i++)bar(.003,1.08,.004,white,.013*i,.43,-.062);
  bar(.12,.026,.014,dark,0,-.111,-.064);
 }else if(id===60||id===64){
  bar(1.09,.088,.34,dark,0,-.065,0);
  for(const s of [-1,1])bar(.048,.83,.048,dark,.39*s,-.5,0);
  if(id===60){
   for(let i=0;i<24;i++){
    const x=(i-11.5)*.043;
    bar(.04,.04,.255,white,x,0,.028);
    if(![2,6].includes(i%7)&&i<23)bar(.024,.043,.15,0x15141c,x+.021,.028,-.024);
   }
  }else{
   for(const s of [-1,1]){
    const disc=rod(.15,.024,0x161522,0);disc.position.x=s*.31;
    const label=rod(.056,.026,s===1?teal:red,.003);label.position.x=s*.31;
    for(let i=0;i<5;i++)bar(.025,.034,.062,i%2?teal:gold,s*(.025+i*.028),0,.05);
   }
  }
 }else if(id===61){
  if(side==='r'){
   rod(.007,.68,0x5e371a,.19);bar(.007,.63,.009,white,.019,.19,0);
  }else{
   for(const y of [-.21,-.055])ball(.092,0xb45619,y).scale.set(1,1.17,.43);
   bar(.041,.47,.03,dark,0,.026,-.036);
   for(const x of [-.01,0,.01])bar(.003,.46,.003,white,x,.023,-.053);
  }
 }else if(id===66){
  rod(.017,.68,0xc8d7e5,0);
  for(let i=-4;i<=4;i++)rod(.021,.011,gold,i*.056);
 }else if(id===67){
  rod(.024,.41,gold,0);rod(.026,.154,gold,.24,.122);rod(.103,.004,0x774217,.318);
  for(let i=-1;i<=1;i++)bar(.027,.14,.026,gold,0,.016+i*.039,.058);
 }else if(id===68){
  rod(.054,.044,dark,0);bar(.071,.064,.023,gold,0,0,-.05);bar(.059,.055,.024,dark,0,0,-.054);
  bar(.004,.024,.004,white,0,.01,-.068);bar(.023,.004,.004,white,.01,0,-.068);
 }else if(id===72){
  hoop(.226,.024,dark,0,0);ball(.077,dark,0).scale.z=.58;
  for(let i=0;i<3;i++){const a=i*TAU/3;bar(.036,.202,.024,0x86909b,.117*sin(a),-.117*cos(a),0).rotation.z=a}
 }else if(id===74){
  rod(.019,1.36,0xbe8747,-.31);bar(.51,.044,.038,teal,0,-.99,0);
  for(let i=-6;i<=6;i++)bar(.014,.019,.131,dark,i*.04,-1.01,.058);
 }else if(id===77||id===103){
  for(const s of [-1,1]){
   const x=s*(id===77?.065:.048);
   const tube=rod(id===77?.055:.048,id===77?.21:.041,dark,0);tube.rotation.x=PI/2;tube.position.x=x;
   const lens=rod(.039,.012,teal,0);lens.rotation.x=PI/2;lens.position.set(x,0,id===77?-.109:-.023);
  }
  bar(.11,.028,.026,dark,0,0,0);
  if(id===103)bar(.018,.285,.019,red,.107,.081,.034);
 }else if(id===94||id===119){
  for(let i=0;i<32;i++){
   const o=id===94?bar(.029,.059,.006,[teal,gold,red,0xff69ba][i%4],0,0,0):ball(.027,i%3?white:gold,0);
   o.userData.phase=i*2.39996;
  }
 }else if(id===116){
  ball(.068,0xc78740,0).scale.x=1.32;
  for(let i=0;i<6;i++)add(new T.SphereGeometry(.006,6,5),0x704625,.055*sin(i),.04*cos(i),-.052);
 }else if(id===118){
  ball(.016,dark,0);
  for(const s of [-1,1]){const wing=ball(.016,0xa3dbee,.013);wing.position.x=.018*s;wing.scale.z=.28}
 }else if(id===120){
  for(let j=0;j<3;j++){
   const a=j*TAU/3;
   add(new T.ConeGeometry(.041,.201,7),0xffcf18,.078*sin(a),.019,.078*cos(a)).rotation.set(PI/2,a,0,'YXZ');
  }
  rod(.018,.092,0xf5c11a,.045);
 }else if(id===59||id===62){
  rod(.009,.405,id===59?0xe7ae69:white,.12,.005);
  rod(.012,.103,dark,-.023);
  ball(.011,id===59?0xffdda0:gold,.325);
 }else if(id===63){
  rod(.019,.234,dark,.023,.03);rod(.031,.014,teal,.109);
  ball(.051,0x8293a5,.164);rod(.052,.009,dark,.163);
  bar(.013,.029,.006,red,0,.064,-.026);
 }else if(id===65){
  rod(.016,.24,0xb36a33,.037);
  ball(.074,side==='l'?red:teal,.189).scale.y=1.27;
  rod(.076,.03,gold,.19);rod(.071,.011,white,.15);rod(.071,.011,white,.23);
 }else if(id===69||id===70){
  bar(.096,.186,.018,teal,0,.021,0);
  bar(.089,.174,.005,dark,0,.021,.01);
  bar(.079,.15,.003,0x59bfeb,0,.024,.014);
  for(const x of [-.027,.001])add(new T.CylinderGeometry(.012,.012,.007,16),dark,x,.087,-.012).rotation.x=PI/2;
 }else if(id===71){
  bar(.229,.135,.086,dark,0,0,0);bar(.224,.028,.09,0xb3bfc9,0,.047,0);
  bar(.069,.038,.058,dark,0,.081,0);
  for(const [r,z,color] of [[.064,-.062,dark],[.058,-.09,0x83909c],[.046,-.104,0x153b60]])
   add(new T.CylinderGeometry(r,r,.034,24),color,0,0,z).rotation.x=PI/2;
 }else if(id===75){
  bar(.158,.088,.07,0xffdb43,0,0,-.03);bar(.158,.088,.017,teal,0,0,-.073);
 }else if(id===76){
  rod(.055,.151,0xce4b30,.009,.071);rod(.067,.064,white,.005,.073);
  rod(.076,.014,white,.09);rod(.069,.012,0x553423,.098);
 }else if(id===93){
  rod(.13,.062,dark,-.136);rod(.123,.018,gold,-.098);
  rod(.039,.184,gold,0);rod(.055,.21,gold,.184,.146);
  rod(.15,.021,gold,.293);rod(.128,.009,0xb77918,.305);
  for(const s of [-1,1])hoop(.081,.015,gold,s*.139,.208).scale.y=1.12;
  bar(.113,.033,.005,gold,0,-.134,-.13);
 }else if(id===115){
  rod(.013,.39,teal,.108);bar(.158,.186,.013,red,0,.376,0);
  for(let i=-3;i<=3;i++)bar(.008,.155,.016,0x942930,i*.019,.376,0);
 }else if(id===124){
  rod(.017,.51,0xb97939,.17);
  for(const s of [-1,0,1])hoop(.084,.011,0xe6b263,s*.057,.516).scale.y=1.62;
 }
 return root;
}
function updateGestureItems(p){
 const id=p.emote;
 if(p.heldItems&&p.heldItems.id!==id)clearGestureItems(p);
 if(!gestureItems.has(id))return;
 const t=clock-p.emoteStart;
 const sides=id===127?['r','rock']:id===52?['r','l','skiL','skiR']:id===59?['r','l','drum']:
    [48,55,61,65].includes(id)?['r','l']:[53,68].includes(id)?['l']:['r'];
 if(!p.heldItems){
  const objects=sides.map(side=>{
   const item=makeGestureItem(id,side);
   p.body.add(item);return item;
  });
  p.heldItems={id,objects};
 }
 p.body.updateWorldMatrix(true,true);
 const grip=side=>{
  const joint=p.parts[side+'Elbow'];
  return p.body.worldToLocal(joint.localToWorld(V(0,-.326,-.023)));
 };
 for(const [i,side] of sides.entries()){
  const o=p.heldItems.objects[i];
  o.position.copy(grip(side==='l'?'l':'r'));
  const scale=clamp(min(t,3-t)*6,0,1);
  o.scale.setScalar((id===76?.79:1)*scale);
  if(id===93||id===71){
   const other=grip('l'),gap=o.position.distanceTo(other);
   o.position.lerp(other,.5);
   if(id===93)o.position.y-=.2*scale;
   o.scale.x=scale*clamp(gap/(id===93?.44:.235),.8,1.4);
  }
  const swing=sin(t*TAU*2)*(i?-1:1);
  o.rotation.set(0,0,0);
  const local=(joint,x,y,z)=>p.body.worldToLocal(p.parts[joint].localToWorld(V(x,y,z)));
  const between=()=>o.position.copy(grip('l')).lerp(grip('r'),.5);
  const align=()=>o.quaternion.setFromUnitVectors(V(0,1,0),grip('l').sub(grip('r')).normalize());
  if(id===125){
   o.userData.bolt.visible=t>.92&&t<2.48;
   o.userData.bolt.scale.x=.8+.24*sin(t*24);
  }
  if(id===128||id===129){
   const up=id===129?hammerRise(t):0;
   o.position.lerp(V(0,.55*scale,-.51),1-clamp(up*5,0,1));
   o.rotation.z=-PI*(1-clamp((up-.18)/.82,0,1));
  }
  if(id===126){
   const flight=clamp((t-.69)/1.62,0,1);
   o.position.z-=2.55*sin(PI*flight);o.position.y+=.46*sin(PI*flight);
   o.rotation.x=-TAU*3*flight;
  }
  if(id===127){
   if(side==='rock')o.position.set(0,0,-.56);
   else if(t<1.97){
    between();o.position.lerp(grip('r'),clamp((t-1.42)*1.82,0,1));
   }
  }
  if(id===127&&side==='r')o.rotation.z=2.76*clamp((t-1.91)/.45,0,1);
  if(side.startsWith('ski')){
   const leg=side==='skiL'?'l':'r';
   o.position.copy(local(leg+'Foot',0,-.061,-.12));
   o.rotation.x=p.parts[leg+'Leg'].rotation.x+p.parts[leg+'Knee'].rotation.x+p.parts[leg+'Foot'].rotation.x;
   continue;
  }
  if(side==='drum'){o.position.set(0,.92,-.66);continue}
  if(id===52)o.rotation.x=-.64+(i?-1:1)*.39*sin(t*TAU);
  if(id===54){
   between();const shot=clamp((t-1.36)/1.44,0,1);
   o.position.z-=shot*2.7;o.position.y+=.97*sin(shot*PI);o.rotation.x=-shot*10;
  }
  if(id===55){
   if(side==='r')o.rotation.x=-.57+.89*cos(t*TAU/3);
   else {const toss=clamp((t-.36)/1.46,0,1);o.position.y+=sin(PI*toss)*1.12;o.position.z-=toss*1.6;o.scale.multiplyScalar(1-toss**6)}
  }
  if(id===56||id===66){between();align()}
  if(id===58){o.position.copy(grip('r'));o.quaternion.setFromUnitVectors(V(0,1,0),grip('l').sub(grip('r')).normalize())}
  if(id===60||id===64)o.position.set(0,.985,-.49);
  if(id===61)o.rotation.z=side==='r'?-1.31:.87;
  if(id===67){between();o.rotation.x=-PI/2}
  if(id===68)o.position.copy(local('lElbow',0,-.256,0));
  if(id===72){between();
   const span=grip('l').sub(grip('r'));
   o.scale.setScalar(span.length()/.452);
   o.quaternion.setFromUnitVectors(V(Math.sign(span.x)||1,0,0),span.normalize());
   o.rotateX(.31)}
  if(id===74){between();o.rotation.x=.51+.26*sin(t*TAU)}
  if(id===77||id===103||id===118){
   const h=p.parts.head;
   o.position.copy(local('head',0,-.016,id===77?-.218:id===103?-.127:-.147));
   o.quaternion.copy(p.body.getWorldQuaternion(new T.Quaternion()).invert()).multiply(h.getWorldQuaternion(new T.Quaternion()));
   if(id===118)o.position.y+=.047*abs(sin(t*11));
  }
  if(id===94||id===119){
   o.position.set(0,1.27,-.32);
   for(const bit of o.children){
    const a=bit.userData.phase,k=(t*.84+a*.21)%1;
    bit.position.set(sin(a)*k*1.22,4.2*k*(1-k)-k*.81,cos(a)*k*.72);
    bit.rotation.set(9*k,a,k*7);bit.scale.setScalar(sin(k*PI)**.36);
   }
  }
  if(id===116){
   const k=.5+.5*sin(t*TAU*2);
   o.position.lerp(grip('l'),k);o.position.y+=.31*4*k*(1-k)+.055;o.rotation.z=t*6;
  }
  if(id===120)o.position.copy(local('rFoot',0,-.051,-.23));
  if(id===59)o.rotation.x=-1.05+.6*swing;
  if(id===62)o.rotation.x=-.83+.47*swing;
  if(id===63)o.rotation.x=.52;
  if(id===65)o.rotation.z=.31*swing;
  if(id===69)o.rotation.y=1.4;
  if(id===70)o.rotation.x=-.31;
  if(id===76)o.rotation.x=.51*(.5-.5*cos(t*TAU/3));
  if(id===115||id===124)o.rotation.x=-1.05+sin(t*TAU)*.91;
 }
}
