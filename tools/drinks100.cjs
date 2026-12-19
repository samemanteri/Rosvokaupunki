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
 await p.evaluate(()=>{book.market.thirst=96});
 await key('k');await click('grocery');
 const groups=await p.evaluate(()=>drinkShelves.map(g=>g[0]));
 assert.equal(groups.length,10);
 for(const group of groups){
  await p.selectOption('.market-tools select',group);
  assert.equal(await p.locator('.market-grid article:visible').count(),10);
 }
 assert(await p.evaluate(()=>{
  const rows=groceries.filter(g=>g[0].startsWith('drink-'));
  return new Set(rows.map(g=>g[2])).size===100&&new Set(groceries.map(g=>g[0])).size===328&&rows.every(([id])=>{
   const m=readMarket({bag:{[id]:1},thirst:100});
   consumePortion(m,id);
   return m.bag[id]===0&&m.thirst===100-drinkRelief.get(id);
  });
 }));
 await p.selectOption('.market-tools select','Makuvedet');
 await click('add-drink-kurkkuvesi');await click('market-pay');
 await p.reload();await wait();
 await p.evaluate(()=>openInventory('Juomat'));
 await click('use-drink-kurkkuvesi');
 await p.waitForFunction(()=>book.market.bag['drink-kurkkuvesi']===0);
 assert(await p.evaluate(()=>book.market.thirst<35));assert.deepEqual(errors,[]);
 console.log('100 drinks, checkout, reload, inventory and thirst OK');
 }finally{await browser.close()}
})();
