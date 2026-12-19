// Three-second mono scores, rendered once per gesture without external samples.
const gestureClips=new Map(),gestureVoices=new Map();
const danceIds=[3,38,39,40,41,42,43,44,45,46,47,101,102,104,110,111,113];
function hasGestureSound(id){
 return gestureItems.has(id)||danceIds.includes(id)||[11,16,49,50,51,73,89,97,106,117,121,123].includes(id);
}
function gestureClip(id){
 if(gestureClips.has(id))return gestureClips.get(id);
 const rate=22050,clip=soundContext.createBuffer(1,rate*3,rate),out=clip.getChannelData(0);
 function note(at,hz,len,amp,kind='bell',end=hz){
  const start=Math.round(at*rate),sustain=['flute','brass','bow','voice','buzz'].includes(kind);
  let phase=0,low=0;
  for(let i=0;i<len*rate&&start+i<out.length;i++){
   const t=i/rate,x=t/len;
   phase+=TAU*(hz+(end-hz)*x)*(sustain?1+.005*Math.sin(34*t):1)/rate;
   const s=Math.sin(phase),h=Math.sin(2*phase),j=Math.sin(3*phase);
   let y=s;
   switch(kind){
    case 'string':y=s+(.52*h+.34*j+.18*Math.sin(5*phase))*Math.exp(-12*t);break;
    case 'bell':y=s+.3*h+.14*Math.sin(3.01*phase);break;
    case 'bow':y=s+.45*h+.3*j+.19*Math.sin(4*phase);break;
    case 'brass':y=Math.tanh(2*s+.8*h)+.3*j;break;
    case 'flute':y=s+.12*h+.03*Math.random();break;
    case 'voice':y=s+.54*j+.25*Math.sin(5*phase);break;
    case 'buzz':y=s+.6*h;break;
    case 'noise':case 'wash':{
     const r=Math.random()*2-1;low+=(r-low)*.18;y=kind==='wash'?low:r-low;break;
    }
   }
   const env=Math.min(1,t/(sustain?.038:.003),(len-t)/.025)*(sustain?1:Math.exp(-5*x));
   out[start+i]+=amp*y*env;
  }
 }
 if(id===101){
  // Six beats at 120 BPM, one per heel change.
  for(let i=0;i<24;i++){
   const t=i/8;
   note(t,0,i%8===6?.18:.073,i%2?.052:.105,'noise');
   if([0,3,8,10,15,16,22].includes(i))note(t,103,.25,.42,'kick',32);
   if(i%8===4){
    note(t,206,.16,.22,'hit',121);
    note(t+.009,0,.24,.31,'noise');
   }
  }
  for(const [i,n] of [[0,0],[3,12],[5,7],[6,10],[8,0],[10,3],[13,5],[15,7],[16,-2],[19,5],[21,3],[22,0]]){
   note(i/8,73.42*2**(n/12),.33,.29,'string');
  }
  for(const i of [2,7,11,14,18,22]){
   for(const n of (i===18?[4,7,10]:[3,7,10]))note(i/8,293.66*2**(n/12),.18,.075,'string');
  }
  for(let i=0;i<out.length;i++)out[i]=Math.tanh(out[i]);
  gestureClips.set(id,clip);return clip;
 }
 if(typeof id==='string'){
  const [hero,direction]=id.split('/');
  const on=direction==='on',hit=.684;
  const sweep=(at,lo,hi,d,v,k)=>note(at,on?lo:hi,d,v,k,on?hi:lo);
  const phrase=(notes,at,step,amp,kind)=>{
   if(!on)notes.reverse();
   notes.forEach((f,i)=>note(at+i*step,f,.54,amp,kind));
  };
  switch(hero){
   case 'myrsky':
    sweep(0,86,470,.67,.15,'buzz');
    for(const t of [.38,.53,.61,hit])note(t,0,.095,.15,'noise');
    note(hit,128,.78,.39,'kick',37);note(hit,0,.83,.49,'wash');
    break;
   case 'kuura':
    phrase([784,988,1175,1568],.024,.22,.105,'bell');
    phrase([1568,1976,2349],hit,.105,.079,'bell');
    note(hit,392,.79,.19,'bell');break;
   case 'loimu':
    for(let i=0;i<13;i++)note(.055*i,0,.24,.055+i*.018,'wash');
    sweep(.07,73,217,.6,.16,'brass');
    note(hit,0,.8,.67,'wash');note(hit,145,.7,.27,'string',62);
    for(let i=0;i<7;i++)note(.74+i*.081,0,.036,.13,'noise');
    break;
   case 'haive':
    sweep(.01,196,98,.68,.18,'flute');sweep(.04,294,147,.65,.12,'flute');
    for(let i=0;i<4;i++)sweep(hit+i*.15,392,196,.36,.19/(i+1),'flute');
    note(hit,0,.75,.22,'wash');break;
   case 'koko':
    for(let i=0;i<5;i++)sweep(.03+i*.13,107+i*39,196+i*69,.17,.22,'bell');
    sweep(hit,61,124,.74,.29,'buzz');
    phrase([123,185,247],hit,.095,.14,'string');break;
  }
  const short=soundContext.createBuffer(1,Math.floor(rate*1.52),rate);
  const data=short.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.tanh(out[i])*Math.min(1,(data.length-i)/500);
  gestureClips.set(id,short);return short;
 }
 const chords=[[110,165,220,261.63,329.63],[87.31,130.81,174.61,220,261.63],[98,146.83,196,246.94,293.66]];
 const melody=[330,392,440,523,494,440,392,330,294,392,494,392];
 for(let k=0;k<12;k++){
  const t=k/4,b=k%4,ch=chords[Math.floor(k/4)],f=melody[k];
  if(id===58){
   if(b%2===0)ch.forEach((v,n)=>note(t+.045+.013*n,v,.74,b?.067:.094,'string'));
   else note(t+.04,f,.45,.21,'string');
  }else if(id===59||id===64||danceIds.includes(id)){
   if(b%2===0)note(t,142,.22,.46,'kick',35);
   if(b===2)note(t,0,.24,.31,'noise');
   note(t+.125,0,.085,.14,'noise');
   if(id!==59){
    note(t,ch[0]*(b%2?2:1),.29,.29,'string');
    note(t+.08,melody[(k+id)%12],.21,.12,'bell');
   }
  }else if(id===60){note(t,f,.65,.25);if(!b)ch.slice(0,3).forEach(v=>note(t,v,1,.11))}
  else if([61,62,63,66,67].includes(id)){
   const kind={61:'bow',62:'bow',63:'voice',66:'flute',67:'brass'}[id];
   if(!b||b>=2)note(t,f*(id===66?2:id===63?.5:1),b?.22:.47,.19,kind);
   if(id===62&&!b)ch.slice(0,3).forEach(v=>note(t,v,.9,.065,'bow'));
  }else if(id===65||id===89||id===124){
   note(t+.09,0,.17,.33,'noise');
   if(id===65)note(t+.205,0,.09,.19,'noise');
   if(id===124)note(t+.09,145,.19,.28,'hit',60);
  }else if([48,49,50,51,52,56,74,75].includes(id)&&k%2===0){
   note(t+.12,0,.36,.52,'wash');
   if(id===75)note(t+.12,690,.16,.08,'hit',1130);
  }else if([93,97].includes(id)&&k%2===0)note(t,[262,330,392,523,659,784][k/2],.42,.22,'brass');
  else if(id===119||id===103)note(t+.1,280+31*k,.13,.26,'pop',920);
 }
 switch(id){
  case 128:case 129:
   note(.19,108,.4,.32,'hit',45);
   for(const at of [.59,1.1])note(at,0,.36,.33,'wash');
   if(id===128){note(1.77,216,.63,.18,'brass',81);note(2.42,83,.26,.23)}
   else {note(1.67,0,.7,.52,'wash');[330,494,660,988].forEach((f,i)=>note(1.8+i*.15,f,.68,.19))}
   break;
  case 125:
   note(.92,0,.35,.47,'noise');note(.96,0,1.95,.68,'wash');note(.94,105,1.86,.42,'hit',34);break;
  case 126:
   for(const at of [.68,1.18,1.68,2.1])note(at,0,.42,.55,'wash');
   note(2.31,134,.32,.38);note(2.31,782,.51,.12);break;
  case 127:
   note(.47,0,1.25,.33,'wash');note(1.43,510,.41,.13,'flute',1180);
   [523,784,1046,1568].forEach((hz,i)=>note(1.83+i*.115,hz,.8,.16));break;
  case 11:case 16:case 106:case 115:note(.96,0,.13,.44,'noise');note(.96,212,.18,.3,'hit',90);break;
  case 53:note(1.53,320,.31,.23,'string',96);note(1.54,0,.42,.49,'wash');break;
  case 54:case 55:case 73:case 116:
   for(const at of id===73?[.45,.69,1.04]:id===116?[.5,1,1.5,2,2.5]:[1.46,2.22,2.59]){
    note(at,id===73?290:175,.19,.35,'hit',88);note(at,0,.06,.19,'noise');
   }break;
  case 68:case 69:case 77:for(const at of [.4,.56])note(at,id===69?660:1100,.22,.18);break;
  case 70:case 71:note(1.4,0,.09,.39,'noise');note(1.48,0,.15,.25,'noise');break;
  case 72:note(.1,64,1.5,.2,'buzz',180);note(1.6,149,1.23,.17,'buzz',70);break;
  case 76:note(1.12,0,.81,.45,'wash');note(2.36,1310,.31,.1);break;
  case 94:note(.64,120,.27,.39,'hit',50);note(.65,0,1.6,.41,'noise');break;
  case 118:case 117:case 123:note(.25,id===118?285:450,1.25,.12,'buzz',615);note(1.5,615,1.24,.12,'buzz',225);break;
  case 120:case 121:note(.84,320,.32,.24,'flute',1040);note(1.16,1040,.54,.2,'flute',92);break;
 }
 gestureClips.set(id,clip);return clip;
}
function updateGestureAudio(){
 const now=soundContext.currentTime;
 function play(p,volume){
  const id=p.emote,age=clock-p.emoteStart,old=gestureVoices.get(p);
if(!hasGestureSound(id)||!(age>=0&&age<3)||!volume||!mixer.gain.value)return;
  if(old&&old.id===id&&old.start===p.emoteStart){old.live=true;old.gain.gain.setTargetAtTime(volume,now,.04);return}
  if(old)stop(old);
  const source=soundContext.createBufferSource(),gain=soundContext.createGain();
  source.buffer=gestureClip(id);gain.gain.value=volume;source.connect(gain);gain.connect(mixer);
  source.start(0,age);gestureVoices.set(p,{id,start:p.emoteStart,source,gain,live:true});
 }
 function stop(v){v.gain.gain.setTargetAtTime(0,now,.005);v.source.stop(now+.03)}
 for(const v of gestureVoices.values())v.live=false;
 play(player,1);
 if(multiplayer)for(const {actor} of multiplayer.peers.values()){
  const d=Math.hypot(actor.x-player.x,actor.y-player.y);
  if(d<18)play(actor,.45*(1-d/18)**2);
 }
 for(const [p,v] of gestureVoices)if(!v.live){stop(v);gestureVoices.delete(p)}
}
