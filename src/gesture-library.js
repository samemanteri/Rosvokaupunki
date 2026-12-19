// Shoulder pitch, spread, elbow bend and lateral forearm angle in radians.
const gestureGroups=[
 ['Peruseleet','Vilkutus|Kumarrus|Hurraus|Tanssi|Osoita|Kädet ylös|Kyllä|Ei'],
 ['Tervehdykset','Tuplavilkutus|Pieni moikka|Kunnianteko|Ylävitonen|Kättely|Tervetuloa|Jäähyväiset|Kiitos|Nyrkkitervehdys|Halaus'],
 ['Viestit','Seis|Tännepäin|Vasemmalle|Oikealle|Suoraan|Takaisin|Hiljempaa|Odota|Katsokaa ylös|Tuonne alas'],
 ['Tunteet','Hämmästys|Epäusko|Nauru|Suru|Ujous|Raivo|Pelästys|Helpotus|Ylpeys|Pettymys'],
 ['Tanssit','Disco|Robotti|Aalto|Keinu|Jytke|Dab|Samba|Käsirullaus|Kylkigroove|Hidas valssi|Moonwalk'],
 ['Urheilu','Nyrkkeily|Rintauinti|Krooli|Selkäuinti|Hiihto|Jousiammunta|Koripalloheitto|Tennissyöttö|Melonta|Voimamies'],
 ['Musiikki','Ilmakitara|Rummut|Piano|Viulu|Kapellimestari|Mikrofoni|DJ|Marakassit|Huilu|Trumpetti'],
 ['Arki','Kellon katsominen|Puhelu|Selfie|Valokuvaus|Ratissa|Oven koputus|Haravointi|Ikkunanpesu|Kahvitauko|Tähystys'],
 ['Venytystauko','Kurotus|Kylkivenytys|Hartiarullaus|Käsien ravistelu|Niskan venytys|Vartalon kierto|Syvä hengitys|Tuulimylly|Selän ojennus|Tasapainoilu'],
 ['Juhlat','Voittotuuletus|Suosionosoitus|Vasen nyrkki ylös|Koko yleisö mukaan|Mestarin kumarrus|Pokaalin nosto|Konfettisade|Kunniakierroksen tervehdys|Fanitervehdys|Finaali'],
 ['Erikoiset','Lentokone|Zombi|Supersankari'],
 ['Meemit','67|Scuuba|Floss|T-pose|Facepalm|NPC-jumi|Aura|Hämmästynyt katsaus'],
 ['Hassut','Kanatanssi|Pingviinimarssi|Spagettikädet|Kengurubileet|Näkymätön seinä|Hyttysjahti|Kuuma peruna|Jäätynyt robotti|Kärpänen nenällä|Räjähtävä popcorn|Liukas banaani|Kumipää|Hassu rapu|Kummitus|Matotamppaaja'],
 ['Legendat','Thorin vasara – ukkoskutsu|Thorin vasara – paluuheitto|Miekka kivessä|Thorin vasara – ei nouse|Thorin vasara – onnistunut nosto']
];
// Preserve the original network IDs even when adding to an earlier category.
const gestureNames=gestureGroups.flatMap(([,s])=>s.split('|')).filter(n=>n!=='Moonwalk');
gestureNames.splice(101,0,'Moonwalk');
function hammerRise(t){
 const x=clamp((t-1.6)/.72,0,1);
 return x*x*(3-2*x);
}
function performGesture(id,b,t,w,arm){
 const a=sin(t*TAU),c=cos(t*TAU),f=sin(t*TAU*2),g=cos(t*TAU*2),u=.5-.5*c,v=.5-.5*cos(t*TAU/3);
 function hand(side,x,z,e=.15,tilt=0){
  arm(side,x,z,e);
  b[side+'Elbow'].rotation.z=(side==='l'?-1:1)*tilt*w;
 }
 const L=(...args)=>hand('l',...args),R=(...args)=>hand('r',...args);
 const both=(...args)=>{L(...args);R(...args)};
 function body(pitch=0,turn=0,lean=0){
  b.chest.rotation.x+=pitch*w;b.chest.rotation.y+=turn*w;b.chest.rotation.z+=lean*w;
 }
 function head(pitch=0,turn=0,lean=0){
  b.head.rotation.x+=pitch*w;b.head.rotation.y+=turn*w;b.head.rotation.z+=lean*w;
 }
 switch(id){
 case 110:both(.03,.93+.42*f,1.76,-.77);body(-.24+.09*g);head(-.17+.28*g);break;
 case 111:both(-.18,.27+.1*g,.07);body(.07,0,.24*a);head(0,.27*c,-.16*a);b.hips.position.x+=w*.052*a;break;
 case 112:L(.33+.52*c,1.29+.72*a,.87+.74*g,.69*f);R(.33-.52*c,1.29-.72*a,.87-.74*g,-.69*f);body(0,.22*f,.21*c);break;
 case 113:both(.58,.16,1.41+.38*g,-.16);body(-.23+.14*g);head(.16*f);break;
 case 114:L(1.31+.37*a,.31+.19*c,.27);R(1.31-.37*a,.31-.19*c,.27);body(-.11,.15*a);head(0,.44*c);break;
 case 115:{
   const swat=Math.pow(max(0,f),3);
   L(.19+.7*swat,.33+.83*swat,1.13);R(1.25+.83*c,1.19-.96*swat,.87-.72*swat,-.72*swat);
   head(.21+.34*c,.64*a);body(-.26*swat,.38*a);break;
 }
 case 116:L(.32+.43*f,.1,1.23+.42*f,-.36);R(.32-.43*f,.1,1.23-.42*f,-.36);head(-.21+.22*g,.42*f);body(.09*g,0,.12*f);break;
 case 117:{const j=Math.tanh(14*sin(4*t));L(1.42,.09,1.48+.09*g);R(.07,1.51,.07,1.47);body(0,.49*j);head(.19*j,-.5*j,.07*sin(46*t));break}
 case 118:R(1.3+.11*f,.13,1.74,-.54+.19*g);head(.04+.13*g,.32*sin(t*19),.25*a);L(.04,.31,.14);break;
 case 119:{const pop=Math.pow(max(0,-c),3);both(.63, .18+2.35*pop,1.43*(1-pop));body(-.38+.62*pop);head(-.29+.64*pop);break}
 case 120:L(.27+1.24*f,1.53+.67*g,.23);R(.27-1.24*f,1.53-.67*g,.23);body(.43*v,.28*f,.37*a);head(-.22*v);break;
 case 121:head(.43*a,.68*c,.46*f);body(.07,0,-.12*f);both(-.18,.36,.83,-.47);break;
 case 122:L(.09,1.37,.15,1.17+.49*f);R(.09,1.37,.15,1.17-.49*f);body(-.23,.26*a);b.hips.position.x+=.088*w*a;head(0,.54*c);break;
 case 123:L(1.63+.27*a,.55,.42+.3*c);R(1.63-.27*a,.55,.42-.3*c);body(-.18,0,.29*a);head(-.27,.14*c,-.36*a);break;
 case 128:case 129:{
   const up=hammerRise(t),win=id===129,shake=.036*sin(36*t)*(1-up);
   R(.72+shake+(win?1.98:-.47)*up,-.32+up*.78,.18+shake+.21*up);
   L(.72-shake-.51*up,-.32+up*.98,.18-shake+.17*up);
   body(-.55+shake+.62*up,0,shake);
   head(-.31+(win?.77:.04)*up,win?0:.39*up*sin(13*t));break;
 }
 case 125:R(.7+2*clamp((t-.2)*1.6,0,1),.52,.32);L(.32,.68,.34);head(.44);break;
 case 126:{
   const cast=clamp((t-.38)*3,0,1);
   R(2.42-.96*cast,.42-.27*cast,1.1-.94*cast);L(.18,.95,.28);body(0,.35-.59*cast);break;
 }
 case 127:{
   const pull=clamp((t-1.42)*1.82,0,1);
   R(.64+1.93*pull,-.26+.54*pull,.43);L(.59-.28*pull,-.28+.99*pull,.46);
   body(-.25+.36*pull);head(-.45+.84*pull);break;
 }
 case 124:L(.88,.29,.45);R(1.56+1.02*a,.48,.68+.58*c);body(-.32+.25*a,.41*c);head(-.25+.14*f);break;
 case 8:L(.24,1.9,.26,1+.42*f);R(.24,1.9,.26,1-.42*f);break;
 case 9:R(.48,.54,1.82,.14+.3*f);head(0,0,.14);break;
 case 10:R(.41,1.28,1.57,1.43);head(.08,.15);break;
 case 11:R(1.98+.24*u,.48,.21);body(-.12*u);break;
 case 12:R(.86+.12*f,.08,.56);body(-.13,.21);break;
 case 13:both(.68,1.25*v,.46);head(.13);break;
 case 14:R(.28,2.1,.2,.9+.68*a);body(0,.35,.13*a);break;
 case 15:both(.47,.1,1.85,-.54);body(-.38*v);head(-.12);break;
 case 16:R(1.35*u,.12,1.45-1.34*u);body(0,.25*u);break;
 case 17:both(1.24,1.1*(1-v)+.12,.34,-.6*v);body(-.18*v);break;
 case 18:R(1.42,.09,.3);L(1.42,.09,.3);body(.12);break;
 case 19:R(.95,.33,.62+1.42*u);head(-.13*u);break;
 case 20:L(.14,1.58,.08);head(0,.8);break;
 case 21:R(.14,1.58,.08);head(0,-.8);break;
 case 22:both(1.5,.04,.16);head(-.2*u);break;
 case 23:R(.22,1.3,1.93,.7);body(0,-.72);head(0,-.53);break;
 case 24:both(.76+.23*a,.42,.41);head(-.14);break;
 case 25:L(1.33,.33,.47);R(-.12,.21,1.47);head(0,.25*a);break;
 case 26:R(2.72,.23);head(.64);break;
 case 27:L(.56,.24,.05);body(-.32);head(-.46,.32);break;
 case 28:both(.8,.38,1.72,-.34);head(.18+.05*f);break;
 case 29:both(.18,.92,1.05,.48);head(.06,.32*a,.16);break;
 case 30:both(.44,.07,1.28,-.43);body(-.26+.1*f);head(.18+.09*f);break;
 case 31:body(-.28);head(-.52,0,.06*a);both(.2,.08,.12);break;
 case 32:R(.98,.13,1.39,-.41);head(-.26,.46);body(0,-.24);break;
 case 33:both(.13,.47,.86+.22*f);body(-.24,.15*a);head(-.25);break;
 case 34:both(1.28,.6,.73);body(.24);head(-.14,.42*f);break;
 case 35:body(.18*v);head(.38*v);R(.58,.14,1.66,-.52);break;
 case 36:both(-.37,.64,.98,-.84);body(.15);head(.24,.23*a);break;
 case 37:R(1.2,.21,1.45,-.48);body(-.3*v);head(-.39);break;
 case 38:R(1.34+1.22*a,.52,.11);L(-.32,.68,.94,-.7);body(0,.22*c,.21*a);break;
 case 39:{const q=Math.tanh(6*a);L(.8+.74*q,.26,1.56);R(.8-.74*q,.26,1.56);head(0,.35*Math.tanh(6*c));break}
 case 40:L(.23,1.45+.53*a,.3,.53*c);R(.23,1.45-.53*a,.3,-.53*c);body(0,0,.15*a);break;
 case 41:both(.61,.44,1.17);body(0,.55*a,.17*c);break;
 case 42:both(.38,2.05+.47*f,.73-.51*f);body(-.13+.1*g);break;
 case 43:L(.23,2.08,.12);R(1.52,.23,1.98,-.86);head(-.48,-.41);body(0,0,.28);break;
 case 44:L(.82+.49*f,.84,.83);R(.82-.49*f,.84,.83);body(0,.51*a,.15*f);break;
 case 45:L(.92+.4*a,.25,1.13+.59*c);R(.92-.4*a,.25,1.13-.59*c);break;
 case 46:L(.2,1.23+.6*a,.91);R(.2,1.23-.6*a,.91);body(0,0,.31*a);break;
 case 47:L(1.16,.41,.42);R(.72,1.14,1.54);body(0,.65*sin(t*3),.12*a);break;
 case 48:L(1.05+.43*f,.12,1.04-.9*f);R(1.05-.43*f,.12,1.04+.9*f);body(-.12,.34*f);break;
 case 49:both(1.46-.93*u,1.31*u,.1+.85*u);body(-.25);break;
 case 50:L(1.24+1.55*a,.44,.51+.42*c);R(1.24-1.55*a,.44,.51-.42*c);body(-.42,.24*c);break;
 case 51:L(-.25,1.55+1.3*a,.2);R(-.25,1.55-1.3*a,.2);body(.25,.33*c);break;
 case 52:L(.3+1.22*a,.21,.53);R(.3-1.22*a,.21,.53);body(-.27,.33*a);break;
 case 53:L(1.46,.21,.09);R(.96,.87,1.93*v,-.71);body(0,-.52);head(0,.52);break;
 case 54:both(.84+1.55*v,.08,1.31-1.19*v,-.36);head(.39*v);break;
 case 55:L(2.42*(1-v),.34);R(2.92-1.83*v,.69,1.47*(1-v));body(.16-.45*v,.55-.89*v);break;
 case 56:L(1+.48*a,.26,.56+.52*c);R(1-.48*a,.26,.56-.52*c);body(-.21,.55*a);break;
 case 57:both(.17,1.54,.32,1.49+.15*f);head(.22);break;
 case 58:L(.66,1.05,.68);R(.27+.17*f,.29,1.02,-.6+.24*f);head(-.22+.14*a);break;
 case 59:L(.67,.28,.84+.7*f);R(.67,.28,.84-.7*f);head(.12*g);break;
 case 60:L(.55,.28+.15*a,.79+.09*f);R(.55,.28-.15*a,.79-.09*f);head(-.37,.19*a);break;
 case 61:L(1.3,.73,.92);R(1.1,.68+.48*a,1.29,-.61);head(-.23,.33,.32);break;
 case 62:R(1.17+.59*f,.33+.23*a,.58);L(.56+.42*a,.94,.84);body(-.11,.27*c);break;
 case 63:R(.89,.11,1.52,-.48);L(.84+.51*a,.93,.32);head(.13+.14*c);break;
 case 64:L(.56,.36,1.73);R(.78+.18*f,.31,.52+.2*g);body(-.27,.28*a);break;
 case 65:L(.25,.74,1.34+.5*f);R(.25,.74,1.34-.5*f);body(0,0,.13*a);break;
 case 66:L(1.24,.31,1.16,-.32);R(.95,1.21,1.2);head(0,-.4);break;
 case 67:both(1.37,.15,1.02,-.36);head(.24);body(.12+.06*a);break;
 case 68:L(.65,.25,1.31,-.82);head(-.52,.41);break;
 case 69:R(.43,.48,2.24,.4);head(-.1,.24*a,-.19);break;
 case 70:R(1.97,.28,.06);head(.26,-.32,.11);break;
 case 71:both(1.15,.09,1.19,-.38);head(0,.31*a);body(0,.28*a);break;
 case 72:L(1.01+.21*a,-.05,.39);R(1.01-.21*a,-.05,.39);body(0,0,.09*c);break;
 case 73:R(1.16,.06,.64+.48*f);body(-.09);break;
 case 74:L(.79+.26*a,.09,1.08,-.32);R(.67+.26*a,.09,.38,-.3);body(-.31,.54*c);break;
 case 75:R(1.62+.42*a,.39+.34*c,.22);head(.1*a,-.32*c);break;
 case 76:R(.54+.45*v,.13,1.13+.47*v,-.39);head(.24*v);break;
 case 77:both(1.32,.08,1.26,-.46);head(.05,.13*sin(t*2));body(0,.54*sin(t*2));break;
 case 78:both(.15,2.88,.12);body(.1*v);head(.35);break;
 case 79:L(.16,2.93,.27);body(0,0,-.36*v);break;
 case 80:both(.08+.45*a,.43+.28*c,.34);head(-.15);break;
 case 81:both(.15,.43+.22*f,.43+.35*g);break;
 case 82:head(-.15,.13*a,.49*sin(t*2));break;
 case 83:both(.22,1.44,.54);body(0,.84*sin(t*3));break;
 case 84:both(.18,.16+1.82*v,.19);body(.17*v);head(.23*v);break;
 case 85:L(1.1+1.68*a,.87+.62*c,.1);R(1.1-1.68*a,.87-.62*c,.1);break;
 case 86:both(-.37,.35,.64);body(.36*v);head(.32*v);break;
 case 87:both(.06,1.58+.14*f,.06);body(-.28,0,.17*a);break;
 case 88:R(.31,2.59,.66+.54*f);L(.26,.65,.82);body(0,.24*f);break;
 case 89:both(.82,.16,1.13,-.32-.46*u);break;
 case 90:L(.17,2.81,.22);body(0,.24,.14);break;
 case 91:both(.37,.84+1.68*u,.42);head(.27*u);break;
 case 92:both(-.12,1.52*(1-v),.21);body(-.95*v);break;
 case 93:both(.69+1.94*v,.1,1.12-.72*v,-.21);head(.45*v);break;
 case 94:both(1.26+.73*f,1.27+.82*f,.64-.49*f);head(.42);break;
 case 95:R(.24,2.15,.42,.71+.44*f);body(0,.8*sin(t*2));break;
 case 96:L(.18,1.67,.24,1.28+.37*f);R(.57,.16,1.69,-.59);head(-.19*u);break;
 case 97:both(.16,1.19+1.33*v,.12);body(.15*v,.37*a);head(.32*v);break;
 case 98:both(-.08,1.54,.05);body(-.44,0,.36*sin(t*3));break;
 case 99:L(1.45+.19*a,.2,.17);R(1.45-.19*a,.2,.17);body(-.31,.19*c);head(-.17,0,.29);break;
 case 102:{
   const bounce=sin(TAU*1.65*t);
   L(.31+.22*bounce,.25,1.34+.42*bounce,.12);
   R(.31-.22*bounce,.25,1.34-.42*bounce,.12);
   body(0,.1*bounce,.08*bounce);head(.08,.26*bounce,-.08*bounce);break;
 }
 case 103:{
   const dip=v*v;
   R(1.43,.04,1.95,-.61);L(.23,1.32+.51*dip,.23+.2*a);
   body(-.39*dip,0,.12*a);head(-.23*dip);break;
 }
 case 104:{
   const swing=sin(t*TAU*1.52),front=cos(t*TAU*.76);
   L(.72*front,.24-.76*swing,.12);R(-.72*front,.24+.76*swing,.12);
   b.hips.position.x-=.083*swing*w;body(0,.24*swing,.18*swing);break;
 }
 case 105:both(0,PI/2,0);body(.04);head(-.06);break;
 case 106:R(1.34,.14,1.46,-.65);head(-.35*v,0,-.12);body(-.24*v);break;
 case 107:{
   const snap=Math.round(t*5)%3-1;
   L(.54+.36*snap,.22,1.07);R(.54-.36*snap,.22,1.07);
   body(0,.36*snap);head(-.09,-.63*snap);break;
 }
 case 108:both(-.22,.47+.71*v,.22);body(.14,0,.03*a);head(.39*v);break;
 case 109:{
   const look=Math.tanh(10*sin(t*4.4));
   head(.09,.83*look,.13);body(.13,.25*look);both(.12,.34,.61);break;
 }
 case 101:{
   const swing=cos(TAU*t);
   L(-.1+.36*swing,.19,.55-.23*swing);
   R(-.1-.36*swing,.19,.55+.23*swing);
   body(-.11,.16*swing,.045*a);head(-.12+.05*f,-.12*swing);
   break;
 }
 case 100:R(2.84,.22,.07);L(-.36,.52,1.13,-.66);body(-.26,.26);head(.51);break;
 }
}
