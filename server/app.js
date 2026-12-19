import {createServer as tlsServer} from 'node:https';
import {simulation,accept} from './simulation.js';
import express from 'express';
import helmet from 'helmet';
import {rateLimit} from 'express-rate-limit';
import {WebSocketServer} from 'ws';
import {hash,verify,Algorithm} from '@node-rs/argon2';
import {Pool} from 'pg';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createServer} from 'node:http';

const env=process.env, origin=new URL(env.PUBLIC_ORIGIN);
const local=['localhost','127.0.0.1'].includes(origin.hostname);
if(!local && (origin.protocol!=='https:'||!env.INVITE_CODE||env.INVITE_CODE.length<20))throw Error('HTTPS and INVITE_CODE required');
const db=new Pool({max:8,connectionTimeoutMillis:4000,statement_timeout:5000});
db.on('error',()=>console.error('Database connection lost'));
const path=f=>fileURLToPath(new URL(f,import.meta.url));
await db.query(readFileSync(path('schema.sql'),'utf8'));
const lock=await db.connect();
lock.on('error',()=>process.exit(1));
if(!(await lock.query('SELECT pg_try_advisory_lock(380712) AS ok')).rows[0].ok)throw Error('World already running');
await lock.query("CREATE TABLE IF NOT EXISTS shared_world(id int PRIMARY KEY,snapshot jsonb NOT NULL); INSERT INTO shared_world VALUES(1,'{}') ON CONFLICT DO NOTHING");
const world=simulation((await lock.query('SELECT snapshot FROM shared_world WHERE id=1')).rows[0].snapshot);
const lan=!!env.LAN_DIR;
if(lan&&!/^192\.168\.1\.\d+$/.test(origin.hostname))throw Error('LAN address');
const app=express(),http=lan?tlsServer({key:readFileSync(env.LAN_DIR+'/key.pem'),cert:readFileSync(env.LAN_DIR+'/cert.pem')},app):createServer(app),clients=new Map();
if(lan)http.on('connection',s=>{if(!s.remoteAddress?.startsWith('192.168.1.'))s.destroy()});
const digest=s=>createHash('sha256').update(s).digest('hex');
const cookie=local?'rosvo':'__Host-rosvo';
const options={httpOnly:true,secure:!local,sameSite:'strict',path:'/'};
const sessionKey=req=>digest((req.headers.cookie||'').split(/; */).find(k=>k.startsWith(cookie+'='))?.slice(cookie.length+1)||'');
const session=async req=>(await db.query('SELECT id,name,expires FROM sessions JOIN players ON player=id WHERE digest=$1 AND expires>now()',[sessionKey(req)])).rows[0];
if(!local&&!lan)app.set('trust proxy',1);
app.use(helmet({contentSecurityPolicy:false,strictTransportSecurity:!local, crossOriginOpenerPolicy:false}));
app.use((req,res,next)=>{
  if(req.method!=='GET'&&(req.headers.origin!==origin.origin||!req.is('application/json')))return res.sendStatus(403);
  res.locals.nonce=randomBytes(18).toString('base64');
  res.set('Cache-Control','no-store');
  res.set('Content-Security-Policy', "default-src 'self'; script-src 'nonce-"+res.locals.nonce+"'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob: data:; connect-src 'self' "+(local?'ws://':'wss://')+origin.host+" data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  next();
});
const game=readFileSync(path('../index.html'),'utf8');
const login=readFileSync(path('login.html'),'utf8');
app.get('/',async(req,res)=>{
  const user=await session(req);
  const nonce=res.locals.nonce;
  if(!user)return res.send(login.replace('<script>', '<script nonce="'+nonce+'">'));
  const config=JSON.stringify({id:user.id,name:user.name});
  res.send(game.replaceAll('<script>','<script nonce="'+nonce+'">').replace('<body>','<body><script nonce="'+nonce+'">window.NET_ACCOUNT='+config+'</script>'));
});
app.use('/music',express.static(path('../music'),{index:false,redirect:false}));
app.get('/health',async(req,res)=>{await db.query('SELECT 1');res.status(healthy?200:503).json({ok:healthy})});
const limit=(n,ms)=>rateLimit({limit:n,windowMs:ms,standardHeaders:true,legacyHeaders:false});
app.use('/api',limit(150,60000));
const argon={algorithm:Algorithm.Argon2id,memoryCost:32768,timeCost:3,parallelism:1};
const dummy=await hash(randomBytes(32),argon);
let hashing=0;
app.post(['/api/register','/api/login'],limit(16,60000),express.json({limit:'2kb'}),async(req,res)=>{
  const {name,password,invite}=req.body||{};
  if(typeof name!=='string'||!/^[a-zA-Z0-9_]{3,20}$/.test(name)||typeof password!=='string'||password.length<12||password.length>128)return res.sendStatus(400);
  const register=req.path==='/api/register';
  if(register&&env.INVITE_CODE&&(!invite||typeof invite!=='string'||!timingSafeEqual(Buffer.from(digest(invite.replace(/\s/g,''))),Buffer.from(digest(env.INVITE_CODE)))))return res.status(403).json({error:"invite"});
  if(hashing>=3)return res.sendStatus(429);
  hashing++;
  try{
    const key=name.toLowerCase();
    let user;
    if(register){
      user=(await db.query('INSERT INTO players(name,password_hash) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING id',[key,await hash(password,argon)])).rows[0];
    }else{
      user=(await db.query('SELECT id,password_hash FROM players WHERE name=$1',[key])).rows[0];
      if(!await verify(user?.password_hash||dummy,password))user=null;
    }
    if(!user)return res.sendStatus(register?409:401);
    const token=randomBytes(32).toString('hex');
    await db.query('INSERT INTO sessions(digest,player) VALUES($1,$2)',[digest(token),user.id]);
    res.cookie(cookie,token,{...options,maxAge:604800000}).json({ok:true});
  }finally{hashing--}
});
app.use('/api',async(req,res,next)=>{
  req.user=await session(req);
  if(!req.user)return res.sendStatus(401);
  if(req.headers['x-player']!==String(req.user.id))return res.sendStatus(403);
  next();
});
app.post('/api/logout',async(req,res)=>{
  await db.query('DELETE FROM sessions WHERE digest=$1',[sessionKey(req)]);
  const ws=clients.get(req.user.id);
  if(ws?.key===sessionKey(req))ws.close(4001);
  res.clearCookie(cookie,options).json({ok:true});
});
app.get('/api/save',(req,res)=>{
 const p=world.save().profiles[req.user.id];
 res.json({money:p?.money??150,city:p?.city??0});
});
app.put('/api/save',(req,res)=>res.sendStatus(405));
app.use((err,req,res,next)=>res.sendStatus([400,413,415].includes(err.status)?err.status:500));

const wss=new WebSocketServer({noServer:true,maxPayload:1536,perMessageDeflate:false});
let pending=0;
http.on('upgrade',async(req,socket,head)=>{
 socket.on('error',()=>socket.destroy());
 if(req.url!=='/world'||req.headers.origin!==origin.origin||pending>=12)return socket.destroy();
 pending++;
 try{
  const user=await session(req);
  if(!user||socket.destroyed||clients.size>=32)return socket.destroy();
  wss.handleUpgrade(req,socket,head,ws=>{
   const id=user.id;
   ws.on('error',()=>ws.terminate());
   if(clients.has(id))return ws.close(4002);
   const p=world.join(id,user.name);
   clients.set(id,ws);
   ws.player=p;ws.key=sessionKey(req);ws.expires=+user.expires;ws.alive=true;
   let budget=36,last=performance.now();
   ws.on('pong',()=>ws.alive=true);
   ws.on('close',()=>{
    world.leave(p);clients.delete(id);persist();
   });
   ws.on('message',(buf,binary)=>{
    const now=performance.now();
    budget=Math.min(36,budget+(now-last)*.026)-1;last=now;
    if(binary||budget<0||ws.expires<Date.now()||ws.readyState!==1)return ws.close(1008);
    try{if(!accept(p,JSON.parse(buf)))ws.close(1008)}catch{ws.close(1008)}
   });
   ws.send(JSON.stringify({id}));
  });
 }catch{socket.destroy()}finally{pending--}
});
let writing=false,again=false,healthy=true;
async function persist(){
 if(writing){again=true;return}
 writing=true;
 try{
  await lock.query('UPDATE shared_world SET snapshot=$1 WHERE id=1',[world.save()]);
  healthy=true;
 }catch{healthy=false;console.error('World save failed')}
 finally{writing=false;if(again){again=false;persist()}}
}
let last=performance.now(),acc=0;
setInterval(()=>{
 const now=performance.now();acc=Math.min(100,acc+now-last);last=now;
 while(acc>=1000/30){
  if(clients.size&&healthy)world.step();
  acc-=1000/30;
 }
},12);
setInterval(()=>{
 for(const ws of clients.values()){
  if(ws.expires<=Date.now()){ws.close(4001);continue}
  if(ws.readyState!==1||ws.bufferedAmount>65536)continue;
  ws.send(JSON.stringify({...world.frame(ws.player),healthy}));
 }
},66);
setInterval(()=>{if(clients.size||!healthy)persist()},1500);
setInterval(()=>{
  for(const ws of clients.values()){
    if(!ws.alive)ws.terminate();else{ws.alive=false;ws.ping()}
  }
  db.query('DELETE FROM sessions WHERE expires<=now()').catch(()=>console.error('Session cleanup failed'));
},30000);
http.listen(Number(env.PORT||3000),lan?origin.hostname:local?'127.0.0.1':'0.0.0.0',()=>console.log('Ready',origin.origin));
