// Wheelbase 1.48 m. Local travel direction is -Z, wheel pivots are in axle centres.
function trailBody(c,m,box){
  const n=m.trail,steel=0x293039,black=0x161920,chrome=0xc8d3db;
  for(const part of c.body.children)if(part!==c.rider.g)part.visible=false;
  c.panels=c.panels.filter(p=>p.parent!==c.body);
  c.tires=[];
  const tireMat=new T.MeshPhongMaterial({color:0x151619}),rimMat=new T.MeshPhongMaterial({color:chrome});
  function cylinder(parent,x,y,z,r,w,mat){
    const o=mesh(new T.CylinderGeometry(r,r,w,20),mat,parent,false);
    o.position.set(x,y,z);o.rotation.z=PI/2;return o;
  }
  function bar(a,b,r=.028,color=steel){
    const v=V(...a),d=V(...b).sub(v);
    const o=mesh(new T.CylinderGeometry(r,r,d.length(),8),new T.MeshPhongMaterial({color}),c.body,false);
    o.position.copy(v).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
  }
  for(const z of m.wheels===6?[-.74,.01,.76]:[-.74,.74]){
    const single=n===4&&z<0||n===5&&z>0;
    if(!single)box(0,.34,z,1.13,.084,.085,steel);
    for(const s of single?[0]:[-1,1]){
      const x=s*.54,hub=new T.Group();hub.position.set(x,.34,z);c.body.add(hub);c.tires.push(hub);
      cylinder(hub,0,0,0,.319,.276,tireMat);
      cylinder(hub,0,0,0,.204,.285,rimMat);
      cylinder(hub,0,0,0,.144,.293,tireMat);
      cylinder(hub,0,0,0,.072,.307,rimMat);
      if(!single)bar([0,.53,z*.68],[x,.34,z],.05,chrome);
      for(let i=0;i<16;i++){
        const a=i*TAU/16;
        const tread=mesh(new T.BoxGeometry(.291,.039,.079),tireMat,hub,false);
        tread.position.set(0,.32*cos(a),.32*sin(a));tread.rotation.x=a;
      }
    }
  }
  box(0,.47,0,.56,.45,1.1,steel);
  box(0,.82,.22,.38,.16,.76,black);
  box(0,.78,-.38,.54,.32,.5,c.paint,.12);
  box(0,.76,-.77,n===4?.36:1.33,.16,.58,c.paint,.13);
  box(0,.73,.77,n===5?.39:1.32,.14,.56);
  box(0,.52,-.95,.58,.24,.14,steel);
  for(const y of [.46,.53,.60])box(0,y,-1.03,.49,.022,.025,chrome);
  bar([0,.84,-.51],[0,1.09,-.48],.046);
  for(const s of [-1,1]){
    bar([0,1.09,-.48],[s*.36,1.18,-.43],.032,black);
    box(s*(n===4?.105:.41),.737,-1.062,n===4?.12:.29,.082,.038,0xffefb5);
    box(s*(n===5?.11:.43),.741,1.056,.145,.07,.027,0xff2435);
    box(s*.36,.31,0,.26,.055,.72,black);
    if(n===4||n===5)bar([s*.12,.34,n===4?-.74:.74],[s*.14,.8,n===4?-.52:.54],.035,chrome);
    if(n===6||n===7){
      const x=s*.53;
      bar([x,.72,-.83],[x,1.89,-.29],.042);
      bar([x,1.89,-.29],[x,1.89,.52],.042);
      bar([x,1.89,.52],[x,.72,.95],.042);
      bar([x,.75,.73],[x,.41,0],.039);
      bar([x,.41,0],[x,.75,-.72],.039);
      bar([x,1.89,.52],[-x,.75,.93],.026);
    }
    if(n===1||n===5)box(s*.59,.87,.82,.041,.31,.05,steel);
  }
  if(n===1||n===5)box(0,1.035,.82,1.28,.062,.25);
  if(n===6||n===7){
    for(const z of [-.29,.52])bar([-.53,1.89,z],[.53,1.89,z],.041);
    if(n===7)box(0,1.945,.11,1.16,.065,.93);
  }
  if(n===2||n===3||n===8){
    box(0,.96,.8,1.13,.32,.48,n===3?c.paint:steel);
    box(0,1.131,.8,1.16,.045,.51,n===8?0xb27940:black);
    if(n===2)for(let i=-2;i<=2;i++)box(i*.19,.895,-.75,.049,.078,.51,steel);
    if(n===8)cylinder(c.body,0,1.29,.81,.145,.91,new T.MeshPhongMaterial({color:0xb39c64}));
    if(n===3)for(let i=-2;i<=2;i++)box(i*.21,.96,1.053,.046,.265,.035,steel);
  }
  if(n===9){
    box(0,.27,-1.29,1.65,.46,.115,0xee681c,-.21);
    box(0,.065,-1.347,1.68,.072,.107,steel);
    for(const s of [-1,1])bar([s*.21,.45,-.85],[s*.54,.24,-1.29],.047);
  }
}
function motorcycle(x, y, heading, ctrl, paint,preview=false) {
  const g = new T.Group(),
    body = new T.Group(),
    tires = [],
    panels = [];
  if(!preview)level.add(g);
  g.add(body);
  const shade = blob(g, 1.66, 3.3);
  const black = 0x20232b,
    metal = 0xa7aeb1,
    rubber = 0x17181c,
    brass = 0xc58a41;
  function part(geometry, material, parent = body) {
    const p = mesh(
      geometry,
      new T.MeshPhongMaterial({
        color: col(material === null ? paint : material),
        specular: 0x25272a,
        shininess: 60,
      }),
      parent,
    );
    if (material === null) panels.push(p);
    return p;
  }
  function oval(x, y, z, w, h, d, m) {
    const o = part(new T.SphereGeometry(1, 24, 16), m);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function rod(a, b, r, m, parent = body) {
    const s = V(...a),
      end = V(...b),
      dir = end.clone().sub(s);
    const p = part(new T.CylinderGeometry(r, r, dir.length(), 12), m, parent);
    p.position.copy(s.addScaledVector(dir, 0.5));
    p.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
    return p;
  }
  for (const k of [-1, 1]) {
    let z = k * 0.74,
      hub = new T.Group();
    body.add(hub);
    hub.position.set(0, 0.34, z);
    tires.push(hub);
    const tire = part(new T.TorusGeometry(0.255, 0.084, 14, 36), rubber, hub);
    tire.rotation.y = PI / 2;
    tire.scale.z = k > 0 ? 1.26 : 1;
    part(new T.TorusGeometry(0.197, 0.024, 8, 36), metal, hub).rotation.y = PI / 2;
    rod([-0.092, 0, 0], [0.092, 0, 0], 0.098, 0x596068, hub);
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      rod([0, 0, 0], [0, 0.19 * sin(a), 0.19 * cos(a)], 0.019, metal, hub);
    }
    const guard = part(new T.TorusGeometry(0.389, 0.032, 8, 22, 1.82), k < 0 ? null : black);
    guard.position.set(0, 0.34, z);
    guard.rotation.set(0.66, PI / 2, 0, 'YXZ');
    guard.scale.z = 3.1;
  }
  for (const s of [-1, 1]) {
    const x = s * 0.125;
    rod([x, 0.34, -0.74], [x, 1.1, -0.48], 0.036, metal);
    rod([x, 0.55, -0.67], [x, 0.96, -0.53], 0.041, brass);
    rod([x, 0.34, 0.74], [x, 0.46, -0.09], 0.049, black);
    rod([x, 0.4, 0.64], [x, 0.74, 0.29], 0.038, metal);
    rod([x, 0.47, 0.56], [x, 0.69, 0.36], 0.052, brass);
    rod([x, 0.85, -0.49], [x, 0.32, -0.18], 0.036, black);
    rod([x, 0.32, -0.18], [x, 0.83, 0.49], 0.035, null);
    rod([x, 0.34, -0.03], [s * 0.295, 0.34, -0.03], 0.024, rubber);
    rod([s * 0.14, 0.43, -0.17], [s * 0.193, 0.265, 0.29], 0.038, metal);
    rod([s * 0.193, 0.265, 0.29], [s * 0.196, 0.48, 0.87], 0.067, 0x62676c);
    rod([s * 0.196, 0.474, 0.856], [s * 0.196, 0.494, 0.89], 0.054, rubber);
    rod([0, 1.07, -0.48], [s * 0.32, 1.18, -0.43], 0.025, metal);
    rod([s * 0.22, 1.18, -0.43], [s * 0.38, 1.18, -0.43], 0.031, rubber);
    rod([s * 0.26, 1.16, -0.43], [s * 0.41, 1.35, -0.47], 0.011, black);
    oval(s * 0.41, 1.35, -0.47, 0.086, 0.051, 0.029, metal);
    oval(s * 0.17, 0.84, 0.87, 0.037, 0.026, 0.061, 0xff9632);
  }
  oval(0, 0.52, 0, 0.19, 0.232, 0.33, black);
  for (let i = 0; i < 6; i++) oval(0, 0.52 + i * 0.039, -0.14, 0.202, 0.021, 0.165, 0x596068);
  oval(0, 0.875, -0.227, 0.229, 0.198, 0.355, null).rotation.x = 0.16;
  oval(0, 1.072, -0.25, 0.067, 0.013, 0.073, metal);
  oval(0, 0.796, 0.41, 0.177, 0.098, 0.526, null).rotation.x = -0.12;
  oval(0, 0.858, 0.328, 0.164, 0.076, 0.396, black).rotation.x = -0.14;
  oval(0, 0.846, 0.922, 0.132, 0.044, 0.033, 0xff2511);
  oval(0, 0.934, -0.633, 0.156, 0.151, 0.135, black);
  oval(0, 0.937, -0.706, 0.135, 0.126, 0.078, 0xffefb7);
  const plate = part(new T.BoxGeometry(0.211, 0.125, 0.017), 0xfdf7e4);
  plate.position.set(0, 0.74, 0.954);
  plate.rotation.x = 0.25;
  // A seated clone keeps the walking rig untouched when entering and dismounting.
  const rider = person(0,true);
  rider.seated=true;
  stylePerson(rider, book.look, book.jacket);
  body.add(rider.g);
  rider.footShadow.visible = false;
  const b = rider.parts;
  b.hips.position.set(0, 0.975, 0.193);
  b.chest.rotation.x = -0.37;
  b.head.rotation.x = 0.33;
  b.head.visible = false;
  for (const side of ['l', 'r']) {
    const s = side === 'l' ? -1 : 1;
    b[side + 'Leg'].rotation.set(1.19, 0, s * 0.38, 'YXZ');
    b[side + 'Knee'].rotation.x = -1.595;
    b[side + 'Foot'].rotation.x = 0.405;
    b[side + 'Arm'].rotation.set(1.1, 0, s * 0.23);
    b[side + 'Elbow'].rotation.x = 0.83;
  }
  const helmet = part(new T.SphereGeometry(1, 24, 18), black, b.chest);
  helmet.position.set(0, 0.63, -0.015);
  helmet.scale.set(0.153, 0.179, 0.172);
  helmet.rotation.x = 0.29;
  const visor = part(new T.SphereGeometry(1, 24, 16), 0x46647d, helmet);
  visor.position.set(0, 0.035, -0.46);
  visor.scale.set(1.015, 0.48, 0.745);
  const stripe = part(new T.SphereGeometry(1, 24, 16), null, helmet);
  stripe.scale.set(0.21, 1.012, 1.012);
  const c = {
    kind: 'bike',
    g,
    body,
    shade,
    rider,
    helmet,
    tires,
    paint,
    panels,
    ...newRideCondition(),
    ctrl,
    x,
    y,
    heading,
    speed: 0,
    steer: 0,
    roll: 0,
    spin: 0,
  };
  if(!preview)cars.push(c);
  return c;
}
