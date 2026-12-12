const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const out = path.resolve('qa/latest'),
  result = { started: new Date().toISOString(), errors: [], ok: false };
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1180, height: 840 } });
  page.setDefaultTimeout(15500);
  const ev = (fn, v) => page.evaluate(fn, v),
    key = (k) => page.keyboard.press(k),
    until = (fn) => page.waitForFunction(fn);
  const button = (name) => page.getByRole('button', { name, exact: true }).click();
  const shot = (name) => page.screenshot({ path: path.join(out, name + '.png') });
  page.on('pageerror', (e) => {
    if (result.errors.length < 4) result.errors.push(e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') result.errors.push(m.text().slice(0, 200));
  });
  await page.route('**/*', (r) =>
    r.request().url() === 'https://game.test/' ? r.fulfill({ path: path.resolve('index.html') }) : r.abort(),
  );
  try {
    await page.goto('https://game.test/');
    await until(() => ready && clock > 0.01);
    const old = await ev(() => JSON.stringify(book.look));
    await key('y');
    await shot('look-start');
    await button('Kiharat');
    await button('Aurinkolasit');
    await button('Takki 437465');
    await key('Escape');
    assert.ok(
      await ev(
        (s) => !paused && !closeFitting && JSON.stringify(book.look) === s && book.jacket === null,
        old,
      ),
    );
    result.cancel = true;
    await key('j');
    await page.locator('#tab-stuff').click();
    await button('Muokkaa hahmoa');
    await page.fill('#hero-name', 'Tuisku');
    await button('Nuttura');
    await button('Hiukset c45d26');
    await button('Ihonsävy a76547');
    await button('Takki 3e81cf');
    await button('Housut 243445');
    await button('Kengät f4eee2');
    await button('Aurinkolasit');
    await button('Reppu');
    await shot('look');
    const before = await ev(() => $('mirror').toDataURL().length);
    await button('Kasvot');
    await button('Käännä vasemmalle');
    await shot('portrait');
    assert.ok(await ev((n) => Math.abs($('mirror').toDataURL().length - n) > 30, before));
    await button('Tallenna hahmo');
    await until(() => !paused);
    const check = () =>
      book.look.name === 'Tuisku' &&
      book.look.cut === 'bun' &&
      book.look.skin === 0xa76547 &&
      book.jacket === 0x3e81cf &&
      !book.look.pack &&
      player.style.extras.bun[0].visible &&
      player.style.extras.glasses[0].visible &&
      player.parts.chest.geometry.drawRange.count < player.parts.chest.geometry.index.count &&
      player.parts.head.geometry.drawRange.count < player.parts.head.geometry.index.count;
    assert.ok(await ev(check));
    result.custom = true;
    await ev(() => {
      cam.dist = 2.95;
      cam.yaw = player.heading + PI - 0.55;
      cam.pitch = 0.08;
      cam.reach = null;
    });
    await shot('custom');
    await page.reload();
    await until(() => ready && clock > 0.01);
    assert.ok(await ev(check));
    result.reload = true;
    await key('m');
    await button('Lahti');
    await until(() => ready && world.name === 'Lahti' && !paused);
    assert.ok(await ev(check));
    result.travel = true;
    // A parked bike is a fixture. Use E and real controls to verify the seated rig.
    const testBike = await ev(() => {
      const p = parkingSpot('bike');
      if (!p) return false;
      const c = motorcycle(p.x, p.y, p.heading, 'parked', 0x3866a1);
      c.owned = c.preferred = true;
      const a = player.parts.chest.geometry,
        b = c.rider.parts.chest.geometry;
      return (
        a !== b &&
        a.drawRange.count === b.drawRange.count &&
        a.attributes.color.array.every((v, i) => v === b.attributes.color.array[i]) &&
        !peds.some((p) => !!p.style)
      );
    });
    assert.ok(testBike);
    await key('e');
    await until(() => player.inCar?.kind === 'bike');
    await shot('look-bike');
    await key('y');
    await button('Palauta alkuperäinen');
    await button('Tallenna hahmo');
    assert.ok(
      await ev(
        () =>
          book.jacket === null &&
          !book.look.name &&
          book.look.pack &&
          book.look.cut === 'cap' &&
          !player.style.extras.glasses[0].visible &&
          player.inCar.rider.parts.chest.geometry.drawRange.count ===
            player.inCar.rider.parts.chest.geometry.index.count,
      ),
    );
    result.bikeAndReset = true;
    assert.deepEqual(result.errors, []);
    result.ok = true;
  } catch (e) {
    await shot('look-error').catch(() => {});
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
    fs.writeFileSync(path.join(out, 'wardrobe.json'), JSON.stringify(result, null, 2));
    console.log(result);
  });
