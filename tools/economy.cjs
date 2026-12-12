// End-to-end keyboard and shop tests with a private origin. Only set up positions,
// never grant the player property, cash, a completed job or an ownership flag.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const root = path.dirname(__dirname),
  out = path.join(root, 'qa/latest');
const report = { started: new Date().toISOString(), errors: [], ok: false };
fs.mkdirSync(out, { recursive: true });
async function run() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 660 } });
  const exec = (fn, arg) => page.evaluate(fn, arg),
    key = (k) => page.keyboard.press(k),
    until = (fn) => page.waitForFunction(fn, null, { timeout: 26000 }),
    shot = (n) => page.screenshot({ path: path.join(out, n + '.png') }),
    cash = () => exec(() => player.money),
    click = (id) => page.locator(id).click({ timeout: 6000 });
  page.on('pageerror', (e) => report.errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') report.errors.push(m.text().slice(0, 200));
  });
  await page.route('**/*', (r) =>
    r.request().url() === 'https://game.test/'
      ? r.fulfill({ path: path.join(root, 'index.html') })
      : r.abort(),
  );
  const place = async (kind) => {
    const id = await exec((kind) => {
      const list = doors
        .filter((d) =>
          kind === 'bank'
            ? d.bank && available(d.bank)
            : kind === 'atm'
              ? d.atm
              : !d.bank && !d.atm && !d.civic,
        )
        .sort((a, b) => dist(start, a) - dist(start, b));
      for (const d of list) {
        const p = kind === 'atm' ? d.atm : d;
        if (
          footBlocked(p.x, p.y) ||
          peds.some((o) => dist(o, p) < 3) ||
          blocked(p.x + 2 * p.nx, p.y + 2 * p.ny)
        )
          continue;
        stopMotion();
        player.x = p.x;
        player.y = p.y;
        cam.yaw = player.heading = p.angle + PI;
        cam.reach = null;
        cam.pitch = 0.15;
        cam.dist = 4.5;
        if (kind === 'atm' ? robTarget() === p : entrance() === d) return d.b.id;
      }
    }, kind);
    assert.ok(id, 'reachable ' + kind);
    await until(() => Math.hypot(player.x - player.g.position.x, player.y + player.g.position.z) < 0.02);
    return id;
  };
  const move = async (k, fn) => {
    await page.keyboard.down(k);
    try {
      await until(fn);
    } finally {
      await page.keyboard.up(k);
    }
  };
  const finish = async (gain) => {
    const before = await cash();
    await key('r');
    await until(() => !!player.robbing);
    await exec(() => {
      for (let i = 0; i < 420 && player.robbing; i++) step(1 / 90);
    });
    assert.equal(await cash(), before + gain);
    assert.equal(await exec(() => snapshot().money), before + gain);
  };
  const requirePurchase = async (kind) => {
    await until(() => $('prompt').textContent.includes('Osta sorkkarauta'));
    assert.equal(await exec(() => robTarget()?.kind), kind);
    await key('r');
    assert.ok(
      await exec(
        () =>
          !player.robbing &&
          !property.crowbar &&
          !player.wanted &&
          available(robTarget()) &&
          $('toast').textContent.includes('sorkkaraudan'),
      ),
    );
    assert.equal(await cash(), 150);
    report[kind + 'Locked'] = true;
  };
  const bank = async (first) => {
    await place('bank');
    assert.equal(await exec(() => robTarget()?.kind === 'bank'), false);
    if (first) {
      await until(() => $('toast').hidden);
      await shot('bank');
    }
    await key('f');
    await until(() => !!room?.bank);
    await key('r');
    assert.equal(await exec(() => !!player.robbing), false);
    await move('w', () => atCounter());
    await until(() => player.speed < 0.08);
    if (first) {
      await until(() => $('toast').hidden);
      await requirePurchase('bank');
      await shot('locked');
      await key('k');
      await shot('crowbar');
      await click('#buy-crowbar');
      assert.equal(await cash(), 75);
      assert.ok(
        await exec(
          () =>
            property.crowbar && snapshot().property.crowbar && snapshot().money === 75 && !$('buy-crowbar'),
        ),
      );
      // A stale event must never debit a second time.
      await exec(() => buyCrowbar());
      assert.equal(await cash(), 75);
      await page.reload();
      await until(
        () => ready && room?.bank && atCounter() && $('prompt').textContent.includes('Ryöstä pankki'),
      );
      assert.ok(await exec(() => property.crowbar && player.money === 75));
      report.crowbarRestored = true;
      await shot('counter');
    }
    const heat = await exec(() => player.wanted);
    await finish(1200);
    assert.equal(await exec(() => player.wanted), Math.min(5, heat + 3));
    if (first) {
      await page.reload();
      await until(() => ready && room?.bank && atCounter());
      await key('r');
      assert.equal(await exec(() => !!player.robbing), false);
      assert.ok(await exec(() => waitSeconds(room.bank) > 0 && snapshot().money === player.money));
      report.bankRestored = true;
    }
    await move('s', () => player.y < -2.05);
    await key('f');
    await until(() => !room);
    assert.ok(await exec(() => !footBlocked(player.x, player.y)));
  };
  try {
    await page.goto('https://game.test/');
    await until(() => ready && clock > 0);
    await key('k');
    assert.ok(await page.locator('#buy-bike').isDisabled());
    assert.equal(await cash(), 150);
    await key('k');
    for (const opt of ['bank', 'atm', 'home', null]) {
      await key('b');
      assert.equal(await exec(() => guide?.kind || null), opt);
    }
    report.guide = true;
    await place('atm');
    await requirePurchase('atm');
    await bank(true);
    console.log('bank OK');
    await place('atm');
    await shot('atm');
    await key('r');
    await until(() => !!player.robbing);
    await move('s', () => !player.robbing);
    assert.equal(await cash(), 75 + 1200);
    await place('atm');
    await finish(240);
    await key('r');
    assert.equal(await exec(() => !!player.robbing), false);
    report.atmAndCancel = true;
    console.log('ATM OK');
    const street = await exec(() => {
      for (const p of peds) {
        if (p.type !== 'ped' || p.down > 0 || footBlocked(p.x, p.y - 1.08)) continue;
        stopMotion();
        player.x = p.x;
        player.y = p.y - 1.08;
        cam.yaw = player.heading = 0;
        cam.reach = null;
        if (robTarget() === p) return { id: p.id, cash: p.cash };
      }
    });
    assert.ok(street);
    await finish(street.cash);
    assert.ok(await exec((id) => peds.some((p) => p.id === id && p.flee > 0 && !available(p)), street.id));
    report.pedReward = street.cash;
    const house = await place('home');
    await key('f');
    await until(() => !!room && !room.bank);
    const old = await cash();
    await key('k');
    await click('#buy-home');
    assert.equal(await cash(), old - 650);
    assert.ok(await exec(() => ownsHome(room.b) && !robTarget()));
    await click('[aria-label="Moottoripyörä · Sininen"]');
    await click('#buy-bike');
    assert.equal(await cash(), old - 1070);
    await shot('garage');
    await page.reload();
    await until(() => ready && !!room);
    assert.equal(await exec(() => room.b.id), house);
    assert.ok(await exec(() => ownsHome(room.b) && property.vehicles.bike === 0x1680ce));
    await key('r');
    assert.equal(await exec(() => !!player.robbing), false);
    report.homeRestored = true;
    console.log('home OK');
    await key('f');
    await until(() => !room);
    await bank(false);
    await key('m');
    await page.getByRole('button', { name: 'Lahti', exact: true }).click();
    await until(() => world.name === 'Lahti' && !paused);
    await key('k');
    await click('#buy-car');
    assert.equal(await cash(), old - 1070 + 1200 - 850);
    await click('#summon-bike');
    await until(() => !paused && nearCar()?.kind === 'bike');
    await key('k');
    await click('#summon-bike');
    await until(() => !paused);
    assert.equal(await exec(() => cars.filter((c) => c.kind === 'bike').length), 1);
    assert.equal(await cash(), old - 1070 + 1200 - 850);
    await key('e');
    await until(() => player.inCar?.kind === 'bike');
    await key('k');
    await click('[aria-label="Moottoripyörä · Punainen"]');
    await key('k');
    assert.ok(await exec(() => player.inCar.panels.every((o) => o.material.color.equals(col(0xe54626)))));
    await page.reload();
    await until(() => ready && player.inCar?.kind === 'bike');
    assert.ok(
      await exec(() => player.inCar.paint === 0xe54626 && player.inCar.owned && player.inCar.rider.g.visible),
    );
    await exec(() => {
      cam.orbit = 1.27;
      cam.dist = 2.4;
      cam.pitch = 0.12;
    });
    await until(() => Math.abs(Math.sin(cam.yaw - player.heading - 1.27)) < 0.05);
    await shot('bike');
    await move('w', () => player.inCar.speed > 1.3);
    await page.keyboard.down('d');
    await until(() => player.inCar.roll < -0.003);
    await page.keyboard.up('d');
    await move('Space', () => Math.abs(player.inCar.speed) < 0.3);
    await key('e');
    await until(() => !player.inCar);
    assert.ok(await exec(() => !footBlocked(player.x, player.y)));
    report.bikeRestoredAndRidden = true;
    console.log('bike OK');
    await key('k');
    await click('#summon-car');
    await until(() => !paused);
    await key('k');
    await click('[aria-label="Henkilöauto · Vihreä"]');
    await key('k');
    assert.ok(
      await exec(() =>
        cars.some(
          (c) => c.owned && c.kind === 'car' && c.panels.every((o) => o.material.color.equals(col(0x12876a))),
        ),
      ),
    );
    report.twoVehicles = true;
    // The chase and any resulting sentence must block instant return.
    // The one-time fine leaves both purchases intact.
    const preFine = old - 1070 + 1200 - 850;
    assert.equal(await cash(), preFine);
    await key('k');
    await click('.visit');
    assert.ok(await exec(() => paused && $('shopmsg').textContent.includes('etsintä')));
    await key('k');
    const starsAtCapture = await exec(() => player.wanted);
    const arrested = await exec(() => {
      const officer = peds.find((p) => p.type === 'cop' && p.down <= 0);
      if (!officer) throw Error('No foot patrol after bike reload');
      stopMotion();
      player.x = officer.x + 0.45;
      player.y = officer.y;
      for (let i = 0; i < 150 && player.wanted; i++) step(1 / 90);
      return !player.wanted;
    });
    assert.ok(arrested);
    report.fine = Math.floor(preFine * 0.3);
    assert.equal(await cash(), preFine - report.fine);
    assert.equal(await exec(() => !!inCustody()), starsAtCapture >= 4);
    if (starsAtCapture >= 4) {
      await key('k');
      assert.ok(await exec(() => inCustody() && !paused && $('shop').hidden));
      await exec(() => {
        for (let i = 0; i < 2800 && inCustody(); i++) step(1 / 90);
      });
      assert.ok(
        await exec(() => !room && !player.wanted && !book.jailTime && !footBlocked(player.x, player.y)),
      );
      assert.equal(await cash(), preFine - report.fine);
      report.served = starsAtCapture;
    }
    await key('k');
    await click('.visit');
    await until(() => !paused && !!room);
    assert.equal(await exec(() => room.b.id), house);
    assert.equal(await exec(() => world.name), 'Helsinki');
    assert.equal(await cash(), preFine - report.fine);
    assert.ok(await exec(() => property.vehicles.car === 0x12876a && property.vehicles.bike === 0xe54626));
    report.returnHome = true;
    assert.ok(await exec(() => property.crowbar && snapshot().property.crowbar));
    report.crowbarTravel = true;
    // Load a v2 save from before the tool was added, with insufficient funds.
    await exec(() => {
      const previous = snapshot();
      delete previous.property.crowbar;
      previous.money = 0;
      store(SLOT + '.fixture', previous);
    });
    await page.addInitScript(() => {
      const old = localStorage.getItem('rosvokaupunki.v2.fixture');
      if (old) localStorage.setItem('rosvokaupunki.v2', old);
    });
    await page.reload();
    await until(() => ready && room && clock > 0);
    await key('k');
    assert.ok(await page.locator('#buy-crowbar').isDisabled());
    await exec(() => buyCrowbar());
    assert.ok(
      await exec(
        () =>
          !property.crowbar && player.money === 0 && ownsHome(room.b) && property.vehicles.bike === 0xe54626,
      ),
    );
    report.legacyAndLowFunds = true;
    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    await shot('economy-error').catch(() => {});
    report.state = await exec(() => ({
      stage: $('prompt').textContent,
      menu: $('shopmsg').textContent,
      paused,
      city: world?.name,
      cash: player.money,
      wanted: player.wanted,
      car: player.inCar?.kind,
      x: player.x,
      y: player.y,
    })).catch(() => null);
    throw e;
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
    fs.writeFileSync(path.join(out, 'economy.json'), JSON.stringify(report, null, 2));
    console.log(report);
  });
