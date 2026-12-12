const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const out = path.resolve('qa/latest'),
  report = { started: new Date().toISOString(), errors: [], ok: false };
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ offline: true, viewport: { width: 1140, height: 840 } });
  page.setDefaultTimeout(20000);
  page.on('pageerror', (e) => report.errors.push(e.message));
  const ev = (fn, v) => page.evaluate(fn, v),
    until = (fn) => page.waitForFunction(fn),
    key = (k) => page.keyboard.press(k);
  const shot = (name) => page.screenshot({ path: path.join(out, name + '.png') });
  const click = (id) => page.locator('#' + id).click(),
    app = (id) => click('app-' + id),
    home = () => click('phone-home');
  try {
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    await until(() => ready && clock > 0.01);
    await key('u');
    await app('services');
    await click('park-menu');
    await shot('park-list');
    await click('park-visit-0');
    await until(() => !paused && dist(player, level.userData.parks[0]) < 0.1);
    await shot('park-path');
    await key('g');
    await ev(() => {
      finder.pitch = 0.218;
    });
    await shot('park-stones');
    await key('g');
    await page.reload();
    await until(() => ready && clock > 0.01);
    report.restored = await ev(() => dist(player, level.userData.parks[0]) < 0.1);
    assert.ok(report.restored);
    await key('u');
    await app('services');
    await click('park-menu');
    await click('park-route-1');
    report.route = await ev(
      () => !paused && guide?.kind === 'pin' && dist(guide.target, level.userData.parks[1]) < 0.015,
    );
    assert.ok(report.route);
    for (const [id, name] of [
      [2, 'meadow'],
      [3, 'trees'],
      [7, 'swings'],
      [9, 'art'],
    ]) {
      await key('u');
      await app('services');
      await click('park-menu');
      await click('park-visit-' + id);
      await key('g');
      await ev(() => {
        finder.pitch = 0.149;
      });
      await shot('park-' + name);
      await key('g');
    }
    const cards = await ev(() => {
      paused = true;
      const tmp = new T.Scene();
      tmp.background = col(0xd6e5de);
      const hemi = new T.HemisphereLight(0xfffbeb, 0xe8c5a1, 1.14),
        sunlight = new T.DirectionalLight(0xffeddb, 1.3);
      sunlight.position.set(-4, 7, 3);
      tmp.add(hemi, sunlight);
      const preview = new T.OrthographicCamera(-1.25, 1.25, 1, -1, 0.1, 80);
      const mat = new T.MeshLambertMaterial({ vertexColors: true });
      const blob = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: col(0x99b3a5) }));
      blob.rotation.x = -PI / 2;
      tmp.add(blob);
      const tile = canvas(320, 256),
        contact = canvas(1200, 1100);
      renderer.setSize(320, 256, false);
      contact.fillStyle = '#fffbec';
      contact.fillRect(0, 0, 1200, 1100);
      const seen = new Set(),
        images = [];
      for (let id = 0; id < 100; id++) {
        const item = parkModel(id),
          g = item.geometry;
        const data = g.attributes.position.array;
        if (!data.length || !data.every(Number.isFinite) || !g.attributes.color.array.every(Number.isFinite))
          throw Error('geometry ' + id);
        let hash = 0;
        for (const x of data) hash = Math.imul(hash ^ Math.round(x * 10000), 16777619) >>> 0;
        if (seen.has(hash)) throw Error('geometry repeated ' + id);
        seen.add(hash);
        const o = new T.Mesh(g, mat);
        tmp.add(o);
        const w = g.boundingBox.getSize(V()),
          mid = g.boundingBox.getCenter(V());
        blob.scale.set(w.x * 0.52, w.z * 0.54, 1);
        blob.position.set(mid.x, g.boundingBox.min.y - 0.002, mid.z);
        preview.zoom = 1.55 / max(w.y + 0.31 * w.z, 0.85 * w.x + 0.32 * w.z, w.z * 0.97);
        preview.position.copy(mid).add(V(3, 4, 8));
        preview.lookAt(mid);
        preview.updateProjectionMatrix();
        renderer.render(tmp, preview);
        tile.drawImage(renderer.domElement, 0, 0, 320, 256);
        const x = (id % 10) * 120,
          y = floor(id / 10) * 110;
        contact.drawImage(tile.canvas, x, y, 120, 96);
        contact.font = 'bold 11px Segoe UI';
        contact.fillStyle = '#153940';
        contact.fillText(item.name, x + 3, y + 107, 116);
        images.push({
          id,
          title: item.name,
          theme: gardenThemes[floor(id / 10)][0],
          image: tile.canvas.toDataURL('image/webp', 0.89),
        });
        tmp.remove(o);
      }
      mat.dispose();
      blob.geometry.dispose();
      blob.material.dispose();
      resize();
      paused = false;
      return { images, overview: contact.canvas.toDataURL() };
    });
    assert.equal(new Set(cards.images.map((o) => o.image)).size, 100);
    assert.equal(new Set(cards.images.map((o) => o.title)).size, 100);
    fs.writeFileSync(
      path.join(out, 'park-overview.png'),
      Buffer.from(cards.overview.split(',')[1], 'base64'),
    );
    report.models = cards.images.length;
    let markup =
      '<!doctype html><html lang="fi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rosvokaupunki | Puistot</title><style>body{margin:0 auto;padding:32px 5%;max-width:1180px;background:#10232b;color:#f5f4e5;font:16px/1.5 system-ui}header{color:#8ce5b5;font-size:13px;font-weight:bold;letter-spacing:.14em}h1{font-size:clamp(34px,6vw,66px);line-height:1.04;margin:16px 0}main{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}h2{grid-column:1/-1;color:#93edbe;margin:24px 0 0}figure{margin:0;background:#203944;border-radius:12px;overflow:hidden}img{width:100%;display:block}figcaption{padding:10px;font-weight:600;overflow-wrap:anywhere}span{font-size:12px;color:#ffcb77;margin-right:8px}p{color:#d1e4dc}nav{display:flex;flex-wrap:wrap;gap:8px}a{padding:6px 12px;color:#c5f9dc;border:1px solid #66958d;border-radius:20px;text-decoration:none}a:hover{background:#225444}@media(max-width:890px){main{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:540px){main{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}figcaption{font-size:14px}}</style><header>ROSVOKAUPUNKI　/　PUISTO-OPAS</header><h1>100 uutta yksityiskohtaa</h1><p>Avaa pelissä U → Palvelut → Selaa puistoja. Valitse Käy puistossa tai Opasta. Kuvissa näkyvät pelin 3D-mallit. Mittakaava vaihtelee kuvasta toiseen.</p><nav>';
    markup +=
      cards.images
        .filter((i) => i.id % 10 === 0)
        .map((i) => '<a href="#p' + i.id + '">' + i.theme + '</a>')
        .join('') + '</nav><main>';
    for (const o of cards.images) {
      if (o.id % 10 === 0) markup += '<h2 id="p' + o.id + '">' + o.theme + '</h2>';
      markup +=
        '<figure><img alt="' +
        o.title +
        '" width="320" style="height:auto" src="' +
        o.image +
        '"><figcaption><span>' +
        String(o.id + 1).padStart(2, '0') +
        '</span>' +
        o.title +
        '</figcaption></figure>';
    }
    fs.writeFileSync(path.join(out, 'parks.html'), markup + '</main></html>');
    report.cities = [];
    for (let i = 0; i < 8; i++) {
      const city = await ev((i) => {
        if (i) mount(presets[i]);
        paused = true;
        const parks = level.userData.parks,
          items = level.userData.parkItems,
          issues = [];
        for (const p of parks) {
          if (footBlocked(p.x, p.y)) issues.push('blocked entry ' + p.theme);
          if (p.list.some((x) => x.o.parent !== level || x.o.geometry !== parkModel(x.id).geometry))
            issues.push('mesh ' + p.theme);
        }
        for (const p of items) {
          if (p.r && !blocked(p.x, p.y, 0.1)) issues.push('collision ' + p.id);
          if (abs(p.o.position.y - height(p.x, p.y)) > 0.001) issues.push('height ' + p.id);
          if (level.userData.lots.some((q) => dist(p, q) < 14)) issues.push('lot ' + p.id);
          if (world.water.some((g) => inside(g, p.x, p.y))) issues.push('water ' + p.id);
          if (roads.some((r) => segment(p.x, p.y, r.a, r.b) < r.w / 2 + 2.55)) issues.push('road ' + p.id);
        }
        return {
          city: world.name,
          parks: parks.length,
          models: new Set(parks.flatMap((p) => p.list.map((a) => a.id))).size,
          total: items.length,
          issues,
        };
      }, i);
      report.cities.push(city);
      console.log(city);
    }
    assert.ok(report.cities.every((c) => c.parks === 10 && c.models === 100 && !c.issues.length));
    await page.goto(pathToFileURL(path.resolve(out, 'parks.html')).href);
    assert.equal(await ev(() => [...document.images].filter((o) => o.naturalWidth === 320).length), 100);
    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    report.failure = String(e.stack).slice(0, 600);
    await shot('parks-failure');
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'parks.json'), JSON.stringify(report, null, 2));
    console.log(report);
    await browser.close();
  }
})();
