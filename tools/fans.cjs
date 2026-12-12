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

    await app('tube');
    await click('tube-fans');
    assert.equal(await page.locator('.fan-grid article').count(), 12);
    assert.equal(await page.locator('.fan-grid button:enabled').count(), 2);
    await shot('fans');
    await page.setViewportSize({ width: 390, height: 800 });
    await shot('fans-small');
    await page.setViewportSize({ width: 1140, height: 840 });
    await click('fan-0');
    await until(() => !paused && nearFan()?.fan === 0 && !$('speech').hidden);
    assert.ok(await ev(() => getActions().includes('Fanikuva')));
    await shot('fan-visit');
    const before = await ev(() => [player.x, player.y, player.heading, peds.length]);
    await key('4');
    assert.ok(await ev(() => book.gifts === 15 && player.money === 165 && snapshot().money === 165));
    await shot('fan-gift');
    await key('4');
    assert.ok(await ev(() => book.gifts === 15 && player.money === 165));
    await key('5');
    report.picture = await ev(async () => {
      await photoAlbum.writes;
      const [m] = await photoRequest('thumbnails');
      return [m.fan, m.city, m.width, (await photoRequest('pictures', m.id)).size];
    });
    assert.equal(report.picture[0], 'Sini');
    assert.ok(report.picture[3] > 8000);
    assert.deepEqual(await ev(() => [player.x, player.y, player.heading, peds.length]), before);
    await key('u');
    await app('gallery');
    await click('photo-fans');
    await page.locator('#photo-grid button').first().click();
    await until(() => $('photo-large')?.naturalWidth > 0);
    await shot('fan-photo');
    await click('post-open');
    await click('tube-publish');
    await until(() => $('tube-posts') && $('photo-grid')?.textContent.includes('Sini'));
    await shot('fan-post');
    await page.reload();
    await until(() => ready && clock > 0.01);
    assert.ok(await ev(() => player.money === 165 && book.gifts === 15 && book.fanPhotos === 1));
    await key('u');
    await app('tube');
    await click('tube-fans');
    await click('fan-album');
    await until(() => $('photo-grid')?.textContent.includes('Sini'));
    report.share = await ev(async () => {
      const [m] = await photoRequest('thumbnails');
      return [m.fan, m.post.caption, m.post.comments[0].who];
    });
    assert.equal(report.share[2], 0);
    await click('album-toggle');
    await click('tube-fans');
    await click('fan-0');
    await key('4');
    assert.ok(await ev(() => player.money === 165 && book.gifts === 15));
    report.repeatBlocked = true;
    await key('u');
    await app('tube');
    await click('tube-fans');
    await click('fan-0');
    assert.equal(await ev(() => peds.filter((p) => p.fan === 0).length), 1);
    await ev(() => {
      const guest = nearFan();
      guest.x += 20;
      guest.y += 20;
      cooldowns.gift = 0;
      const p = peds.find((v) => v.type === 'ped' && v.fan === undefined);
      p.x = player.x + 0.74;
      p.y = player.y;
      p.chatUntil = clock + 10;
      fanSays(p, 'Moi!');
    });
    await key('4');
    report.street = await ev(() => [book.gifts, player.money, player.wanted]);
    assert.ok(report.street[0] > 15 && report.street[1] === 150 + report.street[0] && report.street[2] === 0);
    await key('g');
    await click('lens-job');
    await ev(() => {
      finder.anchor = null;
      advanceStream(15);
      finderHud();
    });
    assert.ok(
      await ev(
        () =>
          streamTips(book.work) === 10 &&
          $('live-history').textContent.includes('Tippi +10 €') &&
          player.money === 150 + book.gifts,
      ),
    );
    await shot('fan-tip');
    await key('g');
    await ev(() => saveGame());
    await page.reload();
    await until(() => ready && clock > 0.01);
    assert.ok(await ev(() => book.work.tipCount === 1 && streamTips(book.work) === 10));
    await key('g');
    await ev(() => {
      finder.anchor = null;
      advanceStream(16);
      finderHud();
    });
    await click('live-end');
    assert.ok(
      await ev(
        () => book.tips === 10 && book.wages === 250 && player.money === 400 + book.gifts && fanCount() === 4,
      ),
    );
    report.tips = true;
    await key('u');
    await app('tube');
    await click('tube-fans');
    assert.equal(await page.locator('.fan-grid button:enabled').count(), 4);
    await click('fan-3');
    await until(() => nearFan()?.fan === 3);
    await page.setViewportSize({ width: 390, height: 800 });
    await until(() => innerWidth === 390 && camera.aspect < 0.5);
    await key('5');
    await ev(() => photoAlbum.writes);
    await key('u');
    await app('gallery');
    await page.locator('#photo-grid button').first().click();
    await until(() => $('photo-large')?.naturalWidth === 390);
    await shot('fan-photo-small');
    report.unlocked = await ev(() => [fanCount(), book.fanPhotos, book.streams, book.tips, book.gifts]);
    assert.equal(report.unlocked[1], 2);

    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    report.failure = String(e.stack).slice(0, 600);
    await shot('fans-failure');
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'fans.json'), JSON.stringify(report, null, 2));
    console.log(report);
    await browser.close();
  }
})();
