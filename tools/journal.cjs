// Input-driven acceptance tests. Jump between distant checkpoints using position
// fixtures. Never set the wallet, job outcome, vehicle ownership or level.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const root = path.dirname(__dirname),
  out = path.join(root, 'qa/latest');
fs.mkdirSync(out, { recursive: true });
const result = { started: new Date().toISOString(), errors: [], jobs: [], ok: false };
async function run() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1120, height: 740 } });
  page.setDefaultTimeout(15000);
  const ev = (fn, v) => page.evaluate(fn, v),
    key = (k) => page.keyboard.press(k),
    click = (id) => page.locator(id).click(),
    until = (fn) => page.waitForFunction(fn),
    shot = (n) => page.screenshot({ path: path.join(out, n + '.png') });
  const button = (n) => page.getByRole('button', { name: n, exact: true }).click();
  const tab = async (name) => {
    if (!(await ev(() => paused))) await key('j');
    await click('#tab-' + name);
  };
  const reload = async () => {
    await page.reload();
    await until(() => ready && clock > 0);
  };
  const cash = () => ev(() => player.money);
  const go = async (i) => {
    await tab('jobs');
    await click('#work-' + i);
    await until(() => !paused && book.work);
  };
  page.on('pageerror', (e) => {
    if (result.errors.length < 5) result.errors.push(e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error' && result.errors.length < 5) result.errors.push(m.text().slice(0, 240));
  });
  page.on('dialog', (d) => d.dismiss());
  await page.route('**/*', (r) =>
    r.request().url() === 'https://game.test/'
      ? r.fulfill({ path: path.join(root, 'index.html') })
      : r.abort(),
  );
  try {
    await page.goto('https://game.test/');
    await until(() => ready && clock > 0);
    assert.ok(await ev(() => !book.showPulse && !pulseProp));
    await key('i');
    await until(() => pulseProp?.lift > 0.95);
    await reload();
    await until(() => book.showPulse && pulseProp?.lift > 0.96);
    result.pulse = await ev(() => {
      const previous = { ...cam };
      const phase = player.phase,
        stride = player.stride;
      let error = 0,
        poses = 0;
      for (const speed of [0, 1.8, 5.8])
        for (let i = 0; i < 60; i++) {
          pose(player, speed, 1 / 60);
          player.g.updateMatrixWorld(true);
          const hand = player.parts.rElbow.localToWorld(V(0, -0.322, 0));
          const grip = pulseProp.root.getWorldPosition(V());
          error = Math.max(error, grip.distanceTo(hand));
          poses++;
        }
      Object.assign(player, { phase, stride });
      pose(player, 0, 0);
      cam.yaw = player.heading - 1.87;
      cam.pitch = 0.075;
      cam.dist = 2.42;
      cam.reach = null;
      return { poses, error, previous, shared: peds.some((p) => !!p.g.getObjectByName('Valopulssi')) };
    });
    assert.ok(result.pulse.error < 0.005 && !result.pulse.shared);
    await page.waitForFunction(() => cam.reach > 2.3);
    await shot('pulse');
    await ev((prev) => Object.assign(cam, prev), result.pulse.previous);
    delete result.pulse.previous;
    await key('i');
    await until(() => !book.showPulse && !pulseProp.root.visible);
    await key('j');
    await shot('jobs');
    assert.equal(await page.locator('#work-8').isDisabled(), true);
    await tab('atlas');
    await shot('atlas');
    await page.locator('#atlas').click({ position: { x: 143, y: 111 } });
    await button('★ Tallenna paikka');
    await page
      .getByPlaceholder('Etsi katu tästä kaupungista')
      .fill(
        await ev(
          () =>
            roads.find(
              (r) =>
                r.name &&
                inArea(r) &&
                !blocked(r.x, r.y) &&
                !roads.some((o) => o.name?.includes(r.name) && dist(player, o) < 75),
            ).name,
        ),
      );
    await button('Hae katu');
    await click('#navigate');
    await until(() => !paused && guide?.kind === 'pin');
    console.log('before reload', await ev(() => [book.favorites.length, book.pin, snapshot().book.pin]));
    await reload();
    console.log('after reload', await ev(() => [book.favorites.length, book.pin, guide?.kind]));
    assert.ok(await ev(() => book.favorites.length === 1 && guide?.kind === 'pin'));
    result.map = true;
    await go(1);
    await key('m');
    await button('Lahti');
    assert.ok(await ev(() => world.name === 'Helsinki' && book.work && paused));
    await key('Escape');
    await ev(() => {
      for (let i = 0; i < 10900 && book.work; i++) step(1 / 90);
    });
    assert.ok(await ev(() => !book.work && player.money === 150));
    result.timeout = true;
    // Collect the local token before taking a job.
    await ev(() => {
      stopMotion();
      player.x = stamp.x;
      player.y = stamp.y;
    });
    await until(() => !stamp && book.coins.length === 1);
    result.coin = true;
    const buy = async (kind) => {
      await ev(() => {
        stopMotion();
        Object.assign(player, start);
        cam.yaw = start.heading;
      });
      await key('k');
      await click('#buy-' + kind);
      await click('#summon-' + kind);
      await until(() => !paused);
      await ev((kind) => {
        const v = cars.find((c) => c.kind === kind && c.owned);
        if (!v) throw Error('Missing summoned vehicle');
        if (dist(player, v) > 4)
          for (let i = 0; i < 16; i++) {
            const x = v.x + sin((i * PI) / 8) * 2.9,
              y = v.y + cos((i * PI) / 8) * 2.9;
            if (!footBlocked(x, y)) {
              player.x = x;
              player.y = y;
              break;
            }
          }
      }, kind);
      await key('e');
      await until(() => !!player.inCar);
      assert.equal(await ev(() => player.inCar.kind), kind);
    };
    for (const type of [0, 6, 7, 3, 1, 9, 8, 10, 2, 5, 4]) {
      if (type === 8) {
        await tab('prefs');
        await page.locator('#option-hour').focus();
        await key('Home');
        await page.locator('#option-freeze').check();
        await button('Sade');
        await shot('prefs');
        await key('Escape');
        await until(() => shower.visible && !outsideHours() && $('gameTime').textContent.includes('Sade'));
        await shot('night');
        await tab('prefs');
        await button('Pouta');
        await key('Escape');
      }
      if (type === 2) {
        await buy('car');
        await key('l');
        await key('v');
        await key('g');
        await until(() => finder.open && !!player.inCar);
        await key('g');
        await key('f');
        await until(() => !finder.open && player.inCar && lamps && limiter && beam.intensity > 0);
        result.carCamera = true;
      }
      if (type === 4) {
        await key('e');
        await until(() => !player.inCar);
        await buy('bike');
      }
      const before = await cash();
      await go(type);
      const count = await ev(() => book.work.points.length);
      if (type === 10) {
        assert.equal(count, 0);
        await until(() => finder.open && streamJob() && !activeStop());
        await ev(() => {
          for (let j = 0; j < streamPayAt * 90 + 1; j++) step(1 / 90);
        });
        await click('#live-end');
        assert.ok(await ev(() => !book.work && book.streams === 1 && !finder.open));
      }
      for (let i = 0; i < count; i++) {
        if (type === 0 && i === 1) {
          await reload();
          assert.ok(await ev(() => book.work.index === 1 && guide.kind === 'task'));
          result.resume = true;
          await shot('working');
        }
        await ev(() => {
          const pos = activeStop();
          if (!pos) throw Error('No waypoint');
          stopMotion();
          Object.assign(player, safePoint(pos));
          if (player.inCar) Object.assign(player.inCar, { x: pos.x, y: pos.y, speed: 0 });
        });
        if (type === 3) {
          await page.keyboard.down('Shift');
          await page.keyboard.down('w');
        }
        if (type === 6) {
          await key('p');
          assert.ok(
            await ev(async () => {
              await photoAlbum.writes;
              return (await photoRequest('thumbnails')).length === 1 && book.photos === 1;
            }),
          );
          result.photo = true;
        }
        if (type === 7) await key('t');
        await page.waitForFunction((n) => !book.work || book.work.index > n, i);
        if (type === 3) {
          await page.keyboard.up('w');
          await page.keyboard.up('Shift');
        }
      }
      const done = await ev(() => book.done);
      const amount = await ev((i) => contracts[i][2], type);
      assert.equal(await cash(), before + amount + (done % 3 === 0 ? 90 : 0));
      result.jobs.push(type);
      console.log('work', type, 'OK');
    }
    await key('e');
    await until(() => !player.inCar);
    await tab('career');
    await shot('career');
    const before = await cash();
    await click('#award-0');
    assert.ok(await page.locator('#award-0').isDisabled());
    assert.equal(await cash(), before + 50);
    await tab('stuff');
    await click('#car-engine');
    await click('#bike-brake');
    await key('Escape');
    await ev(() => {
      const d = doors.find((d) => !d.bank && !d.civic && !footBlocked(d.x, d.y));
      player.x = d.x;
      player.y = d.y;
      stopMotion();
    });
    await key('f');
    await until(() => !!room);
    await key('k');
    await click('#buy-home');
    await key('k');
    await tab('stuff');
    await page.getByPlaceholder('Kodin nimi').fill('Rantakoti');
    await button('Nimeä');
    await button('Talleta');
    assert.ok(await ev(() => book.safe === 50));
    await button('Nosta');
    assert.ok(await ev(() => book.safe === 0));
    await button('Talleta');
    await button('Valitse suosikiksi');
    await shot('estate');
    await button('Luumu');
    await reload();
    assert.ok(
      await ev(
        () =>
          book.safe === 50 && homeLabel(homeNow()) === 'Rantakoti' && book.primary && book.perks.length === 2,
      ),
    );
    result.house = true;
    await tab('saves');
    const download = page.waitForEvent('download');
    await click('#export-save');
    const backup = await (await download).path();
    const file = page.locator('#import-save');
    await file.setInputFiles({
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    });
    await until(() => $('sheet').textContent.includes('Virheellinen'));
    await file.setInputFiles({
      name: 'save.json',
      mimeType: 'application/json',
      buffer: fs.readFileSync(backup),
    });
    await page.locator('#confirm-restore').waitFor();
    await Promise.all([page.waitForEvent('load'), click('#confirm-restore')]);
    await until(() => ready && clock > 0);
    console.log(
      'restored',
      await ev(() => [!!room, book.done, book.safe, book.best, book.prefs.freeze, book.earned]),
    );
    assert.ok(
      await ev(
        () =>
          !!room &&
          book.done === 11 &&
          book.streams === 1 &&
          book.safe === 50 &&
          book.best.every(Boolean) &&
          book.prefs.freeze &&
          book.earned.length === 1,
      ),
    );
    result.import = true;
    await key('f');
    await until(() => !room);
    // Set up the third wanted star in the open starting street. Exercise live controls.
    await ev(() => {
      stopMotion();
      Object.assign(player, start);
      cam.yaw = start.heading;
      cam.reach = null;
      cam.dist = 4;
      cam.pitch = 0.1;
      wanted(2);
      step(1 / 90);
    });
    assert.ok(await ev(() => !flight || flight.mode === 'off'));
    await ev(() => wanted());
    await until(() => flight?.mode === 'fly' && !$('airwatch').hidden);
    await key('Escape');
    await key('z');
    assert.equal(await ev(() => book.airHits), 0);
    await key('Escape');
    await page.keyboard.down('z');
    await until(() => book.airHits >= 1);
    assert.ok(await ev(() => pulseProp?.root.visible && !book.showPulse));
    await shot('patrol');
    await until(() => flight?.mode === 'land');
    await page.keyboard.up('z');
    await ev(() => {
      for (let i = 0; i < 292; i++) step(1 / 90);
    });
    await shot('landing');
    assert.ok(
      await ev(
        () =>
          book.landings === 1 &&
          flight.root.position.y < flight.initialY - 4 &&
          book.airWait > 0 &&
          player.wanted > 0,
      ),
    );
    await reload();
    assert.ok(await ev(() => book.landings === 1 && book.airWait > 0 && !flight));
    result.patrol = true;
    assert.deepEqual(result.errors, []);
    result.ok = true;
  } catch (e) {
    await shot('journal-error').catch(() => {});
    result.state = await ev(() => ({
      best: book?.best,
      notice: $('notice').textContent,
      task: book?.work,
      paused,
      car: player.inCar?.kind,
      where: pageName,
      cash: player.money,
      coords: [player.x, player.y],
      hour: book?.prefs.hour,
    })).catch(() => null);
    throw e;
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
    fs.writeFileSync(path.join(out, 'journal.json'), JSON.stringify(result, null, 2));
    console.log(result);
  });
