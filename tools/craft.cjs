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
 const key=k=>p.keyboard.press(k),click=id=>p.click('#'+id);
 const shop=async()=>{await key('k');await click('fleet-shop')};
 const dir=process.argv[2]||'qa/latest/';
 await p.evaluate(()=>{mount(presets.find(m=>m.name==='Hallala'));player.money=5000});
 await shop();await p.selectOption('#fleet-filter','Vesi ja ilma');
 const sheet=await p.evaluate(()=>{
 const sheet=document.createElement('canvas');sheet.width=1200;sheet.height=1280;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#213648';ctx.fillRect(0,0,sheet.width,sheet.height);
 if(craftModels.length!==40||new Set(craftModels.map(m=>m.id)).size!==40)throw Error('catalogue');
 craftModels.forEach((m,i)=>{
 document.querySelector('[data-model="'+m.id+'"]').click();
 const x=i%5*240,y=Math.floor(i/5)*160;
 ctx.save();ctx.translate(x,y+132);ctx.scale(1,-1);ctx.drawImage(document.querySelector('#offers canvas'),0,0,240,132);ctx.restore();
 ctx.fillStyle='#ffffff';ctx.font='14px Arial';ctx.textAlign='center';ctx.fillText(m.title,x+120,y+149);
 });
 return sheet.toDataURL().split(',')[1];
 });
 require('fs').writeFileSync(dir+'craft.png',Buffer.from(sheet,'base64'));
 for(const kind of ['heli','boat','yacht','jet']){
 if(kind!=='heli')await shop();
 await p.selectOption('#fleet-filter',await p.evaluate(k=>craftModels.find(m=>m.kind===k).type,kind));
 assert.equal(await p.locator('[data-model]').count(),10);
 await p.click('[data-model="craft-'+kind+'"]');await click('fleet-delivery');
 console.log(kind,await p.evaluate(()=>[player.inCar?.kind,player.x,player.y,document.getElementById('shopmsg').textContent]));
 assert.equal(await p.evaluate(()=>player.inCar?.kind),kind);
 if(kind==='heli'){
 await p.keyboard.down('Space');await p.waitForFunction(()=>player.inCar.alt>3);await p.keyboard.up('Space');
 await key('e');assert(await p.evaluate(()=>player.inCar?.alt>0));

 }
 await p.keyboard.down('w');await p.waitForFunction(()=>player.inCar.speed>1);await p.keyboard.up('w');
 await p.screenshot({path:dir+kind+'.png'});
 if(kind==='heli'){
 await p.keyboard.down('Shift');await p.waitForFunction(()=>player.inCar.alt===0);await p.keyboard.up('Shift');
 }
 if(kind==='jet'){
 await p.evaluate(()=>saveGame());await p.reload();await wait();assert.equal(await p.evaluate(()=>player.inCar?.kind),kind);
 }
 await p.waitForFunction(()=>Math.abs(player.inCar.speed)<2.5);
 await key('e');assert(await p.evaluate(()=>!player.inCar));
 await key('e');assert.equal(await p.evaluate(()=>player.inCar?.kind),kind);await key('e');
 }
 assert.deepEqual(errors,[]);console.log('OK craft');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
