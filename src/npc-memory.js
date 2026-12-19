// Browser-local records are separate from save exports. Only the active speaker's context goes to loopback.
const npcPrefix='rosvo.npc.v1.';
const npcBase='http://127.0.0.1:17640';
let npcEnabled=read(npcPrefix+'enabled') ?? (location.protocol==='file:');
const npcSessions=new Map();
const npcStreetKey=m=>'street.'+world.name+'.'+m.name;
const npcTubeKey=i=>'tube.'+i;
function npcRoom(key){
  if(!npcSessions.has(key)){
    const raw=read(npcPrefix+key);
    const turns=Array.isArray(raw?.turns)?raw.turns.filter(t=>Array.isArray(t)&&typeof t[0]==='string'&&typeof t[1]==='string'&&regulars[t[2]]).slice(-24):[];
    npcSessions.set(key,{turns,notes:Array.isArray(raw?.notes)?raw.notes.filter(n=>typeof n==='string').slice(-16):[],facts:raw?.facts||{},queue:Promise.resolve()});
  }
  return npcSessions.get(key);
}
function forgetNPC(key){
  npcSessions.delete(key);
  try{localStorage.removeItem((window.NET_ACCOUNT?'net.'+window.NET_ACCOUNT.id+'.':'')+npcPrefix+key);}catch{}
}
function npcRecord(key,state,message,id,reply,done,street=null){
  const mem=npcRoom(key);
  const old=mem.turns.filter(t=>t[2]===id);
  const remembered=state.people?.[id]||{};
  const notes=mem.notes.filter(n=>n.startsWith(id+' ')).map(n=>n.slice(n.indexOf(' ')+1));
  if(/muista (?:että|etta|tämä|tää)|mun |minun |nimeni |tykkään|olen |mulla |lemmikki|minulla /i.test(message))
    mem.notes=[...new Set([...mem.notes,id+' '+message])].slice(-16);
  mem.facts[id]={nick:remembered.nick,like:remembered.like};
  const item=[message,reply,id];
  mem.turns.push(item);
  mem.turns=mem.turns.slice(-24);
  const persist=()=>{
    if(npcSessions.get(key)!==mem)return;
    const {turns,notes,facts}=mem;
    if(!store(npcPrefix+key,{turns,notes,facts}))toast('Hahmon muisti ei tallentunut. Tarkista selaimen tallennustila.');
  };
  persist();
  const recall=/muistatko|mitä kerroin|mitä muistat/i.test(message);
  if(recall && notes.length && !remembered.nick && !remembered.like){
    item[1]='Muistan tämän: ”'+notes.at(-1)+'”';
    persist();
  }
  const fallback=item[1];
  if(!navigator.onLine && location.protocol!=='file:'){done(fallback,false);return;}
  const quick=!npcEnabled ||/sanokaa|^unohda|laita.*kuv/i.test(message);
  if(quick){done(fallback,false);return;}
  mem.queue=mem.queue.then(async()=>{
    if(npcSessions.get(key)!==mem)return;
    let generated=false;
    try{
      const history=old.slice(-9).flatMap(t=>[{role:'user',content:t[0]},{role:'assistant',content:t[1]}]);
      const person=street ? street.name+', harrastuksesi on '+interests[id][0] : regulars[id].name+', '+regulars[id].bio+'. '+regulars[id].intro;
      const response=await fetch(npcBase+'/npc',{method:'POST',headers:{'Content-Type':'application/json','X-Rosvo':'1'},body:JSON.stringify({
        person:'Nimesi on '+person+'. Kaupunki on '+world.name+'. '+(street?'Vastaa yhdellä lyhyellä lauseella.':''),
        notes:notes.slice(-8).join(' / '),messages:[...history,{role:'user',content:message}]
      }),signal:AbortSignal.timeout(45000),redirect:'error',credentials:'omit'});
      if(response.ok){
        const {text}=await response.json();
        if(typeof text==='string' && text.trim()){
          item[1]=text.trim().slice(0,street?190:520);
          generated=true;
          persist();
        }
      }
    }catch{}
    if(npcSessions.get(key)===mem)done(item[1],generated);
  }).catch(()=>{});
}
function recallNPC(key,state){
  const m=npcRoom(key);
  state.people??={};
  if(state.lastTalk==null && m.turns.length)state.lastTalk=m.turns.at(-1)[2];
  for(const [id,f] of Object.entries(m.facts)){
    if(!regulars[id] || !f || state.people[id])continue;
    state.people[id]={count:0,story:0,nick:f.nick,like:f.like};
  }
}
function npcForgetRequest(message){return /unohda (?:minut|mut|kaikki|mun)/i.test(message);}
