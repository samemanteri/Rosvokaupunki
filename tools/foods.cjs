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
 assert(await p.evaluate(()=>{
  const a=readMarket({}),b=readMarket({});
  needsTick(a,120,false);needsTick(b,120,true);
  return a.thirst===10&&b.thirst===20&&b.hunger>a.hunger;
 }));
 await p.evaluate(()=>{book.market.hunger=90;book.market.thirst=96;updateHUD()});
 assert.match(await p.innerText('#thirst'),/96 %/);
 await key('k');await click('grocery');
 const eat=async id=>{await click(id);await p.waitForSelector('#meal-view',{state:'detached'})};
 const group=p.locator('.market-tools select'),search=p.locator('.market-tools input'),cards=p.locator('.market-grid article:visible');
 assert.equal(await cards.count(),328);
 assert.equal(await p.evaluate(()=>new Set(groceries.map(g=>g[0])).size),328);
 await group.selectOption('Merkkiruoat');assert.equal(await cards.count(),12);
 await p.evaluate(()=>{document.querySelector('.market-grid').scrollIntoView({block:'start'})});
 const {x,y,width}=await p.locator('.market-grid').boundingBox();
 await p.screenshot({clip:{x,y,width,height:420},path:'tasks/nalka/after/packages.png'});
 await group.selectOption('Merkkilimsat');assert.equal(await cards.count(),10);
 await search.fill('koka kola');await click('add-soda-coke');
 await search.fill('Sprite');await click('add-soda-sprite');
 await group.selectOption('Kaikki');
 await search.fill('LOHI');assert.equal(await cards.count(),2);
 await click('add-menu-lohikeitto');await search.fill('');
 await group.selectOption('Kylmät juomat');assert.equal(await cards.count(),10);
 await click('add-menu-cola');await group.selectOption('Ostoskori');assert.equal(await cards.count(),4);
 await click('market-pay');assert.equal(await p.evaluate(()=>player.money),133);
 await p.reload();await wait();await key('k');await click('grocery');await group.selectOption('Reppu');
 assert(await p.evaluate(()=>book.market.hunger>=90&&book.market.thirst>=96));
 assert.equal(await cards.count(),4);await eat('eat-soda-coke');await eat('eat-soda-sprite');
 assert.equal(await cards.count(),2);
 assert.match(await p.innerText('#eat-menu-cola'),/Juo/);
 await eat('eat-menu-cola');await eat('eat-menu-lohikeitto');
 assert(await p.evaluate(()=>book.market.thirst===0&&Math.floor(book.market.hunger)===29));
 assert.equal(await cards.count(),0);assert.deepEqual(errors,[]);console.log('Food OK');
 }finally{await browser.close()}
})();
