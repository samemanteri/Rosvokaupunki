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
 async function open(){
  await key('t');await p.locator('#bag-tabs').getByText('Arki',{exact:true}).click();
 }
 await open();assert.equal(await p.locator('#bag-items article').count(),100);
 assert.equal(await p.evaluate(()=>new Set(dailyActions().map(t=>t.name)).size),100);
 await p.locator('#bag-items input').fill('parkki');
 await p.locator('#bag-items article').first().locator('button').first().click();await click('daily-0');
 await p.reload();await wait();await open();
 assert(await p.evaluate(()=>book.daily.parking.city===cityKey()&&book.daily.stars.length===1));
 await p.locator('#bag-items select').selectOption('Ostoskorit');await click('daily-20');
 assert(await p.evaluate(()=>player.money===150&&document.querySelector('.market-total').textContent.includes('11 €')));
 await key('Escape');
 const failures=await p.evaluate(()=>{
  const errors=[];
  for(let i=0;i<100;i++){
   try{
    if(paused)resume();openInventory();const t=dailyActions()[i];t.use();
    if(i>=20&&i<30&&!document.querySelector('#market-pay'))throw Error('cart');
    if($('shopmsg').textContent.includes('NaN'))throw Error('NaN');
   }catch(e){errors.push([i,e.message])}
  }
  return errors;
 });
 assert.deepEqual(failures,[]);assert.deepEqual(errors,[]);console.log('Daily 100 OK');
 }finally{await browser.close()}
})();
