// End-to-end tests, real embedded maps and keyboard/menu input. No external servers.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const root = path.dirname(__dirname),
  out = path.join(root, 'qa/latest');
const report = { started: new Date().toISOString(), errors: [], cities: [], ok: false };
fs.mkdirSync(out, { recursive: true });
async function run() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 640 } });
    const exec = (fn) => page.evaluate(fn),
      key = (k) => page.keyboard.press(k),
      until = (fn) => page.waitForFunction(fn, null, { timeout: 16000 });
    page.on('pageerror', (e) => {
      if (report.errors.length < 6) report.errors.push(e.message);
    });
    page.on('console', (m) => {
      if (m.type() === 'error' && report.errors.length < 6) report.errors.push(m.text().slice(0, 200));
    });
    await page.route('**/*', (r) =>
      r.request().url() === 'https://game.test/'
        ? r.fulfill({ path: path.join(root, 'index.html') })
        : r.request().url().includes('nominatim')
          ? r.fulfill({ json: [], headers: { 'access-control-allow-origin': '*' } })
          : r.abort(),
    );
    const shot = (n) => page.screenshot({ path: path.join(out, n + '.png') });
    await page.goto('https://game.test/');
    await until(() => ready && clock > 0.01);
    const city = async (name) => {
      if (!(await exec(() => paused))) await key('m');
      await page.getByRole('button', { name, exact: true }).click();
      await page.waitForFunction((n) => !paused && world.name === n && ready, name, { timeout: 22000 });
      const state = await exec(() => ({
        name: world.name,
        fronts: (() => {
          const info = level.userData.street;
          if (!level.userData.stops.length || detailGroups.reduce((n, g) => n + g.length - 1, 0) !== 100)
            throw Error('Missing street details');
          let clearance = Infinity,
            panes = 0;
          for (const name of ['asuinikkunat', 'nayteikkunat']) {
            const p = level.getObjectByName(name).geometry.attributes.position;
            for (let i = 0; i < p.count; i += 6) {
              const x = p.getX(i),
                y = -p.getZ(i),
                dx = p.getX(i + 1) - x,
                dy = -p.getZ(i + 1) - y;
              for (let j = 0; j <= 16; j++) {
                const above = p.getY(i) - height(x + (dx * j) / 16, y + (dy * j) / 16);
                clearance = min(clearance, above);
              }
              panes++;
            }
          }
          return {
            stops: level.userData.stops.length,
            panes,
            clearance,
            real: info.real,
            generic: info.generic,
            types: info.types.size,
            matched: info.labels.every(
              (q) =>
                !q.osm ||
                world.shops.some(
                  ([x, y, kind, name]) =>
                    q.name === name && q.kind === kind && hypot(q.x - x, q.y - y) < 18.01,
                ),
            ),
            mixedTargets: buildings.some(
              (b) => b.displayNames && (b.bank || b.civic || doors.find((d) => d.b === b && d.atm)),
            ),
          };
        })(),
        doors: doors.length,
        services: level.userData.civic
          .filter((d) => !blocked(d.x, d.y) && !d.bank && !d.atm)
          .map((d) => d.civic)
          .sort(),
        token: !!stamp,
        jobs: contracts.filter((_, i) => planWork(i)).length,
        freeStream: planWork(10)?.length === 0,
        banks: doors.filter((d) => d.bank && !blocked(d.x, d.y)).length,
        atms: doors.filter((d) => d.atm && !blocked(d.atm.x, d.atm.y)).length,
        relief: Math.max(...world.h) - Math.min(...world.h),
        clear: !blocked(player.x, player.y),
        above: player.group.position.y - floorY(player.x, player.y),
      }));
      console.log(state);
      report.cities.push(state);
      assert.ok(
        state.fronts.clearance > 0.4 &&
          state.fronts.panes > 100 &&
          state.fronts.real >= 10 &&
          state.fronts.types >= 7 &&
          state.fronts.matched &&
          !state.fronts.mixedTargets,
      );
      assert.deepEqual(state.services, ['pool', 'prison', 'school', 'station']);
      assert.ok(state.token && state.jobs === 11 && state.freeStream);
      assert.ok(state.banks > 0 && state.atms > 0);
      assert.ok(state.clear && state.doors > 0 && state.relief > 1 && Math.abs(state.above) < 0.02);
    };
    await city('Heinola');
    await shot('heinola');
    await key('e');
    await until(() => !!player.inCar);
    const parked = await exec(() => [player.x, player.y, player.inCar.paint]);
    await page.reload();
    await until(() => ready && !!player.inCar);
    assert.deepEqual(await exec(() => [player.x, player.y, player.inCar.paint]), parked);
    report.carRestored = true;
    await key('e');
    await until(() => !player.inCar);
    await key('m');
    await page.fill('#place', 'Ei ole kaupunki');
    await key('Enter');
    await until(() => $('error').textContent.includes('löytynyt'));
    assert.equal(await exec(() => world.name), 'Heinola');
    await key('Escape');
    await city('Lahti');
    await shot('lahti');
    await key('m');
    await page.fill('#place', 'Heinola');
    await key('Enter');
    await until(() => !paused && world.name === 'Heinola');
    // Fixture setup at a reachable door, never assign room, cash or save data.
    report.door = await exec(() => {
      const d = doors
        .filter((d) => !d.bank && !d.civic && !footBlocked(d.x, d.y))
        .sort((a, b) => dist(player, a) - dist(player, b))[0];
      player.x = d.x;
      player.y = d.y;
      cam.yaw = d.angle + PI;
      return d.b.id;
    });
    await key('f');
    await until(() => !!room);
    await shot('inside');
    const cash = await exec(() => player.money);
    await key('r');
    await until(() => player.money > 150);
    report.reward = await exec(() => player.money);
    assert.ok(report.reward > cash);
    await page.reload();
    await until(() => ready && room && clock > 0);
    assert.equal(await exec(() => room.b.id), report.door);
    assert.equal(await exec(() => player.money), report.reward);
    assert.equal(await exec(() => world.name), 'Heinola');
    report.restored = true;
    await key('f');
    await until(
      () =>
        !room && player.group.position.distanceTo(V(player.x, height(player.x, player.y), -player.y)) < 0.025,
    );
    await shot('exit');
    report.exitSafe = await exec(() => !blocked(player.x, player.y));
    assert.ok(report.exitSafe);
    for (let n of ['Tampere', 'Turku', 'Oulu', 'Kuopio', 'Jyväskylä', 'Helsinki']) await city(n);
    assert.deepEqual(report.errors, []);
    report.ok = true;
  } finally {
    await browser.close();
  }
}
run()
  .catch((e) => {
    report.failure = e.stack;
    process.exitCode = 1;
  })
  .finally(() => {
    fs.writeFileSync(path.join(out, 'journey.json'), JSON.stringify(report, null, 2));
    console.log(report);
  });
