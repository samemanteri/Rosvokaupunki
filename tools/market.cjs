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
    await app('stores');
    await click('market-visit');
    await until(() => !paused && entrance()?.market);
    await shot('market-door');
    await key('f');
    await until(() => room?.market && roomScene);
    assert.ok(
      await ev(() => !robTarget() && !computerReady() && roomExitNear() && !roomBlocked(player.x, player.y)),
    );
    await key('t');
    assert.ok(await ev(() => !paused));
    await page.keyboard.down('w');
    await until(() => atMarketTill());
    await page.keyboard.up('w');
    await until(() => player.speed < 0.05);
    await shot('market-inside');
    await key('t');
    await until(() => $('market-pay') && paused);
    assert.equal(await page.locator('#market-pay').isDisabled(), true);
    await click('add-apple');
    await click('add-apple');
    await click('less-apple');
    await click('add-juice');
    await click('add-bun');
    assert.equal(await page.locator('#market-pay').textContent(), 'Maksa 15 €');
    await shot('market-cart');
    await click('market-pay');
    assert.ok(
      await ev(
        () =>
          player.money === 135 &&
          snapshot().book.market.bag.apple === 1 &&
          book.market.bag.juice === 1 &&
          book.market.spent === 15,
      ),
    );
    await click('eat-apple');
    assert.ok(await ev(() => book.market.boost.askel === 25 && !book.market.bag.apple));
    await key('Escape');
    await until(() => !paused && book.market.boost.askel < 25);
    await key('k');
    assert.equal(await page.locator('#buy-home').count(), 0);
    await click('grocery');
    await page.setViewportSize({ width: 390, height: 800 });
    await shot('market-small');
    assert.ok(
      await ev(
        () =>
          $('dialog').scrollWidth <= $('dialog').clientWidth + 1 &&
          $('market-pay').getBoundingClientRect().right <= 390,
      ),
    );
    await page.reload();
    await until(() => ready && clock > 0.01);
    assert.ok(
      await ev(
        () => room.market && book.market.bag.bun === 1 && book.market.bag.juice === 1 && player.money === 135,
      ),
    );
    await page.keyboard.down('s');
    await until(() => roomExitNear());
    await page.keyboard.up('s');
    await key('f');
    await until(() => !room);
    await key('k');
    await click('grocery');
    await ev(() => {
      player.money = 1;
      marketPage();
    });
    await click('add-apple');
    assert.ok(await page.locator('#market-pay').isDisabled());
    assert.equal(await ev(() => player.money), 1);
    await ev(() => {
      player.money = 135;
      marketPage();
    });
    for (let i = 0; i < 9; i++) await click('add-apple');
    assert.ok(await page.locator('#add-apple').isDisabled());
    await key('Escape');
    assert.equal(await ev(() => player.money), 135);
    report.lowFunds = report.cart = report.cancel = report.restored = report.small = report.door = true;
    report.cities = [];
    await ev(() => {
      paused = true;
    });
    for (let i = 0; i < 8; i++) {
      const city = await ev((i) => {
        mount(presets[i]);
        const d = level.userData.market;
        if (!d || d.bank || d.atm || d.civic || ownsHome(d.b) || footBlocked(d.x, d.y)) return null;
        interior(d);
        const valid =
          room.market &&
          !roomBlocked(0, -2.1) &&
          !roomBlocked(0, 0) &&
          roomBlocked(0, 1.96) &&
          !robTarget() &&
          roomExitNear();
        leaveRoom(false);
        return valid && world.name;
      }, i);
      assert.ok(city);
      report.cities.push(city);
    }
    assert.ok(
      await ev(() => {
        const d = level.userData.market;
        property.homes.push({ lat: world.lat, lon: world.lon, id: d.b.id, city: world.name, street: d.name });
        mount(world);
        return !doors.find((p) => p.b.id === d.b.id).market && level.userData.market.b.id !== d.b.id;
      }),
    );
    report.homeSafe = true;

    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    report.failure = String(e.stack).slice(0, 600);
    await shot('market-failure');
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'market.json'), JSON.stringify(report, null, 2));
    console.log(report);
    await browser.close();
  }
})();
