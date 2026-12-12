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
    const click = (id) => page.locator('#' + id).click();
    await key('o');
    assert.ok(await ev(() => !paused && $('desktop').hidden));
    // Keep an ordinary passer-by clear of traffic and facing the player on the starting street.
    await ev(() => {
      const p = peds.find((p) => p.type === 'ped');
      Object.assign(p, {
        x: player.x + 2.35 * sin(cam.yaw) + 0.8 * cos(cam.yaw),
        y: player.y + 2.35 * cos(cam.yaw) - 0.8 * sin(cam.yaw),
        wait: 4,
        heading: cam.yaw + PI,
      });
      if (blocked(p.x, p.y)) throw Error('Pedestrian fixture blocked');
    });
    await key('v');
    await until(() => !$('speech').hidden && $('speech').textContent.includes('Moi'));
    await shot('greeting');
    await until(() => !$('speech').hidden && $('speech').classList.contains('reply'));
    await shot('reply');
    result.answer = true;
    await key('Enter');
    await page.locator('#speech-input').fill('Hei <b>Lahti</b>!');
    await key('Enter');
    await until(() => !paused && !$('speech').hidden && $('speech').textContent === 'Hei <b>Lahti</b>!');
    assert.equal(await page.locator('#speech b').count(), 0);
    result.custom = true;
    await key('u');
    await click('app-games');
    await shot('pocket-games');
    const clockStart = await ev(() => clock);
    await click('play-roofs');
    await shot('roofs');
    await key('Space');
    await until(() => $('runner').getContext('2d').getImageData(200, 374, 1, 1).data[0] !== 148);
    await key('Space');
    await until(() => $('game-score').dataset.finished === 'yes');
    result.roofs = await ev(() => book.arcade.roofs);
    assert.ok(result.roofs >= 1);
    await click('game-reset');
    await click('game-back');
    assert.ok(await ev(() => !arcadeCleanup));
    await click('play-pairs');
    const cards = page.locator('.pair-board button');
    const known = new Map();
    for (let n = 0; n < 24; n++) {
      if (await ev(() => $('game-score').dataset.finished === 'yes')) break;
      const hidden = await cards.evaluateAll((all) =>
        all.flatMap((b, i) => (!b.disabled && b.textContent === '?' ? [i] : [])),
      );
      const ready = hidden.find(
        (i) => known.has(i) && hidden.some((j) => i !== j && known.get(j) === known.get(i)),
      );
      const a = ready ?? hidden.find((i) => !known.has(i)) ?? hidden[0];
      await cards.nth(a).click();
      const face = await cards.nth(a).textContent();
      known.set(a, face);
      const b =
        hidden.find((i) => i !== a && known.get(i) === face) ??
        hidden.find((i) => i !== a && !known.has(i)) ??
        hidden.find((i) => i !== a);
      await cards.nth(b).click();
      known.set(b, await cards.nth(b).textContent());
      await until(() => !document.querySelector('.pair-board button.face:not(:disabled)'));
    }
    await shot('pairs');
    result.pairs = await ev(() => book.arcade.pairs);
    assert.ok(result.pairs > 0);
    await click('game-back');
    await click('play-lights');
    await shot('grid');
    await page.locator('.switch-board button').first().click();
    assert.ok(await ev(() => $('game-score').textContent.includes('Siirrot 1')));
    await click('game-reset');
    assert.ok(await ev(() => $('game-score').textContent.includes('Siirrot 0')));
    assert.equal(await ev(() => clock), clockStart);
    await click('phone-home');
    await key('Escape');
    await page.reload();
    await until(() => ready && clock > 0);
    assert.ok(
      await ev(
        (v) =>
          book.arcade.roofs === v.roofs &&
          book.arcade.pairs === v.pairs &&
          !paused &&
          !arcadeCleanup &&
          player.money === 150,
        result,
      ),
    );
    result.saved = true;
    assert.deepEqual(result.errors, []);
    result.ok = true;
  } catch (e) {
    await shot('arcade-error').catch(() => {});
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
    fs.writeFileSync(path.join(out, 'arcade.json'), JSON.stringify(result, null, 2));
    console.log(result);
  });
