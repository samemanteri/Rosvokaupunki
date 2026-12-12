// Offline inspection sheet using the actual game atlas and close-ups of the city.
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const out = path.resolve('qa/latest');
fs.mkdirSync(out, { recursive: true });
async function render() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const errors = [];
    const page = await browser.newPage({ offline: true, viewport: { width: 1280, height: 800 } });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    await page.waitForFunction(() => ready && clock > 0.01, null, { timeout: 24000 });
    const data = await page.evaluate(() => {
      paused = true;
      player.g.visible = false;
      const shop = level.getObjectByName('nayteikkunat').material.map.image;
      const pictures = [];
      for (let i = 0; i < 12; i++) {
        const c = canvas(520, 256);
        for (const j of [i, i + 12])
          c.drawImage(shop, (j % 8) * 256, floor(j / 8) * 256, 256, 256, j === i ? 0 : 264, 0, 256, 256);
        pictures.push(c.canvas.toDataURL());
      }
      const snaps = {};
      function view(name, d, distance, cameraY, targetY, shift = 0, aim = 0) {
        const xy = localPoint(d, shift, distance),
          target = localPoint(d, aim, 0),
          h = height(d.x, d.y);
        camera.position.set(xy[0], h + cameraY, -xy[1]);
        camera.lookAt(V(target[0], h + targetY, -target[1]));
        sky.position.copy(camera.position);
        sun.target.position.set(d.x, h, -d.y);
        sun.position.copy(sun.target.position).add(V(-45, 64, 33));
        paintNear(d.x, d.y);
        renderer.render(scene, camera);
        snaps[name] = renderer.domElement.toDataURL();
      }
      const clear = (q, range) => {
        for (let j = 1; j <= range; j++) if (blocked(...localPoint(q, 0, j), 0.78)) return false;
        return true;
      };
      const open = (q) => cars.every((c) => dist(c, q) > 12) && peds.every((c) => dist(c, q) > 9);
      const stops = level.userData.stops.filter((s) => clear(s, 5) && open(s));
      const s =
        stops.find((d) => nearby(d.x, d.y).every((b) => !b.radius || dist(b, d) > 6 || b.radius !== 0.11)) ||
        stops[0] ||
        level.userData.stops[0];
      view('stop', s, 4.35, 1.56, 1.36, -0.75, 0.29);
      view('bench', s, 3.55, 1.22, 0.91, 0.9, 0.45);
      const door = doors.find((d) => !d.atm && !d.bank && !d.civic && open(d) && clear(d, 3));
      const wall = localPoint(door, 0, -1.35);
      view('portal', { ...door, x: wall[0], y: wall[1] }, 3.27, 1.33, 1.2, -0.42);
      const pole = level.userData.lighting.poles.find(
        (p) => open(p) && !blocked(p.x, p.y - 1, 0.64) && !blocked(p.x, p.y - 2, 0.6),
      );
      view('pole', { ...pole, nx: 0, ny: -1 }, 1.53, 0.81, 0.65, 0.1);
      const labels = level.userData.street.labels;
      const options = labels
        .filter((l) => l.osm && open(l) && clear({ ...l, nx: l.dy, ny: -l.dx }, 12))
        .map((l) => {
          const row = labels.filter(
            (o) => dist(o, l) < 10 && abs(o.dx - l.dx) < 0.1 && abs(o.dy - l.dy) < 0.1,
          );
          const slope = abs(height(l.x + l.dx * 9, l.y + l.dy * 9) - height(l.x - l.dx * 9, l.y - l.dy * 9));
          return {
            ...l,
            nx: l.dy,
            ny: -l.dx,
            score: new Set(row.map((v) => v.kind)).size * 19 + row.length * 4 + slope * 3,
            slope,
          };
        })
        .sort((a, b) => b.score - a.score);
      view('storefront', options[0], 9.5, 1.58, 2.08, -0.6);
      view(
        'hillside',
        options.filter((q) => q.slope > 1 && dist(q, options[0]) > 40)[0],
        10,
        1.73,
        2.1,
        -1.2,
      );
      return { pictures, snaps, groups: detailGroups, stops: level.userData.stops.length };
    });
    assert.deepEqual(errors, []);
    let n = 0;
    const cards = data.groups
      .map(([title, ...items], i) => {
        const image = i < 12 ? data.pictures[i] : data.snaps[['portal', 'pole', 'stop', 'bench'][i - 12]];
        const start = n + 1;
        n += items.length;
        return (
          '<article><img loading="lazy" src="' +
          image +
          '" alt="' +
          title +
          '"><h2>' +
          title +
          '</h2><ol start="' +
          start +
          '">' +
          items.map((t) => '<li>' + t + '</li>').join('') +
          '</ol></article>'
        );
      })
      .join('');
    assert.equal(n, 100);
    assert.equal(new Set(data.groups.flatMap((g) => g.slice(1))).size, 100);
    for (const [name, img] of Object.entries(data.snaps))
      fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(img.split(',')[1], 'base64'));
    const html =
      '<!doctype html><html lang="fi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rosvokaupunki | 100 yksityiskohtaa</title><style>*{box-sizing:border-box}body{background:#101a23;color:#faf8f0;margin:0;font:17px/1.5 system-ui}main{max-width:1160px;margin:auto;padding:30px 20px}header{font-weight:bold;letter-spacing:.15em;color:#83ecc6}h1{font-size:clamp(34px,6vw,67px);line-height:1.04;margin:16px 0}p{color:#c6d6d9;max-width:760px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(445px,100%),1fr));gap:26px;margin-top:30px}h2{font-size:23px;margin:12px 0}article{background:#1b2b36;border-radius:14px;padding:14px 16px}img{border-radius:8px;width:100%;display:block}main>img{max-height:430px;object-fit:cover}ol{columns:2;padding-left:34px;margin:0;font-size:clamp(13px,1.35vw,16px)}li{padding:2px;break-inside:avoid}li::marker{font-weight:bold;color:#ffce75}a{color:#83ecc6}footer{margin-top:24px}@media(max-width:500px){ol{columns:1}}</style><main><header>ROSVOKAUPUNKI &nbsp; / &nbsp; KATUTASO</header><h1>100 yksityiskohtaa</h1><p>Kahdentoista liiketyypin näyteikkunat on kuvattu suoraan pelin tekstuureista. Lopussa näet neljä lähikuvaa Helsingin pelimaailmasta. Pysäkkien reitit ja ajat ovat kuvitteellisia.</p><img src="' +
      data.snaps.hillside +
      '" alt="Liikkeitä Helsingin katukuvassa"><section>' +
      cards +
      '</section><footer>Liikkeiden nimet ja karttatiedot © <a href="https://www.openstreetmap.org/copyright">OpenStreetMapin tekijät</a>. Korkeusmalli © Mapzen Terrain Tiles. Pelin sijoittelu on suuntaa antava.</footer></main></html>';
    fs.writeFileSync(path.join(out, 'details.html'), html);
    const report = {
      at: new Date().toISOString(),
      ok: true,
      errors,
      items: n,
      groups: data.groups.length,
      stops: data.stops,
    };
    fs.writeFileSync(path.join(out, 'details.json'), JSON.stringify(report, null, 2));
    console.log(report);
  } finally {
    await browser.close();
  }
}
render().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
