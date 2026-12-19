// Daylight, rainfall, twilight. Keep the same uniforms for buildings, cars and streets.
const streetLight={value:new T.Vector3(1,0,0)};
const lampSpots={value:Array.from({length:8},()=>new T.Vector3(0,0,0))};
function illuminateRoad(day,wet){
 const lights=level.userData.lighting;
 if(!lights)return;
 const power=room?0:clamp(1.13-day*1.35+(wet?.37:0),0,1);
 if(lights.bulbs)lights.bulbs.material.color.setHex(0x656467).lerp(new T.Color(0xffe6ac),power);
 if(power>0&&!lights.glows){
   const ctx=canvas(128),radial=ctx.createRadialGradient(64,64,0,64,64,64);
   radial.addColorStop(0,'#fff9dc');radial.addColorStop(.14,'#ffd28988');
   radial.addColorStop(.49,'#ffc17724');radial.addColorStop(1,'#ffb37600');
   ctx.fillStyle=radial;ctx.fillRect(0,0,128,128);
   const tex=texture(ctx);
   lights.glows=lampSpots.value.map(()=>{
     const glow=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
     glow.userData.streetGlow=true;glow.scale.set(3.5,2.7,1);level.add(glow);return glow;
   });
 }
 if(!lights.glows){for(const v of lampSpots.value)v.z=0;return}
 const near=power?lights.poles.filter(p=>!p.broken&&abs(player.x-p.x)<60&&abs(player.y-p.y)<60)
   .sort((a,b)=>dist(player,a)-dist(player,b)).slice(0,8):[];
 lampSpots.value.forEach((v,i)=>{
   const p=near[i],glow=lights.glows[i];
   glow.visible=!!p;
   if(!p){v.z=0;return}
   const strength=power*clamp((60-dist(p,player))/24,0,1);
   v.set(p.x,p.y,strength);
   glow.position.set(p.x,p.h+5.42,-p.y);glow.material.opacity=strength*.72;
 });
}
function glassFinish(m){
 m.onBeforeCompile=s=>{
  s.uniforms.climate=streetLight;
  s.fragmentShader='uniform vec3 climate;\n'+s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
   vec3 eyeRay=normalize(vViewPosition);
   vec3 reflected=inverseTransformDirection(reflect(-eyeRay,normal),viewMatrix);
   float rim=pow(1.-abs(dot(eyeRay,normal)),3.);
   float skyLine=smoothstep(.03,.46,reflected.y);
   vec3 tint=mix(vec3(.015,.028,.045),vec3(.31,.52,.73),skyLine);
   outgoingLight+=tint*(.27+.54*rim)*(.14+.86*climate.x);
   gl_FragColor = vec4( outgoingLight, diffuseColor.a );
  `);
 };
}
function finishFacade(material,style){
 material.customProgramCacheKey=()=> 'street-'+style;
 material.onBeforeCompile=s=>{
  s.uniforms.climate=streetLight;
  s.uniforms.masonry={value:scannedGround[4]};
  s.vertexShader='varying vec3 facadePoint;varying vec2 tile;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nfacadePoint=position;tile=uv;');
  s.fragmentShader='uniform vec3 climate;uniform sampler2D masonry;varying vec3 facadePoint;varying vec2 tile;\n'+s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
    vec3 dp=facadePoint;
    vec2 wallUV=vec2(dp.x+dp.z*.713,dp.y);
    float mineral=texture2D(masonry,wallUV*.34).g;
    float stain=texture2D(masonry,wallUV*vec2(.16,.047)).r;
    float fade=1.-smoothstep(42.,130.,distance(cameraPosition,dp));
    outgoingLight*=mix(1.,.72+mineral*.43+stain*.21,fade);
    ${style===2?`
      float joint=abs(fract(dp.y*2.35)-.5);
      outgoingLight*=1.-.19*fade*smoothstep(.469,.496,joint);
      outgoingLight*=.73+.27*smoothstep(.02,.66,tile.y);
    `:`
      vec2 pane=fract(tile*4.);
      vec2 cell=floor(tile*4.);
      float seed=fract(sin(dot(cell,vec2(13.71,53.42))+vColor.r*4.+floor((dp.y-pane.y*3.45)/3.45)*.26)*1833.32);
      float glass=step(.28,pane.x)*step(pane.x,.72)*step(.265,pane.y)*step(pane.y,.817);
      glass*=step(.014,abs(pane.x-.5))*step(.014,abs(pane.y-.643));
      vec3 viewDir=normalize(cameraPosition-dp);
      float elevation=clamp(-viewDir.y+.18,0.,1.);
      float skyline=smoothstep(.28,.4,elevation+.08*sin(wallUV.x*.34+viewDir.x*3.));
      vec3 reflection=mix(vec3(.016,.029,.048),vec3(.21,.36,.51),skyline);
      float rays=sin((wallUV.x+viewDir.x*1.6)*8.);
      reflection*=.88+.09*rays+.12*seed;
      float warm=step(.51,seed)*(1.-climate.x*.94);
      vec3 windowColor=mix(outgoingLight*.63,reflection*(.12+.88*climate.x),.53);
      windowColor+=vec3(1.,.54,.18)*warm*(.73+.2*sin(pane.x*47.))*(.4+pane.y*.65);
      outgoingLight=mix(outgoingLight,windowColor,glass*fade);
    `}
    gl_FragColor = vec4( outgoingLight, diffuseColor.a );
   `);
 };
}
