// Visit the public venues from the map. Use the existing patrol and pursuit timer
// for capture. Only proximity and wanted levels use test fixtures.
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const out = path.resolve('qa/latest'),
  result = { started: new Date().toISOString(), errors: [], ok: false };
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1140, height: 768 } });
  page.setDefaultTimeout(17500);
  const ev = (fn, v) => page.evaluate(fn, v),
    key = (k) => page.keyboard.press(k),
    until = (fn) => page.waitForFunction(fn);
  const button = (name) => page.getByRole('button', { name, exact: true }).click();
  const shot = (name) => page.screenshot({ path: path.join(out, name + '.png') });
  page.on('pageerror', (e) => {
    if (result.errors.length < 4) result.errors.push(e.message);
  });
  await page.route('**/*', (r) =>
    r.request().url() === 'https://game.test/' ? r.fulfill({ path: path.resolve('index.html') }) : r.abort(),
  );
  async function enter(site) {
    const label = await ev((s) => publicSites[s].name, site);
    await key('n');
    await button(label);
    if (site === 'pool') await shot('services');
    await button('Mene ovelle');
    await page.waitForFunction((s) => !paused && entrance()?.civic === s, site);
    await key('f');
    await page.waitForFunction((s) => room?.civic === s, site);
    assert.ok(await ev(() => !robTarget() && !ownsHome(room.b)));
    await shot(site);
    console.log(site, 'OK');
  }
  const leave = async () => {
    await key('f');
    await until(() => !room);
  };
  function catchPlayer(stars) {
    wanted(stars);
    const cop = peds.find((p) => p.type === 'cop');
    if (!cop) throw Error('Missing patrol');
    cop.x = player.x + 0.45;
    cop.y = player.y;
    for (let i = 0; i < 130 && player.wanted; i++) updateWanted(1 / 90);
    return { stars: player.wanted, time: book.jailTime, locked: !!inCustody(), cash: player.money };
  }
  try {
    await page.goto('https://game.test/');
    await until(() => ready && clock > 0.01);
    await enter('pool');
    await page.keyboard.down('w');
    await until(() => player.y > -0.26);
    await page.keyboard.up('w');
    await until(() => poolDepth(player.x, player.y) > 1.1);
    await shot('swimming');
    assert.ok(await ev(() => player.parts.head.getWorldPosition(V()).y > 0.1 && player.g.position.y < -0.9));
    await page.keyboard.down('s');
    await until(() => player.y < -2.18);
    await page.keyboard.up('s');
    await leave();
    result.swim = true;
    await enter('school');
    await key('1');
    assert.equal(await ev(() => book.lessons), 0);
    await key('2');
    assert.equal(await ev(() => book.lessons), 1);
    await key('k');
    assert.equal(await page.locator('#buy-home').count(), 0);
    await key('k');
    await leave();
    result.lesson = true;
    await enter('station');
    await leave();
    await enter('prison');
    assert.equal(await ev(() => book.jailTime), 0);
    await leave();
    result.visitor = true;
    result.three = await ev(catchPlayer, 3);
    assert.deepEqual(result.three, { stars: 0, time: 0, locked: false, cash: 105 });
    result.four = await ev(catchPlayer, 4);
    assert.deepEqual(result.four, { stars: 0, time: 20, locked: true, cash: 74 });
    for (const k of ['f', 'm', 'k', 'j']) await key(k);
    assert.ok(await ev(() => inCustody() && !paused));
    await key('Escape');
    const left = await ev(() => book.jailTime);
    await page.locator('#home').click();
    assert.ok(await ev((t) => paused && inCustody() && book.jailTime === t, left));
    await key('Escape');
    await shot('cell');
    await page.reload();
    await until(() => ready && clock > 0.01);
    assert.ok(
      await ev(
        (t) =>
          inCustody() &&
          book.jailTime <= t + 0.001 &&
          book.jailTime > 0 &&
          book.sentences === 1 &&
          player.money === 74 &&
          book.lessons === 1,
        left,
      ),
    );
    result.saved = true;
    const serve = () => {
      for (let i = 0; i < 2800 && inCustody(); i++) step(1 / 90);
      return !room && !footBlocked(player.x, player.y) && player.wanted === 0 && book.jailTime === 0;
    };
    assert.ok(await ev(serve));
    await shot('release');
    result.five = await ev(catchPlayer, 5);
    assert.deepEqual(result.five, { stars: 0, time: 30, locked: true, cash: 52 });
    assert.ok(await ev(serve));
    result.released = true;
    await enter('station');
    await ev(() => wanted(4));
    await key('t');
    await until(() => inCustody());
    assert.equal(await ev(() => book.sentences), 3);
    assert.ok(await ev(serve));
    result.surrender = true;
    assert.deepEqual(result.errors, []);
    result.ok = true;
  } catch (e) {
    await shot('civic-error').catch(() => {});
    result.state = await ev(() => ({
      notice: $('toast').textContent,
      room: room?.civic,
      cash: player.money,
      paused,
      ready,
      where: pageName,
    })).catch(() => null);
    throw e;
  } finally {
    await browser.close();
  }
})()
  .catch((e) => {
    result.failure = e.stack;
    process.exitCode = 1;
  })
  .finally(() => {
    fs.writeFileSync(path.join(out, 'civic.json'), JSON.stringify(result, null, 2));
    console.log(result);
  });
