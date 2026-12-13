// Isolated fixed-step crash course. The real game keys also get a browser run below.
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const out = path.resolve('qa/latest'),
  report = { started: new Date().toISOString(), errors: [], ok: false };
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 700 } });
  page.setDefaultTimeout(22000);
  page.on('pageerror', (e) => report.errors.push(e.message));
  const ev = (fn, v) => page.evaluate(fn, v),
    until = (fn) => page.waitForFunction(fn);
  const shot = (name) => page.screenshot({ path: path.join(out, name + '.png') });
  await page.route('**/*', (r) =>
    r.request().url() === 'https://game.test/' ? r.fulfill({ path: path.resolve('index.html') }) : r.abort(),
  );
  try {
    await page.goto('https://game.test/');
    await until(() => ready && clock > 0.01);
    await page.keyboard.press('e');
    await until(() => !!player.inCar);
    await ev(() => {
      for (const other of cars) if (other !== player.inCar) other.g.visible = false;
      cars = [player.inCar];
      peds = [];
      Object.assign(player.inCar, start);
    });
    await page.keyboard.down('w');
    await until(() => player.inCar.speed > 5);
    await page.keyboard.down('Shift');
    await page.keyboard.down('d');
    await until(() => player.inCar.drift && level.userData.rubber?.count >= 4);
    await page.keyboard.up('d');
    await page.keyboard.up('Shift');
    await page.keyboard.up('w');
    await page.keyboard.down('Space');
    await until(() => abs(player.inCar.speed) < 0.08);
    await page.keyboard.up('Space');
    report.keys = await ev(() => !player.inCar.drift && level.userData.rubber.count > 4);
    assert.ok(report.keys);
    for (const kind of ['car', 'bike']) {
      const data = await ev((kind) => {
        paused = true;
        const { x, y, heading: a } = start;
        const bike = kind === 'bike';
        const n = 1 / 90,
          run = (k) => {
            for (let i = 0; i < k; i++) {
              drive(c, n);
              clock += n;
            }
          };
        for (const o of cars) o.g.visible = false;
        cars = [];
        release();
        player.g.visible = false;
        book.prefs.weather = 'sun';
        property.vehicles[kind] = bike ? 0xee6920 : 0x1592bd;
        property.wear[kind] = newRideCondition();
        const c = (player.inCar = ownedRide(kind, x, y, a, 'player'));
        function reset(speed) {
          Object.assign(c, start, { speed, steer: 0, roll: 0 });
          stopSkid(c);
          release();
        }
        reset(12);
        keys.KeyW = true;
        keys.ShiftLeft = true;
        keys.KeyD = true;
        const before = level.userData.rubber?.count || 0;
        run(37);
        const slip = abs(c.slip),
          traces = level.userData.rubber.count - before,
          angle = c.heading - a;
        release();
        run(38);
        const recovery = abs(c.slip);
        reset(12);
        keys.KeyS = true;
        const m = level.userData.rubber,
          startCount = m.count;
        run(40);
        const brake = m.count - startCount;
        const error = Array.from({ length: m.count * 6 }, (_, i) =>
          abs(m.pos.getY(i) - height(m.pos.getX(i), -m.pos.getZ(i)) - 0.012),
        ).reduce((a, b) => max(a, b), 0);
        // Inspect one pass without the overlapping traces from the previous test manoeuvres.
        m.head = m.count = 0;
        reset(14);
        keys.ShiftLeft = keys.KeyD = keys.KeyW = true;
        run(44);
        const render = (side, d, h) => {
          placeCar(c, 0);
          const b = c.heading + side;
          camera.position.set(c.x - sin(b) * d, height(c.x, c.y) + h, -c.y + cos(b) * d);
          camera.lookAt(V(c.x, height(c.x, c.y) + 0.65, -c.y));
          sky.position.copy(camera.position);
          sun.target.position.set(c.x, height(c.x, c.y), -c.y);
          paintNear(c.x, c.y);
          atmosphere(0);
          showTyreSmoke(c);
          updateHUD();
          $('toast').hidden = true;
          renderer.render(scene, camera);
          return renderer.domElement.toDataURL('image/png');
        };
        const drift = render(-0.62, 8.7, 4.7);
        reset(1.7);
        const other = vehicle(x + sin(a) * 5.25, y + cos(a) * 5.25, a, 'parked', 0x5e7184);
        placeCar(other, 0);
        reset(2.4);
        keys.KeyW = true;
        // Close enough for a parking bump.
        other.x = x + sin(a) * (bike ? 3.43 : 4.48);
        other.y = y + cos(a) * (bike ? 3.43 : 4.48);
        run(5);
        const bump = c.damage;
        other.x = x + sin(a) * 5.25;
        other.y = y + cos(a) * 5.25;
        placeCar(other, 0);
        reset(13.45);
        run(17);
        const damage = c.damage;
        const tyreSmokeOnly = c.plume?.children.length === 24;
        reset(27);
        run(17);
        const bounce = c.speed < 0;
        showTyreSmoke(c);
        const clear = !c.plume?.visible && !c.drift;
        reset(8);
        keys.KeyW = true;
        run(3);
        const intact = c.speed > 8 && !c.damage && !c.fire && !other.damage && !other.fire;
        release();
        saveGame();
        const older = snapshot();
        older.property.wear[kind] = { damage: 100, fire: 10 };
        older.car.damage = 100;
        older.car.fire = 10;
        store(SLOT, older);
        return {
          numbers: {
            slip,
            angle,
            traces,
            recovery,
            brake,
            error,
            bump,
            damage,
            bounce,
            intact,
            tyreSmokeOnly,
            clear,
          },
          images: { drift },
        };
      }, kind);
      for (const [name, img] of Object.entries(data.images))
        fs.writeFileSync(
          path.join(out, kind + '-' + name + '.png'),
          Buffer.from(img.split(',')[1], 'base64'),
        );
      const s = (report[kind] = data.numbers);
      assert.ok(
        s.slip > 0.18 &&
          s.recovery < 0.04 &&
          s.traces > 4 &&
          s.angle > 0.25 &&
          s.brake > 5 &&
          s.error < 0.001,
      );
      assert.ok(s.bounce && s.intact && !s.damage && !s.bump && s.tyreSmokeOnly && s.clear);
      await page.reload();
      await until(() => ready && clock > 0.01);
      assert.ok(
        await ev(
          (kind) =>
            player.inCar?.kind === kind &&
            player.inCar.damage === 0 &&
            property.wear[kind].damage === 0 &&
            player.inCar.fire === 0 &&
            cars.every((c) => !c.damage && !c.fire),
          kind,
        ),
      );
      s.legacy = true;
      await page.keyboard.press('e');
      await until(() => !player.inCar);
      await page.keyboard.press('k');
      assert.equal(await page.locator('#repair-' + kind).count(), 0);
      const kit = page.locator('#shop [data-drift="' + kind + '"]');
      assert.equal(await kit.getAttribute('aria-pressed'), 'false');
      await kit.click();
      await shot(kind + '-kit');
      await page.reload();
      await until(() => ready && clock > 0.01);
      await page.keyboard.press('k');
      assert.equal(await kit.getAttribute('aria-pressed'), 'true');
      s.kit = await ev(kind => {
        const sample = owned => {
          const c = {kind, owned};
          for (let i=0;i<80;i++) traction(c, 12, 0.8, 1, true, false, 1/90);
          const angle = abs(c.slip);
          for (let i=0;i<45;i++) traction(c, 12, 0, 0, false, false, 1/90);
          return [angle, abs(c.slip)];
        };
        return { tuned: sample(true), stock: sample(false) };
      }, kind);
      assert.ok(s.kit.tuned[0] > s.kit.stock[0] && s.kit.tuned[1] < 0.02);
      await kit.click();
      assert.equal(await kit.getAttribute('aria-pressed'), 'false');
      await page.locator('#summon-' + kind).click();
      await page.keyboard.press('e');
      await until(() => !!player.inCar);
      assert.ok(await ev((kind) => player.inCar.kind === kind && player.inCar.damage === 0, kind));
      s.recalled = true;
    }
    await ev(() => {
      mount(presets[6]);
    });
    assert.ok(await ev(() => !level.userData.rubber && !player.inCar));
    report.reset = true;
    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    report.failure = String(e.stack).slice(0, 600);
    await shot('drive-failure');
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'driving.json'), JSON.stringify(report, null, 2));
    console.log(report);
    await browser.close();
  }
})();
