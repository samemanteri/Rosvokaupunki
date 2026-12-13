// Wheelbase 1.48 m. Local travel direction is -Z, wheel pivots are in axle centres.
function motorcycle(x, y, heading, ctrl, paint) {
  const g = new T.Group(),
    body = new T.Group(),
    tires = [],
    panels = [];
  level.add(g);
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
  const rider = person(0);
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
  cars.push(c);
  return c;
}
