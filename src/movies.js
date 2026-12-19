// Local, silent game-canvas recordings. No device or screen permissions.
let recording = null, movieTimer = 90;
const movieURLs = [], unsavedMovies = new Map();
const friendMovies = [
  [10, 'Kävelyllä Helsingin keskustassa'],
  [1, 'Oranssi prätkä joka kulmasta'],
  [8, 'Iltalenkki kaupungilla'],
  [3, 'Sininen auto Lahdessa'],
  [4, 'Pieni kävely Lahdessa'],
];
function tickMovies(dt) {
  const t = book.tube;
  if (t.movies >= friendMovies.length || (movieTimer -= dt) > 0) return;
  movieTimer = 90;
  const [actor] = friendMovies[t.movies++];
  saveGame();
  if (!finder.open) toast('Mun Tube · ' + regulars[actor].name + ' julkaisi videon');
}
function movieStore(op='getAll', value) {
  return new Promise((resolve,reject) => {
    const req = indexedDB.open((window.NET_ACCOUNT?'net.'+window.NET_ACCOUNT.id+'.':'')+'rosvokaupunki.movies',1);
    req.onupgradeneeded = () => req.result.createObjectStore('clips',{keyPath:'id'});
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result, tx = db.transaction('clips',op==='getAll'?'readonly':'readwrite');
      const store = tx.objectStore('clips');
      const action = op==='getAll' ? store.getAll() : store[op](value);
      tx.oncomplete = () => { db.close(); resolve(action.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
function clearMovies() {
  for (const v of $('gallery').querySelectorAll('video')) {
    v.pause(); v.removeAttribute('src'); v.load();
  }
  for (const url of movieURLs.splice(0)) URL.revokeObjectURL(url);
}
function stopMovie(review=false) {
  if (!recording || recording.rec.state==='inactive') return;
  recording.review = review;
  recording.rec.stop();
}
function filmGame() {
  if (recording) return stopMovie(true);
  if (!finder.open || paused) return;
  const b = $('lens-video'), chunks = [];
  let stream;
  try {
    const source = $('c'), canvas = document.createElement('canvas');
    const scale = min(1,1280/max(source.width,source.height));
    canvas.width = 2*floor(source.width*scale/2);
    canvas.height = 2*floor(source.height*scale/2);
    const ctx = canvas.getContext('2d');
    stream = canvas.captureStream(24);
    const rec = new MediaRecorder(stream,{videoBitsPerSecond:2400000});
    const clip = {id:Date.now(),city:world.name,title:'',published:false};
    let last = -Infinity;
    const run = {rec, review:false, frame(){
      const now = performance.now();
      if(now-last<39)return;
      last=now;
      ctx.drawImage(source,0,0,canvas.width,canvas.height);
    }};
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      clearInterval(run.timer);
      stream.getTracks().forEach(t=>t.stop());
      recording = null;
      b.textContent = '● Video'; b.classList.remove('filming');
      if (!chunks.length || chunks.reduce((n,b)=>n+b.size,0)<512) return toast('Video jäi tyhjäksi. Kuvaa hieman pidempään.');
      clip.blob = new Blob(chunks,{type:rec.mimeType});
      try { await movieStore('put',clip); }
      catch { unsavedMovies.set(clip.id,clip); }
      if (run.review && finder.open && !paused && !streamJob()) openGallery('videos');
      else toast('Video luonnoksissa · Mun Tube → Videot');
    };
    rec.start();
    recording = run;
    b.classList.add('filming'); b.textContent='■ Lopeta · 30';
    run.timer = setInterval(()=>{
      const left = 30 - floor((Date.now()-clip.id)/1000);
      b.textContent = '■ Lopeta · ' + max(0,left);
      if (left<=0) stopMovie(true);
    },250);
  } catch {
    stream?.getTracks().forEach(t=>t.stop());
    toast('Videotallennus ei onnistu tässä selaimessa. Kokeile Chromea tai Edgeä.');
  }
}
$('lens-video').onclick = filmGame;
async function moviePanel(root) {
  clearMovies();
  const panel = ui(root,'section','','movie-panel');
  const bar = ui(panel,'div','','album-row');
  btn(bar,'● Kuvaa video',()=>{resume();openFinder();},false,'accent').id='movie-camera';
  ui(bar,'span','G → Video · enintään 30 s · ilman ääntä');
  ui(panel,'p','Luonnokset näkyvät vain sinulle. Julkaisut pysyvät tässä pelissä ja selaimessa.');
  const grid = ui(panel,'div','','tube-cards');
  let own=[];
  try { own=await movieStore(); } catch { ui(panel,'p','Videot säilyvät vain tämän istunnon.'); }
  if (!panel.isConnected) return;
  const redraw=()=>{clearMovies();panel.remove();moviePanel(root);};
  function card(author,src,title) {
    const box=ui(grid,'article','','tube-card');
    const head=ui(box,'div','','tube-author');
    if (typeof author==='number') tubeAvatar(head,author);
    ui(head,'b',typeof author==='number'?regulars[author].name:author);
    const v=ui(box,'video');
    v.controls=true; v.playsInline=true; v.preload='metadata'; v.src=src;
    v.setAttribute('aria-label',title);
    v.onplay=()=>{ for(const other of grid.querySelectorAll('video')) if(other!==v) other.pause(); };
    ui(box,'p',title);
    return box;
  }
  for(const item of [...own,...unsavedMovies.values()].sort((a,b)=>b.id-a.id)){
    const url=URL.createObjectURL(item.blob); movieURLs.push(url);
    const temp=unsavedMovies.has(item.id);
    const box=card((book.look.name||'Minä')+' · '+(item.published?'Julkaistu':'Luonnos'),url,item.title||item.city);
    if(temp) ui(box,'p','Vain tämä istunto');
    const input=ui(box,'input');
    input.maxLength=80; input.placeholder='Videon nimi'; input.value=item.title; input.hidden=item.published;
    const actions=ui(box,'div','','album-row');
    async function change(remove) {
      const next={...item,title:input.value.trim()||item.city,published:!item.published};
      try {
        if(temp) remove?unsavedMovies.delete(item.id):unsavedMovies.set(item.id,next);
        else await movieStore(remove?'delete':'put',remove?item.id:next);
        if(panel.isConnected) redraw();
      } catch { ui(box,'p','Muutos ei tallentunut. Tarkista selaimen vapaa tila.'); }
    }
    btn(actions,item.published?'Palauta luonnokseksi':'Julkaise',()=>change(false),false,'accent').classList.add('movie-publish');
    btn(actions,'Poista',()=>{if(confirm('Poistetaanko video pysyvästi?'))change(true);},false,'danger');
  }
  for(let i=book.tube.movies-1;i>=0;i--){
    const [actor,title]=friendMovies[i];
    const box=card(actor,tubeClips[i],title);
    const heart=btn(box,'',()=>{
      const likes=book.tube.movieLikes;
      if(likes.includes(i)) likes.splice(likes.indexOf(i),1); else likes.push(i);
      saveGame();paint();
    });
    function paint(){heart.textContent=book.tube.movieLikes.includes(i)?'♥ Tykkäsit':'♡ Tykkää';}
    paint();
  }
}
