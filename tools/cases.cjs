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

 const open=async()=>{await key('u');await click('app-cases')};
 await open();await p.locator('.case-tabs button').nth(1).click();
 await p.fill('#case-base','#114682');await p.selectOption('.case-panel select','3');
 await p.locator('.case-icons button').nth(2).click();
 const b=await p.locator('#case-art').boundingBox();
 await p.mouse.move(b.x+b.width*125/300,b.y+b.height*250/600);await p.mouse.down();
 await p.mouse.move(b.x+b.width*.66,b.y+b.height*.35);await p.mouse.up();
 await p.fill('#case-text','Samuel');await p.locator('.case-line button').click();
 await p.locator('#case-angle').press('ArrowRight');
 await p.locator('#phone').screenshot({path:'qa/latest/cases.png'});
 await click('case-save');await p.reload();await wait();
 await key('u');await p.waitForSelector('#app-cases canvas');
 const d=await p.evaluate(()=>phoneCases.slots[phoneCases.active]);console.log(d);
 assert(d.base==='#114682'&&d.pattern===3&&d.items[0].x>180&&d.items[1].icon==='Samuel'&&d.items[1].angle===1);
 await p.setViewportSize({width:360,height:720});await click('app-cases');
 await p.locator('.case-icons button').first().click();await p.locator('.case-panel button').click();
 assert(await p.evaluate(()=>document.querySelector('#phone').scrollWidth<=document.querySelector('#phone').clientWidth));
 await click('phone-home');assert(await p.evaluate(()=>phoneCases.slots[1].items.length===2));
 assert.deepEqual(errors,[]);console.log('OK cases');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
