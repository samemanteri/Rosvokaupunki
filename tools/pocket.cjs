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
    const third = () => click('phone-pocket'),
      open = async () => {
        await key('u');
        await third();
      };
    await third();
    report.apps = await ev(() => [...document.querySelectorAll('.ph-icon')].map((e) => e.textContent));
    assert.equal(report.apps.length, 15);
    assert.equal(new Set(report.apps).size, 15);
    await shot('pocket-page');
    await page.setViewportSize({ width: 375, height: 760 });
    await shot('pocket-small');
    const fits = async () =>
      assert.ok(
        await ev(
          () =>
            $('dialog').scrollWidth <= $('dialog').clientWidth + 1 &&
            [...document.querySelectorAll('.ph-icon')].every(
              (b) => b.getBoundingClientRect().right <= innerWidth,
            ),
        ),
      );
    await fits();
    await app('field');
    await page.fill('#field-search', 'kivi');
    await shot('pocket-field');
    await click('field-visit-0');
    await until(() => !paused && dist(player, level.userData.parks[0]) < 0.1);
    await open();
    await app('field');
    // Each exhibit has at least one nearby free observation spot, even the largest rocks.
    report.reachable = await ev(
      () =>
        level.userData.parks
          .flatMap((p) => p.list)
          .filter((p) =>
            Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12).some((a) => {
              const r = p.r + 0.53;
              const from = { x: p.x + r * Math.sin(a), y: p.y + r * Math.cos(a) };
              return !blocked(from.x, from.y, 0.35) && fieldVisible(p, from);
            }),
          ).length,
    );
    assert.equal(report.reachable, 100);
    await click('field-mark');
    assert.equal(await ev(() => book.pocket.found.length), 1);
    await home();
    await app('bus');
    await page.locator('.pk-trip:enabled').first().click();
    await until(() => !paused);
    assert.ok(
      await ev(() => player.money === 147 && book.pocket.trips === 1 && !footBlocked(player.x, player.y)),
    );
    await open();
    await app('revenue');
    await page.locator('#income-8').press('End');
    await page.locator('#income-3').press('End');
    assert.ok(await ev(() => document.querySelector('.pk-big').textContent.includes('1320')));
    await shot('pocket-income');
    await home();
    await app('desk');
    await click('desk-tier-2');
    assert.ok(await ev(() => $('phone').innerText.includes('500 €')));
    await home();
    await app('compare');
    await click('compare-2');
    assert.equal(await page.locator('.pk-plan').count(), 30);
    await click('compare-sort');
    await home();
    await app('kitchen');
    assert.ok(await page.locator('#cook-0').isDisabled());
    await home();
    await ev(() => {
      book.market.bag.apple = 1;
      book.market.bag.banana = 1;
    });
    await app('kitchen');
    await click('cook-0');
    await shot('pocket-kitchen');
    assert.ok(
      await ev(
        () =>
          book.pocket.bakes === 1 &&
          book.market.bag.apple === 0 &&
          book.market.bag.banana === 0 &&
          book.market.boost.askel === 90 &&
          book.market.boost.juoksu === 90,
      ),
    );
    await home();
    await app('beats');
    await click('beat-0');
    await click('bpm-120');
    await click('beat-play');
    await until(() => phoneTicker && !!document.querySelector('.pk-now'));
    await shot('pocket-beats');
    await home();
    assert.ok(await ev(() => !phoneTicker && book.pocket.beats[0] === '0' && book.pocket.bpm === 120));
    await app('pixels');
    await click('swatch-2');
    for (const n of [22, 23, 26, 27, 31, 34, 35, 38, 41, 48, 52, 57, 63, 66, 74, 75])
      await click('pixel-' + n);
    const art = await ev(() => book.pocket.art);
    await click('pixel-clear');
    await click('pixel-undo');
    assert.equal(await ev(() => book.pocket.art), art);
    await shot('pocket-pixels');
    await home();
    await app('slide');
    await click('slide-easy');
    const start = await ev(() =>
      [...document.querySelectorAll('.pk-slide button')].map((b) => b.id.at(-1)).join(''),
    );
    const queue = [[start, []]],
      seen = new Set();
    let solution = null;
    for (const [state, moves] of queue) {
      if (state === '123456780') {
        solution = moves;
        break;
      }
      if (seen.has(state) || moves.length > 6) continue;
      seen.add(state);
      const from = state.indexOf('0');
      for (let j = 0; j < 9; j++) {
        if (Math.abs(Math.floor(from / 3) - Math.floor(j / 3)) + Math.abs((from % 3) - (j % 3)) !== 1)
          continue;
        const a = state.split('');
        a[from] = a[j];
        a[j] = '0';
        queue.push([a.join(''), moves.concat(a[from])]);
      }
    }
    assert.ok(solution);
    for (const n of solution) await click('slide-' + n);
    assert.equal(await ev(() => book.pocket.slide), solution.length);
    report.slide = solution.length;
    await home();
    await app('sequence');
    await click('series-start');
    await until(() => !!document.querySelector('.pk-flash'));
    const b = await ev(() => document.querySelector('.pk-flash').id);
    await until(() => !$('series-0').disabled);
    await click(b);
    assert.equal(await ev(() => book.pocket.sequence), 1);
    await home();
    await app('quiz');
    await shot('pocket-quiz');
    for (let i = 0; i < 8; i++) {
      const answer = await ev(
        () => sights.find((s) => s.name === document.querySelector('.pk-site').alt).country,
      );
      await page.getByRole('button', { name: answer, exact: true }).click();
      await click('quiz-next');
    }
    assert.equal(await ev(() => book.pocket.quiz), 8);
    await home();
    await app('react');
    await click('reaction-run');
    await click('reaction-run');
    assert.ok(await ev(() => $('reaction-run').textContent.includes('aikaisin')));
    await click('reaction-run');
    await until(() => $('reaction-run').textContent === 'NYT!');
    await click('reaction-run');
    assert.ok(await ev(() => book.pocket.reaction > 0));
    await home();
    await app('themes');
    await click('skin-3');
    await home();
    await app('lottery');
    await page.fill('#draw-text', '<b>oma</b>');
    await key('Enter');
    await click('draw-go');
    assert.ok(
      await ev(
        () =>
          book.pocket.tickets.length === 5 &&
          !!document.querySelector('.pk-big').textContent &&
          !$('draw-remove-4').querySelector('b'),
      ),
    );
    await fits();
    await home();
    await app('shoots');
    await click('shoot-fuji');
    await click('shoot-go-fuji');
    await until(() => finder.open && tour.site?.id === 'fuji');
    await click('lens-job');
    await until(() => streamJob() && book.pocket.done.includes('fuji'));
    await ev(() => {
      for (let i = 0; i < 300; i++) advanceStream(0.1);
      finderHud();
    });
    await click('live-end');
    await until(() => !finder.open && !book.work);
    await page.reload();
    await until(() => ready && clock > 0.01);
    report.saved = await ev(
      (art) =>
        book.pocket.theme === 3 &&
        book.pocket.art === art &&
        book.pocket.quiz === 8 &&
        book.pocket.sequence === 1 &&
        book.pocket.done.includes('fuji') &&
        book.pocket.found.length === 1 &&
        book.pocket.trips === 1 &&
        book.pocket.bakes === 1 &&
        book.pocket.wages === 370 &&
        player.money === 517 &&
        book.pocket.pays[0].sights === 120,
      art,
    );
    assert.ok(report.saved);
    await open();
    await fits();
    await shot('pocket-custom');
    await app('revenue');
    await shot('pocket-paid');
    await home();
    await ev(() => {
      player.money = 0;
    });
    await app('bus');
    assert.equal(await page.locator('.pk-trip:enabled').count(), 0);
    await home();
    await app('beats');
    await click('beat-play');
    await key('Escape');
    assert.ok(await ev(() => !phoneTicker && !paused));
    report.cleanup = true;
    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    report.failure = String(e.stack).slice(0, 600);
    await shot('pocket-failure');
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'pocket.json'), JSON.stringify(report, null, 2));
    console.log(report);
    await browser.close();
  }
})();
