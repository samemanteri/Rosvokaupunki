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
    await app('music');
    assert.equal(await page.locator('.radio-item').count(), 26);
    const choose = (id, s) => page.locator('#radio-' + id).selectOption(String(s));
    await click('radio-play');
    await until(() => radio.audio.currentTime > 0.13 && !radio.audio.paused);
    await shot('music');
    await click('radio-like');
    await click('radio-shuffle');
    await page.locator('#radio-volume').fill('13');
    assert.ok(await ev(() => radio.likes.has(1) && radio.shuffle && radio.audio.volume === 0.13));
    await click('radio-shuffle');
    await key('Escape');
    await until(() => !paused);
    await key('9');
    await until(() => radio.loaded === 2 && radio.audio.currentTime > 0);
    await key('8');
    await until(() => radio.loaded === 1 && radio.audio.currentTime > 0);
    await key('0');
    await until(() => radio.audio.paused);
    await key('0');
    await until(() => !radio.audio.paused);
    await page.setViewportSize({ width: 390, height: 800 });
    await key('u');
    await app('music');
    await shot('music-small');
    assert.ok(
      await ev(
        () =>
          $('dialog').scrollWidth <= $('dialog').clientWidth + 1 &&
          $('radio-next').getBoundingClientRect().right <= 390,
      ),
    );
    await choose('filter', 'liked');
    assert.equal(await page.locator('.radio-item').count(), 1);
    await choose('filter', 'voice');
    assert.equal(await page.locator('.radio-item').count(), 26);
    await choose('filter', 'inst');
    assert.equal(await page.locator('.radio-item').count(), 24);
    await choose('filter', 'local');
    assert.equal(await page.locator('.radio-item').count(), 26);
    await choose('filter', 'all');
    await choose('station', 1);
    assert.equal(await page.locator('.radio-item').count(), 5);
    if(await ev(()=>radio.audio.paused)) await click('radio-play');
    await until(()=>!radio.audio.paused);
    await page.locator('[data-track="4"]').click();
    assert.ok(
      await ev(
        () =>
          radio.preview === 4 &&
          !radio.audio.paused &&
          $('radio-link').href.endsWith(radioSongs[3].id) &&
          $('radio-note').textContent.includes('Sunossa'),
      ),
    );
    const file = page.waitForEvent('filechooser');
    await click('radio-import');
    await (await file).setFiles(path.resolve('music/track-01.mp3'));
    await until(() => radio.imported.has(4) && $('radio-note').textContent.includes('Tuotu'));
    await click('radio-play');
    await until(
      () => radio.loaded === 4 && radio.audio.currentTime > 0.1 && radio.audio.src.startsWith('blob:'),
    );
    await page.reload();
    await until(() => ready && clock > 0.01);
    await key('u');
    await app('music');
    await until(() => radio.imported.has(4));
    assert.ok(
      await ev(() => radio.track === 4 && radio.audio.paused && radio.likes.has(1) && radio.volume === 0.13),
    );
    await click('radio-play');
    await until(() => radio.audio.currentTime > 0);
    await ev(() => (radio.audio.currentTime = radio.audio.duration - 0.2));
    await until(() => radio.loaded === 6 && radio.audio.currentTime > 0);
    await click('radio-play');
    report.import =
      report.shortcuts =
      report.filters =
      report.reloaded =
      report.sequence =
      report.small =
        true;
    report.stations = await ev(() =>
      radioStations.map((s, i) => [
        s[0],
        radioSongs.filter((t) => t.bundled && floor((t.n - 1) / 5) === i).length,
      ]),
    );
    assert.ok(report.stations.length === 10 && report.stations.every((x) => x[1] >= 2));
    report.files = await ev(async () => {
      const items = [];
      for (const s of radioSongs.filter((s) => s.bundled)) {
        const src = 'music/track-' + String(s.n).padStart(2, '0') + '.mp3';
        const a = new Audio();
        a.preload = 'auto';
        await new Promise((ok, fail) => {
          const timer = setTimeout(() => fail(Error(src)), 10000);
          a.oncanplay = () => {
            clearTimeout(timer);
            ok();
          };
          a.onerror = () => {
            clearTimeout(timer);
            fail(Error(src));
          };
          a.src = src;
        });
        items.push([s.n, Math.round(a.duration), s.vocals]);
        a.removeAttribute('src');
        a.load();
      }
      return items;
    });
    assert.equal(report.files.length, 26);
    assert.ok(report.files.every((x) => x[1] > 100) && report.files.filter((x) => x[2]).length === 13);
    report.unique = new Set(
      fs
        .readdirSync('music')
        .filter((x) => x.endsWith('.mp3'))
        .map((f) =>
          require('node:crypto')
            .createHash('sha256')
            .update(fs.readFileSync('music/' + f))
            .digest('hex'),
        ),
    ).size;
    assert.equal(report.unique, 26);
    await page.goto(pathToFileURL(path.resolve('Radio.html')).href);
    assert.equal(await page.locator('article').count(), 50);
    assert.equal(await page.locator('button[data-file]').count(), 26);
    assert.equal(await page.locator('a').evaluateAll((a) => new Set(a.map((t) => t.href)).size), 100);
    await page.locator('#type').selectOption('online');
    assert.equal(await page.locator('article:visible').count(), 24);
    await page.locator('#type').selectOption('');
    await page.locator('#q').fill('Heinolan');
    assert.equal(await page.locator('article:visible').count(), 1);
    await page.locator('article:visible button').click();
    await until(() => document.getElementById('song').currentTime > 0.08);
    report.catalogue = true;

    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    report.failure = String(e.stack).slice(0, 600);
    await shot('radio-failure');
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'radio.json'), JSON.stringify(report, null, 2));
    console.log(report);
    await browser.close();
  }
})();
