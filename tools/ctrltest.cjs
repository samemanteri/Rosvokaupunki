const fs = require('node:fs'),
  path = require('node:path');
const kit = path.resolve(__dirname, '../../QwenTools');
const { chromium } = require(path.join(kit, 'threeforge/node_modules/playwright'));
const root = path.dirname(__dirname);
async function run() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const rep = { errors: [] };
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    page.on('pageerror', (e) => rep.errors.push(e.message));
    await page.route('**/*', (route) =>
      route.request().url() === 'https://game.test/'
        ? route.fulfill({ path: path.join(root, 'index.html') })
        : route.abort(),
    );
    await page.addInitScript(() => {
      let seed = 99;
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    });
    await page.goto('https://game.test/');
    await page.waitForFunction(
      () => document.querySelector('#loading')?.style.display === 'none' && renderer.info.render.calls > 0,
      null,
      { timeout: 20000 },
    );
    const right = () =>
      page.evaluate(() => {
        const v = new THREE.Vector3();
        camera.getWorldDirection(v);
        const r = new THREE.Vector3().crossVectors(v, new THREE.Vector3(0, 1, 0)).normalize();
        return [r.x, r.z];
      });
    const pos = () => page.evaluate(() => [player.x, player.y]);
    // D moves right in screen space. Gameplay north is negative camera Z.
    let [x0, y0] = await pos();
    let [rx, rz] = await right();
    await page.keyboard.down('d');
    await page.waitForFunction(([x, y]) => Math.hypot(player.x - x, player.y - y) > 0.35, [x0, y0], {
      timeout: 8000,
    });
    await page.keyboard.up('d');
    let [x1, y1] = await pos();
    rep.walkD_dotRight = ((x1 - x0) * rx - (y1 - y0) * rz).toFixed(3);
    // Forward steering with D should increase heading and turn screen-right.
    // Use the real parked vehicle beside spawn.
    await page.keyboard.press('e');
    await page.keyboard.down('w');
    await page.waitForFunction(() => Math.abs(player.inCar.speed) > 4, null, { timeout: 8000 });
    [rx, rz] = await right();
    const h0 = await page.evaluate(() => player.inCar.heading);
    await page.keyboard.down('d');
    const startTick = await page.evaluate(() => clock);
    await page.waitForFunction((t) => clock - t >= 0.34, startTick, { timeout: 10000 });
    await page.keyboard.up('d');
    await page.keyboard.up('w');
    await page.keyboard.down('Space');
    await page.waitForFunction(() => Math.abs(player.inCar.speed) < 0.1, null, { timeout: 12000 });
    await page.keyboard.up('Space');
    const h1 = await page.evaluate(() => player.inCar.heading);
    rep.carDh = (h1 - h0).toFixed(3);
    rep.carTurnsRight = h1 - h0 > 0.05;
    rep.carFwdDotRight = ((Math.sin(h1) - Math.sin(h0)) * rx - (Math.cos(h1) - Math.cos(h0)) * rz).toFixed(3);
    const v0 = await page.evaluate(() => {
      const v = new THREE.Vector3();
      camera.getWorldDirection(v);
      return [v.x, v.z];
    });
    await page.mouse.move(480, 270);
    await page.mouse.down();
    await page.mouse.move(680, 270, { steps: 6 });
    await page.mouse.up();
    const v1 = await page.evaluate(() => {
      const v = new THREE.Vector3();
      camera.getWorldDirection(v);
      return [v.x, v.z];
    });
    rep.dragRightDot = (v1[0] * -v0[1] + v1[1] * v0[0]).toFixed(3);
    await page.screenshot({ path: path.join(root, 'qa', 'latest', 'ctrl.png') });
  } finally {
    await browser.close();
  }
  console.log(JSON.stringify(rep, null, 1));
  fs.writeFileSync(path.join(root, 'qa/latest/ctrl.json'), JSON.stringify(rep, null, 2));
  if (
    rep.errors.length ||
    +rep.walkD_dotRight < 0.32 ||
    !rep.carTurnsRight ||
    +rep.carFwdDotRight <= 0 ||
    +rep.dragRightDot <= 0
  )
    process.exitCode = 1;
}
run();
