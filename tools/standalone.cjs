// Final delivery test. Called separately for the actual distributed HTML via file://.
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const files = require('node:path');
const gamePath = files.resolve(process.argv[2] || 'index.html');
const target = files.resolve(process.argv[3] || 'qa/latest/offline.json');
const catalogue = files.resolve(process.argv[4] || 'qa/latest/details.html');
const houseBook = files.resolve(process.argv[5] || 'qa/latest/houses.html');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const ctx = await browser.newContext({ offline: true, viewport: { width: 1152, height: 720 } });
    const page = await ctx.newPage();
    const report = { at: new Date().toISOString(), errors: [] };
    page.on('pageerror', (e) => report.errors.push(e.message));
    const until = (f) => page.waitForFunction(f, null, { timeout: 24000 });
    const exec = (fn) => page.evaluate(fn);
    const key = (k) => page.keyboard.press(k);
    // Exercise the bundled dialogue without depending on an optional local model.
    await page.addInitScript(()=>localStorage.setItem('rosvo.npc.v1.enabled','false'));
    await page.goto(pathToFileURL(gamePath).href);
    await until(() => ready && clock > 0);
    await key('u');
    report.parks = await exec(() => ({
      count: level.userData.parks.length,
      models: new Set(level.userData.parks.flatMap((p) => p.list.map((a) => a.id))).size,
    }));
    assert.deepEqual(report.parks, { count: 10, models: 100 });
    await page.locator('#app-services').click();
    await page.locator('#park-menu').click();
    assert.equal(await page.locator('[id^="park-visit-"]').count(), 10);
    await page.locator('#phone-home').click();
    report.apps = await page
      .locator('#phone .ph-icon, #app-games, #app-gallery, #app-tube, #app-music')
      .count();
    assert.equal(report.apps, 20);
    await page.locator('#phone-pocket').click();
    report.pocket = await page.locator('.ph-icon').count();
    assert.equal(report.pocket, 15);
    await page.locator('#app-field').click();
    assert.equal(await page.locator('[id^="field-visit-"]').count(), 10);
    await page.locator('#phone-home').click();
    await page.locator('#phone-first').click();
    await page.locator('#app-music').click();
    assert.equal(await page.locator('.radio-item').count(), 26);
    await page.locator('#radio-play').click();
    await until(() => !radio.audio.paused && radio.audio.currentTime > 0.1);
    report.radio = await exec(() => ({
      bundled: radioSongs.filter((s) => s.bundled).length,
      stations: radioStations.length,
      playing: radio.loaded,
    }));
    await page.locator('#radio-play').click();
    await page.locator('#phone-home').click();
    await page.locator('#app-games').click();
    assert.equal(await page.locator('.game-pick').count(), 3);
    await page.locator('#play-pairs').click();
    await page.locator('.pair-board button').first().click();
    assert.equal(await page.locator('.pair-board .face').count(), 1);
    await page.locator('#phone-home').click();
    report.arcade = true;
    await page.locator('#phone-more').click();
    assert.equal(await page.locator('.ph-icon').count(), 14);
    await page.locator('#app-stores').click();
    await page.locator('#market-online').click();
    await until(() => $('market-pay') && $('market-pay').disabled);
    await page.locator('#add-apple').click();
    assert.equal(await page.locator('#market-pay').textContent(), 'Maksa 2 €');
    await key('Escape');
    assert.ok(await exec(() => player.money === 150 && !book.market.bag.apple));
    report.store = true;
    await key('u');
    await page.locator('#app-plots').click();
    await page.getByRole('button', { name: 'Hovi', exact: true }).click();
    await page.getByRole('button', { name: 'Revontuli', exact: true }).click();
    report.plotMenu = await exec(() => ({
      plans: housePlans.length,
      sites: level.userData.lots.length,
      last: $('offers').innerText.includes('Revontuli Hovi'),
      canBuy: !$('lot-buy').disabled,
    }));
    assert.deepEqual(report.plotMenu, { plans: 66, sites: 3, last: true, canBuy: true });
    await key('Escape');
    await key('g');
    await until(() => finder.open && !$('viewfinder').hidden);
    let downloads = 0;
    page.on('download', () => downloads++);
    await key('v');
    await until(() => finder.selfie && player.group.visible);
    await key('p');
    await page.locator('#lens-gallery').click();
    await until(() => $('photo-grid')?.childElementCount === 1);
    await page.locator('#photo-grid button').click();
    await until(() => $('photo-large')?.naturalWidth > 0);
    report.photo = await exec(() => book.photos === 1 && !photoAlbum.temporary.size);
    assert.ok(report.photo && downloads === 0);
    await page.locator('#post-open').click();
    await page.locator('#tube-caption').fill('Hei Helsingistä!');
    await page.locator('#tube-publish').click();
    await until(() => $('photo-grid')?.textContent.includes('Hei Helsingistä!'));
    await key('Escape');
    await page.reload();
    await until(() => ready && clock > 0);
    await key('u');
    await page.locator('#app-tube').click();
    await until(() => $('photo-grid')?.textContent.includes('Hei Helsingistä!'));
    report.tube = true;
    await page.locator('#tube-feed').click();
    await until(
      () =>
        document.querySelectorAll('.tube-card').length >= 12 &&
        [...document.querySelectorAll('.tube-card img')].every((i) => i.naturalWidth === 720),
    );
    report.tubeFeed = await exec(() => tubeEntries.length === 24 && book.photos === 1 && !$('post-open'));
    assert.ok(report.tubeFeed);
    await page.locator('#tube-chat').click();
    await page.locator('#tube-input').fill('Pete, miten koulussa meni?');
    await key('Enter');
    await until(() => $('tube-messages').textContent.includes('tuplatunti'));
    report.tubeChat = await exec(
      () => paused && !book.work && !finder.open && !tubeTalk.timer && player.money === 150,
    );
    assert.ok(report.tubeChat);
    await page.locator('#tube-fans').click();
    report.fans = await exec(() => document.querySelectorAll('.fan-grid button:enabled').length);
    assert.equal(report.fans, 2);
    await page.locator('#tube-posts').click();
    await until(() => $('photo-grid')?.textContent.includes('Hei Helsingistä!'));

    await page.locator('#album-toggle').click();
    await until(
      () =>
        $('photo-grid')?.childElementCount === 1 && $('photo-grid').querySelector('img')?.naturalWidth > 0,
    );
    report.galleryRestored = true;
    await page.locator('#album-camera').click();
    await page.locator('#lens-job').click();
    await until(() => streamJob() && finder.open && !$('live-data').hidden);
    await until(() => book.work.onAir > 0.1);
    assert.ok(await exec(() => !activeStop() && book.work.points.length === 0 && !liveVoice.track));
    await page.locator('#live-input').fill('Hei offline');
    await key('Enter');
    report.liveChat = await exec(
      () => $('live-history').textContent.includes('Hei offline') && book.work.engagement > 0,
    );
    assert.ok(report.liveChat);
    await page.locator('#live-input').fill('sanokaa 67');
    await key('Enter');
    await until(() => document.querySelectorAll('.chat-line.chorus').length === 12);
    report.chorus = await exec(
      () =>
        new Set(
          [...document.querySelectorAll('.chat-line.chorus')]
            .filter((r) => r.querySelector(':scope > div > span').textContent === '67')
            .map((r) => r.dataset.actor),
        ).size,
    );
    assert.equal(report.chorus, 12);
    await page.locator('#live-input').fill('onko kiva päivä?');
    await key('Enter');
    report.daily = await exec(
      () =>
        [...$('live-history').children].some(
          (r) => r.dataset.actor === 'Pete' && r.textContent.includes('pitkä koulupäivä'),
        ) &&
        [...$('live-history').children].some(
          (r) => r.dataset.actor === 'Liisa' && r.textContent.includes('On!'),
        ),
    );
    assert.ok(report.daily);
    await page.locator('#sight-open').click();
    await page.locator('#visit-helsinki').click();
    await until(() => tour.site?.id === 'helsinki' && sightPay(book.work) === 120);
    report.landmark = await exec(() => inSight() && player.money === 150 && !!sightPreviews.helsinki);
    assert.ok(report.landmark);
    await key('Escape');
    await key('j');
    await page.getByRole('button', { name: 'Keskeytä työ', exact: true }).click();
    await key('Escape');
    report.finder = await exec(() => !book.work && !finder.open && !paused && player.money === 150);
    assert.ok(report.finder);
    await key('b');
    await until(() => guide && guide.kind === 'bank' && $('waypoint').textContent.includes('Pankki'));
    report.guide = await exec(() => $('waypoint').textContent);
    // Walk from default spawn to the bank with live key input, no teleporting.
    const path = await exec(() => {
      const d = guide.target;
      return {
        forward: (d.x - player.x) * sin(cam.yaw) + (d.y - player.y) * cos(cam.yaw),
        right: (d.x - player.x) * cos(cam.yaw) - (d.y - player.y) * sin(cam.yaw),
      };
    });
    const strafe = path.right < 0 ? 'a' : 'd',
      forward = path.forward < 0 ? 's' : 'w';
    const axis = async (k, part) => {
      await page.keyboard.down(k);
      try {
        await page.waitForFunction(
          (part) => {
            const d = guide.target;
            const dx = d.x - player.x,
              dy = d.y - player.y;
            return (
              entrance() === d ||
              Math.abs(
                part === 'strafe'
                  ? dx * cos(cam.yaw) - dy * sin(cam.yaw)
                  : dx * sin(cam.yaw) + dy * cos(cam.yaw),
              ) < 0.7
            );
          },
          part,
          { timeout: 22000 },
        );
      } finally {
        await page.keyboard.up(k);
      }
    };
    if (Math.abs(path.forward) > 0.8) await axis(forward, 'forward');
    if (Math.abs(path.right) > 0.8) await axis(strafe, 'strafe');
    assert.ok(await exec(() => entrance()?.bank));
    await key('f');
    await until(() => !!room?.bank);
    report.walkFromSpawn = await exec(() => ({
      bank: !!room.bank,
      city: world.name,
      wanted: player.wanted,
      cash: player.money,
    }));
    assert.equal(report.walkFromSpawn.wanted, 0);
    assert.equal(report.walkFromSpawn.cash, 150);
    await page.reload();
    await until(() => ready && !!room?.bank && clock > 0);
    await key('k');
    await page.locator('#buy-crowbar').click();
    assert.ok(await exec(() => snapshot().property.crowbar && snapshot().money === 75));
    await page.reload();
    await until(() => ready && !!room?.bank && clock > 0);
    report.gear = await exec(() => ({ crowbar: property.crowbar, balance: player.money }));
    assert.deepEqual(report.gear, { crowbar: true, balance: 75 });
    await key('f');
    await until(() => !room);
    report.exitSafe = await exec(() => !footBlocked(player.x, player.y));
    assert.ok(report.exitSafe);
    const click = (id) => page.locator(id).click();
    const button = (n) => page.getByRole('button', { name: n, exact: true }).click();
    await click('#map');
    await until(() => paused && pageName === 'atlas');
    await button('+');
    await button('Oma sijainti');
    await button('Ovet');
    await click('#tab-prefs');
    await page.locator('#option-volume').focus();
    await key('Home');
    await page.locator('#option-contrast').check();
    await page.locator('#option-large').check();
    await page.locator('#option-shadows').uncheck();
    await page.locator('#option-quality').focus();
    await key('Home');
    await button('Sumu');
    await key('Escape');
    await until(() => scene.fog.density > 0.015 && !paused);
    report.options = await exec(() => ({
      large: document.body.classList.contains('boldHints'),
      contrast: document.body.classList.contains('contrast'),
      shadows: renderer.shadowMap.enabled,
      quality: book.prefs.quality,
      volume: book.prefs.volume,
    }));
    assert.deepEqual(report.options, {
      large: true,
      contrast: true,
      shadows: false,
      quality: 0.5,
      volume: 0,
    });
    await key('j');
    await click('#tab-stuff');
    await page.locator('#jacket').evaluate((e) => {
      e.value = '#346eee';
      e.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await button('Käytä väriä');
    assert.ok(await exec(() => book.jacket === 0x346eee));
    const beforeZoom = await exec(() => cam.dist);
    await key('c');
    assert.notEqual(await exec(() => cam.dist), beforeZoom);
    await key('x');
    assert.ok(
      await exec(() => cam.pitch === 0.195 && cam.orbit === 0 && Math.abs(cam.yaw - player.heading) < 0.01),
    );
    await key('CapsLock');
    await key('q');
    await until(() => toggleRun && autoWalk);
    await key('q');
    await key('CapsLock');
    assert.ok(await exec(() => !toggleRun && !autoWalk));
    await key('j');
    await click('#tab-jobs');
    await click('#work-9');
    await until(() => !!book.work);
    await key('j');
    await button('Keskeytä työ');
    assert.ok(await exec(() => !book.work && player.money === 75));
    await key('Escape');
    await page.reload();
    await until(() => ready && clock > 0);
    assert.ok(
      await exec(
        () => book.jacket === 0x346eee && book.prefs.weather === 'fog' && !book.work && player.money === 75,
      ),
    );
    report.extras = true;
    await key('n');
    await button('Uimahalli');
    await button('Mene ovelle');
    await until(() => !paused && entrance()?.civic === 'pool');
    await key('f');
    await until(() => room?.civic === 'pool');
    await page.keyboard.down('w');
    await until(() => poolDepth(player.x, player.y) > 1.1);
    await page.keyboard.up('w');
    await page.reload();
    await until(() => ready && clock > 0.01);
    report.savedPool = await exec(
      () =>
        room?.civic === 'pool' &&
        poolDepth(player.x, player.y) > 1.1 &&
        player.parts.head.getWorldPosition(V()).y > 0.04,
    );
    assert.ok(report.savedPool);
    report.publicSites = await exec(() => level.userData.civic.map((d) => publicSites[d.civic].name));
    assert.equal(report.publicSites.length, 4);
    assert.deepEqual(report.errors, []);
    const gallery = await ctx.newPage();
    await gallery.goto(pathToFileURL(catalogue).href);
    report.gallery = await gallery.evaluate(async () => {
      const pictures = [...document.images];
      await Promise.all(
        pictures.map((p) => {
          p.loading = 'eager';
          return p.decode();
        }),
      );
      return {
        items: document.querySelectorAll('li').length,
        images: pictures.length,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    assert.deepEqual(report.gallery, { items: 100, images: 17, overflow: false });
    await gallery.setViewportSize({ width: 385, height: 810 });
    assert.equal(await gallery.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const parks = files.resolve(process.argv[6] || 'qa/latest/parks.html');
    await gallery.goto(pathToFileURL(parks).href);
    report.parkGuide = await gallery.evaluate(async () => {
      await Promise.all([...document.images].map((p) => p.decode()));
      return { images: document.images.length, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    assert.deepEqual(report.parkGuide, { images: 100, overflow: false });
    await gallery.goto(pathToFileURL(houseBook).href);
    report.houses = await gallery.evaluate(async () => {
      await Promise.all([...document.images].map((p) => p.decode()));
      return { images: document.images.length, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    assert.deepEqual(report.houses, { images: 66, overflow: false });
    await gallery.selectOption('#series', '9');
    await gallery.selectOption('#floors', '2');
    await gallery.selectOption('#sort', '-1');
    assert.equal(await gallery.locator('article:visible').count(), 3);
    assert.ok((await gallery.locator('article:visible h2').first().textContent()).includes('Revontuli Hovi'));
    await gallery.setViewportSize({ width: 1280, height: 840 });
    await gallery.selectOption('#series', '');
    await gallery.selectOption('#floors', '');
    await gallery.selectOption('#sort', '0');
    assert.equal(await gallery.locator('article:visible').count(), 66);
    assert.equal(await gallery.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await gallery.screenshot({ path: files.resolve('qa/latest/housebook.png') });
    report.offline = true;
    console.log(report);
    fs.writeFileSync(target, JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.stack);
  process.exitCode = 1;
});
