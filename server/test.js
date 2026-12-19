import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {Pool} from 'pg';
import WebSocket from 'ws';
const base='http://127.0.0.1:3087';
assert.equal(process.env.PUBLIC_ORIGIN,base);
assert.equal(process.env.PGHOST,'127.0.0.1');
const db=new Pool();
const name='qa'+randomBytes(7).toString('hex'),password=randomBytes(20).toString('hex');
const creds={name,password,invite:process.env.INVITE_CODE};
let cookie='',id='';
function req(route,body,origin=base){
 return fetch(base+'/api/'+route,{method:body?(route==='save'?'PUT':'POST'):'GET',
 headers:{Origin:origin,Cookie:cookie,'X-Player':id,'Content-Type':'application/json'},body:JSON.stringify(body)});
}
try{
 assert.equal((await req('save')).status,401);
 const r=await req('register',creds);assert.equal(r.status,200);
 cookie=r.headers.get('set-cookie').split(';')[0];
 const row=(await db.query('SELECT * FROM players WHERE name=$1',[name])).rows[0];
 id=String(row.id);assert.ok(row.password_hash.startsWith('$argon2id$'));
 assert.equal((await req('login',{name,password:password+'a'})).status,401);
 assert.equal((await req('logout',{},'https://example.org')).status,403);
 await new Promise((resolve,reject)=>{
  const w=new WebSocket(base.replace('http','ws')+'/world',{headers:{Cookie:cookie},origin:'https://example.org'});
  w.on('open',()=>{w.close();reject(Error('foreign origin'))});w.on('error',resolve);
 });
 const data={revision:0,state:{v:2,x:0,y:0,lat:60,lon:24,money:300,wanted:0,heading:1,yaw:1,zoom:1,pitch:1,book:{},property:{}}};
 assert.equal((await req('save',data)).status,405);
 assert.equal((await req('save')).status,200);
 assert.equal((await req('logout',{})).status,200);
 assert.equal((await req('save')).status,401);
 cookie=(await req('login',creds)).headers.get('set-cookie').split(';')[0];
 assert.equal((await (await req('save')).json()).money,150);
 console.log('Auth, origin, Argon2id, client save rejection OK');
}finally{
 if(id)await db.query('DELETE FROM players WHERE id=$1 AND name=$2',[id,name]);
 await db.end();
}
