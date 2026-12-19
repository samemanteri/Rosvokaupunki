// One palette index per pixel. Zero is transparent. No remote images or executable markup.
const inkColors=['transparent','#ffffff','#101522','#ff4566','#ff9031','#ffdc49','#70ee74','#28e3d2','#38aaff','#4052ed','#a15afa','#ff76c7','#935c38','#adbccc','#0b7455','#852234'];
function validPrint(s){return typeof s==='string'&&/^[0-9a-f]{1024}$/.test(s)}
function printMesh(parent,pattern,size){
 const ctx=canvas(32);
 for(let i=0;i<1024;i++){
  ctx.fillStyle=inkColors[parseInt(pattern[i],16)];ctx.fillRect(i%32,floor(i/32),1,1);
 }
 const map=texture(ctx);map.magFilter=T.NearestFilter;
 const decal=mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map,alphaTest:.3}),parent,false);
 decal.name='workshop-print';return decal;
}
function shirtPrint(rig,look){
 if(rig.printGroup)disposeGroup(rig.printGroup);
 const pattern=look.worn?.outfit?look.suitPrints?.[look.worn.outfit]:look.print;
 if(!validPrint(pattern))return;
 const group=rig.printGroup=new T.Group();rig.parts.chest.add(group);
 for(const side of [-1,1]){
  const o=printMesh(group,pattern,.26);
  o.position.set(0,.235,side*.193);o.rotation.y=side<0?PI:0;
 }
}
function drawPad(root,d,draw,id=''){
 const key='draft-print-'+d[0]+id,saved=read(key)??book.look.suitPrints?.[id];
 const empty='0'.repeat(1024);
 let pixels=(validPrint(saved)?saved:empty).split(''),ink=1,tool=0,old=null,last=null;
 const undo=[],redo=[];
 const wrap=ui(root,'section');
 wrap.style.cssText='margin-top:14px;padding:12px;background:#102333;border-radius:14px';
 ui(wrap,'strong',d[0]==='car'?'Ovitarrat · molemmat kyljet':'Painatus · rinta ja selkä');
 ui(wrap,'p','Piirrä vetämällä tai valitse kuvio ja napauta sen paikkaa. Ruudukko jää läpinäkyväksi.');
 const row=ui(wrap,'div');row.style.cssText='display:flex;flex-wrap:wrap;gap:14px;align-items:center';
 const pad=ui(row,'canvas');pad.id='print-pad';pad.width=pad.height=256;
 pad.style.cssText='width:min(100%,240px);height:auto;touch-action:none;cursor:crosshair;background:repeating-conic-gradient(#39485d 0 25%,#243349 0 50%) 0/30px 30px;border-radius:6px';
 const ctx=pad.getContext('2d'),controls=ui(row,'div');controls.style.cssText='flex:1;min-width:170px';
 const palette=ui(controls,'div');palette.style.cssText='display:grid;grid-template-columns:repeat(5,1fr);gap:5px';
 const colors=[];
 inkColors.forEach((v,i)=>{
  if(!i)return;
  const b=btn(palette,'',()=>{ink=i;colors.forEach(o=>o.style.outline='none');b.style.outline='2px solid #fff'});
  b.style.cssText='background:'+v+';height:29px;border:2px solid #182439;padding:0';b.title=v;
  colors.push(b);
 });
 colors[0].click();
 const mode=ui(controls,'select');mode.id='print-tool';
 ['Kynä','Pyyhekumi','★ Tähti','♥ Sydän','⚡ Salama','◆ Timantti','✚ Risti','🏁 Ruutulippu','🔥 Liekki','● Pallo'].forEach((v,i)=>ui(mode,'option',v).value=i);
 mode.style.cssText='margin:10px 0;width:100%;padding:8px;color:white;background:#203449';
 mode.onchange=()=>tool=+mode.value;
 const size=ui(controls,'input');size.type='range';size.min=1;size.max=8;size.value=3;size.style.width='100%';size.title='Koko';
 function paint(){
  ctx.clearRect(0,0,256,256);
  pixels.forEach((p,i)=>{if(p!=='0'){ctx.fillStyle=inkColors[parseInt(p,16)];ctx.fillRect(i%32*8,floor(i/32)*8,8,8)}});
 }
 function sync(){
  const s=pixels.join('');store(key,s);d.length=7;if(s!==empty)d.push(s);
  paint();draw();
 }
 function record(before){if(before!==pixels.join('')){undo.push(before);if(undo.length>60)undo.shift();redo.length=0;sync()}}
 function travel(from,to){if(!from.length)return;to.push(pixels.join(''));pixels=from.pop().split('');sync()}
 btn(controls,'Kumoa',()=>travel(undo,redo)).id='print-undo';
 btn(controls,'Palauta',()=>travel(redo,undo)).id='print-redo';
 btn(controls,'Tyhjennä',()=>{const before=pixels.join('');pixels=empty.split('');record(before)}).id='print-clear';
 function dot(x,y){
  const r=tool<2?(+size.value-1)/2:3+1.6*size.value;
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
   const a=(i-x)/(r||1),b=(j-y)/(r||1),u=abs(a),v=abs(b),h=hypot(a,b);
   if(u>1||v>1)continue;
   const hit=tool<2?hypot(i-x,j-y)<=r+.1:
    tool===2?h<.66+.3*cos(5*atan2(a,-b)):
    tool===3?(a*a+b*b-.7)**3+a*a*b**3<0:
    tool===4?b<0?u<.55&&a>-.65-b*.55&&a<.2-b*.4:a<.56-b*.75&&a>-.2-b*.22:
    tool===5?u+v<=1:tool===6?min(u,v)<.32:
    tool===7?(floor((a+1)*3)+floor((b+1)*3))%2===0:
    tool===8?abs(a+.2*sin(5*b))<.64*sqrt(1-b*b)*(1+.65*b):h<=1;
   if(hit)pixels[j*32+i]=(tool===1?0:ink).toString(16);
  }
 }
 function stroke(e){
  const rect=pad.getBoundingClientRect(),x=floor(32*(e.clientX-rect.left)/rect.width),y=floor(32*(e.clientY-rect.top)/rect.height);
  const [a,b]=last||[x,y],n=max(1,abs(x-a),abs(y-b));
  for(let k=1;k<=n;k++)dot(Math.round(mix(a,x,k/n)),Math.round(mix(b,y,k/n)));
  last=[x,y];paint();
 }
 pad.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;pad.setPointerCapture(e.pointerId);old=pixels.join('');last=null;stroke(e)};
 pad.onpointermove=e=>{if(old&&tool<2&&pad.hasPointerCapture(e.pointerId))stroke(e)};
 pad.onlostpointercapture=()=>{if(old){record(old);old=null}};
 if(saved!==empty&&validPrint(saved))d.push(saved);paint();
}
