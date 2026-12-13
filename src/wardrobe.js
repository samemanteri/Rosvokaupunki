// Editable colours are classified once from the original Blender vertex colours.
// Geometry is private to each player, preview and seated motorcycle rider.
const looks = {
  skin: ['Ihonsävy', 0xbd805d],
  hair: ['Hiukset', 0x482d25],
  hat: ['Lippis', 0x171e2b],
  jacket: ['Takki', 0xd8872c],
  pants: ['Housut', 0x263345],
  shoes: ['Kengät', 0x171e2b],
  bag: ['Reppu', 0x171e2b],
};
const haircuts = { cap: 'Lippis', short: 'Lyhyt', curly: 'Kiharat', bun: 'Nuttura', tail: 'Ponnari' };
function cleanLook(src) {
  const out = {
    cut: Object.hasOwn(haircuts, src?.cut) ? src.cut : 'cap',
    pose: Number.isInteger(src?.pose) && src.pose >= 0 && src.pose < 5 ? src.pose : 0,
    pack: src?.pack !== false,
    glasses: src?.glasses === true,
    name: typeof src?.name === 'string' ? src.name.trim().slice(0, 20) : '',
  };
  for (const key of Object.keys(looks)) if (key !== 'jacket' && validPaint(src?.[key])) out[key] = src[key];
  return out;
}
function makeStyle(rig) {
  const groups = [];
  for (const [name, o] of Object.entries(rig.parts)) {
    const g = (o.geometry = o.geometry.clone());
    g.userData = {};
    const c = g.attributes.color,
      pos = g.attributes.position;
    const mask = [],
      hidden = new Set();
    for (let i = 0; i < c.count; i++) {
      const tag = Math.round(c.getX(i) * 1000),
        ink = tag === 5,
        denim = tag === 33;
      let part,
        shade = 1,
        remove = false;
      if (tag === 515) part = 'skin';
      else if (tag === 694 || tag === 347) {
        part = 'jacket';
        shade = tag === 694 ? 1 : 0.48;
      } else if (name === 'head') {
        // The eyes and the cap use the same dark colour in the GLB.
        const eye = ink && pos.getY(i) < 0.008 && pos.getZ(i) < -0.082;
        if ((ink || denim) && !eye) {
          part = 'hat';
          shade = ink ? 1 : 1.55;
          remove = true;
        } else if (tag === 61 || tag === 36) {
          part = 'hair';
          shade = tag === 61 ? 1 : 0.62;
        }
      } else if (name === 'chest' && (pos.getZ(i) > 0.105 || abs(pos.getX(i)) > 0.08)) {
        remove = true;
        if (ink || denim) {
          part = 'bag';
          shade = ink ? 1 : 1.4;
        }
      } else if (tag === 15 || denim) {
        part = 'pants';
        shade = denim ? 1.5 : 1;
      } else if (name.endsWith('Foot') && ink) part = 'shoes';
      if (part) {
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const originalShade=shade;
        if(part==='skin' && name==='head'){
          const cheek=Math.exp(-((abs(x)-.042)**2/.00055+(y+.043)**2/.0005));
          shade*=.91+.1*cheek-.28*clamp((-y-.086)*22,0,1)-.13*clamp((y+.015)*22,0,1);
        } else if(part==='jacket'||part==='pants'){
          const fold=sin(39*y+14*x+12*z)*.064+sin(93*y-19*z)*.038;
          shade*=.81+fold;
          if(name==='chest')shade*=1-.24*clamp((y-.35)*9,0,1);
        }
        const ao=shade/originalShade;
        mask.push([i, part, shade, c.getX(i)*ao, c.getY(i)*ao, c.getZ(i)*ao]);
      }
      if (remove) hidden.add(i);
    }
    const original = g.index.array.slice(),
      clipped = [];
    if (hidden.size)
      for (let i = 0; i < original.length; i += 3) {
        if (!hidden.has(original[i]) && !hidden.has(original[i + 1]) && !hidden.has(original[i + 2]))
          clipped.push(original[i], original[i + 1], original[i + 2]);
      }
    groups.push({ g, c, mask, name, original, clipped });
  }
  const hair = new T.MeshLambertMaterial({ color: col(looks.hair[1]) }),
    frame = new T.MeshPhongMaterial({ color: col(0x152338), shininess: 85 });
  const extras = {};
  const add = (mode, x, y, z, w, h, d, m = hair) => {
    const meshPart = mesh(new T.SphereGeometry(1, 12, 9), m, rig.parts.head, false);
    meshPart.scale.set(w, h, d);
    meshPart.position.set(x, y, z);
    (extras[mode] ??= []).push(meshPart);
    return meshPart;
  };
  add('base', 0, 0.085, 0.004, 0.105, 0.065, 0.113);
  add('short', 0.009, 0.111, -0.051, 0.095, 0.052, 0.082).rotation.z = 0.21;
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12;
    add('curly', 0.091 * cos(a), 0.088 + 0.013 * cos(a * 3), 0.098 * sin(a), 0.043, 0.054, 0.047);
  }
  add('curly', 0, 0.133, 0, 0.097, 0.063, 0.1);
  add('bun', 0, 0.15, 0.082, 0.08, 0.08, 0.08);
  add('tail', 0, 0.003, 0.138, 0.059, 0.139, 0.058).rotation.x = -0.37;
  add('tail', 0, 0.063, 0.123, 0.048, 0.045, 0.055);
  for (const x of [-1, 1]) {
    add('glasses', 0.046 * x, 0.004, -0.103, 0.046, 0.032, 0.011, frame);
    add('glasses', 0.088 * x, 0.009, -0.047, 0.005, 0.006, 0.056, frame);
  }
  add('glasses', 0, 0.011, -0.107, 0.023, 0.005, 0.005, frame);
  return { groups, hair, extras };
}
function stylePerson(rig, look, jacket) {
  const style = (rig.style ??= makeStyle(rig));
  const palette = { ...look, jacket };
  for (const k in looks) palette[k] = validPaint(palette[k]) ? col(palette[k]) : null;
  for (const { g, c, mask, name, original, clipped } of style.groups) {
    for (const [i, part, shade, r, v, b] of mask) {
      const tint = palette[part];
      if (tint) c.setXYZ(i, tint.r * shade, tint.g * shade, tint.b * shade);
      else c.setXYZ(i, r, v, b);
    }
    c.needsUpdate = true;
    if (clipped.length) {
      const hide = name === 'head' ? look.cut !== 'cap' : !look.pack;
      // Preserve the GLB index buffer allocation while changing triangle count.
      g.index.array.set(hide ? clipped : original);
      g.index.needsUpdate = true;
      g.setDrawRange(0, hide ? clipped.length : original.length);
    }
  }
  style.hair.color.copy(palette.hair || col(looks.hair[1]));
  for (const [tag, items] of Object.entries(style.extras))
    for (const o of items)
      o.visible = tag === 'glasses' ? look.glasses : tag === 'base' ? look.cut !== 'cap' : tag === look.cut;
}
function applyJacket() {
  stylePerson(player, book.look, book.jacket);
  for (const car of cars) if (car.rider) stylePerson(car.rider, book.look, book.jacket);
}
let closeFitting = null;
function disposeFitting() {
  if (closeFitting) {
    closeFitting();
    closeFitting = null;
  }
}
function openFitting() {
  if (!ready || inCustody()) return;
  if (!paused) openBook('stuff');
  disposeFitting();
  const root = $('sheet');
  root.replaceChildren();
  $('notice').textContent = '';
  const body = ui(root, 'div', '', 'fit-layout');
  const podium = ui(body, 'div', '', 'fit-photo');
  const screen = ui(podium, 'canvas');
  screen.id = 'mirror';
  screen.width = 500;
  screen.height = 612;
  screen.setAttribute('aria-label', 'Käännettävä hahmon esikatselu');
  const ctx = screen.getContext('2d');
  const frame = row(podium);
  const fields = ui(body, 'div', '', 'fit-fields');
  const sample = person(0, true);
  sample.parts.hips.position.y = 0.914;
  sample.parts.rArm.rotation.z = 0.12;
  sample.parts.lArm.rotation.z = -0.12;
  sample.parts.rLeg.rotation.x = -0.12;
  sample.parts.lLeg.rotation.x = 0.12;
  const scene2 = new T.Scene(),
    eye = new T.PerspectiveCamera(33, 500 / 612, 0.05, 12);
  scene2.add(sample.g, new T.HemisphereLight(0xfffaf0, 0xacc7dd, 1.15));
  const lamp = new T.DirectionalLight(0xfff1de, 1.52);
  lamp.position.set(-3, 4, 3);
  scene2.add(lamp);
  const rim = new T.DirectionalLight(0xbdeaff, 0.93);
  rim.position.set(2, 1, -2);
  scene2.add(rim);
  const target = new T.WebGLRenderTarget(500, 612, { encoding: T.sRGBEncoding });
  const pixels = ctx.createImageData(500, 612);
  const rgba = new Uint8Array(pixels.data.buffer);
  let angle = PI + 0.41,
    portrait = false;
  let draft = { ...book.look, jacket: book.jacket };
  const draw = () => {
    stylePerson(sample, draft, draft.jacket);
    sample.g.rotation.y = angle;
    eye.position.set(0, portrait ? 1.63 : 1.14, portrait ? 1.1 : 3.49);
    eye.lookAt(0, portrait ? 1.52 : 0.92, 0);
    const old = renderer.getRenderTarget(),
      color = renderer.getClearColor(new T.Color()),
      alpha = renderer.getClearAlpha();
    try {
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0);
      renderer.render(scene2, eye);
      renderer.readRenderTargetPixels(target, 0, 0, 500, 612, rgba);
      ctx.putImageData(pixels, 0, 0);
    } finally {
      renderer.setRenderTarget(old);
      renderer.setClearColor(color, alpha);
    }
  };
  closeFitting = () => {
    disposeGroup(sample.g);
    target.dispose();
  };
  let drag = null;
  screen.onpointerdown = (e) => {
    drag = e.clientX;
    screen.setPointerCapture(e.pointerId);
  };
  screen.onpointermove = (e) => {
    if (drag !== null) {
      angle += (e.clientX - drag) * 0.016;
      drag = e.clientX;
      draw();
    }
  };
  screen.onlostpointercapture = () => (drag = null);
  btn(frame, '↶', () => {
    angle -= PI / 4;
    draw();
  }).setAttribute('aria-label', 'Käännä vasemmalle');
  const zoom = btn(frame, 'Kasvot', () => {
    portrait = !portrait;
    zoom.textContent = portrait ? 'Koko hahmo' : 'Kasvot';
    draw();
  });
  btn(frame, '↷', () => {
    angle += PI / 4;
    draw();
  }).setAttribute('aria-label', 'Käännä oikealle');
  ui(fields, 'h2', 'Oma hahmo');
  const label = ui(fields, 'input');
  label.id = 'hero-name';
  label.maxLength = 20;
  label.type = 'text';
  label.placeholder = 'Hahmon nimi';
  label.setAttribute('aria-label', 'Hahmon nimi');
  label.value = draft.name;
  label.oninput = () => (draft.name = label.value);
  const cuts = ui(fields, 'div', '', 'fit-options'),
    toggles = row(fields);
  const cutButtons = {};
  for (const [key, title] of Object.entries(haircuts))
    cutButtons[key] = btn(cuts, title, () => {
      draft.cut = key;
      sync();
    });
  const pack = btn(toggles, 'Reppu', () => {
    draft.pack = !draft.pack;
    sync();
  });
  const shades = btn(toggles, 'Aurinkolasit', () => {
    draft.glasses = !draft.glasses;
    sync();
  });
  const inputs = {};
  const swatches = [0x243445, 0xedc375, 0x437465, 0xe05b45, 0x3e81cf, 0x996cbe, 0xf4eee2];
  const tones = [0xfad0b0, 0xe2a77b, 0xbd805d, 0xa76547, 0x804d37, 0x5d392f, 0x38241e];
  for (const [key, [title, def]] of Object.entries(looks)) {
    const line = ui(fields, 'div', '', 'fit-tone');
    const text = ui(line, 'label', title);
    const colors =
      key === 'skin'
        ? tones
        : key === 'hair'
          ? [0x181818, 0x482d25, 0x884527, 0xc45d26, 0xe5bd73, 0xaaaaaa, 0xeae6df]
          : swatches;
    for (const value of colors) {
      const chip = btn(line, '', () => {
        draft[key] = value;
        sync();
      });
      chip.style.background = '#' + value.toString(16).padStart(6, '0');
      chip.setAttribute('aria-label', title + ' ' + value.toString(16));
    }
    const input = (inputs[key] = ui(line, 'input'));
    input.type = 'color';
    input.id = 'look-' + key;
    text.htmlFor = input.id;
    input.oninput = () => {
      draft[key] = parseInt(input.value.slice(1), 16);
      draw();
    };
  }
  function sync() {
    for (const [k, b] of Object.entries(cutButtons)) b.setAttribute('aria-pressed', String(draft.cut === k));
    pack.setAttribute('aria-pressed', String(draft.pack));
    shades.setAttribute('aria-pressed', String(draft.glasses));
    for (const [k, input] of Object.entries(inputs))
      input.value = '#' + (draft[k] ?? looks[k][1]).toString(16).padStart(6, '0');
    draw();
  }
  btn(fields, 'Palauta alkuperäinen', () => {
    draft = cleanLook(null);
    label.value = '';
    sync();
  });
  const actions = row(root);
  btn(actions, 'Peruuta', () => showPage('stuff'));
  btn(
    actions,
    'Tallenna hahmo',
    () => {
      book.look = cleanLook(draft);
      book.jacket = validPaint(draft.jacket) ? draft.jacket : null;
      applyJacket();
      const ok = saveGame();
      resume();
      toast(ok ? 'Hahmo tallennettu' : 'Hahmo muuttui · Tallennus estetty');
    },
    false,
    'positive',
  ).id = 'save-look';
  $('dialog').scrollTop = 0;
  sync();
}
