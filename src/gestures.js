const gestureMenu=document.createElement('section');
gestureMenu.id='gestures';gestureMenu.className='glass';gestureMenu.hidden=true;
gestureMenu.setAttribute('aria-label','Eleet');
gestureMenu.innerHTML='<header><strong>Eleet · '+gestureNames.length+'</strong><button type="button" aria-label="Sulje eleet">Esc ×</button></header><nav><input type="search" placeholder="Hae elettä tai numeroa" aria-label="Hae elettä"><select aria-label="Ryhmä"><option value="">Kaikki</option></select></nav><div></div><small>↝ Liikkuu · ♪ Ääni · ◆ Esine · 1–8 Pikavalinnat · / Haku</small>';
document.body.append(gestureMenu);
const moonFile=document.createElement('input');
moonFile.type='file';moonFile.accept='audio/*';moonFile.hidden=true;
const moonPick=document.createElement('button');
moonPick.type='button';moonPick.textContent='♪ Moonwalk · valitse oma ääni';
moonPick.style.cssText='display:inline;padding:0;color:inherit;background:transparent;border:0;text-decoration:underline;cursor:pointer;font:inherit';
gestureMenu.querySelector('small').append(' · ',moonPick);
document.body.append(moonFile);
moonPick.onclick=()=>moonFile.click();
// Store only the three-second excerpt, locally in this browser.
function moonStorage(data){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('rosvo-moonwalk',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('audio');
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('audio',data?'readwrite':'readonly');
   const store=tx.objectStore('audio'),op=data?store.put(data,'clip'):store.get('clip');
   tx.oncomplete=()=>{db.close();resolve(op.result)};
   tx.onabort=()=>{db.close();reject(tx.error)};
  };
 });
}
moonStorage().then(data=>{
 if(!data||gestureClips.has(101))return;
 const clip=new AudioBuffer({length:data.channels[0].length,numberOfChannels:data.channels.length,sampleRate:data.rate});
 data.channels.forEach((samples,ch)=>clip.copyToChannel(samples,ch));
 gestureClips.set(101,clip);
 moonPick.textContent='♪ Moonwalk · vaihda ääni';
}).catch(()=>{});
moonFile.onchange=async()=>{
 const file=moonFile.files[0];if(!file)return;
 moonFile.value='';
 try{
  audioStart();
  const audio=await soundContext.decodeAudioData(await file.arrayBuffer());
  const length=Math.min(audio.length,3*audio.sampleRate);
  const clip=soundContext.createBuffer(audio.numberOfChannels,length,audio.sampleRate);
  for(let ch=0;ch<audio.numberOfChannels;ch++){
   const samples=clip.getChannelData(ch);
   samples.set(audio.getChannelData(ch).subarray(0,length));
   for(let i=0;i<length;i++)samples[i]*=Math.min(1,(length-i)/(.06*audio.sampleRate));
  }
  gestureClips.set(101,clip);
  moonPick.textContent='♪ Moonwalk · vaihda ääni';
  try{
   await moonStorage({rate:clip.sampleRate,channels:Array.from({length:clip.numberOfChannels},(_,ch)=>clip.getChannelData(ch))});
   toast('Moonwalk · ääni tallennettu selaimeen');
  }catch{toast('Tallennus ei onnistunut · ääni toimii tämän istunnon ajan')}
 }catch{toast('Äänitiedoston avaaminen epäonnistui')}
};
function hideGestures(){gestureMenu.hidden=true;gestureSearch.blur()}
gestureMenu.querySelector('button').onclick=hideGestures;
function canGesture(){
 return ready&&!paused&&!player.inCar&&!player.stance&&!player.down&&!player.robbing&&
   !player.jumpY&&!finder.open&&!activeEntrance&&!tour.site&&poolDepth(player.x,player.y)<.05;
}
function chooseGesture(i){
 hideGestures();
 if(!canGesture())return;
 audioStart();
 if(multiplayer)multiplayer.gesture(i);
 else {player.emote=i;player.emoteStart=clock}
}

const gestureSearch=gestureMenu.querySelector('input'),gestureFilter=gestureMenu.querySelector('select'),gestureList=gestureMenu.querySelector('div');
for(const [group] of gestureGroups)gestureFilter.add(new Option(group,group));
function listGestures(){
 const q=gestureSearch.value.trim().toLowerCase().replace(/\s+/g,'');
 gestureList.replaceChildren();

 const groups=q==='67'?[...gestureGroups].sort(([a],[b])=>Number(b==='Meemit')-Number(a==='Meemit')):gestureGroups;
 for(const [group,names] of groups){
  let shown=false;
  for(const name of names.split('|')){
   const i=gestureNames.indexOf(name);
   if(gestureFilter.value&&gestureFilter.value!==group)continue;
   const alias=name==='Scuuba'&&['scuba','skuuba'].includes(q)||name==='67'&&['sixseven','6-7'].includes(q);
   if(q&&!alias&&!gestureItems.get(i)?.toLowerCase().replace(/\s+/g,'').includes(q)&&!name.toLowerCase().replace(/\s+/g,'').includes(q)&&String(i+1)!==q)continue;
   if(!shown){
     const label=document.createElement('strong');label.textContent=group;
     gestureList.append(label);shown=true;
   }
   const id=i;
 const b=document.createElement('button');b.type='button';
 b.innerHTML='<kbd>'+(i+1)+'</kbd>'+name+(gestureTravel(i,0,0)?' ↝':'')+(hasGestureSound(i)?' ♪':'');
 if(gestureItems.has(i)){
   const icon=document.createElement('span');icon.textContent='◆';icon.style.cssText='color:#ffcd76;margin-left:auto;font-size:11px';
   b.title=gestureItems.get(i);b.append(icon);
 }
 b.onclick=()=>chooseGesture(id);gestureList.append(b);
  }
 }
 if(!gestureList.childElementCount)gestureList.textContent='Ei osumia';
 gestureList.scrollTop=0;
}
gestureSearch.oninput=gestureFilter.onchange=listGestures;
listGestures();
addEventListener('keydown',e=>{
 if(!gestureMenu.hidden){
   e.stopImmediatePropagation();
   if(e.code==='Escape'||e.shiftKey&&e.code==='KeyG'){e.preventDefault();hideGestures();return}
   if(e.target===gestureSearch||e.target===gestureFilter){
     if(e.target===gestureSearch&&e.key==='Enter'){e.preventDefault();gestureList.querySelector('button')?.click()}
     return;
   }
   if(e.code==='Slash'){e.preventDefault();gestureSearch.focus();return}
   if(/^(Digit|Numpad)[1-8]$/.test(e.code)&&!e.repeat){e.preventDefault();chooseGesture(Number(e.code.slice(-1))-1)}
   else if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){hideGestures();keys[e.code]=true}
   return;
 }
 if(e.ctrlKey||e.altKey||e.metaKey||e.target?.matches?.('input,textarea,select,[contenteditable=true]'))return;
 const open=e.shiftKey&&e.code==='KeyG';
 if(!open||e.repeat||!ready||paused)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!canGesture())return toast('Nouse seisomaan kuivalle maalle');
 release();gestureSearch.value=gestureFilter.value='';listGestures();gestureMenu.hidden=false;
},true);
addEventListener('blur',hideGestures);
function animateGesture(p){
 if(p.emote==null)return;
 const t=clock-p.emoteStart;
 if(t>=3||p.stance||p.down||p.jumpY||p.speed>.32||
    (p===player&&(p.robbing||activeEntrance||clock-(p.strikeAt??-1)<.45||driveAxis()||sideAxis()))){
   p.emote=null;return;
 }
 const b=p.parts,k=clamp(min(t/.32,(3-t)/.35),0,1),w=k*k*(3-2*k);
 const beat=sin(t*TAU*1.35);
 function arm(side,pitch,spread,bend){
   const a=b[side+'Arm'].rotation,e=b[side+'Elbow'].rotation;
   a.x=mix(a.x,pitch,w);a.z=mix(a.z,side==='l'?-spread:spread,w);
   e.x=mix(e.x,bend,w);
 }
 if(p.emote>=8)return performGesture(p.emote,b,t,w,arm);
 switch(p.emote){
  case 0:
   arm('r',.24,1.76+.08*sin(10*t),.26);
   b.rElbow.rotation.z=w*(1.17+.48*sin(10*t));
   b.head.rotation.y-=w*.19;break;
  case 1:{
   const bow=sin(PI*t/3)**2*w;
   b.chest.rotation.x-=.81*bow;b.head.rotation.x-=.22*bow;
   for(const s of ['l','r'])arm(s,.8*bow,.16,.13);
   break;
  }
  case 2:
   for(const s of ['l','r'])arm(s,.52,2.5+.23*beat,.61-.43*beat);
   b.head.rotation.x+=.22*w;break;
  case 3:
   b.chest.rotation.y+=.46*beat*w;b.hips.position.x+=.047*beat*w;
   b.head.rotation.x+=.15*cos(t*TAU*2.7)*w;
   arm('l',.67+.55*beat,.94-.49*beat,1.08);
   arm('r',.67-.55*beat,.94+.49*beat,1.08);break;
  case 4:
   arm('r',1.53,.08,.08);b.chest.rotation.y+=.17*w;break;
  case 5:
   for(const s of ['l','r'])arm(s,.15,2.71,.31);
   break;
  case 6:b.head.rotation.x+=w*(.27*sin(7*t)-.09);break;
  case 7:b.head.rotation.y+=w*.54*sin(8*t);break;
 }
}
