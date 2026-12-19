const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1024,height:850}});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.route('**/*',r=>r.request().url()==='https://game.test/'?r.fulfill({path:'index.html'}):r.abort());
 await p.goto('https://game.test/');
 const wait=()=>p.waitForFunction(()=>ready && clock>0.01);
 await wait();
 p.setDefaultTimeout(35000);
 const shot=name=>p.screenshot({path:'tasks/kartano/after/'+name+'.png'});
 const key=k=>p.keyboard.press(k);
 const click=id=>p.click('#'+id);
 await p.evaluate(()=>{player.money=8000;property.collection['base-car']=property.vehicles.car=0xff8020;property.wear.car=newRideCondition()});
 await key('k');await click('lot-shop');await click('site-1');await click('lot-buy');
 await p.getByRole('button',{name:'Luksus',exact:true}).click();
 await p.getByRole('button',{name:'Hovi',exact:true}).click();
 await shot('shop');await click('lot-build');await click('lot-confirm');
 await p.waitForFunction(()=>!paused&&property.plots[0].model===65);
 await p.evaluate(()=>{const p=level.userData.lots[0];Object.assign(player,lotPoint(p,p.door.plan.w*.305,p.door.plan.d/2+1.6))});
 await key('f');await p.waitForFunction(()=>room?.garage);
 assert(await p.evaluate(()=>!roomScene.getObjectByName('garage-ride')));
 await key('b');assert(await p.evaluate(()=>!room.bay.deed.dig));
 await p.evaluate(()=>{player.money=1000100;property.collection['base-car']=property.vehicles.car=0xff8020;room.bay.deed.parked='car';room.bay.deed.parkedId='base-car'});
 p.once('dialog',d=>d.accept());
 await key('b');await p.waitForFunction(()=>player.money===100);await p.reload();await wait();
 assert(await p.evaluate(()=>room?.garage&&room.bay.deed.dig===1));
 await key('b');await key('b');await key('b');
 await p.waitForFunction(()=>room?.bunker);
 await key('b');assert.equal(await p.locator('[id^=bay-]').count(),20);await click('bay-19');
 assert(await p.evaluate(()=>!room.baseFloor&&!!roomScene.getObjectByName('stored-base-car')&&!room.bay.deed.parked));
 await p.evaluate(()=>{player.x=0;player.y=-15;cam.yaw=0;cam.reach=null;updateCamera(0)});
 await key('t');await click('hall-theme-1');await click('hall-decor-2');await click('hall-suit-1');await click('hall-save');
 assert(await p.evaluate(()=>book.look.worn.outfit==='hall-pulse'&&room.bay.deed.theme===1));
 await key('t');await click('hall-decor-2');await click('hall-save');
 await p.evaluate(()=>{cam.pitch=.1;cam.reach=null;updateCamera(0)});
 await key('t');await click('hall-walls');await click('wall-19');await p.selectOption('#wall-art','1');await click('wall-done');await click('hall-layout');
 await p.selectOption('#dummy-suit','hall-royal');
 const map=p.locator('#decor-map');
 const place=async(x,y)=>{const b=await map.boundingBox();await map.click({position:{x:b.width*(x+32)/64,y:b.height*(24-y)/48}})};
 await place(-25,16);assert(await p.getByText('Paikka on varattu.',{exact:false}).count());
 await place(-1.5,-11);
 await p.selectOption('#decor-pick','18');await p.selectOption('#dummy-suit','custom');await place(1.5,-11);
 await p.selectOption('#decor-pick','0');await place(-3,-8);await click('decor-turn');
 await click('decor-copy');await place(3,-8);await place(0,-8);await click('decor-remove');
 await p.selectOption('#decor-pick','17');await click('decor-copy');await place(-3.5,-11);await place(3.5,-11);
 await click('decor-copy');await p.selectOption('#dummy-suit','hall-frost');
 await click('decor-done');await click('hall-save');
 const display=()=>p.evaluate(()=>{const a=room.bay.deed.hallLayout;return room.bay.deed.walls[19]===1&&roomScene.getObjectByName('wall-art-19').children.length===5&&a.length===26&&a[23].x===3&&a[24].suit==='hall-royal'&&a[25].suit==='hall-frost'&&roomScene.children.filter(g=>g.getObjectByName('hall-mannequin')).length===4&&a[0].turn===1&&a[0].x===-3&&a[17].suit==='hall-royal'&&a[18].worn.outfit==='hall-pulse'&&!!roomScene.getObjectByName('hall-mannequin')});
 assert(await display());await shot('bunker');
 await p.evaluate(()=>{Object.assign(player,{x:-7,y:-18,heading:PI});cam.yaw=PI;cam.pitch=-.04;cam.reach=null;updateCamera(0)});
 await shot('wall-art');
 await p.evaluate(()=>{player.x=0;player.y=-15;cam.yaw=0;cam.reach=null;updateCamera(0)});
 await key('o');await p.waitForSelector('#play-three');
 const games=await p.locator('#desktop .game-pick').evaluateAll(nodes=>nodes.map(n=>n.id));
 assert.equal(games.length,15);
 for(const id of games){
   await click(id);await p.waitForSelector('#game-reset');
   if(id==='play-three')await p.locator('#desktop .game-board button').first().click();
   if(id==='play-sum'){
     for(let i=0;i<5;i++){
       const m=(await p.textContent('#game-score')).match(/(\d+) ([+−]) (\d+) =/);
       const value=Number(m[1])+(m[2]==='+'?1:-1)*Number(m[3]);
       await p.locator('#desktop .game-board').getByText(String(value),{exact:true}).click();
     }
     assert(await p.evaluate(()=>book.arcade.sum===100));
   }
   await click('game-back');
 }
 await key('Escape');await p.evaluate(()=>{const s=read(SLOT);s.baseFloor=12;const slots=s.property.plots.find(d=>d.hangar?.[19]).hangar;slots[44]=slots[19];slots[19]=null;restoring=true;store(SLOT,s)});await p.reload();await wait();
 assert(await p.evaluate(()=>room?.bunker&&!room.baseFloor&&room.bay.deed.hangar[0]==='base-car'&&book.arcade.sum===100&&book.look.worn.outfit==='hall-pulse'&&room.bay.deed.theme===1));
 assert(await display());
 await p.evaluate(()=>{player.x=-1.5;player.y=-12.3});
 await key('e');
 assert(await p.evaluate(()=>book.look.worn.outfit==='hall-royal'&&nearDummy().worn.outfit==='hall-pulse'));
 await p.reload();await wait();
 assert(await p.evaluate(()=>book.look.worn.outfit==='hall-royal'&&nearDummy().worn.outfit==='hall-pulse'));
 await key('e');
 assert(await p.evaluate(()=>book.look.worn.outfit==='hall-pulse'&&nearDummy().worn.outfit==='hall-royal'));
 await key('b');await click('bay-0');
 await key('f');assert(await p.evaluate(()=>room?.garage&&!room.bunker&&room.bay.deed.parked==='car'&&!room.bay.deed.hangar[0]));
 await key('f');assert(await p.evaluate(()=>!room));
 assert.deepEqual(errors,[]);console.log('OK 15 games, dig, save, return');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
