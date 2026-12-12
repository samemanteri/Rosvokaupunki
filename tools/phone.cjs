const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const out = path.resolve('qa/latest'),
  result = { started: new Date().toISOString(), errors: [], ok: false };
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1180, height: 840 } });
  page.setDefaultTimeout(15500);
  const ev = (fn, v) => page.evaluate(fn, v),
    key = (k) => page.keyboard.press(k),
    until = (fn) => page.waitForFunction(fn);
  const button = (name) => page.getByRole('button', { name, exact: true }).click();
  const shot = (name) => page.screenshot({ path: path.join(out, name + '.png') });
  page.on('pageerror', (e) => {
    if (result.errors.length < 4) result.errors.push(e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') result.errors.push(m.text().slice(0, 200));
  });
  await page.route('**/*', (r) =>
    r.request().url() === 'https://game.test/' ? r.fulfill({ path: path.resolve('index.html') }) : r.abort(),
  );
  try {
    await page.goto('https://game.test/');
    await until(() => ready && clock > 0.01);
    const click = (id) => page.locator('#' + id).click();
    const app = (id) => click('app-' + id),
      home = () => click('phone-home');
    await key('u');
    await until(() => paused && !$('phone').hidden);
    await shot('phone');
    result.apps = await page.locator('.ph-icon, #app-games, #app-gallery, #app-tube, #app-music').count();
    assert.equal(result.apps, 20);
    const time = await ev(() => clock);
    // A brand new player can chat before taking a photo or accepting a job.
    await app('tube');
    await click('tube-chat');
    await until(() => $('tube-input') && paused && !finder.open && !book.work);
    const input = page.locator('#tube-input');
    const written = async (text) => {
      await input.fill(text);
      await key('Enter');
      await until(() => !tubeTalk.pending.length);
    };
    assert.equal(await page.locator('.tube-rooms button').count(), 13);
    await input.fill('    ');
    await key('Enter');
    assert.equal(await page.locator('#tube-messages .mine').count(), 0);
    await input.fill('');
    await button('Onko kiva päivä?');
    await until(
      () => !tubeTalk.pending.length && $('tube-messages').textContent.includes('pitkä koulupäivä'),
    );
    await shot('tube-chat');
    await written('sanokaa 67');
    const chorus = await ev(
      () =>
        new Set(
          [...document.querySelectorAll('.tube-msg:not(.mine)')]
            .filter((e) => e.querySelector('.tube-bubble span').textContent === '67')
            .map((e) => e.dataset.actor),
        ).size,
    );
    assert.equal(chorus, 12);
    await input.fill('Petelle <b>tekstinä</b> ');
    await input.press('u');
    await input.press('g');
    await input.press('p');
    await key('Enter');
    await until(() => !tubeTalk.pending.length);
    assert.ok(
      await ev(
        () =>
          $('tube-messages').textContent.includes('<b>tekstinä</b> ugp') &&
          !document.querySelector('.mine b') &&
          !book.photos &&
          !finder.open &&
          paused,
      ),
    );
    await input.fill('Sanokaa ryhmäviesti');
    await key('Enter');
    await click('tube-person-11');
    await written('Mitä söit koulussa?');
    assert.ok(
      await ev(
        () =>
          document.querySelectorAll('.tube-msg:not(.mine)').length === 2 &&
          $('tube-messages').textContent.includes('makaronilaatikkoa') &&
          !$('tube-messages').textContent.includes('ryhmäviesti'),
      ),
    );
    await page.setViewportSize({ width: 390, height: 800 });
    await shot('tube-chat-small');
    assert.ok(
      await ev(
        () =>
          $('dialog').scrollWidth <= $('dialog').clientWidth + 1 &&
          $('tube-send').getBoundingClientRect().right <= innerWidth &&
          $('tube-send').getBoundingClientRect().bottom <= innerHeight,
      ),
    );
    await input.fill('a'.repeat(220));
    assert.equal((await input.inputValue()).length, 160);
    await key('Enter');
    await until(() => !tubeTalk.pending.length);
    assert.ok(await ev(() => $('tube-messages').scrollWidth <= $('tube-messages').clientWidth + 1));
    await click('tube-person-10');
    await written('Mitä teet?');
    assert.ok(
      await ev(
        () =>
          $('tube-messages').textContent.includes('Piirrän') &&
          !$('tube-messages').textContent.includes('makaroni'),
      ),
    );
    await click('tube-all');
    assert.equal(
      await page
        .locator('#tube-messages .tube-msg:not(.mine) .tube-bubble span')
        .filter({ hasText: 'ryhmäviesti' })
        .count(),
      12,
    );
    await page.setViewportSize({ width: 1180, height: 840 });
    await click('tube-posts');
    assert.ok(await ev(() => !tubeTalk.timer && !tubeTalk.current && !$('tube-input')));
    await click('tube-chat');
    await until(() => $('tube-messages').textContent.includes('ryhmäviesti'));
    page.once('dialog', (d) => d.dismiss());
    await click('tube-clear');
    assert.ok(await ev(() => $('tube-messages').textContent.includes('ryhmäviesti')));
    page.once('dialog', (d) => d.accept());
    await click('tube-clear');
    assert.equal(await page.locator('#tube-messages .mine').count(), 0);
    await click('tube-person-11');
    assert.ok(await ev(() => $('tube-messages').textContent.includes('makaronilaatikkoa')));
    await click('tube-posts');
    // Test time passing in the fixed-step worker without spending a minute in the browser.
    assert.equal(await page.locator('.tube-strip img').count(), 4);
    assert.ok(await ev(() => book.tube.order.length === 12 && !book.photos));
    await click('tube-more');
    await until(
      () =>
        document.querySelectorAll('.tube-card').length === 12 &&
        [...document.querySelectorAll('.tube-card img')].every((i) => i.naturalWidth === 720),
    );
    await shot('tube-feed');
    assert.equal(
      await ev(
        () => new Set([...document.querySelectorAll('.tube-author b')].map((e) => e.textContent)).size,
      ),
      12,
    );
    await page.locator('.tube-enlarge').first().click();
    await until(() => document.querySelector('.tube-full img')?.naturalWidth === 720);
    await page.locator('.tube-full .tube-heart').click();
    await shot('tube-friend');
    await click('tube-back');
    assert.equal(await page.locator('.tube-cards .tube-heart').first().getAttribute('aria-pressed'), 'true');
    await page.locator('.tube-cards .tube-heart').first().click();
    assert.ok(await ev(() => book.tube.likes.length === 0));
    await page.locator('.tube-cards .tube-heart').first().click();
    await page.locator('.tube-dm').first().click();
    assert.ok(await ev(() => tubeTalk.selected === 10));
    await written('Laita kuva');
    await page.locator('.tube-inline').click();
    assert.ok(
      await ev(
        () =>
          document.querySelector('.tube-full .tube-author b').textContent === 'Liisa' &&
          book.tube.order[0] === 'avenue' &&
          !$('post-open') &&
          !book.photos,
      ),
    );
    await page.setViewportSize({ width: 390, height: 800 });
    await click('tube-back');
    assert.ok(await ev(() => $('dialog').scrollWidth <= $('dialog').clientWidth + 1));
    await shot('tube-feed-small');
    await page.setViewportSize({ width: 1180, height: 840 });
    await click('tube-chat');
    await click('tube-all');
    await written('Pete, laita kuva!');
    assert.ok(await ev(() => book.tube.order[0] === 'pete'));
    await button('Laittakaa kuvia');
    await until(() => !tubeTalk.pending.length);
    assert.equal(await page.locator('.tube-inline').count(), 4);
    assert.ok(
      await ev(() => {
        const k = book.tube.order.length;
        tickTube(60);
        const advanced = book.tube.order.length === k + 1;
        for (let i = 0; i < 30; i++) tickTube(60);
        return (
          advanced &&
          new Set(book.tube.order).size === 24 &&
          book.tube.order.length === 24 &&
          !book.photos &&
          readTube({ order: ['liisa', 'liisa', '__proto__'], likes: ['foo'] }).order.length === 12 &&
          readTube().likes.length === 0 &&
          snapshot().book.tube.likes[0] === 'liisa'
        );
      }),
    );
    await click('tube-feed');
    await until(
      () =>
        document.querySelectorAll('.tube-card').length === 24 &&
        [...document.querySelectorAll('.tube-card img')].every((i) => i.naturalHeight === 480),
    );
    assert.ok(
      await ev(
        () => !book.tube.unread.length && !book.photos && new Set(tubeEntries.map((p) => p.src)).size === 24,
      ),
    );
    result.feed = {
      people: 12,
      images: 24,
      privateRequest: true,
      publicRequest: true,
      automatic: true,
      small: true,
    };
    await click('tube-chat');
    await input.fill('terveiset_474');
    await key('Enter');
    await click('to-phone');
    assert.ok(
      await ev(
        (t) =>
          clock === t &&
          !tubeTalk.timer &&
          !tubeTalk.current &&
          !$('tube-input') &&
          !JSON.stringify(snapshot()).includes('terveiset_474') &&
          !book.work &&
          player.money === 150,
        time,
      ),
    );
    result.channelChat = {
      members: chorus,
      group: true,
      private: true,
      quickReplies: true,
      noJob: true,
      isolated: true,
      clear: true,
      small: true,
    };

    await app('calc');
    for (const k of ['1', '2', '0', '+', '2', '4', '0', '=']) await button(k);
    assert.equal(await page.locator('#calc-result').textContent(), '360');
    for (const k of ['÷', '0', '=']) await button(k);
    assert.equal(await page.locator('#calc-result').textContent(), 'Virhe');
    await home();
    await app('notes');
    await page.locator('#phone-note').fill('Uusi koti · Ranta <b>180 €</b>');
    await page.locator('#phone-note').press('u');
    await click('note-location');
    const text = await page.locator('#phone-note').inputValue();
    assert.ok(text.includes('Helsinki') && text.includes('</b>u'));
    assert.equal(await ev(() => clock), time);
    await home();
    await app('wallet');
    await shot('wallet');
    assert.ok(await ev(() => player.money === 150 && $('phone').textContent.includes('Puuttuu 210 €')));
    result.pauseAndBalance = true;
    await home();
    await app('garage');
    await button('‹ Koti');
    await app('homes');
    await home();
    for (const [id, sel] of [
      ['plots', '#blueprint'],
      ['shop', '#offers'],
      ['map', '#atlas'],
      ['look', '#mirror'],
      ['jobs', '#work-0'],
      ['career', '#sheet'],
      ['prefs', '#option-volume'],
      ['saves', '#sheet'],
      ['travel', '#cities'],
    ]) {
      await app(id);
      await page.locator(sel).waitFor({ state: 'visible' });
      await click('to-phone');
      assert.ok(await ev(() => paused && !$('phone').hidden && !closeCatalogue && !closeFitting));
    }
    result.shortcuts = true;
    await app('camera');
    await until(() => finder.open && !paused);
    const files = [];
    page.on('download', (d) => files.push(d.suggestedFilename()));
    await click('lens-photo');
    await until(() => !paused && book.photos === 1);
    await click('lens-gallery');
    await until(() => $('photo-grid')?.childElementCount === 1);
    await click('album-camera');
    await click('lens-flip');
    await until(() => finder.selfie && player.group.visible);
    await key('p');
    await until(() => book.photos === 2);
    await click('lens-gallery');
    await until(() => $('photo-grid')?.childElementCount === 2);
    await until(() => [...document.querySelectorAll('#photo-grid img')].every((i) => i.naturalWidth > 0));
    await shot('gallery');
    await key('Escape');
    await page.reload();
    await until(() => ready && clock > 0);
    await click('phone-key');
    await app('gallery');
    await until(() => $('photo-grid')?.childElementCount === 2 && book.photos === 2);
    await page.locator('#photo-grid button').first().click();
    await until(() => $('photo-large')?.naturalWidth > 0);
    await shot('game-photo');
    assert.equal(files.length, 0);
    result.photosAfterReload = 2;
    result.autoDownloads = files.length;
    const dl = page.waitForEvent('download');
    await click('photo-export');
    assert.ok((await dl).suggestedFilename().endsWith('.png'));
    result.explicitExport = true;
    await click('post-open');
    await page.locator('#tube-caption').fill('Uusi omakuva Helsingissä <b>moi</b>');
    await click('tube-publish');
    await until(
      () => $('photo-grid')?.childElementCount === 1 && $('photo-grid').textContent.includes('<b>moi</b>'),
    );
    assert.equal(await page.locator('#photo-grid b b').count(), 0);
    await page.reload();
    await until(() => ready && clock > 0);
    await key('u');
    await app('tube');
    await until(
      () => $('photo-grid')?.childElementCount === 1 && $('photo-grid').textContent.includes('<b>moi</b>'),
    );
    assert.ok(await ev(() => book.tube.order.length === 24 && book.tube.likes[0] === 'liisa'));
    result.feed.restored = true;
    await click('tube-chat');
    assert.ok(
      await ev(
        () =>
          tubeTalk.selected === -1 &&
          !$('tube-messages').textContent.includes('terveiset_474') &&
          tubeTalk.threads.size === 1,
      ),
    );
    await click('tube-posts');
    await page.locator('#photo-grid button').click();
    await until(() => $('photo-large')?.naturalWidth > 0);
    await click('post-open');
    await page.locator('#tube-caption').fill('Ensimmäinen omakuva Helsingissä!');
    await click('tube-publish');
    await until(
      () => $('photo-grid')?.childElementCount === 1 && $('photo-grid').textContent.includes('Ensimmäinen'),
    );
    await page.locator('#photo-grid button').click();
    await until(() => $('photo-large')?.naturalWidth > 0);
    assert.equal(await page.locator('.tube-comments > div').count(), 2);
    await shot('tube-post');
    await click('photo-back');
    await click('album-toggle');
    await until(() => $('photo-grid')?.childElementCount === 2);
    await page.locator('#photo-grid button').last().click();
    await until(() => $('photo-large')?.naturalWidth > 0);
    await click('post-open');
    await page.locator('#tube-caption').fill('Kultainen tunti keskustassa');
    await click('tube-publish');
    await until(() => $('photo-grid')?.childElementCount === 2 && !!document.querySelector('.channel-title'));
    await until(() => [...document.querySelectorAll('#photo-grid img')].every((i) => i.naturalWidth > 0));
    await shot('tube');
    await page.locator('#photo-grid button').first().click();
    page.once('dialog', (d) => d.accept());
    await click('post-remove');
    await until(
      () => $('photo-grid')?.childElementCount === 1 && $('photo-grid').textContent.includes('Ensimmäinen'),
    );
    await click('album-toggle');
    await until(() => $('photo-grid')?.childElementCount === 2);
    await page.locator('#photo-grid button').first().click();
    result.tube = {
      posted: 2,
      restored: true,
      comments: 2,
      edited: true,
      unpublished: true,
      keptOriginal: true,
    };
    await button('Seuraava kuva');
    await until(() => $('photo-large')?.naturalWidth > 0);
    page.once('dialog', (d) => d.dismiss());
    await click('photo-remove');
    assert.ok(await ev(() => !!$('photo-large')));
    page.once('dialog', (d) => d.accept());
    await click('photo-remove');
    await until(() => $('photo-grid')?.childElementCount === 1);
    result.delete = true;
    await click('to-phone');
    await app('notes');
    assert.equal(await page.locator('#phone-note').inputValue(), text);
    result.noteAfterReload = true;
    await home();
    await app('services');
    await click('phone-pool');
    await until(() => !paused && entrance()?.civic === 'pool');
    result.pool = true;
    await key('u');
    await page.setViewportSize({ width: 390, height: 800 });
    await shot('phone-small');
    assert.ok(await ev(() => $('dialog').scrollWidth <= $('dialog').clientWidth + 1));
    await key('u');
    await until(() => !paused && $('phone').hidden);
    await key('u');
    await click('phone-save');
    assert.equal(await ev(() => snapshot().book.memo), text);
    await key('u');
    await app('gallery');
    await until(() => $('photo-grid')?.childElementCount === 1);
    await click('album-camera');
    await ev(() => {
      window.originalPhotoWrite = changePhoto;
      changePhoto = async () => {
        throw Error('Storage disabled');
      };
    });
    await key('p');
    await click('lens-gallery');
    await until(() => $('photo-grid')?.innerText.includes('Vain tämä istunto'));
    await page.locator('#photo-grid button').first().click();
    await until(() => $('photo-large')?.naturalWidth > 0);
    assert.equal(files.length, 1);
    result.temporary = true;
    assert.deepEqual(result.errors, []);
    result.ok = true;
  } catch (e) {
    await shot('phone-error').catch(() => {});
    throw e;
  } finally {
    await browser.close();
  }
})()
  .catch((e) => {
    result.failure = e.stack;
    process.exitCode = 1;
  })
  .finally(() => {
    fs.writeFileSync(path.join(out, 'phone.json'), JSON.stringify(result, null, 2));
    console.log(result);
  });
