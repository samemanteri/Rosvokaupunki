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

    await key('u');
    const original = await ev(() => [player.x, player.y, world.name, cam.yaw, player.money]);
    const menu = async () => {
      await click('sight-open');
      await until(() => $('sight-menu').open);
    };
    const visit = async (id) => {
      await click('visit-' + id);
      await until(() => tour.site && !paused && finder.open);
    };
    await key('m');
    await click('sight-go');
    await until(
      () =>
        $('sight-menu').open &&
        Array.from($('sight-list').querySelectorAll('img')).every((img) => img.naturalWidth > 0),
    );
    await shot('landmarks');
    await visit('fuji');
    await shot('sight-fuji');
    await key('p');
    report.photo = await ev(async () => {
      await photoAlbum.writes;
      const [pic] = await photoRequest('thumbnails');
      return [pic.city, (await photoRequest('pictures', pic.id)).size];
    });
    assert.equal(report.photo[0], 'Fuji');
    assert.ok(report.photo[1] > 8000);
    assert.ok(await ev(() => !book.work && tour.progress === 0 && player.money === 150));
    await click('lens-job');
    await until(() => streamJob() && tour.progress > 0);
    await page.mouse.move(415, 440);
    await page.mouse.down();
    await page.mouse.move(770, 430);
    await page.mouse.up();
    await until(() => tour.progress === 0 && !inSight());
    await ev(() => {
      for (let i = 0; i < 42; i++) advanceStream(0.1);
    });
    assert.ok(await ev(() => book.work.sights.length === 0));
    report.offscreen = true;
    await key('c');
    await until(() => tour.progress > 0.1 && inSight());
    await menu();
    const held = await ev(() => book.work.onAir);
    await ev(() => {
      for (let i = 0; i < 36; i++) advanceStream(0.1);
    });
    assert.equal(await ev(() => book.work.onAir), held);
    assert.ok(await ev(() => !tour.progress && !book.work.sights.length));
    report.pause = true;
    await key('Escape');
    await until(() => !paused && tour.site?.id === 'fuji');
    await until(() => book.work.sights.includes('fuji'));
    assert.ok(await ev(() => book.work.onAir >= 3 && player.money === 150 && sightPay(book.work) === 120));
    await shot('sight-live');
    await menu();
    await visit('fuji');
    await ev(() => {
      for (let i = 0; i < 42; i++) advanceStream(0.1);
    });
    assert.deepEqual(await ev(() => book.work.sights), ['fuji']);
    report.once = true;
    await menu();
    await click('sight-home');
    await until(() => finder.open && !tour.site);
    assert.deepEqual(await ev(() => [player.x, player.y, world.name, cam.yaw, player.money]), original);
    await key('g');
    await ev(() => saveGame());
    await page.reload();
    await until(() => ready && clock > 0.01);
    assert.deepEqual(await ev(() => book.work.sights), ['fuji']);
    report.restored = true;
    await key('g');
    await key('n');
    await visit('paris');
    await page.setViewportSize({ width: 390, height: 800 });
    await until(() => innerWidth === 390 && inSight());
    await shot('sight-small');
    await menu();
    await shot('landmarks-small');
    await key('Escape');
    await page.setViewportSize({ width: 1140, height: 840 });
    const ids = await ev(() => sights.map((s) => s.id));
    assert.equal(ids.length, 8);
    report.sites = {};
    for (const id of ids.slice(1)) {
      if (id !== 'paris') {
        await menu();
        await visit(id);
      }
      report.sites[id] = await ev(() => {
        const w = book.work;
        positionSight();
        if (!inSight()) throw Error(tour.site.id);
        for (let i = 0; i < 36; i++) advanceStream(0.1);
        sightStatus();
        finderHud();
        return [w.sights.slice(), sightPay(w), renderer.info.memory.geometries];
      });
      assert.deepEqual(report.sites[id][0], ids.slice(0, ids.indexOf(id) + 1));
    }
    assert.ok(
      await ev(
        () => book.work.onAir >= 30 && player.money === 150 && $('live-pay').textContent === 'Palkka 1210 €',
      ),
    );
    await menu();
    await shot('sight-all');
    await click('sight-close');
    await click('live-end');
    await until(() => !tour.site && !finder.open && !book.work);
    report.paid = await ev(() => [player.money, book.wages, book.streams, book.done]);
    assert.deepEqual(report.paid, [1360, 1210, 1, 1]);
    assert.ok(await ev(() => !tour.scene && !paused && camera.zoom === 1));
    await key('g');
    await click('lens-job');
    await menu();
    await visit('stones');
    await ev(() => {
      for (let i = 0; i < 36; i++) advanceStream(0.1);
    });
    assert.deepEqual(await ev(() => book.work.sights), ['stones']);
    page.once('dialog', (d) => d.accept());
    await click('live-end');
    assert.ok(await ev(() => !book.work && player.money === 1360 && !tour.scene));
    report.earlyStop = true;
    await key('g');
    await click('lens-job');
    await menu();
    await visit('moai');
    await ev(() => {
      for (let i = 0; i < 36; i++) advanceStream(0.1);
      book.work.onAir = 3599.96;
      finder.anchor = null;
      advanceStream(0.1);
    });
    assert.ok(await ev(() => !book.work && player.money === 1895 && !finder.open && !tour.site));
    report.hourLimit = true;
    report.legacy = await ev(() => [
      validSights(null),
      validSights(['fuji', 'fuji', 'x', null]),
      validSights('paris'),
    ]);
    assert.deepEqual(report.legacy, [[], ['fuji'], []]);

    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    report.failure = String(e.stack).slice(0, 600);
    await shot('landmarks-failure');
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'landmarks.json'), JSON.stringify(report, null, 2));
    console.log(report);
    await browser.close();
  }
})();
