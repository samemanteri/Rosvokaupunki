const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport:{width:1100,height:840}});
try{
let page;const errors=[];
const click=id=>page.locator('#'+id).click();
const start=async()=>{
page=await ctx.newPage();page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
await page.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href);
await page.waitForFunction(()=>ready&&clock>.01);
await page.keyboard.press('u');await click('app-tube');await click('tube-chat');await click('tube-person-11');
};
const send=async q=>{
const rows=page.locator('#tube-messages .tube-msg:not(.mine)');
const n=await rows.count();
await page.fill('#tube-input',q);await page.keyboard.press('Enter');
await rows.nth(n).waitFor({timeout:56000});
console.log(await rows.last().innerText());
};
await start();
await send('Muista että mun kissan nimi on Nöpö.');
await page.close();await start();
assert.match(await page.locator('#tube-messages').innerText(),/Nöpö/);
await send('Mikä mun kissan nimi olikaan?');
assert.match(await page.locator('#tube-messages .tube-msg:not(.mine)').last().innerText(),/Nöpö/i);
await send('Keksi lyhyt runo Nöpöstä ja jalkapallosta.');
await page.screenshot({path:'qa/latest/qwen-chat.png'});
assert.match(await page.locator('.tube-chat-head').innerText(),/Qwen/);
await click('tube-person-10');assert.doesNotMatch(await page.locator('#tube-messages').innerText(),/Nöpö/);
await click('tube-person-11');page.once('dialog',d=>d.accept());await click('tube-clear');
assert.doesNotMatch(await page.locator('#tube-messages').innerText(),/Nöpö/);
assert.deepEqual(errors,[]);console.log('OK');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
