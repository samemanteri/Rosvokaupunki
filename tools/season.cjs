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

 await p.evaluate(()=>{book.walk=501;player.money=3000});
 await key('u');await click('app-goals');await click('pin-goal-1');
 await p.locator('#phone').screenshot({path:'qa/latest/season.png'});
 await click('claim-0');
 assert.equal(await p.evaluate(()=>player.money),3050);
 await click('goals-all');await click('phone-home');await click('app-cases');
 await p.selectOption('.case-panel select','9');await p.locator('.case-icons button').last().click();
 await p.getByRole('button',{name:'Kopioi',exact:true}).click();
 await click('case-save');await click('phone-close');
 await shop();await p.fill('#ride-query','Louhi');assert.equal(await p.locator('[data-model]').count(),1);
 await click('ride-star');await p.selectOption('#finish','31');await click('fleet-action');
 await p.reload();await wait();
 const data=await p.evaluate(()=>[book.season.pin,book.season.paid[0],book.season.stars[0],property.finishes['louhi-4x4'],phoneCases.slots[0].pattern,phoneCases.slots[0].items.length,cityGoals.length,cityGoals.every(g=>Number.isFinite(Number(g[2]())))]);
 console.log(data);assert.deepEqual(data,[1,true,'louhi-4x4',31,9,2,40,true]);
 await key('u');await click('app-goals');assert.equal(await p.locator('#claim-0').count(),0);
 await click('phone-close');await shop();await p.selectOption('#fleet-filter','Suosikit');assert.equal(await p.locator('[data-model]').count(),1);
 assert.deepEqual(errors,[]);console.log('OK 100');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
