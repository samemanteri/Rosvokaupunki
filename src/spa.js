// Geometry in metres. Shared with the authoritative indoor collision model.
const spaSolids=[
 [11,-2.5,.3,9],[30,3,.3,20],[20.5,-7,19,.3],
 [13,13,4,.3],[26,13,8,.3],[11,9,.3,8],[21,3,9,3],
 ...[-15,-8,-1,6,13].map(y=>[16,y-7,1.9,3.8]).filter(r=>r[1]<-8),
 ...[-26,-17,-8,1,8].map(x=>[x,20,1.45,1.45]),
 [19,15.9,4.6,.2],[16.85,14,.32,4],[21.15,14,.32,4]
];
function spaDepth(x,y){return 1.19*Math.max(0,Math.min(1,(18-Math.abs(x+10))/1.8,(18-Math.abs(y))/1.8))}
const deckPoints=[[-16,10],[-7,10],[2,10],[11,10],[-11,-4],[0,-4],[11,-4]];
function spaBlocked(x,y,deck){
 if(deck)return Math.abs(x)>31.55||Math.abs(y)>23.55||deckPoints.some(([a,b])=>Math.abs(x-a)<1.84&&Math.abs(y-b)<1.24)||Math.abs(Math.abs(x)-27)<.44&&Math.abs(y)<20.34||spaSolids.slice(-3).some(([a,b,w,d])=>Math.abs(x-a)<w/2+.34&&Math.abs(y-b)<d/2+.34);
 return Math.abs(x)>31.55||Math.abs(y)>23.55||spaSolids.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.34&&Math.abs(y-b)<d/2+.34);
}
if(typeof window==='undefined')globalThis.spaRules={blocked:spaBlocked,depth:spaDepth};
function atTable(){return room?.lower&&!room.deck&&abs(player.x-21)<6&&abs(player.y-3)<3.3}
function spaInterior(box,sign){
 const jade=0x40f5da,gold=0xf5c376,navy=0x102436,oak=0x926044;
 // Deck around a recessed 36 x 36 metre basin.
 for(const s of [-1,1]){
  box(-10,-.13,s*21,36,.26,6,0xc3d3cc);
  box(-10,-.85,s*18,36,1.7,.1,0x459197);
  box(-10+s*18,-.85,0,.1,1.7,36,0x459197);
  box(-10,.01,s*18.16,36,.02,.22,jade,false,true);
  box(-10+s*18.16,.01,0,.22,.02,36,jade,false,true);
 }
 box(-30,-.13,0,4,.26,48,0xb7ccc5);
 box(20,-.13,0,24,.26,48,0x404858);
 box(-10,-1.7,0,36,.16,36,0x208592);
 for(let i=0;i<8;i++){
  const x=-25.75+i*4.5;
  box(x,-1.61,0,.24,.02,33,navy);
  for(const s of [-1,1])box(x,-1.61,s*16,1.7,.02,.23,navy);
  if(i<7)for(let k=0;k<12;k++)box(x+2.25,-.06,-16.5+3*k,.085,.1,2.95,k%2?0xf9eac7:0xff7443);
 }
 const c=canvas(512),rand=prng(180);
 c.fillStyle='#129bbc';c.fillRect(0,0,512,512);
 for(let i=0;i<380;i++){
  const x=rand()*512,y=rand()*512;
  c.strokeStyle=i%4?'#b4ffff78':'#ffffffcc';c.lineWidth=rand()*2+.4;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12,y-8,x+28,y+2);c.stroke();
 }
 const map=texture(c,true);map.repeat.set(5,5);roomScene.userData.waves=map;
 const water=mesh(new T.PlaneGeometry(36,36),new T.MeshPhongMaterial({map,transparent:true,opacity:.61,depthWrite:false,shininess:85}),roomScene,false);
 water.rotation.x=-PI/2;water.position.set(-10,-.055,0);water.name='spa-water';
 for(const [x,y,w,d] of spaSolids.slice(0,6)){
  box(x,1.9,y,w,3.8,d,navy,true);
  for(const h of [.16,3.68])box(x,h,y,w+.04,.07,d+.04,gold,false,true);
 }
 box(21,.43,3,9,.86,3,oak,true);
 box(21,.9,3,9.2,.09,3.2,jade,false,true);
 box(21,.96,3,8.95,.05,3,navy);
 const mapBoard=mesh(new T.PlaneGeometry(8.7,2.85),new T.MeshBasicMaterial({map:new T.CanvasTexture(minimap.canvas)}),roomScene,false);
 mapBoard.rotation.x=-PI/2;mapBoard.position.set(21,1,-3);
 for(let i=0;i<16;i++){
  const h=.12+(i*7%11)*.08;
  box(18+i%6*1.14,1+h/2,2.2+floor(i/6)*.8,.53,h,.48,i%5?0x4ca3ba:gold,false,true);
 }
 addPC(box,24.5,3,1,false,-1);
 sign('SUUNNITTELU  /  02','#ffdf9a',8,1.3,20.5,3.12,12.77);
 sign('NEON   /   AQUA','#a4fff4',13,2.5,-10,4,23.5);
 for(const [x,y,w,d] of spaSolids.slice(7,-3)){
  if(x===16){
   box(x,.34,y,w,.68,d,oak,true);box(x,.74,y,w,.17,d,0xffefd7);
   box(x,1,y+1.38,1.8,.45,.82,0x119595);
  }else{
   box(x,.53,y,w,1.06,d,navy,true);box(x,1,y,1.5,.1,1.5,gold);
   for(let i=-2;i<=2;i++)box(x+i*.27,1.87,y,.4,1.8-abs(i)*.27,.64,i%2?0x199574:0x317761).rotation.z=-i*.3;
  }
 }
 for(const x of [-25,-15,-5,5,21]){
  const ring=mesh(new T.TorusGeometry(2.7,.065,8,56),new T.MeshBasicMaterial({color:gold}),roomScene);
  ring.rotation.x=PI/2;ring.position.set(x,6.6,-3);
 }
}
