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
  player.money=2000;
  const rows=[];
  for(const id of ['bmx','scoot','skate','kick','long','mountain']){
   openInventory('Kulkupelit');$('call-light-'+id).click();
   const parked=cars.find(c=>c.rideId==='light-'+id);
   if(dist(parked,player)>4.3){player.x=mix(parked.x,player.x,.15);player.y=mix(parked.y,player.y,.15)}
   enterExitCar();
   const c=player.inCar;
   if(c!==parked)throw Error('entry '+id);
   for(const direction of [0,-1,1,2]){
    keys.KeyA=direction===-1;keys.KeyD=direction===1;
    document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ',key:'z',shiftKey:direction===2,bubbles:true}));
    document.body.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyZ',key:'z',bubbles:true}));
    keys.KeyA=keys.KeyD=false;
    const t=c.trick;
    if(!t||t.spin!==(direction===2?0:direction))throw Error('start '+id+direction);
    for(let i=0;i<Math.round(t.duration*45);i++)drive(c,1/90);
    placeCar(c,.01);
    if(!(c.stuntRig.position.y>.6)||direction===2&&Math.abs((c.deckPivot||c.stuntRig).quaternion.w)>.1)throw Error('pose '+id);
    enterExitCar();if(!player.inCar)throw Error('air exit');
    for(let i=0;i<90;i++)drive(c,1/90);
    placeCar(c,.01);
    if(c.trick||c.stuntRig.position.length()||c.deckPivot?.position.length())throw Error('land '+id);
    rows.push(id+' '+t.name);
   }
   enterExitCar();
  }
  return rows;
 });
 assert.equal(results.length,24);assert.deepEqual(errors,[]);console.log(results);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
