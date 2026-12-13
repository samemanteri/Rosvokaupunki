const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const page=await browser.newPage({offline:true,viewport:{width:1080,height:800}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const ev=fn=>page.evaluate(fn), key=k=>page.keyboard.press(k), until=fn=>page.waitForFunction(fn);
await page.addInitScript(()=>localStorage.setItem('rosvo.npc.v1.enabled','false'));
await page.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href);
await until(()=>ready&&clock>.01);
const result=await ev(()=>{
 const people=peds.filter(p=>p.mind);
 const count=new Set(people.map(p=>p.mind.name)).size;
 const unique=new Set(people.map(p=>p.mind.state)).size;
 const state={spoken:0,turns:{}};
 const ask=(q,id=-1)=>audienceAnswers(state,q,id).lines[0];
 const story=ask('Liisa kerro tarina'), sequel=ask('Entä sitten?');
 const stories=regulars.map((_,i)=>new Set(Array.from({length:8},()=>ask('Kerro tarina',i)[1])).size);
 const chorus=audienceAnswers(state,'sanokaa 67').lines.length;
 const lunch=ask('Pete, mitä söit koulussa?');
 const day=audienceAnswers(state,'onko kiva päivä').lines;
 return {count,unique,story,sequel,stories,chorus,lunch,day};
});
console.log(result);assert.equal(result.count,48);assert.equal(result.unique,48);assert.equal(result.sequel[0],10);assert.ok(result.stories.every(n=>n>=7));assert.equal(result.chorus,12);assert.match(result.lunch[1],/makaronilaatikkoa/);
await ev(()=>{
 const p=peds[0];
 Object.assign(p,{x:player.x+2.35*sin(cam.yaw)+.8*cos(cam.yaw),y:player.y+2.35*cos(cam.yaw)-.8*sin(cam.yaw),wait:6,heading:cam.yaw+Math.PI,pause:0});
 p.mind.pause=5;
});
await key('Enter');await page.fill('#speech-input','Kuka olet?');await key('Enter');
await until(()=>$('speech').classList.contains('reply')&&!$('speech').hidden);
assert.match(await page.locator('#speech').innerText(),/Aino/);
await page.screenshot({path:'qa/latest/minds-street.png'});
await key('u');
const click=id=>page.locator('#'+id).click();
await click('app-tube');await click('tube-chat');await click('tube-person-11');
const send=async q=>{await page.fill('#tube-input',q);await key('Enter');await until(()=>!tubeTalk.pending.length);return page.locator('#tube-messages').innerText()};
await send('Mun nimi on Kipa');await send('Tykkään jääkiekosta');await send('Kerro tarina');await send('Entä sitten?');await send('Muistatko minut?');
assert.match(await page.locator('#tube-messages .tube-msg:not(.mine)').last().innerText(),/Kipa.*jääkiekosta/);
await page.screenshot({path:'qa/latest/minds.png'});
await click('tube-person-10');assert.doesNotMatch(await send('Muistatko minut?'),/Kipa/);
assert.deepEqual(errors,[]);console.log('OK');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
