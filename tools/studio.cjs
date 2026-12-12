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
    await key('u');
    const reload = async () => {
      await page.reload();
      await until(() => ready && clock > 0.01);
    };
    const desk = () =>
      ev(() => {
        const pc = roomScene.userData.computer;
        player.x = pc.x;
        player.y = pc.y + pc.front * 1.72;
        player.heading = cam.yaw = pc.front === 1 ? PI : 0;
        cam.reach = null;
        stopMotion();
        saveGame();
      });
    await ev(() => {
      const d = doors.find((d) => !d.civic && !d.bank && !d.market && !d.plan);
      player.money = 650;
      interior(d);
    });
    await key('k');
    assert.equal(await ev(() => !!$('studio-build')), false);
    await click('buy-home');
    assert.ok(
      await ev(() => !!homeNow() && !studioTier() && $('studio-build').disabled && player.money === 0),
    );
    await ev(() => {
      changeStudio(0);
      if (studioTier()) throw Error('Insufficient funds');
      player.money = 1000;
      showOffers();
    });
    for (let i = 1; i <= 3; i++) {
      await click('studio-build');
      assert.equal(await ev(() => studioTier()), i);
    }
    await click('studio-tint-1');
    report.home = await ev(() => {
      changeStudio(0);
      return {
        tier: studioTier(),
        cost: 1000 - player.money,
        parts: roomScene.userData.studio.children.length,
        unique: roomScene.children.filter((o) => o.name.startsWith('striimaamo-')).length,
      };
    });
    assert.ok(report.home.parts > 70 && report.home.unique === 1 && report.home.cost === 500);
    await page.locator('#studio-card').scrollIntoViewIfNeeded();
    await shot('studio-shop');
    await key('k');
    await desk();
    await reload();
    assert.ok(
      await ev(
        () =>
          homeNow() &&
          studioTier() === 3 &&
          roomScene.userData.studio &&
          computerReady() &&
          homeStudio().accent === studioColors[1][1],
      ),
    );
    await key('g');
    await ev(() => {
      finder.pitch = 0.16;
    });
    await shot('studio');
    await key('g');
    await key('o');
    await shot('studio-pc');
    assert.equal(await page.locator('#desktop .game-pick').count(), 3);
    await click('pc-stream');
    await until(() => finder.selfie && streamJob());
    const advance = (seconds) =>
      ev((s) => {
        finder.anchor = null;
        for (let i = 0; i < 10 * s; i++) advanceStream(0.1);
        finderHud();
      }, seconds);
    await key('v');
    await advance(6);
    assert.equal(await ev(() => studioIncome(book.work)), 0);
    await key('v');
    await advance(6);
    await shot('studio-live');
    assert.equal(await ev(() => studioIncome(book.work)), 120);
    await key('g');
    await reload();
    assert.ok(await ev(() => studioReady() && studioIncome(book.work) === 120 && !finder.open));
    await key('6');
    await advance(30);
    await click('live-end');
    report.payout = await ev(() => ({ money: player.money, wages: book.wages, tips: book.tips }));
    assert.deepEqual(report.payout, { money: 870, wages: 370, tips: 10 });
    await ev(() => {
      leaveRoom();
      const p = level.userData.lots[0],
        model = housePlans.find((h) => h.floors === 2);
      property.plots.push({ lat: p.lat, lon: p.lon, id: p.id, model: model.id });
      property.homes.push(houseRecord(p, model.id));
      erectHouse(p, model);
      interior(p.door);
    });
    assert.ok(await ev(() => homeNow() && !studioTier()));
    await key('k');
    await click('studio-build');
    await key('k');
    await key('6');
    assert.ok(await ev(() => roomScene.userData.computer.up && !studioReady() && !finder.open));
    await ev(() => {
      layoutNow().upper = true;
    });
    await desk();
    await reload();
    assert.ok(
      await ev(() => studioReady() && studioTier() === 1 && layoutNow().upper && player.money === 770),
    );
    await key('g');
    await shot('studio-upper');
    await key('g');
    report.upstairs = true;
    await ev(() => {
      leaveRoom();
      mount(presets[0]);
    });
    const prep = () =>
      ev(() => {
        cooldowns.dispute = 0;
        const p = peds.find((v) => v.type === 'ped');
        Object.assign(p, {
          x: player.x + 1.03 * sin(cam.yaw) + 0.65 * cos(cam.yaw),
          y: player.y + 1.03 * cos(cam.yaw) - 0.65 * sin(cam.yaw),
          wait: 4,
          heading: cam.yaw + PI,
          flee: 0,
        });
        fanSays(p, 'Moi!', 20);
        return !!listenerNear(1.58);
      });
    await key('1');
    assert.ok(await ev(() => !activeDispute()));
    assert.ok(await prep());
    await key('1');
    assert.ok(await ev(() => activeDispute() && !canMeet()));
    await until(() => !$('speech').hidden && $('speech').textContent.includes('puhua minulle'));
    assert.ok(
      await ev(() => abs(player.parts.lArm.rotation.x) < 0.4 && abs(player.parts.rArm.rotation.x) < 0.4),
    );
    report.verbalOnly = true;
    await key('g');
    assert.ok(await ev(() => !finder.open));
    await until(() => !$('speech').hidden && $('toast').hidden);
    await until(() => $('speech').textContent.includes('rauhassa'));
    await shot('dispute');
    const before = await ev(() => book.dispute.remaining);
    await reload();
    assert.ok(
      await ev(
        (t) => activeDispute() && book.dispute.remaining <= t && !!disputeActor && !!listenerNear(1.58),
        before,
      ),
    );
    report.resumed = true;
    await key('v');
    assert.ok(await ev(() => book.settled === 1 && !activeDispute() && !player.wanted));
    await key('1');
    assert.ok(await ev(() => !activeDispute()));
    assert.ok(await prep());
    await key('1');
    await key('u');
    await app('services');
    await shot('police-report');
    const money = await ev(() => player.money);
    await click('phone-report');
    await key('7');
    assert.ok(
      await ev(
        (m) =>
          !paused &&
          book.reports === 1 &&
          player.wanted === 1 &&
          player.money === m &&
          book.dispute.by === 'player',
        money,
      ),
    );
    assert.ok(await prep());
    await key('1');
    await ev(() => {
      book.dispute.remaining = 0.07;
    });
    await until(() => !activeDispute());
    assert.ok(await ev(() => book.reports === 2 && book.dispute.by === 'other'));
    await reload();
    report.disputes = await ev(() => ({
      reports: book.reports,
      settled: book.settled,
      by: book.dispute.by,
      status: book.dispute.status,
    }));
    assert.deepEqual(report.disputes, { reports: 2, settled: 1, by: 'other', status: 'reported' });

    await ev(() => {
      player.wanted = 0;
      syncCops();
      cooldowns.dispute = 0;
    });
    assert.ok(await prep());
    await key('1');
    await key('7');
    assert.ok(await ev(() => book.reports === 3 && player.wanted === 1 && book.dispute.by === 'player'));
    report.keyReport = true;
    assert.deepEqual(report.errors, []);
    report.ok = true;
  } catch (e) {
    report.failure = String(e.stack).slice(0, 600);
    await shot('studio-failure');
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(out, 'studio.json'), JSON.stringify(report, null, 2));
    console.log(report);
    await browser.close();
  }
})();
