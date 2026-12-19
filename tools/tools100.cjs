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
 const results=await p.evaluate(()=>{
  const tools=bagTools(),fail=[];
  for(const [i,t] of tools.entries()){
   try{
    if(paused)resume();
    openInventory();t.use();
    if(i<20&&player.emote==null)throw Error('gesture');
    if(i>=20&&i<35&&!document.querySelector('#phone .game-board'))throw Error('game');
    if(i>=35&&i<50&&$('phone').hidden)throw Error('app');
    if(i>=90&&$('shopmsg').textContent.includes('NaN'))throw Error('value');
   }catch(e){fail.push([i,t.name,e.message])}
  }
  return fail;
 });
 assert.deepEqual(results,[]);assert.deepEqual(errors,[]);console.log('100 actions OK');
 }finally{await browser.close()}
})();
