function stunTarget(source,yaw,actors,wall,ground,cars){
  const origin={x:source.x,y:source.y,a:yaw};
  let best=null,range=8.001;
  for(const p of actors){
    if(p.down>0||p.stun>0||!['cop','ped'].includes(p.role||p.type))continue;
    const dx=p.x-source.x,dy=p.y-source.y,d=Math.hypot(dx,dy);
    if(d>=range||dx*Math.sin(yaw)+dy*Math.cos(yaw)<.91*d)continue;
    if(!policeSight(origin,p,wall,ground,cars))continue;
    best=p;range=d;
  }
  return best;
}
if(typeof window==='undefined')globalThis.stunTarget=stunTarget;
// Positions are in horizontal world metres. Air observers supply absolute altitude.
function policeSight(o,p,wall,ground,cars,altitude=null){
  const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);
  const riding=p.inCar||p.kind==='car'||p.kind==='bike';
  const stance=riding?0:p.stance||0;
  const range=riding?45:[32,17,8][stance];
  if(d>range*(altitude===null?1:1.2))return false;
  const a=o.heading??o.a;
  if(altitude===null&&d>1.5&&dx*Math.sin(a)+dy*Math.cos(a)<.34*d)return false;
  const eye=altitude??ground(o.x,o.y)+1.58;
  const top=ground(p.x,p.y)+(p.inCar?.alt||p.jumpY||p.z||0)+[1.68,1.12,.34][stance];
  const steps=Math.max(2,Math.ceil(d/.35));
  for(let i=1;i<steps;i++){
    const t=i/steps,x=o.x+t*dx,y=o.y+t*dy,h=eye+t*(top-eye);
    if(ground(x,y)>=h||wall(x,y,.05,h))return false;
  }
  // Clip the sight segment against each oriented vehicle footprint.
  for(const c of cars){
    if(c===o||c===p||c===p.inCar||c.spa||c.kind==='bike'||c.kind==='foot'||c.alt>1)continue;
    const x=c.x-o.x,y=c.y-o.y;
    if(Math.abs(x)>Math.abs(dx)+4||Math.abs(y)>Math.abs(dy)+4)continue;
    const angle=c.heading??c.a,s=Math.sin(angle),k=Math.cos(angle);
    let lo=0,hi=1;
    for(const [center,v,r] of [[x*k-y*s,dx*k-dy*s,c.model?.halfWidth??.95],
                               [x*s+y*k,dx*s+dy*k,c.model?.halfLength??2.16]]){
      if(Math.abs(v)<1e-8){if(Math.abs(center)>r)hi=-1;continue}
      const u=center/v,w=r/Math.abs(v);
      lo=Math.max(lo,u-w);hi=Math.min(hi,u+w);
    }
    if(lo<=hi&&eye+(top-eye)*(top<eye?hi:lo)<ground(c.x,c.y)+1.48)return false;
  }
  return true;
}
if(typeof window==='undefined')globalThis.policeSight=policeSight;
