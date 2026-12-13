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
 await p.keyboard.press('g');await p.click('#lens-video');
 await p.keyboard.down('w');await p.waitForTimeout(3800);await p.keyboard.up('w');
 await p.click('#lens-video');
 await p.fill('.movie-panel input','Testi');
 await p.click('.movie-publish');
 await p.getByText('Palauta luonnokseksi').waitFor();
 await p.reload();await wait();
 await p.evaluate(()=>{tickMovies(91);tickMovies(91);tickMovies(91)});
 await p.keyboard.press('u');await p.click('#app-tube');await p.click('#tube-videos');
 await p.getByText('Testi',{exact:true}).waitFor();
 const videos=p.locator('.movie-panel video');assert.equal(await videos.count(),6);
 for(let i=0;i<6;i++){
 await videos.nth(i).evaluate(v=>v.play());
 await p.waitForFunction(i=>document.querySelectorAll('.movie-panel video')[i].currentTime>.25,i);
 console.log('played',i);
 }
 await p.screenshot({path:'tasks/tube-video/after/videos.png'});
 await p.click('.movie-publish');await p.getByText('Julkaise',{exact:true}).waitFor();
 p.once('dialog',d=>d.accept());await p.click('.movie-panel .danger');
 await p.waitForFunction(()=>document.querySelectorAll('.movie-panel video').length===5);
 await p.click('#tube-feed');assert.equal(await videos.count(),0);
 assert.deepEqual(errors,[]);console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
