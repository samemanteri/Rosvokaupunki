function playerTextile(source){
 const m=source.clone();
 m.userData={};
 m.onBeforeCompile=s=>{
   s.vertexShader='attribute float weave; varying vec4 fabric;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n fabric=vec4(position,weave);');
   s.fragmentShader='varying vec4 fabric;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 q=fabric.xyz;
     float f=q.y*123.+q.x*27.+q.z*16.+sin(q.x*29.+q.z*21.)*1.6;
     float thread=sin(q.y*1380.+(q.x+q.z)*700.)*sin((q.x-q.z)*1190.);
     float fade=1.-smoothstep(.4,2.,length(vViewPosition));
     float crease=pow(max(0.,sin(f)),5.);
     float weaveShade=1.+.055*cos(f)-.152*crease+.115*fade*thread+.037*sin(q.x*311.+q.z*260.);
     diffuseColor.rgb*=mix(1.,weaveShade,fabric.w);
   `);
 };
 return m;
}
// Sculpt in millimetres around the original head pivot. Keep the cap and hair on that joint.
function portraitRig(rig){
 const head=rig.parts.head,root=new T.Group();head.add(root);root.scale.setScalar(.001);
 const skin=new T.MeshPhongMaterial({vertexColors:true,specular:0x100b09,shininess:18});
 const hair=new T.MeshLambertMaterial({vertexColors:true});
 const eyes=new T.MeshPhongMaterial({vertexColors:true,specular:0x383432,shininess:42});
 const profile=[[-126,3,69,67],[-123,26,93,42],[-116,44,100,14],[-99,64,100,-36],
 [-76,76,101,-70],[-49,84,100,-94],[-26,89,101,-108],[2,91,105,-112],
 [32,91,104,-113],[68,83,93,-106],[98,65,68,-83],[120,30,30,-44],[126,1,0,-1]];
 const gauss=(x,w)=>Math.exp(-x*x/(w*w));
 function shape(y){
  let j=1;while(j<profile.length-1&&profile[j][0]<y)j++;
  const a=profile[j-1],b=profile[j],t=(y-a[0])/(b[0]-a[0]);
  return [1,2,3].map(i=>mix(a[i],b[i],t));
 }
 function depth(x,y,row=shape(y)){
  const [w,f,b]=row,u=abs(x),c=sqrt(max(0,1-(x/w)**2));
  let d=mix(b,f,(1+c)*.5);
  d+=5*gauss(u-46,23)*gauss(y+34,16)-8*gauss(u-35,20)*gauss(y+14,12);
  d+=4*gauss(u-33,24)*gauss(y-1,7);
  d+=13*gauss(x,10)*gauss(y+29,28)+17*gauss(x,12)*gauss(y+47,10);
  d+=10*gauss(u-12,6)*gauss(y+51,6)-3*gauss(x,14)*gauss(y+60,4);
  d+=4*gauss(x,26)*gauss(y+74,13)+3*gauss(x,24)*gauss(y+109,12);
  d+=3*gauss(u-5,6)*gauss(y+65,8)-2*gauss(x,19)*gauss(y+89,5);
  return d;
 }
 function surface3(parent,mat,n,m,point){
  const pos=[],rgb=[],idx=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const k=j*(n+1)+i,[x,y,z,r,g,b]=point(i/n,j/m);
   pos.push(x,y,z);rgb.push(r,g,b);
   if(i&&j)idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  return mesh(geo,mat,parent,false);
 }
 const rng=prng(6752);
 surface3(root,skin,160,148,(u,v)=>{
  const y=-126+252*v,a=(u-.5)*TAU,row=shape(y),x=row[0]*sin(a),c=cos(a);
  const d=c>0?depth(x,y,row):mix(row[2],row[1],(1+c)*.5);
  const cheek=gauss(abs(x)-48,25)*gauss(y+44,21);
  const orbit=gauss(abs(x)-34,22)*gauss(y+14,13);
  const nostril=gauss(abs(x)-9,4)*gauss(y+54,2.4);
  const beard=clamp((-y-59+abs(x)*.24)/29,0,1);
  const grain=rng()-.5;
  const shade=(.95-.34*orbit-.83*nostril-.21*beard+grain*(.031+.054*beard))*(1-.23*clamp((y-3)/25,0,1));
  return [x,y,-d,shade*(1+.09*cheek),shade*(1-.14*cheek),shade*(1-.07*cheek+.11*beard)];
 });
 const lids=[];
 for(const sign of [-1,1]){
  // Rounded ear rim and recessed inner cartilage.
  surface3(root,skin,36,22,(u,v)=>{
   const a=u*TAU,r=v;
   const x=sign*87+18*r*cos(a),y=-16+22*r*sin(a),z=-5-7*sin(PI*r);
   const k=.48+.43*r;
   return [x,y,z,k,k*.87,k*.83];
  });
  const pivot=new T.Group();root.add(pivot);pivot.position.y=-15;lids.push(pivot);
  surface3(pivot,eyes,48,20,(u,v)=>{
   const a=2*u-1,x=sign*34+a*16,y=-15+sign*a*1.1+(v-.41)*11*(1-a*a)**.74;
   const r=hypot(x-sign*33,y+14.3),edge=min(v,1-v);
   const iris=.76+.19*sin(atan2(y+14.3,x-sign*33)*37)+rng()*.16;
   let rgb=r<2.8?[.004,.003,.003]:r<5.4?[.13*iris,.076*iris,.037*iris]:r<6?[.018,.012,.009]:[.43,.38,.34];
   if(hypot(x-sign*33-1.6,y+12.6)<1.02)rgb=[1,1,.97];
   if(v>.89)rgb=[.045,.019,.014];
   return [x,y+15,-depth(x,y)-.6-2*(1-a*a)*sin(PI*v),...rgb.map(t=>t*(.68+.32*min(1,edge*5)))];
  });
  surface3(root,hair,52,5,(u,v)=>{
   const t=sign>0?u:1-u,x=sign*(14+45*t),y=-2+6*sin(PI*t)-t*3+(v-.5)*(6-4*t)+rng()*1.3;
   const k=.45+rng()*.52;
   return [x,y,-depth(x,y)-.7,k,k,k];
  });
  surface3(root,skin,40,4,(u,v)=>{
   const t=u*2-1,x=sign*34+17*t,y=-13+6.6*(1-t*t)+t*sign+v*1.6;
   const k=.67+.36*v;
   return [x,y,-depth(x,y)-.28,k,k,k];
  });
 }
 surface3(root,skin,64,16,(u,v)=>{
  const a=u*2-1,x=a*24,y=-76+2*a*a+(v-.5)*(1-a*a)*(11+3*gauss(abs(x)-6,4));
  const k=abs(v-.5)<.065?.22:v<.5?.92:.7;
  return [x,y,-depth(x,y)-.4-3*sin(PI*v)*(1-a*a),k,k*.55,k*.72];
 });
 return {skin,hair,lids};
}