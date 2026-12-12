// Isolate a straight, obstacle-free approach to an existing streetlight.
// Drive with real keyboard input. Verify the low-speed and high-speed contacts.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const root = path.dirname(__dirname),
  out = path.join(root, 'qa/latest');
const result = { started: new Date().toISOString(), errors: [], ok: false };
fs.mkdirSync(out, { recursive: true });
async function run() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 690 } });
  page.setDefaultTimeout(25000);
  const ev = (fn, v) => page.evaluate(fn, v),
    key = (k) => page.keyboard.press(k),
    until = (fn) => page.waitForFunction(fn);
  const shot = (n) => page.screenshot({ path: path.join(out, n + '.png') });
  page.on('pageerror', (e) => result.errors.push(e.message));
  await page.route('**/*', (r) =>
    r.request().url() === 'https://game.test/'
      ? r.fulfill({ path: path.join(root, 'index.html') })
      : r.abort(),
  );
  try {
    await page.goto('https://game.test/');
    await until(() => ready && clock > 0.01);
    await key('e');
    await until(() => !!player.inCar);
    result.slow = await ev(() => {
      const car = player.inCar;
      for (const p of level.userData.lighting.poles.slice().sort((a, b) => dist(a, start) - dist(b, start))) {
        if (dist(p, start) < 20 || max(abs(p.x), abs(p.y)) > 420) continue;
        for (let i = 0; i < 16; i++) {
          const a = (TAU * i) / 16,
            sx = sin(a),
            sy = cos(a);
          if (cars.some((c) => c !== car && dist(c, p) < 16) || peds.some((c) => dist(c, p) < 12)) continue;
          let clear = true;
          for (let j = -15; j <= 12; j += 0.65) {
            const x = p.x + j * sx,
              y = p.y + j * sy;
            if (abs(j) > 1.23 && blocked(x, y, 1.14)) {
              clear = false;
              break;
            }
          }
          if (!clear || hull(p.x - 2.65 * sx, p.y - 2.65 * sy, a)) continue;
          function place(d, v) {
            Object.assign(car, { x: p.x - sx * d, y: p.y - sy * d, speed: v, heading: a, steer: 0 });
            Object.assign(player, { x: car.x, y: car.y, heading: a });
          }
          place(2.65, 2.1);
          for (let j = 0; j < 20; j++) drive(car, 1 / 90);
          const stopped = car.speed <= 0.05 && !p.broken && blocked(p.x, p.y, 0.1);
          place(8, 0);
          Object.assign(cam, { yaw: a + 0.45, orbit: 0.45, pitch: 0.26, reach: null, dist: 6.5 });
          return { key: p.key, stopped };
        }
      }
    });
    assert.ok(result.slow?.stopped);
    await shot('light-before');
    await page.keyboard.down('w');
    await until(() => book.brokenLights.length > 0);
    await page.keyboard.up('w');
    await page.keyboard.down('Space');
    await until(() => !level.userData.lighting.falling.length && abs(player.inCar.speed) < 0.01);
    await page.keyboard.up('Space');
    const inspect = (key) => {
      const rig = level.userData.lighting,
        p = rig.poles.find((p) => p.key === key);
      if (!p) return null;
      const m = new T.Matrix4();
      rig.bulbs.getMatrixAt(p.poleIndex, m);
      const dark = m.elements[0] === 0 && m.elements[5] === 0 && m.elements[10] === 0;
      rig.heads.getMatrixAt(p.poleIndex, m);
      const v = V().setFromMatrixPosition(m);
      return {
        dark,
        nearGround: abs(v.y - height(v.x, -v.z)) < 1.6,
        broken: p.broken === true,
        clear: !blocked(p.x, p.y, 0.25),
        one: book.brokenLights.length === 1,
        rest: !rig.falling.length,
      };
    };
    const expected = { dark: true, nearGround: true, broken: true, clear: true, one: true, rest: true };
    result.fast = await ev(inspect, result.slow.key);
    assert.deepEqual(result.fast, expected);
    await ev(() => {
      cam.dist = 8;
      cam.orbit = -0.76;
      cam.pitch = 0.49;
      cam.yaw = player.heading + cam.orbit;
      cam.reach = null;
    });
    await shot('light-down');
    await page.reload();
    await until(() => ready && clock > 0.01);
    result.reload = await ev(inspect, result.slow.key);
    assert.deepEqual(result.reload, expected);
    for (const name of ['Lahti', 'Helsinki']) {
      await key('m');
      await page.getByRole('button', { name, exact: true }).click();
      await page.waitForFunction((n) => ready && !paused && world.name === n, name);
      if (name === 'Lahti') assert.ok(await ev(() => level.userData.lighting.poles.every((p) => !p.broken)));
    }
    result.return = await ev(inspect, result.slow.key);
    assert.deepEqual(result.return, expected);
    assert.deepEqual(result.errors, []);
    result.ok = true;
  } finally {
    await browser.close();
  }
}
run()
  .catch((e) => {
    result.failure = e.stack;
    process.exitCode = 1;
  })
  .finally(() => {
    fs.writeFileSync(path.join(out, 'lights.json'), JSON.stringify(result, null, 2));
    console.log(result);
  });
