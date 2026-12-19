const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright');
const assert=require('node:assert/strict');
const url=process.env.PUBLIC_ORIGIN||'http://127.0.0.1:3087';
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errors=[], password=require('crypto').randomBytes(20).toString('hex');
 const boot=p=>p.waitForFunction(()=>window.NET_ACCOUNT&&typeof ready!=='undefined'&&ready);
 async function login(p,name,register){
   if(register){await p.click('#switch');await p.fill('[name=invite]',process.env.INVITE_CODE||'')}
   await p.fill('[name=name]',name);await p.fill('[name=password]',password);
   await p.click('#go');await boot(p);
 }
 async function start(name){
   const p=await browser.newPage({ignoreHTTPSErrors:true,viewport:{width:1024,height:740}});
   if(process.env.NET_FAST)await p.addInitScript(()=>{
     const raf=window.requestAnimationFrame.bind(window);
     window.requestAnimationFrame=fn=>raf(t=>{if(typeof renderDrive==='function')renderDrive=()=>{};fn(t)});
   });
   p.on('pageerror',e=>{if(errors.length<3)console.error(e.stack.slice(0,350));errors.push(e.message)});
   p.on('console',m=>{if(m.type()==='error'&&errors.length<3)console.log(m.text().slice(0,140))});
   await p.goto(url);await login(p,name,true);return p;
 }
 try{
   const name='qa'+Date.now();
   const [a,b]=await Promise.all([start(name),start(name+'b')]);
   await Promise.all([a,b].map(p=>p.waitForFunction(()=>[...multiplayer.peers.values()].some(o=>o.goal.name))));
   for(const p of [a,b])assert.ok(await p.evaluate(()=>[...multiplayer.peers.values()].some(o=>o.goal.role==='cop')&&[...multiplayer.peers.values()].some(o=>o.goal.role==='ped')));
   for(const [key,n] of [['c',1],['x',2],['x',0]]){
    await a.keyboard.press(key);
    await b.waitForFunction(n=>[...multiplayer.peers.values()].some(o=>o.goal.name&&o.actor.stance===n),n);
    await a.waitForTimeout(200);
   }
   await a.keyboard.press('h');assert.equal(await a.locator('#net-instructions').isVisible(),false);
   await a.click('#net-help');assert(await a.locator('#net-instructions').isVisible());
   await a.keyboard.press('u');await a.waitForSelector('#app-music');await a.keyboard.press('Escape');
   await a.keyboard.press('l');await b.keyboard.press('l');
   await Promise.all([a,b].map(p=>p.waitForFunction(()=>room?.lower&&multiplayer.peers.size===1)));
   await a.waitForTimeout(650);
   await a.keyboard.press('b');await a.click('#deck-3');
   await a.waitForFunction(()=>room?.deck===3&&multiplayer.peers.size===0);
   await a.waitForTimeout(650);
   await a.keyboard.press('l');await b.keyboard.press('l');
   await Promise.all([a,b].map(p=>p.waitForFunction(()=>!room&&multiplayer.peers.size>1)));
   await a.waitForTimeout(650);
   await b.keyboard.press('2');await b.waitForFunction(()=>player.money===70);
   await b.waitForTimeout(650);await b.keyboard.press('e');
   await b.waitForFunction(()=>player.inCar?.kind==='bike'&&player.inCar.rider.g.visible);
   await a.waitForFunction(()=>[...multiplayer.peers.values()].some(o=>o.goal.name&&o.kind==='bike'&&o.actor.rider.g.visible));
   await b.waitForTimeout(650);await b.keyboard.press('e');
   await Promise.all([a,b].map(p=>p.waitForFunction(()=>!player.inCar&&[...multiplayer.peers.values()].some(o=>o.kind==='bike'&&o.goal.paint===0x9b48db&&!o.actor.rider.g.visible))));
   await a.keyboard.press('g');
   await a.waitForFunction(()=>document.querySelector("#toast").textContent.includes("Ansaitse"));
   await a.waitForTimeout(600);await a.keyboard.press('1');await a.waitForFunction(()=>player.money===30);
   const id=await a.evaluate(()=>NET_ACCOUNT.id);
   const before=await b.evaluate(i=>multiplayer.peers.get(i).goal.x,id);
   await a.keyboard.down('w');
   await b.waitForFunction(([i,x])=>Math.abs(multiplayer.peers.get(i).goal.x-x)>.12,[id,before]);
   await a.keyboard.up('w');
   await a.evaluate(()=>{player.money=724;player.x=455;saveGame()});
   await a.waitForFunction(()=>player.money===30&&player.x<50);
   const headers={'X-Player':String(id),Origin:url};
   assert.equal((await b.request.get(url+'/api/save',{headers})).status(),403);
   assert.equal((await a.request.put(url+'/api/save',{headers,data:{money:999}})).status(),405);
   await a.evaluate(()=>document.querySelector('#net-logout').click());await a.waitForSelector('#go');
   assert.equal((await a.request.get(url+'/api/save',{headers})).status(),401);
   await login(a,name,false);await a.waitForFunction(()=>player.money===30);
   assert.deepEqual(errors,[]);console.log('Shared actors, movement, gift limit, purchase, isolation, tamper rejection and restore OK');
 }finally{await browser.close()}
})()