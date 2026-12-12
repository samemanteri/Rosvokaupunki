const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const kit = path.resolve(__dirname, '../../QwenTools');
const { chromium } = require(path.join(kit, 'threeforge/node_modules/playwright'));
const root = path.dirname(__dirname),
  out = path.join(root, 'qa', 'latest');
fs.mkdirSync(out, { recursive: true });
const report = {
  started: new Date().toISOString(),
  fixture: 'Helsinki, bundled OSM + elevation (offline)',
  errors: [],
  ok: false,
};
async function run() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    page.on('pageerror', (e) => {
      if (report.errors.length < 10) report.errors.push(e.message);
    });
    page.on('console', (m) => {
      if (m.type() === 'error' && report.errors.length < 10) report.errors.push(m.text().slice(0, 200));
    });
    await page.route('**/*', (route) =>
      route.request().url() === 'https://game.test/'
        ? route.fulfill({ path: path.join(root, 'index.html') })
        : route.abort(),
    );
    await page.addInitScript(() => {
      let seed = 123;
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    });
    await page.goto('https://game.test/');
    const shot = (name) => page.screenshot({ path: path.join(out, name + '.png') });
    await page.waitForFunction(
      () => document.querySelector('#loading')?.style.display === 'none' && renderer.info.render.calls > 0,
      null,
      { timeout: 15000 },
    );
    report.scene = await page.evaluate(() => ({
      models: Object.keys(GLB),
      buildings: buildings.length,
      cars: cars.length,
      peds: peds.length,
      calls: renderer.info.render.calls,
    }));
    await shot('start');
    report.headHeight = await page.evaluate(
      () =>
        player.group.getObjectByName('head').getWorldPosition(new THREE.Vector3()).y -
        player.group.position.y,
    );
    assert.ok(report.headHeight > 1.0, 'Player head should be above ground');
    assert.ok(await page.evaluate(() => player.parts.lKnee && !!player.parts.rElbow));
    assert.ok(report.scene.buildings && report.scene.cars && report.scene.peds);
    for (const key of [
      'actor',
      'player',
      'cop',
      'ped0',
      'ped1',
      'ped2',
      'car',
      'car2',
      'copcar',
      'tree',
      'lamp',
    ])
      assert.ok(report.scene.models.includes(key), 'Missing ' + key);
    const pos = () => page.evaluate(() => [player.x, player.y]);
    const [x, y] = await pos();
    await page.keyboard.down('w');
    await page.waitForFunction(([x, y]) => Math.hypot(player.x - x, player.y - y) > 0.3, [x, y], {
      timeout: 8000,
    });
    await page.keyboard.up('w');
    const [a, b] = await pos();
    report.walk = Math.hypot(a - x, b - y);
    await shot('walk');
    await page.keyboard.down('Space');
    await page.waitForFunction(() => player.jumpY > 0.2, null, { timeout: 6000 });
    await page.keyboard.up('Space');
    report.jump = await page.evaluate(() => player.jumpY);
    await page.waitForFunction(() => player.jumpY === 0, null, { timeout: 6000 });
    report.landed = true;
    // Only the isolated browser test moves a parked vehicle next to the player.
    await page.evaluate(() =>
      Object.assign(cars[0], { ctrl: 'parked', x: player.x + 1, y: player.y, speed: 0 }),
    );
    await page.keyboard.press('e');
    report.enter = await page.evaluate(() => !!player.inCar);
    assert.ok(report.enter, 'E enter');
    await shot('car');
    await page.keyboard.press('e');
    report.exit = await page.evaluate(() => !player.inCar);
    assert.ok(report.exit, 'E exit');
    assert.equal(report.errors.length, 0);
    report.ok = true;
  } finally {
    await browser.close();
  }
}
run()
  .catch((e) => {
    report.failure = e.message;
    process.exitCode = 1;
  })
  .finally(() => {
    const data = JSON.stringify(report, null, 2);
    fs.writeFileSync(path.join(out, 'report.json'), data);
    console.log(data);
  });
