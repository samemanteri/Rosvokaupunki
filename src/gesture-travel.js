// Local forward/right velocity in m/s. IDs follow the stable network catalogue.
globalThis.gestureTravel = function(id,t,heading){
 if(!(t>=0&&t<3))return null;
 const a=Math.sin(t*2*Math.PI),c=Math.cos(t*2*Math.PI);
 let forward=0,right=0;
 switch(id){
  case 44:forward=.35;right=.85*a;break; // samba
  case 46:right=1.1*a;break;
  case 47:forward=.72*c;right=.72*a;break;
  case 52:forward=1.6+.5*Math.abs(a);break; // skiing
  case 98:forward=1.65;right=.65*Math.sin(t*3);break;
  case 99:forward=.55+.23*Math.abs(a);break;
  case 101:forward=-1.24;break;
  case 111:forward=.44;right=.13*c;break;
  case 113:forward=1.7*a*a;break;
  case 120:forward=1.55*Math.sin(t*Math.PI/3);right=.44*a;break;
  case 122:right=.82;break;
  case 123:forward=.75;right=.32*a;break;
  default:return null;
 }
 const k=Math.min(1,t/.32,(3-t)/.35),fade=k*k*(3-2*k);
 const s=Math.sin(heading),h=Math.cos(heading);
 return [(forward*s+right*h)*fade,(forward*h-right*s)*fade];
};
