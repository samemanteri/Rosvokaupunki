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
    await click('phone-more');
    report.apps = await ev(() => [...document.querySelectorAll('.ph-icon')].map((e) => e.textContent));
    assert.equal(report.apps.length, 14);
    await shot('more-apps');
    await page.setViewportSize({ width: 390, height: 800 });
    await shot('more-small');
    assert.ok(
      await ev(
        () =>
          $('dialog').scrollWidth <= $('dialog').clientWidth + 1 &&
          $('app-xo').getBoundingClientRect().right <= 390,
      ),
    );
    await app('weather');
    await click('weather-rain');
    assert.ok(await ev(() => weatherNow() === 'rain'));
    await home();
    await app('clock');
    await click('time-17');
    await click('time-freeze');
    assert.ok(await ev(() => book.prefs.hour === 17.75 && book.prefs.freeze));
    await home();
    await app('timer');
    await click('timer-toggle');
    await until(() => timerAppState.start !== null && performance.now() - timerAppState.start > 120);
    await click('timer-lap');
    await click('timer-toggle');
    assert.ok(await ev(() => timerAppState.laps[0] > 100));
    await home();
    assert.ok(await ev(() => !phoneTicker));
    await app('compass');
    await click('compass-pin');
    await click('compass-pin');
    assert.equal(await ev(() => book.favorites.length), 1);
    await home();
    await app('passport');
    assert.equal(await page.locator('.ph-extra .app-action').count(), 8);
    await home();
    await app('goal');
    await click('goal-bike');
    assert.equal(await ev(() => book.apps.goal), 420);
    await home();
    await app('todo');
    await page.locator('#todo-field').fill('Löydä <b>Liisa</b>');
    await key('Enter');
    await click('todo-0');
    assert.equal(await page.locator('#todo-0 b').count(), 0);
    await home();
    await app('walk');
    await click('walk-3');
    assert.equal(await ev(() => book.apps.km), 3);
    await home();
    await app('trip');
    await click('trip-reset');
    assert.ok(await ev(() => book.apps.trip[0] === book.car));
    await home();
    await app('outfit');
    await click('outfit-1');
    assert.ok(await ev(() => book.apps.outfits[1].look.cut === book.look.cut));
    await home();
    await app('dice');
    await click('dice-3');
    assert.equal(await page.locator('.app-dice').evaluate((e) => e.textContent.split(' ').length), 3);
    await home();
    await app('xo');
    const tiles = page.locator('.xo-grid button:enabled');
    await tiles.first().click();
    assert.equal(await tiles.count(), 7);
    await shot('xo');
    for (let i = 0; i < 5 && (await tiles.count()); i++) await tiles.first().click();
    assert.equal(await tiles.count(), 0);
    await click('xo-again');
    assert.equal(await tiles.count(), 9);
    await home();
    await app('people');
    await click('dm-11');
    await until(() => $('tube-input') && tubeTalk.selected === 11);
    await click('to-phone');
    await click('phone-more');
    await app('stores');
    const count = await page.locator('#store-query+div .app-action').count();
    assert.ok(count > 0);
    await page.locator('#store-query').fill('not-in-the-city');
    assert.equal(await page.locator('#store-query+div .app-action').count(), 0);
    await page.locator('#store-query').fill('');
    await shot('store-list');
    await page.locator('#store-query+div .app-action').first().click();
    await until(() => !paused && guide?.kind === 'pin');
    await page.reload();
    await until(() => ready && clock > 0.01);
    assert.ok(
      await ev(
        () =>
          book.apps.tasks[0].done &&
          book.apps.goal === 420 &&
          book.apps.km === 3 &&
          book.apps.outfits[1].look.cut === book.look.cut &&
          weatherNow() === 'rain',
      ),
    );
    await key('u');
    await click('phone-more');
    await app('outfit');
    await click('wear-1');
    await until(() => !paused);
    report.routes = report.restored = report.outfit = report.contacts = report.small = report.games = true;

    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    report.failure = String(e.stack).slice(0, 600);
    await shot('apps-failure');
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'apps.json'), JSON.stringify(report, null, 2));
    console.log(report);
    await browser.close();
  }
})();
