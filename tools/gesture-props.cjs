const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:480,height:480}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 await p.waitForFunction(()=>ready&&clock>.01);
 const data=await p.evaluate(()=>{
  paused=true;
  const pics={};if(gestureItems.size!==39)throw Error('Missing items');
  const peer=person(1,true);Object.assign(peer,{x:player.x,y:player.y,heading:0,speed:0});
  for(const actor of [player,peer]){
   const initial=actor.body.children.length;
   for(const id of gestureItems.keys()){
    actor.emote=id;actor.emoteStart=clock-(id===127||id===129?2.45:1.42);pose(actor,0,0);
    if(actor.heldItems.id!==id||actor.heldItems.objects.some(o=>!o.children.length||![...o.position.toArray(),...o.quaternion.toArray()].every(Number.isFinite)||o.parent!==actor.body))throw Error('item '+id);
    if(id===128&&actor.heldItems.objects[0].position.y!==.55)throw Error('Failed lift moved');
    if(id===129&&actor.heldItems.objects[0].position.y<1.6)throw Error('Lift too low');
    if(actor===player&&[125,126,127,128,129].includes(id)){
     const v=V(player.x,height(player.x,player.y)+1.4,-player.y);
     camera.position.copy(v).addScaledVector(V(sin(player.heading+(id===126?-.87:.25)),.08,-cos(player.heading+(id===126?-.87:.25))),id===126?4.8:3.6);
     if(id===126)v.addScaledVector(V(sin(player.heading),0,-cos(player.heading)),1.6);camera.lookAt(v);renderer.render(scene,camera);
     pics[id]=renderer.domElement.toDataURL('image/jpeg',.9);
    }
    if(id===128){
     actor.emoteStart=clock-2.55;pose(actor,0,0);
     if(actor.heldItems.objects[0].position.distanceTo(V(0,.55,-.51))>.001)throw Error('Hammer moved on release');
    }
    actor.emoteStart=clock-3.1;pose(actor,0,0);
    if(actor.heldItems||actor.body.children.length!==initial)throw Error('cleanup '+id);
   }
   actor.emote=65;actor.emoteStart=clock-1;pose(actor,0,0);actor.speed=1;pose(actor,1,0);
   if(actor.heldItems)throw Error('move');
  }
  return pics;
 });
 require('fs').mkdirSync('tasks/vasarannosto/after',{recursive:true});
 for(const [id,url] of Object.entries(data))require('fs').writeFileSync('tasks/vasarannosto/after/'+id+'.jpg',Buffer.from(url.split(',')[1],'base64'));
 assert.deepEqual(errors,[]);console.log('Player and peer prop placement, expiry, movement OK');
 }finally{await browser.close()}
})();
