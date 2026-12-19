// Five trim levels per chassis. IDs are part of saved games.
const fleet=[
 ['Sportti','Kipinä Viima Sykäys Salama Leimu',.86,1.12,1.04,520],
 ['Ralli','Sora Rinne Kaira Tunturitähti Routa',1,1.06,1.11,650],
 ['Farmari','Ranta Sumu Koivu Saaristo Retki',1,.94,.97,415],
 ['Maasturi','Mäki Kallio Korpi Kontio Huippu',1.07,.91,.94,680],
 ['Pakettiauto','Paku Kuriiri Posti Muutto Majakka',1,.82,.86,370],
 ['Avoauto','Tuuli Aava Roihu Dyyni Aalto',.95,1.02,1.06,590],
 ['Katupyörä','Kiuru Tuisku Pääsky Vire Haukka',1,.93,1.06,135],
 ['Matkapyörä','Taival Vaeltaja Matka Ruska Reitti',1,.91,.91,320],
 ['Kilpapyörä','Kide Nuoli Raketti Kajo Komeetta',1,1.13,1.02,475],
 ['Enduro','Polku Harju Neva Jänkä Ilves',1,1.01,1.11,300]
].flatMap(([group,names,scale,power,turning,cost],family)=>names.split(' ').map((title,tier)=>({
 id:'ride'+family+'-'+tier,kind:family<6?'car':'bike',family,tier,title,group,scale,
 power:power+tier*.034,turning:turning+.024*(tier%3),brakes:.94+tier*.049,
 price:cost+tier*90,paint:[0xdb4931,0x297abe,0xe5a92a,0x229579,0x7446ae,0xe6e5d6,0x33394c][(family+tier)%7]
})));
const finishes=[
 ['Oma väri'],['Revontuli',0x043a65,0x24ffbf,0xbe35ff],
 ['Auringonlasku',0x5c138d,0xff4355,0xffb134],
 ['Jäähelmi',0x3288b4,0xe2fbff,0xa48bff],
 ['Nestekulta',0x8a3c06,0xffb527,0xffed96],
 ['Myrkkylime',0x05342d,0x85e929,0xf5ff79],
 ['Ruusukromi',0x6a1648,0xff679c,0xffdfb8],
 ['Sininen salama',0x080c36,0x154eff,0x4bfaff],
 ['Hiilimatta',0x12141c,0x32353e,0x151820],
 ['Samppanjakulta',0x66442a,0xd3a969,0xffecc4],
 ['Mustaplatina',0x030509,0x232933,0x8995a8],
 ['Safiiriyö',0x02072e,0x113a95,0x70bfff],
 ['Smaragdisilkki',0x011d18,0x007950,0x71efbf],
 ['Rubiininpunainen',0x300015,0xad002b,0xff8369],
 ['Ametisti',0x210b39,0x7637a0,0xe18fff],
 ['Helmiäisvalkoinen',0x858d9d,0xf5eee2,0xd5f5ff],
 ['Konjakkikupari',0x37170c,0xa54d1b,0xffbc75],
 ['Jäätikköhopea',0x344354,0x9caec2,0xe1ffff],
 ['Burgundinsametti',0x170619,0x681133,0xd46795],
 ['Tahitin turkoosi',0x002941,0x039698,0x96fff0],
 ['Vaaleanpunainen timantti',0x743f60,0xe5a2b8,0xffeed9],
 ['Obsidiaanikulta',0x08070b,0x302739,0xffc755],
 ['Laavakupari',0x33080c,0xdc4715,0xffcf70],
 ['Sähköluumu',0x20053b,0x7326c9,0xfc8aff],
 ['Jääminttu',0x044048,0x59d9c6,0xeaffef],
 ['Mustikka',0x101337,0x424fa8,0xc0adff],
 ['Kirsikkapilvi',0x60083c,0xfd7190,0xffe6f4],
 ['Hiekka',0x594229,0xca9e66,0xffedcb],
 ['Sammal',0x122812,0x58774a,0xc2de70],
 ['Meripihka',0x471700,0xdf8706,0xffffa7],
 ['Napayö',0x020721,0x104479,0x92f2ef],
 ['Koralli',0x751930,0xf95653,0xffcca2]
];
const specials=[
 ['Neon GT',0,3,1,1250],['Aavikkosusi',3,2,4,980],['Rantakirppu',5,0,2,150],
 ['Yökiitäjä',1,4,7,1540],['Jäätelöauto',4,0,6,690],['Naparetki',2,1,3,870]
].map(([title,family,tier,finish,price],i)=>({...fleet[family*5+tier],
 id:'custom-'+i,title,group:'Erikoisautot',finish,price,special:i,power:[1.32,1.08,.96,1.38,.85,1.04][i]}));
const craftNames={
 heli:'Aero Kotka Ilves Pouta Tunturi Haukka Sisu Kajo Myrsky Komeetta',
 boat:'Saaristo Kuutti Kuha Ahti Koski Selkä Tyrsky Merituuli Kuohu Kiitovene',
 yacht:'Aurora Helmi Majakka Riviera Sointu Amiraali Merilinna Polaris Imperia Atlantti',
 jet:'Pärske Pisara Delfiini Vinha Kuikka Hai Hyöky Loikka Manta Vesinuoli'
};
const craftModels=[
 ['heli','Helikopteri',1450,0xe34923,180,1.2,3.8,1.26,.68,2.1,2.02],
 ['boat','Moottorivene',280,0x0981bf,86,1,2.5,1.55,.88,4,1.72],
 ['yacht','Jahti',1950,0x16416a,55,1.78,4.7,.67,.48,2.07,3.93],
 ['jet','Vesiskootteri',140,0xffac20,108,.59,1.44,2.06,1.34,5.6,1.54]
].flatMap(([kind,type,cost,base,speed,w,l,turn,accel,zoom,eye])=>
 craftNames[kind].split(' ').map((name,i)=>({
   kind,type,title:type+' '+name,variant:i,w,l,eye,zoom:zoom*(i ? .94:1),
   price:Math.round(cost*(1+i*.16)),kmh:Math.round(speed*[1,.92,1.06,1.12,.96,1.18,1.08,1.23,1.29,1.35][i]),
   turn:turn*(1+(i%4)*.06),accel:accel*(1+(i%5)*.09),
   paint:[base,0x38b69c,0xec4545,0x773fd2,0xf1952a,0x0472b9,0x6db129,0xe93188,0x273342,0x11d8e6][i],
   id:'craft-'+kind+(i?'-'+i:''),craft:true,air:kind==='heli',group:'Vesi ja ilma'
 })));
const vipModels=[
 [specials[0],'Kultakruunu GT',3200,21],
 [specials[3],'Timantti RS',3900,11],
 [specials[2],'Riviera Cabrio',2750,18],
 [fleet[42],'Kultasiipi',1800,12],
 [craftModels[3],'Taivaan kruunu',6200,10],
 [craftModels[10],'Kultalahti',2100,9],
 [craftModels[20],'Timanttipalatsi',9900,14],
 [craftModels[30],'Kultavaahto',950,13]
].map(([base,title,price,finish],i)=>({...base,title,price,finish,vip:true,id:'vip-'+i,group:'VIP'}));
vipModels.push({...specials[0],vip:true,hakker:true,id:'vip-156',group:'VIP',title:'Hakker VIP 156',price:6156,finish:10,power:2.55,brakes:1.75,turning:1.04});
vipModels.push({...specials[0],vip:true,infinity:true,id:'vip-infinity',group:'VIP',title:'∞ Infinity',price:99999,paint:0x100f27,finish:0,power:3.85,brakes:2.35,turning:1.04});
vipModels.push({...fleet[44],vip:true,infinityBike:true,id:'vip-infinity-bike',group:'VIP',title:'∞ Infinity Moto',price:49999,paint:0x100f27,finish:0,power:2.8,brakes:2.1,turning:1.13,kmh:420});
vipModels.push({...craftModels[8],vip:true,infinityHeli:true,id:'vip-infinity-heli',group:'VIP',title:'∞ Infinity Sky · Helikopteri',price:79999,paint:0x100f27,finish:0,kmh:450,accel:1.12,turn:1.35});
const northRides=[
 ['loiste','Loiste GT',4,2300,0x542aa1,0x72ffff,1.58,1.07,1.26],
 ['pohjola','Pohjola RX',7,1550,0xf3eecc,0xf95823,1.35,1.28,1.23],
 ['laine','Laine Surf',11,980,0x207d84,0xffcf76,1.09,1.02,1.12],
 ['kuru','Kuru Expedition',18,1980,0x425847,0xffba39,1.22,.96,1.32],
 ['ilta','Iltatori',21,1290,0x822d44,0xffdf96,.94,.92,1.2],
 ['helmi','Helmi Cabrio',25,2150,0xf1d1b3,0x92394b,1.38,1.14,1.16],
 ['varjo','Varjo Street',30,780,0x191c2e,0xbe73ff,1.14,1.21,1.16],
 ['vaara','Vaara Tour',36,1090,0x224376,0xc2e3ff,1.06,1.04,1.24],
 ['sarastus','Sarastus RR',42,1890,0xf44327,0xffdf73,1.6,1.13,1.31],
 ['naali','Naali Cross',47,890,0xebeff8,0x2ba6e5,1.23,1.32,1.14]
].map(([key,title,index,price,paint,trim,power,turning,brakes])=>({
 ...fleet[index],id:'north-'+key,title,group:'Pohjola · 10 uutta',price,paint,trim,power,turning,brakes
}));
const trailRides=[
 ['Mönkijä',4,680,0xf77a19,84,1.22],
 ['Sporttimönkijä',4,1250,0xd92d43,136,1.12],
 ['Metsämönkijä',4,980,0x59744b,72,1.3],
 ['Kuormamönkijä 6×6',6,1750,0xdab966,68,.93],
 ['Katukolmipyörä',3,850,0x552f91,114,1.02],
 ['Käänteinen trike',3,1290,0x129da7,142,1.18],
 ['Rantakirppu XL',4,1450,0xffcb35,107,1.28],
 ['Putkirunkobuggy',4,1890,0x2479db,148,1.06],
 ['Retkimönkijä',4,1370,0x803b26,94,1.08],
 ['Auramönkijä',4,1120,0xeee9dc,57,1.14]
].map(([title,wheels,price,paint,kmh,turning],trail)=>({
 id:'trail-'+trail,title,group:'Maasto & triket',kind:'bike',family:10,trail,wheels,price,paint,kmh,turning,
 power:.66+kmh/235,brakes:1.26,halfWidth:trail===9?.85:.73,halfLength:trail===9?1.46:1.13
}));
function trailModel(id){return trailRides.find(m=>m.id===id)}
const customCars=[
 ['savotta','Savotta','Lava-auto',1240,0xb53529,151,1.04,.98],
 ['kiito','Kiito','Kiilamallinen superauto',3850,0xff9832,282,1.78,1.09],
 ['safari','Safari','Retkimaasturi',2140,0x597346,143,1.08,.94],
 ['helmi60','Minttu 60','Amerikanrauta',1670,0x47c8bc,169,1.12,.93],
 ['rantatie','Rantatie','Retkeilyauto',2360,0xefaf48,128,.87,.86],
 ['kippari','Kippari','Rantamaasturi',1360,0x368bd0,148,1.09,1.16],
 ['salmi','Salmi','Tila-auto',960,0x654a92,162,1.03,1.02],
 ['nuotio','Nuotio','Hot rod',2720,0x971c32,218,1.56,1.01],
 ['lumi','Lumi EV','Sähköcoupé',2580,0xe9eff5,224,1.72,1.13],
 ['varikko','Varikko','Huoltoauto',1530,0xf2c829,137,.99,.96]
].map(([key,title,type,price,paint,kmh,power,turning],bodyNo)=>({
 id:'custom-'+key,title,type,price,paint,kmh,power,turning,bodyNo,kind:'car',family:11,group:'Erikoiskorit',brakes:1+kmh/800
}));
function customBody(c,m,box){
  const n=m.bodyNo,dark=0x17212b,glass=0x294656,metal=0xbcc5cc,cream=0xfff0cf;
  for(const o of c.body.children)if(!c.tires.includes(o))o.visible=false;
  c.panels=[];
  function shell(rows,color=c.paint){
    const o=prism(1,1,rows,color);c.body.add(o);
    if(color===c.paint)c.panels.push(o);
    return o;
  }
  function round(x,y,z,r,d,color){
    const o=mesh(new T.CylinderGeometry(r,r,d,24),new T.MeshPhongMaterial({color}),c.body,false);
    o.position.set(x,y,z);o.rotation.x=PI/2;return o;
  }
  const low=n===1||n===8,van=n===4||n===6||n===9;
  const h=[1.54,1.12,1.78,1.41,1.96,1.56,1.79,1.36,1.31,1.87][n];
  const belt=low?.71:n===7?.74:.93;
  const [front,back,topFront,topBack]=[
    [1.01,.26,.68,.17],[1.24,1.81,.32,.78],[1.04,1.99,.85,1.91],
    [.76,1.34,.31,.89],[1.95,2.1,1.67,2.04],[.97,1.41,.77,1.28],
    [1.51,2.04,.88,1.8],[.31,1.23,.19,1.08],[1.39,1.96,.5,1.13],[1.71,.19,1.34,.12]
  ][n];
  shell([[.21,.8,2.11,2.13,.19],[.38,.94,2.21,2.18,.15],[belt-.14,.93,2.16,2.14,.14],[belt,.87,2.09,low?1.38:2.05,.17]]);
  const roof=n===3||n===4?cream:n===8||n===6?dark:c.paint;
  if(n!==5){
    shell([[belt-.01,.86,back,front,.12],[h-.069,low?.65:.79,topBack,topFront,.13]],glass);
    shell([[h-.08,low?.67:.82,topBack+.03,topFront+.03,.14],[h,low?.59:.77,topBack,topFront,.15]],roof);
  }
  const bumper=n===3||n===7?metal:dark;
  box(0,.35,-2.16,1.79,.124,.13,bumper);
  box(0,.36,2.19,1.8,.108,.095,bumper);
  box(0,.49,-2.16,.83,.183,.054,dark);
  box(0,.455,2.22,.47,.121,.023,cream);
  for(const s of [-1,1]){
    if(van||n===2)for(let j=1;j<=2;j++)box(s*.829,(belt+h)/2,topBack-(topBack+topFront)*j/3,.067,h-belt,.1,c.paint).rotation.z=s*.07;
    box(s*.959,belt+.054,-front+.26,.192,.088,.15,bumper);
    box(s*.94,.42,0,.042,.092,2.05,bumper);
    box(s*.62,.56,2.153,.45,.112,.085,0xff3535);
    if(n===3||n===7){
      for(const x of [.55,.76])round(s*x,.652,-2.14,.091,.092,cream);
    }else box(s*.637,low?.496:.647,-2.145,.414,low?.061:.125,.081,0xfff6d4);
    if(n===0||n===9){
      box(s*.839,1.04,1.16,.117,.31,1.89);
      box(s*.839,1.205,1.16,.132,.034,1.89,dark);
    }
    if(n===1){
      box(s*.57,.875,1.96,.065,.42,.18,dark);
      box(s*.86,1.08,1.96,.044,.21,.45);
      box(s*.949,.526,.56,.035,.15,.61,dark,-.21);
    }
    if(n===2){
      box(s*.61,1.84,.42,.073,.15,2.69,dark);
      box(s*.97,.787,-.84,.08,.56,.08,dark);
    }
    if(n===3){
      box(s*.94,.692,0,.037,.089,3.98,cream);
      box(s*.801,.97,1.756,.101,.21,.82,c.paint,-.25);
      round(s*.803,1.061,2.162,.077,.055,0xff2222);
    }
    if(n===4)box(s*.941,.849,0,.034,.15,3.96,cream);
    if(n===5){
      box(s*.39,1.089,.36,.56,.53,.17,0x723e2a,-.17);
      box(s*.774,1.228,.73,.081,.71,.084,dark);
      box(s*.774,1.236,1.07,.079,.94,.085,dark,-.80);
    }
    if(n===7){
      for(let j=0;j<4;j++)box(s*.516,.942,-.74-j*.24,.094,.36,.095,metal,-.31);
      round(s*.82,.293,.07,.07,1.88,metal);
    }
    if(n===9)box(s*.515,1.345,1.14,.43,.28,1.68,metal);
  }
  if(n===0||n===9){
    box(0,.948,1.17,1.58,.054,1.81,dark);
    for(let i=-5;i<=5;i++)box(i*.136,.984,1.17,.063,.029,1.77,0x394550);
    box(0,1.04,2.054,1.68,.288,.101);
  }
  if(n===1)box(0,1.079,1.96,1.76,.062,.39,dark);
  if(n===2){
    box(0,1.999,.43,1.41,.214,2.45,0x967547);
    box(0,1.945,-.825,1.24,.088,.062,cream);
    round(0,1.255,2.089,.392,.191,dark);round(0,1.255,2.193,.21,.032,metal);
  }
  if(n===3)for(let i=-5;i<=5;i++)box(i*.071,.5,-2.199,.027,.161,.032,metal);
  if(n===4){
    box(0,2.076,.36,1.42,.352,2.62,cream,.081);
    box(0,2.243,.36,1.5,.082,2.74,dark,.081);
  }
  if(n===5){
    box(0,1.23,-.843,1.59,.66,.048,glass,-.32);
    box(0,1.55,-.74,1.66,.08,.077,dark);
    box(0,1.56,.73,1.63,.085,.085,dark);
  }
  if(n===7)box(0,.919,-1.16,.8,.42,1.22,metal);
  if(n===8){
    box(0,.49,-2.18,1.45,.036,.048,0x76ffff);
    box(0,.577,2.182,1.49,.045,.032,0xfe363e);
  }
  if(n===9){
    box(0,1.934,-.34,1.19,.077,.235,dark);
    for(const s of [-1,1])box(s*.42,2.024,-.34,.324,.11,.21,0xff8900);
  }
}
const rocky4x4={id:'louhi-4x4',title:'Louhi 4×4',type:'Maastoauto',group:'Maasturi',
 kind:'car',family:3,bodyNo:2,offroad:true,price:2850,paint:0xc96022,kmh:164,power:1.16,turning:1.17,brakes:1.32};
function rockyBody(c,m,box){
  customBody(c,m,box);
  for(const part of c.body.children)if(part.visible&&!c.tires.includes(part))part.position.y+=.17;
  const steel=0x202429,brass=0xffbc53;
  const tread=new T.BoxGeometry(.257,.029,.068),rubber=new T.MeshPhongMaterial({color:0x151719});
  for(const hub of c.tires){
    hub.scale.set(1.13,1.22,1.22);hub.position.y=.43;
    for(let i=0;i<24;i++){
      const a=i*TAU/24,block=mesh(tread,rubber,hub,false);
      block.position.set(0,.34*cos(a),.34*sin(a));block.rotation.x=a;
    }
  }
  for(const s of [-1,1]){
    box(s*.917,.415,0,.19,.075,1.79,steel);
    box(s*.69,.827,-2.208,.062,.61,.08,steel);
    box(s*.44,.53,-2.234,.09,.13,.09,brass);
    for(const z of [-1.39,1.39])box(s*.913,.934,z,.205,.127,1.03,steel);
    for(const z of [-.47,.37])box(s*.94,1.024,z,.031,.064,.73,brass);
  }
  box(0,.659,-2.213,1.87,.154,.1,steel);
  box(0,1.102,-2.205,1.45,.063,.078,steel);
  box(0,.79,-2.208,.51,.14,.12,0x646b70);
  for(const x of [-.48,-.17,.17,.48]){
    box(x,1.184,-2.176,.236,.174,.103,steel);
    box(x,1.189,-2.237,.19,.123,.021,0xffedb5);
  }
  box(.857,1.476,-1.03,.095,1.02,.105,steel);
  box(.857,1.979,-1.081,.137,.101,.21,steel);
}
// Stable keys keep ownership and custom paint independent of showroom order.
for(const [key,title,base,finish,trim,price,kmh,turning] of [
 ['sisu','Sisu Polar 4×4',19,17,0x68edff,8400,268,1.08],
 ['ruusu','Ruusu Cabrio',29,20,0xffdbac,9600,302,1.13],
 ['sade','Säde Touring',14,12,0x70ffde,11200,324,1.06],
 ['kipina','Kipinä Rally X',9,22,0xffb52a,14500,358,1.24],
 ['varjo','Varjo GT Black',4,10,0xec214e,26000,412,1.07],
 ['pulsari','Pulsari V12',3,14,0xc17aff,48000,465,1.03]
]){
 vipModels.push({...fleet[base],id:'vip-'+key,title,group:'VIP',vip:true,edition:key,
  finish,trim,price,kmh,turning,power:kmh/155,brakes:1+kmh/400});
}
for(const [key,title,base,finish,trim,price,kmh,turning] of [
 ['havu','Havu Enduro',45,12,0x68ffbe,3900,186,1.31],
 ['kaiku','Kaiku Touring',38,9,0xffd989,5400,230,1.07],
 ['halla','Halla Street',32,3,0x84ebff,7600,275,1.23],
 ['roihu','Roihu R',31,22,0xff5824,11200,320,1.19],
 ['kvasaari','Kvasaari RR',42,14,0xe087ff,19500,365,1.13],
 ['salamoto','Salama V4',40,10,0x40ffed,32500,405,1.09]
]){
 vipModels.push({...fleet[base],id:'vip-moto-'+key,title,group:'VIP',vip:true,motoEdition:key,
  finish,trim,price,kmh,turning,power:kmh/150,brakes:1+kmh/380});
}
const lightRides=[
 ['skate','Skeittilauta',25,18,.042,0xf97442],
 ['scoot','Sähköskuutti',65,25,.109,0x24d2bb],
 ['cycle','Polkupyörä',55,32,.34,0x388cff]
].map(([lightRide,title,price,kmh,radius,paint])=>({lightRide,title,price,kmh,radius,paint,
 id:'light-'+lightRide,kind:'bike',group:'Kevyet kulkupelit',turning:1.28,brakes:.65,power:.34}));
const urbanRides=[
 ['bmx','BMX-temppupyörä','🚲',70,28,.26,0xff653b,.46,1.62,.76],
 ['fat','Läskipyörä','🚵',115,29,.37,0x52863d,.41,1.11,.94],
 ['cargo','Laatikkopyörä','📦',135,23,.31,0xdc9834,.32,.94,.87],
 ['race','Maantiepyörä','🚴',145,48,.346,0xe02244,.58,1.04,.91],
 ['trike','Tavarakolmipyörä','🧺',125,21,.29,0x25a792,.35,1.08,.88],
 ['long','Longboard','🛹',45,27,.053,0x5ab6dc,.32,1.06,.54],
 ['mountain','Maastolauta','🏔️',100,35,.106,0xc1934a,.49,1.17,.77],
 ['kick','Potkulauta','🛴',30,17,.079,0xe782c7,.31,1.58,.59],
 ['balance','Tasapainolauta','⚡',95,20,.13,0x8e51ed,.44,1.85,.85],
 ['seg','Tasapainoskootteri','🛞',140,24,.21,0x1d8dce,.53,1.43,.88]
].map(([lightRide,title,icon,price,kmh,radius,paint,power,turning,brakes],i)=>({
 id:'light-'+lightRide,kind:'bike',group:'Kaupunki · 10 uutta',lightRide,title,icon,price,kmh,radius,paint,power,turning,brakes,
 pedal:i<5,deck:i===5||i===6,sideways:i>=8,halfWidth:i===4?.53:.38,halfLength:i<5?1.06:.68
}));
const allRides=[...vipModels,...lightRides,...urbanRides,rocky4x4,...customCars,...trailRides,...northRides,...specials,...craftModels,...fleet];
function applyFinish(c,index){
 if(!c.panels)return;
 c.finish=index;
 for(const panel of c.panels){
   const mat=panel.material;
   mat.color.copy(col(c.paint));
   mat.specular.setHex(index===8?0x020202:index?0x969696:0x17181a);
   mat.shininess=index===8?7:index>=9?135:index?95:58;
   mat.customProgramCacheKey=()=> 'ride-paint-'+index;
   mat.onBeforeCompile=shader=>{
     if(!index)return;
     const [,a,b,d]=finishes[index];
     for(const [key,value] of Object.entries({lowInk:a,midInk:b,rimInk:d}))shader.uniforms[key]={value:col(value)};
     shader.fragmentShader='uniform vec3 lowInk,midInk,rimInk;\n'+shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
       vec3 viewDir=normalize(vViewPosition);
       float edge=1.0-abs(dot(normal,viewDir));
       vec3 shine=reflect(-viewDir,normal);
       float blend=clamp(.42+.47*shine.y+.22*shine.x,0.,1.);
       diffuseColor.rgb=mix(mix(lowInk,midInk,smoothstep(.04,.65,blend)),rimInk,
          clamp(edge*edge+smoothstep(.66,.98,blend)*.76,0.,1.));
       ${index>=9?`float coat=pow(max(0.,1.-abs(shine.y-.38)),38.);
       diffuseColor.rgb=diffuseColor.rgb*.76+vec3(.17)*coat+.12*rimInk*pow(edge,3.);`:index===8?'':'diffuseColor.rgb+=vec3(.16)*pow(max(0.,1.-abs(shine.y-.24)),24.);'}`);
   };
   mat.needsUpdate=true;
 }
}

function restoreFleet(saved){
 property.collection={};
 property.activeRide={};
 property.finishes={};
 for(const m of allRides){
   const paint=saved?.collection?.[m.id];
   if(!validPaint(paint))continue;
   property.collection[m.id]=paint;
   if(m.craft)continue;
   if(saved?.activeRide?.[m.kind]===m.id){
     property.activeRide[m.kind]=m.id;
     property.vehicles[m.kind]=paint;
     property.wear[m.kind]=newRideCondition();
   }
 }
 for(const kind of ['car','bike']){
   const base='base-'+kind;
   if(validPaint(saved?.collection?.[base]))property.collection[base]=saved.collection[base];
   else if(!property.activeRide[kind]&&validPaint(property.vehicles[kind]))property.collection[base]=property.vehicles[kind];
 }
 for(const id of Object.keys(property.collection)){
   const i=saved?.finishes?.[id];
   if(Number.isInteger(i)&&i>0&&i<finishes.length)property.finishes[id]=i;
 }
}
function fitRide(c,m){
 if(!m)return;
 c.model=m;
 const {family:f,tier:t}=m, dark=0x202730,glass=0x324958,chrome=0xcdd4db;
 function box(x,y,z,w,h,d,color=c.paint,tilt=0){
   const o=mesh(new T.BoxGeometry(w,h,d),new T.MeshPhongMaterial({color:col(color),shininess:65}),c.body);
   o.position.set(x,y,z);o.rotation.x=tilt;
   if(color===c.paint)c.panels.push(o);
   return o;
 }
 if(m.lightRide)return lightRideBody(c,m,box);
 if(m.offroad)return rockyBody(c,m,box);
 if(m.bodyNo!=null)return customBody(c,m,box);
 if(m.wheels)return trailBody(c,m,box);
 const accent=t%2?dark:chrome;
 if(c.kind==='car'){
   for(const o of c.body.children)if(!c.tires.includes(o)){
     if(f===5&&(o===c.body.children[1]||o===c.body.children[2]||o.position.y>.96))o.visible=false;
     o.scale.y*=m.scale;o.position.y*=m.scale;
   }
   if(f===5){
     box(0,1.1,-.97,1.47,.5,.054,glass,-.46);
     box(0,1.32,-.86,1.52,.053,.085,dark);
     box(0,.92,.68,1.52,.16,1.12,dark);
     for(const s of [-1,1])box(s*.4,1.07,.26,.54,.49,.21,0x7d4227,-.15);
   }
   if(f===2||f===3){
     box(0,1.14,1.11,1.52,.49,1.47,glass);
     box(0,1.44,.95,1.54,.115,1.95);
     for(const s of [-1,1]){
       box(s*.742,1.18,1.78,.09,.55,.13);
       box(s*.61,1.55,.59,.056,.091,2.25,dark);
     }
     if(f===3){
       box(0,.56,-2.25,1.95,.16,.17,dark);
       box(0,1.04,2.13,.77,.78,.26,dark);
     }
   }
   if(f===4){
     box(0,1.39,.65,1.81,1.35,2.87);
     box(0,1.74,-.88,1.71,.66,.23);
     box(0,1.16,-1.05,1.63,.51,.09,glass,-.17);
     for(const s of [-1,1]){
       box(s*.435,1.56,2.101,.79,.51,.05,glass);
       box(s*.912,1.16,.68,.03,.13,2.75,accent);
       box(s*.915,1.19,-.45,.04,.45,.52,glass);
     }
     box(0,1.39,2.104,.032,1.32,.042,dark);
   }
   if(f<2||f===5){
     for(const s of [-1,1]){
       const wing=1.124+t*.09,deck=.68*m.scale;
       box(s*.616,(wing+deck)/2,1.89,.076,wing-deck,.14,dark);
       box(s*.928,.355,0,.099,.108,2.08,accent);
     }
     box(0,1.124+t*.09,1.89,1.71,.061,.302,accent,.07);
   }
   if(f===1)for(let j=0;j<4;j++)box((j-1.5)*.323,.821,-2.22,.224,.186,.095,0xffefb5);
   if(t===1||t===4)for(const s of [-1,1])box(s*.22,.934,-1.83,.167,.022,.56,accent);
   if(t===2||t===4){
     const y=[1.29,1.49,1.59,1.59,2.1,1.36][f];
     box(0,y,-.55,1.26,.092,.153,dark);
     for(let i=0;i<6;i++)box((i-2.5)*.19,y,-.638,.154,.064,.036,0xffedb5);
   }
   if(t>=3)for(const s of [-1,1]){
     box(s*.957,.548,-.02,.04,.116,1.99,accent);
     box(s*.932,.683,-.366,.05,.058,.69,accent);
   }
   if(t===0||t===3)box(0,.87*m.scale,-1.826,.687,.155,.474,dark,-.075);
   if(m.special!=null){
     const n=m.special,light=[0x3cffdf,0xffda73,0xfff3da,0x52dfff,0xfff9d1,0x96edff][n];
     const glow=(...args)=>{
       const o=box(...args,light);
       o.material.emissive.copy(col(light));return o;
     };
     for(const s of [-1,1]){
       box(s*.91,.31,0,.136,.105,2.1,dark);
       glow(s*.968,.29,0,.048,.045,2.1);
       if(n===0||n===3){
         box(s*.917,.51,.51,.13,.235,.63,dark,.24);
         glow(s*.972,.567,.54,.041,.039,.48);
         const end=1.124+t*.09;
         box(s*.837,(1.59+end)/2,1.866,.067,1.64-end,.475,dark);
         glow(s*.864,1.492,1.86,.022,.035,.43);
       }
       if(n===1||n===5){
         box(s*.917,.406,0,.202,.084,2.14,dark);
         box(s*.655,1.69,.325,.075,.22,1.87,dark);
         for(let j=0;j<4;j++)box(s*.965,.395,-.73+j*.45,.156,.054,.076,chrome);
       }
       if(n===2){
         box(s*.4,1.207,.56,.054,.626,.072,chrome);
         box(s*.72,1.207,.56,.054,.626,.072,chrome);
         box(s*.56,1.507,.56,.373,.065,.072,chrome);
         box(s*.93,.61,-.08,.042,.095,1.98,0xffead1);
       }
       if(n===4){
         box(s*.926,1.501,.689,.048,.67,1.45,glass);
         for(let j=0;j<9;j++)box(s*1.012,1.842,.025+j*.167,.281,.067,.163,j%2?0xf96173:0xfff7ce);
         box(s*.97,1.156,.69,.204,.063,1.62,chrome);
       }
     }
     if(n===0||n===3){
       box(0,.239,-2.16,1.956,.065,.353,dark);
       glow(0,.245,-2.34,1.904,.029,.026);
       if(n===3)for(let j=0;j<5;j++)box(0,1.454-j*.073,.623+j*.138,1.36,.044,.094,dark);
     }
     if(n===1||n===5){
       for(const side of [-1,1])box(side*.54,1.53,.39,.09,.16,1.66,dark);
       box(0,1.604,.39,1.41,.072,2.08,dark);
       if(n===1)for(let j=0;j<3;j++)box((j-1)*.39,1.774,.53,.355,.274,1.25,j===1?0x967144:dark);
       else for(const s of [-1,1])box(s*.265,1.723,.31,.361,.153,2.81,s<0?0xf57b35:0x51c4ec);
     }
     if(n===4){
       box(0,2.11,.56,.32,.13,.32,chrome);
       const cone=mesh(new T.ConeGeometry(.252,.49,18),new T.MeshLambertMaterial({color:col(0xd7974b)}),c.body);
       cone.rotation.z=PI;cone.position.set(0,2.306,.56);
       for(let j=0;j<3;j++)mesh(new T.SphereGeometry(.229,16,12),new T.MeshLambertMaterial({color:col([0xffdbaf,0xff769d,0x96e7be][j])}),c.body).position.set(0,2.569+j*.227,.56);
     }
   }

 }else{
   if(f===7||t===3)for(const s of [-1,1]){
     box(s*.301,.712,.563,.245,.391,.62);
     box(s*.301,.87,.563,.257,.069,.64,dark);
     box(s*.302,.773,.88,.18,.052,.025,0xd53529);
   }
   if(f===7||t===4){
     box(0,.86,.722,.36,.19,.38,dark);
     box(0,1.26,-.601,.512,.434,.057,glass,-.32);
     box(0,1.045,.791,.488,.313,.39,dark);
     box(0,1.2,.791,.503,.048,.399);
   }
   if(f===8){
     for(const s of [-1,1])box(s*.198,.676,-.329,.115,.484,.527,c.paint,-.29);
     box(0,.36,-.108,.41,.154,.635);
     box(0,1.081,-.648,.443,.155,.325,c.paint,-.25);
   }
   if(f===9){
     box(0,.792,-.789,.209,.057,.558,c.paint,-.086);
     box(0,1.048,-.648,.329,.297,.068,chrome,-.21);
     for(const hub of c.tires)for(let i=0;i<18;i++){
       const a=i*TAU/18,b=box(0,.334*cos(a),.334*sin(a),.154,.032,.06,dark);
       hub.add(b);b.rotation.x=a;
     }
   }
   if(f===6||t===1)box(0,.988,.669,.346,.149,.335,c.paint,.19);
   for(const s of [-1,1]){
     if(t===2||t===4){
       box(s*.245,1.106,-.494,.038,.17,.041,dark);
       box(s*.312,1.18,-.494,.207,.092,.078);
     }
     if(t===1||t===3)box(s*.235,.457,.587,.094,.1,.689,chrome,-.34);
     if(t===0||t===2)box(s*.206,.576,-.159,.062,.09,.411,accent,-.28);
   }
   box(0,.966,-.782,.137+t*.04,.076,.073,0xfff0c4);
 }
 if(m.trim){
   const ink=m.trim;
   const glow=new T.MeshBasicMaterial({color:ink});
   const oval=(x,y,z,w,h,d,color)=>{
     const o=mesh(new T.SphereGeometry(1,24,12),new T.MeshPhongMaterial({color,shininess:85}),c.body,false);
     o.scale.set(w,h,d);o.position.set(x,y,z);return o;
   };
   for(const hub of c.tires)for(const s of (f<6?[Math.sign(hub.position.x)]:[-1,1])){
     const rim=mesh(new T.TorusGeometry(f<6?.215:.242,.013,6,32),glow,hub,false);
     rim.rotation.y=PI/2;rim.position.x=s*(f<6?.139:.108);
   }
   for(const s of [-1,1]){
     if(f<6)box(s*.947,.49*m.scale,0,.026,.067,2.14,ink);
     if(f===0)box(s*.897,1.462,1.89,.054,.33,.51,ink);
     if(f===1)for(const x of [.18,.52]){
       oval(s*x,.69,-2.16,.155,.155,.095,dark);
       oval(s*x,.69,-2.23,.125,.125,.041,0xfff3cf);
     }
     if(f===2||f===3)box(0,1.612,s*.71+.55,1.47,.07,.095,dark);
     if(f===4){
       box(s*.922,1.53,.81,.045,.67,2.04,glass);
       box(s*.94,1.17,.81,.12,.064,2.13,ink);
       for(let j=0;j<9;j++)box(s*.955,1.92,-.13+j*.235,.18,.135,.234,j%2?ink:0xbc4041);
     }
     if(f===5){
       const hoop=mesh(new T.TorusGeometry(.24,.044,8,24,PI),new T.MeshPhongMaterial({color:0xe9c895}),c.body,false);
       hoop.position.set(s*.41,1.05,.48);
       box(s*.41,1.09,.49,.39,.27,.11,ink);
     }
     if(f>=6)box(s*.181,.832,.57,.047,.075,.55,ink,-.14);
     if(f===6)box(s*.22,.59,.56,.09,.105,.69,dark,-.29);
     if(f===7)box(s*.427,.743,.56,.022,.09,.59,ink);
     if(f===8)box(s*.287,.691,-.434,.23,.036,.225,ink,-.17);
     if(f===9)box(s*.376,1.106,-.578,.206,.081,.099,ink);
   }
   if(f===2){
     oval(0,1.725,.46,.427,.088,1.65,ink);
     for(const z of [-.16,1.26])box(0,1.775,z,.79,.069,.069,dark);
   }
   if(f===3){
     box(0,1.79,.61,1.32,.32,1.85,dark);
     box(0,1.85,.61,1.34,.056,1.88,ink);
     box(0,1.74,-.342,1.16,.11,.06,0xfff5cf);
   }
   if(f===6)box(0,1.039,-.676,.37,.056,.076,ink);
   if(f===7)box(0,1.227,.79,.37,.044,.27,ink);
   if(f===8)box(0,.965,.766,.52,.048,.17,ink);
   if(f===9)box(0,1.073,-.699,.28,.218,.048,ink,-.21);
 }
 if(m.edition){
  const light=new T.MeshBasicMaterial({color:m.trim});
  function strip(x,y,z,w,h,d){
   const part=mesh(new T.BoxGeometry(w,h,d),light,c.body,false);
   part.position.set(x,y,z);part.name='VIP light';
  }
  for(const s of [-1,1]){
   strip(s*.962,.365,0,.026,.032,2.08);
   if(m.family===0){
    box(s*.62,1.08,1.89,.065,.66,.13,dark);
    strip(s*.895,1.46,1.89,.065,.05,.52);
   }
   if(m.edition==='pulsari')for(let j=0;j<3;j++)
    strip(s*(.29+j*.135),.53,2.162,.069,.17,.025);
   if(m.edition==='sisu')for(let j=0;j<4;j++)
    strip(s*(.09+j*.14),1.75,-.379,.092,.075,.045);
  }
  if(m.family===0){
   box(0,1.41,1.89,1.82,.065,.29,dark);
   strip(0,1.41,2.04,1.76,.033,.02);
  }
 }
 if(m.motoEdition){
   const led=new T.MeshBasicMaterial({color:m.trim});
   for(const s of [-1,1]){
    const lamp=mesh(new T.BoxGeometry(.035,.035,.43),led,c.body,false);
    lamp.name='VIP Moto';lamp.position.set(s*.214,.615,.12);lamp.rotation.x=-.14;
    if(f===7)box(s*.429,.66,.56,.018,.028,.53,m.trim);
    if(f===8)for(let j=0;j<(t===2?2:3);j++)
     box(s*.26,.57+.07*j,-.34,.026,.032,.26,m.trim,.32);
    if(f===9)box(s*.102,.829,-.79,.018,.02,.47,m.trim,-.086);
    if(f===6)box(s*.157,.997,.679,.035,.132,.29,m.trim,.19);
   }
 }
 if(m.vip)vipTrim(c,m);
 if(m.infinityBike){
   const ice=new T.MeshBasicMaterial({color:0x41fff4}), violet=new T.MeshBasicMaterial({color:0xba67ff});
   const loop=new T.CatmullRomCurve3(Array.from({length:48},(_,i)=>V(0,.068*sin(i*TAU/24),.176*sin(i*TAU/48))),true);
   for(const s of [-1,1]){
     for(const hub of c.tires){
       const rim=mesh(new T.TorusGeometry(.24,.014,8,36),hub.position.z<0?ice:violet,hub,false);
       rim.rotation.y=PI/2;rim.position.x=s*.108;
     }
     box(s*.25,.54,-.27,.065,.22,.47,c.paint);
     const badge=mesh(new T.TubeGeometry(loop,48,.014,7,true),ice,c.body,false);
     badge.position.set(s*.294,.54,-.27);badge.name='Infinity Moto';
     const rail=mesh(new T.BoxGeometry(.035,.035,.68),violet,c.body,false);
     rail.position.set(s*.196,.84,.49);rail.rotation.x=-.26;
   }
 }
 if(m.hakker||m.infinity){
   const cyan=new T.MeshBasicMaterial({color:0x00fff2}),pink=new T.MeshBasicMaterial({color:m.infinity?0xc074ff:0xff168c});
   function neon(x,y,z,w,h,d,mat){
     const o=mesh(new T.BoxGeometry(w,h,d),mat,c.body,false);
     o.position.set(x,y,z);return o;
   }
   if(m.infinity){
     const gold=new T.MeshPhongMaterial({color:col(0xf4ac29),specular:0xffedb5,shininess:85});
     function emblem(x,y,z,ry,rx,size){
       const g=new T.Group();c.body.add(g);g.position.set(x,y,z);g.rotation.set(rx,ry,0,'YXZ');g.scale.setScalar(size);
       const points=Array.from({length:80},(_,i)=>V(.46*sin(i*TAU/80),.152*sin(i*TAU/40),.018*cos(i*TAU/80)));
       const curve=new T.CatmullRomCurve3(points,true);
       mesh(new T.TubeGeometry(curve,80,.042,8,true),gold,g,false);
       mesh(new T.TubeGeometry(curve,80,.023,8,true),cyan,g,false).position.z=.031;
       g.name='Infinity';
     }
     emblem(0,1.271,-.26,0,-PI/2,1.12);
     emblem(0,.808,-1.65,PI,-PI/2+.065,.87);
     for(const s of [-1,1]){
       neon(s*.974,.53,0,.063,.355,1.46,new T.MeshBasicMaterial({color:0x100f27}));
       emblem(s*1.011,.527,0,s*PI/2,0,.87);
       neon(s*.95,.245,0,.12,.064,2.1,gold);
       neon(s*.64,1.236,-.28,.052,.04,1.34,gold);
     }
     neon(0,1.431,1.89,1.78,.045,.36,gold);
   }
   for(const s of [-1,1]){
     neon(s*.996,.312,0,.045,.054,2.13,cyan);
     neon(s*.943,.67,0,.05,.04,2.18,pink);
     neon(s*.26,.794,-1.69,.06,.027,.69,cyan).rotation.x=.075;
     if(!m.infinity)neon(s*.27,1.266,-.28,.05,.023,1.42,pink);
   }
   neon(0,1.398,2.048,1.72,.05,.038,pink);
   neon(0,.625,2.227,1.66,.045,.038,cyan);
   for(const hub of c.tires){
     const ring=mesh(new T.TorusGeometry(.252,.019,8,36),cyan,hub,false);
     ring.rotation.y=PI/2;ring.position.x=Math.sign(hub.position.x)*.139;
   }
   const plate=canvas(256,64);plate.fillStyle='#080823';plate.fillRect(0,0,256,64);
   plate.fillStyle='#52ffed';plate.font='bold 53px monospace';plate.textAlign='center';plate.fillText(m.infinity?'INFINITY':'VIP 156',128,51);
   mesh(new T.PlaneGeometry(.76,.19),new T.MeshBasicMaterial({map:texture(plate)}),c.body,false).position.set(0,.42,2.255);
   const glow=canvas(128);const halo=glow.createRadialGradient(64,64,5,64,64,64);
   halo.addColorStop(0,m.infinity?'#ad43ff':'#ff168c');halo.addColorStop(.64,'#00ffeeb0');halo.addColorStop(1,'#00ffee00');
   glow.fillStyle=halo;glow.fillRect(0,0,128,128);
   const light=mesh(new T.PlaneGeometry(4.6,7),new T.MeshBasicMaterial({map:texture(glow),transparent:true,depthWrite:false,blending:T.AdditiveBlending}),c.body,false);
   light.rotation.x=-PI/2;light.position.y=.065;c.neon=light;
 }
}

function vipTrim(c,m){
 const gold=new T.MeshPhongMaterial({color:col(0xffb523),emissive:col(0x643300),specular:0xffe6a3,shininess:85});
 const stone=new T.MeshPhongMaterial({color:col(0x93e7ff),emissive:col(0x356095),flatShading:true,specular:0xffffff,shininess:18});
 const cut=new T.OctahedronGeometry(1,0),block=new T.BoxGeometry();
 function band(x,y,z,w,h,d,parent=c.body){
   const b=mesh(block,gold,parent,false);
   b.name='VIP gold';b.position.set(x,y,z);b.scale.set(w,h,d);return b;
 }
 function gem(x,y,z,r,parent=c.body){
   const b=mesh(cut,stone,parent,false);b.name='VIP diamond';
   b.position.set(x,y,z);b.scale.setScalar(r);b.rotation.y=.35;return b;
 }
 const bike=m.kind==='bike';
 if(!m.craft){
   for(const hub of c.tires){
     for(const side of bike?[-1,1]:[Math.sign(hub.position.x)]){
       const x=side*(bike ? .102:.136);
       const rim=mesh(new T.TorusGeometry(.205,.029,8,24),gold,hub,false);
       rim.rotation.y=PI/2;rim.position.x=x;
       for(let j=0;j<5;j++)band(x,0,0,.03,.39,.027,hub).rotation.x=j*PI/5;
       gem(x,0,0,.088,hub);
     }
   }
 }
 for(const s of [-1,1]){
   function necklace(x,y,z,len,r){
     band(s*x,y,z,.058,r*1.52,len);
     for(let i=-2;i<=2;i++)gem(s*(x+.033),y,z+len*i*.19,r);
   }
   if(m.kind==='car'){
     if(!m.infinity)necklace(.972,.49,.01,1.98,.082);
     else for(const z of [-.61,.61])gem(s*1.015,.53,z,.082);
     band(s*.935,.35,0,.13,.067,2.1);
     band(s*.39,.89*m.scale,-1.69,.107,.04,.73).rotation.x=.082;
     band(s*.7,.667,2.13,.53,.064,.125);
     band(s*.91,.72,-.26,.084,.044,1.54);
   }else if(bike){
     necklace(.261,.68,-.29,.49,.052);
     band(s*.227,.53,-.19,.084,.058,.58);
     band(s*.253,1.09,-.49,.21,.057,.068);
   }else if(m.air){
     necklace(.936,.925,.29,1.27,.086);
     band(s*.75,.065,0,.13,.12,2.56);
     band(s*.61,1.91,.54,.36,.15,1.06);
   }else if(m.kind==='yacht'){
     necklace(1.405,1.72,-.27,4.27,.119);
     band(s*1.47,2.63,-.27,.09,.13,4.38);
     band(s*1.53,1.395,1.27,.069,.083,4.96);
   }else if(m.kind==='boat'){
     necklace(.865,1.04,.675,2.58,.081);
     band(s*.702,.95,-.62,.12,.58,.49);
   }else{
     necklace(.31,.71,-.49,.52,.057);
     band(s*.26,.56,.29,.06,.12,1.15);
   }
 }
 if(m.kind==='car'){
   band(0,.5,-2.208,1.03,.22,.102);
   for(let j=-3;j<=3;j++)band(j*.137,.5,-2.272,.031,.26,.033);
   gem(0,.56,-2.31,.148);
   band(0,.55,2.195,1.12,.15,.06);
   gem(0,.55,2.24,.105);
 }else if(bike){
   band(0,.98,-.804,.29,.126,.041);gem(0,.98,-.845,.087);
 }else if(m.air){
   band(0,1.73,4.79,.21,.12,.53);gem(0,1.83,4.8,.164);
 }else if(m.kind==='yacht'){
   band(0,2.63,-2.45,3,.14,.12);gem(0,2.63,-2.55,.24);
   band(0,4.19,.34,2.39,.12,1.73);
 }else{
   const h=m.kind==='jet' ? .39:.65;
   band(0,h,-m.l*.72,.24,.14,.33);gem(0,h+.14,-m.l*.72,.147);
 }
}

function fleetShop(myCars=false){
 disposeCatalogue();
 const root=$('offers');root.replaceChildren();shopNote('');
 $('dialog').scrollTop=0;
 const back=btn(root,'← Kauppaan',()=>showOffers());
 const title=ui(root,'h2');
 const canvas=ui(root,'canvas');
 canvas.width=680;canvas.height=380;
 canvas.style.cssText='display:block;width:100%;transform:scaleY(-1);touch-action:none;border-radius:12px;background:linear-gradient(#263f54,#13202e)';
 const preview=planPreview(canvas,true);
 const info=ui(root,'p');
 const bar=ui(root,'div');bar.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap';
 btn(bar,'↶',()=>preview.rotate(-.64));
 btn(bar,'↷',()=>preview.rotate(.64));
 const paint=ui(bar,'input');paint.type='color';paint.title='Ajoneuvon väri';
 const finish=ui(bar,'select');finish.id='finish';finish.setAttribute('aria-label','Maalipinta');
 finish.style.cssText='padding:7px;border-radius:8px;background:#233b4b;color:white';
 const luxury=ui(finish,'optgroup');luxury.label='Luksusvärit · '+(finishes.length-9);
 const classic=ui(finish,'optgroup');classic.label='Erikoisvärit';
 finishes.forEach(([name],i)=>ui(i>=9?luxury:i?classic:finish,'option',name).value=String(i));
 finish.prepend(finish.lastElementChild);
 finish.style.maxWidth='180px';
 const delivery=btn(bar,'',()=>choose(true),false,'buy');delivery.id='fleet-delivery';
 const action=btn(bar,'',()=>choose(false));action.id='fleet-action';
 const filter=ui(root,'select');filter.id='fleet-filter';
 filter.style.cssText='width:100%;padding:8px;margin:12px 0;border-radius:8px;background:#233b4b;color:white';
 const all=[...allRides,...Object.entries(modelsForSale).map(([kind,m])=>({...m,id:'base-'+kind,kind,group:'Perusmallit',power:1,brakes:1,turning:1}))];
 for(const group of ['Kaikki','Omistetut','Omat autot',...new Set(all.map(m=>m.group)),...new Set(craftModels.map(m=>m.type))])ui(filter,'option',group);
 const searchRow=ui(root,'div');searchRow.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px';
 const query=ui(searchRow,'input');query.type='search';query.placeholder='Hae nimellä';query.id='ride-query';
 query.style.cssText='flex:1;min-width:110px;padding:7px;user-select:text';
 const order=ui(searchRow,'select');order.id='ride-order';
 ['Järjestys','Halvin','Kallein','A–Ö'].forEach((v,i)=>ui(order,'option',v).value=i);
 for(const name of ['Suosikit','Varat riittävät','Ostamattomat'])ui(filter,'option',name);
 const favorites=book.season.stars;
 const fav=btn(searchRow,'',()=>{
   const i=favorites.indexOf(model.id);
   if(i<0)favorites.push(model.id);else favorites.splice(i,1);
   saveGame();refresh(model);
 });fav.id='ride-star';
 btn(searchRow,'Nollaa',()=>{query.value='';filter.value='Kaikki';order.value='0';refresh()});
 const matches=ui(searchRow,'span');
 query.oninput=order.onchange=()=>refresh();
 const list=ui(root,'div');list.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:5px;max-height:24vh;overflow:auto';
 const owned=m=>Object.hasOwn(property.collection,m.id);
 let model;
 function draw(){
   const value=parseInt(paint.value.slice(1),16);
   preview.show({ride:model,paint:value,finish:Number(finish.value)});
 }
 function select(m){
   model=m;
   fav.textContent=favorites.includes(m.id)?'★ Poista suosikeista':'☆ Suosikiksi';
   shopNote('');
   finish.value=String(owned(m)?property.finishes[m.id]||0:m.finish||0);
   title.textContent=m.title+' · '+m.group;
   paint.value='#'+(property.collection[m.id]??m.paint).toString(16).padStart(6,'0');
   info.textContent=m.craft?m.kmh+' km/h · '+(m.air?'WASD · Välilyönti nousee · Shift laskee':'WASD · Välilyönti jarruttaa · Lähtö lähimmältä vesialueelta'):(m.kind==='car'?'Vakiona '+carMaxKmh(m)+' km/h · ':'')+'Kiihtyvyys '+Math.round(m.power*100)+' % · Jarrut '+Math.round(m.brakes*100)+' % · Ohjaus '+Math.round(m.turning*100)+' %';
   if(m.lightRide)info.textContent=m.kmh+' km/h · WASD · Välilyönti jarruttaa · E kyytiin ja pois';
   if(m.offroad)info.textContent+=' · Q vaihtaa hitaalle alle 15 km/h';
   if(m.bodyNo!=null)info.textContent=m.type+' · '+info.textContent;
   if(m.wheels)info.textContent=m.wheels+' pyörää · '+m.kmh+' km/h · '+info.textContent;
   if(m.trim)info.textContent=fleet[m.family*5].group+' · '+info.textContent;
   if(owned(m)&&m.kind==='car'){
     const street=cars.find(c=>c.rideId===m.id),bay=property.plots.find(d=>d.parkedId===m.id||d.hangar?.includes(m.id));
     const saved=property.streetParking?.[m.id];
     const town=saved&&presets.find(t=>t.lat===saved.lat&&t.lon===saved.lon);
     const where=street?(street===player.inCar?'Ajossa':'Pysäköity · '+Math.round(dist(street,room||player))+' m'):bay?(bay.parkedId===m.id?'Kartanon tallissa':'Jättihalli · '+hallName(bay.hangar.indexOf(m.id))):town?'Pysäköity · '+town.name:'Tallissa';
     title.textContent=m.title+' · Oma auto';
     info.textContent=where+' · '+info.textContent;
   }
   if(m.vip)info.textContent='◆ Kultasomisteet ja timantit · '+info.textContent;
   if(m.motoEdition)info.textContent=m.kmh+' km/h · '+info.textContent;
   if(m.edition)info.textContent=m.kmh+' km/h · '+info.textContent;
   if(m.infinity)info.textContent='500 km/h · Infinity-puvun pari · Kultaa, timantteja ja neonia';
   if(m.infinityBike)info.textContent=m.kmh+' km/h · Moottoripyörä · Neonvanteet, kultaa ja timantteja';
   if(m.hakker)info.textContent='390 km/h · Neon · Q automaattikuski · Kulta ja timantit';
   delivery.hidden=owned(m)||!!room||!!player.inCar||player.money<m.price;
   delivery.textContent='Osta ja kutsu · '+m.price+' €';
   if(m.craft)delivery.textContent='Osta ja lähde · '+m.price+' €';
   action.className=delivery.hidden?'buy':'';
   action.disabled=owned(m)?!!(room||player.inCar):player.money<m.price;
   action.textContent=owned(m)?action.disabled?'Kutsu ulkona jalan':'Kutsu viereen':action.disabled?'Puuttuu '+(m.price-player.money)+' €':delivery.hidden?'Osta · '+m.price+' €':'Osta talliin';
   if(m.craft&&owned(m)&&!action.disabled)action.textContent=m.air?'Lähde lentoon':'Lähde vesille';
   if(m.craft&&!owned(m)&&!delivery.hidden)action.textContent='Vain osto';
   for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.model===m.id));
   draw();
 }
 function refresh(prefer){
   $('balance').textContent='Saldo  '+player.money+' €';
   list.replaceChildren();
   const entries=all.filter(m=>m.title.toLowerCase().includes(query.value.toLowerCase().trim())).filter(m=>
     (filter.value==='Suosikit'&&favorites.includes(m.id))||
     (filter.value==='Varat riittävät'&&!owned(m)&&player.money>=m.price)||
     (filter.value==='Ostamattomat'&&!owned(m))||(filter.value==='Omat autot'&&owned(m)&&m.kind==='car')||filter.value==='Kaikki'||filter.value===m.group||(!m.vip&&filter.value===m.type)||(filter.value==='Omistetut'&&owned(m)));
   if(+order.value)entries.sort((a,b)=>order.value==='3'?a.title.localeCompare(b.title,'fi'):(a.price-b.price)*(order.value==='1'?1:-1));
   matches.textContent=entries.length+' mallia';
   fav.disabled=!entries.length;
   if(!entries.length){
     title.textContent='Ei osumia';info.textContent='Muuta hakua tai nollaa rajaukset.';
     action.disabled=true;delivery.hidden=true;canvas.hidden=true;return;
   }
   canvas.hidden=false;
   for(const m of entries){
     const b=btn(list,m.title+' · '+(owned(m)?'✓':m.price+' €'),()=>select(m));
     b.dataset.model=m.id;
   }
   select(entries.includes(prefer)?prefer:entries[0]);
 }
 function choose(deliver){
   const m=model,k=m.kind,value=parseInt(paint.value.slice(1),16);
   if(m.craft){
     if(!owned(m)&&player.money<m.price)return;
     const launch=deliver||owned(m);
     if(launch&&(room||player.inCar||player.wanted||book.work))return shopNote('Lähtö ulkona jalan, ilman etsintää tai työtehtävää.');
     const spot=launch&&launchSite(m);
     if(launch&&!spot)return shopNote(m.air?'Ei avointa lähtöpaikkaa.':'Ei sopivaa vettä. Matkusta Hallalaan ja kokeile uudelleen.');
     if(!owned(m))player.money-=m.price;
     property.collection[m.id]=value;
     property.finishes[m.id]=Number(finish.value);
     if(launch)launchCraft(m,spot,value);
     else{saveGame();refresh(m);shopNote(m.title+' ostettu. Löydät sen Omistetut-valikosta.')}
     return;
   }
   if(!owned(m)){
     if(player.money<m.price)return;
     player.money-=m.price;
     property.collection[m.id]=value;
     property.finishes[m.id]=Number(finish.value);
     if(!Object.hasOwn(property.vehicles,k)){
       property.vehicles[k]=value;property.wear[k]=newRideCondition();
       property.activeRide[k]=m.id;
     }
     refresh(m);
     shopNote(m.title+' ostettu.'+(saveGame()?'':' Tallennus estetty.'));
     if(deliver)summon(k,m.id,value,Number(finish.value));
   }else if(!room&&!player.inCar)summon(k,m.id,value,Number(finish.value));
 }
 paint.oninput=()=>{finish.value='0';draw()};
 finish.onchange=draw;
 filter.onchange=()=>refresh();
 if(myCars==='VIP'){filter.value='VIP';refresh(vipModels.find(m=>m.infinity));return}
 if(myCars===true){filter.value='Omat autot';refresh();return}
 refresh(all.find(m=>m.id===property.activeRide.car)||all.find(m=>m.id===property.activeRide.bike)||specials[2]);
}

