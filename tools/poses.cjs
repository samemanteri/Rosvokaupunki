const {chromium}=require('../../QwenTools/threeforge/node_modules/playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const page=await browser.newPage({offline:true,viewport:{width:1080,height:800}});
const errors=[];page.on('pageerror',e=>{if(!errors.length)console.log(e.message);errors.push(e.message)});
const ev=fn=>page.evaluate(fn), key=k=>page.keyboard.press(k), until=fn=>page.waitForFunction(fn);
const shot=n=>page.screenshot({path:'qa/latest/pose-'+n+'.png'});
await page.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href);
await until(()=>ready&&clock>.01);
await key('2');await page.locator('#pose-play').waitFor();await shot('menu');
const pics=new Set();
for(let i=0;i<5;i++){
 await page.locator('#pose-options button').nth(i).click();
 pics.add(await ev(()=>$('pose-print').toDataURL()));
 await page.locator('#pose-play').click();
 await until(()=>activeEntrance?.t>.25);
 assert.ok(await ev(()=>!!$('pose-hud')&&player.wanted===0));
 if(!i)await shot('bolt');
 await key('2');
}
assert.equal(pics.size,5);
await page.locator('#pose-photo').click();
assert.ok(await ev(async()=>{await photoAlbum.writes;return book.photos===1}));
await page.setViewportSize({width:385,height:750});await shot('small');
await key('Escape');await page.reload();await until(()=>ready&&clock>.01);
assert.equal(await ev(()=>book.look.pose),4);
await key('3');await until(()=>activeEntrance?.t>.28);await page.keyboard.down('w');await until(()=>!activeEntrance);await page.keyboard.up('w');
await ev(()=>wanted(1));await until(()=>!!$('pose-hud'));await shot('wanted');
assert.deepEqual(errors,[]); console.log('OK: 5 poses, posters, album, reload, movement, wanted');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
