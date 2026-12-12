const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const out = path.resolve('qa/latest'),
  result = { started: new Date().toISOString(), errors: [], ok: false };
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
    ],
  });
  const page = await browser.newPage({ viewport: { width: 1180, height: 840 } });
  await page.context().grantPermissions(['microphone'], { origin: 'https://game.test' });
  page.setDefaultTimeout(20000);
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
    await key('g');
    await until(() => finder.open && !player.group.visible && !$('viewfinder').hidden);
    await shot('camera');
    await key('v');
    await until(() => finder.selfie && player.group.visible);
    await shot('selfie');
    await click('lens-flip');
    assert.ok(await ev(() => !finder.selfie && !player.group.visible));
    result.selfie = true;
    result.vocabulary = await ev(() => {
      const lines = chatDeck(0);
      return {
        characters: new Set(lines.map(([i]) => i)).size,
        uniqueLines: new Set(lines.map(([i, line]) => line)).size,
        lines: lines.length,
        words: lines
          .map((row) => row[1])
          .join(' ')
          .match(/\p{L}+/gu).length,
      };
    });
    assert.ok(
      result.vocabulary.words >= 5000 &&
        result.vocabulary.characters === 12 &&
        result.vocabulary.uniqueLines === result.vocabulary.lines,
    );
    await click('lens-more');
    assert.equal(await ev(() => camera.zoom), 1.5);
    await key('Escape');
    assert.ok(await ev(() => !finder.open && !paused && camera.zoom === 1));
    await key('j');
    await click('tab-jobs');
    await shot('stream-jobs');
    await click('work-10');
    await until(() => !paused && streamJob());
    const advance = (n) =>
      ev((n) => {
        for (let i = 0; i < n; i++) step(1 / 90);
      }, n);
    const pos = await ev(() => safePoint(player));
    assert.ok(
      await ev(
        () => finder.open && !activeStop() && !guide && !liveVoice.track && book.work.points.length === 0,
      ),
    );
    await advance(92);
    await until(() => $('live-data').classList.contains('running') && book.work.onAir > 1);
    await key('Enter');
    await page.locator('#live-input').fill('Kuka olet, Sini?');
    await key('Enter');
    await until(
      () =>
        $('live-history').lastElementChild.dataset.actor === 'Sini' &&
        $('live-history').textContent.includes('Kultainen ilta'),
    );
    await key('v');
    assert.ok(await ev(() => finder.open && book.photos === 0 && book.work.engagement === 3));
    result.chat = true;
    await ev(() => {
      window.testMic = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      window.micArgs = [];
      navigator.mediaDevices.getUserMedia = async (opts) => {
        micArgs.push(opts);
        throw new DOMException('Denied', 'NotAllowedError');
      };
    });
    await click('mic-toggle');
    await until(() => $('mic-state').textContent === 'Lupaa ei annettu');
    const before = await ev(() => book.work.onAir);
    await advance(28);
    assert.ok(await ev((t) => book.work.onAir > t && !liveVoice.track, before));
    result.denial = true;
    await ev(() => {
      navigator.mediaDevices.getUserMedia = (opts) => {
        micArgs.push(opts);
        return testMic(opts);
      };
    });
    await click('mic-toggle');
    await until(() => liveVoice.track?.readyState === 'live' && $('mic-level').value > 0.005);
    await advance(970);
    await until(() => book.work.engagement >= 6);
    assert.deepEqual(await ev(() => window.micArgs), [
      { audio: true, video: false },
      { audio: true, video: false },
    ]);
    await ev(() => {
      window.micTestTrack = liveVoice.track;
    });
    await shot('stream');
    const ask = async (text) => {
      await page.locator('#live-input').fill(text);
      await key('Enter');
      return ev(() => {
        const rows = [...$('live-history').children];
        const start = rows.findLastIndex((r) => r.classList.contains('own'));
        return rows
          .slice(start + 1)
          .map((r) => [r.dataset.actor, r.querySelector(':scope > div > span').textContent]);
      });
    };
    const daily = await ask('onko kiva päivä');
    assert.equal(daily[0][0], 'Liisa');
    assert.match(daily[0][1], /^On!/);
    assert.equal(daily[1][0], 'Pete');
    assert.match(daily[1][1], /pitkä koulupäivä/);
    await shot('chat-day');
    const again = await ask('Onko kiva paiva?');
    assert.notEqual(daily[0][1], again[0][1]);
    const direct = await ask('Pete, miten koulussa meni?');
    assert.ok(direct.length === 1 && direct[0][0] === 'Pete' && direct[0][1].includes('Koulussa'));
    const direct2 = await ask('Liisa mitä kuuluu?');
    assert.ok(direct2.length === 1 && direct2[0][0] === 'Liisa');
    const lunch = await ask('Pete, mitä söit koulussa?');
    assert.match(lunch[0][1], /makaronilaatikkoa/);
    result.daily = { lunch: true, group: daily.map((a) => a[0]), named: true, variation: true };
    const chorus = async (message, phrase) => {
      await page.locator('#live-input').fill(message);
      await key('Enter');
      await page.waitForFunction(
        (text) =>
          [...document.querySelectorAll('#live-history .chorus')].filter(
            (row) => row.querySelector(':scope > div > span').textContent === text,
          ).length >= 12,
        phrase,
      );
      return ev((text) => {
        const rows = [...document.querySelectorAll('#live-history .chorus')].filter(
          (row) => row.querySelector(':scope > div > span').textContent === text,
        );
        return {
          answers: rows.length,
          people: new Set(rows.map((r) => r.dataset.actor)).size,
          markup: rows.some((r) => r.querySelector(':scope > div > span').children.length),
        };
      }, phrase);
    };
    result.everyone = await chorus('sanokaa 67', '67');
    assert.deepEqual(result.everyone, { answers: 12, people: 12, markup: false });
    await shot('chorus');
    assert.deepEqual(await chorus('Chatti, SANOKAA kaikki: Hyvää iltaa!', 'Hyvää iltaa!'), result.everyone);
    assert.deepEqual(await chorus('sanokaa <b>Moi</b>', '<b>Moi</b>'), result.everyone);
    result.customPhrase = true;
    await page.locator('#live-input').fill('Moi gPu! <b>hei</b>');
    await key('Enter');
    await until(
      () =>
        $('live-history').textContent.includes('gPu! <b>') && !$('live-history').querySelector('.own span b'),
    );
    result.syntheticMicrophone = true;
    await click('mic-toggle');
    assert.ok(await ev(() => micTestTrack.readyState === 'ended' && !liveVoice.track));
    await click('mic-toggle');
    await until(() => liveVoice.track?.readyState === 'live');
    await ev(() => {
      window.micTestTrack = liveVoice.track;
    });
    await key('p');
    await ev(() => photoAlbum.writes);
    await page.locator('#live-input').fill('sanokaa piilossa');
    await key('Enter');
    await key('g');
    assert.ok(
      await ev(
        () => !finder.open && micTestTrack.readyState === 'ended' && !liveVoice.track && book.photos === 1,
      ),
    );
    assert.ok(await ev(() => !channelChat.chorus.length && !$('live-history').childElementCount));
    const mid = await ev(() => book.work.onAir);
    assert.ok(mid > 3 && mid < 3600);
    await advance(330);
    assert.equal(await ev(() => book.work.onAir), mid);
    await key('j');
    await page.reload();
    await until(() => ready && clock > 0);
    assert.ok(
      await ev(
        (t) =>
          !finder.open &&
          !liveVoice.track &&
          !activeStop() &&
          book.work.engagement >= 6 &&
          Math.abs(book.work.onAir - t) < 0.01 &&
          !JSON.stringify(snapshot()).includes('gPu!'),
        mid,
      ),
    );
    result.resume = true;
    await key('j');
    await button('Jatka striimiä');
    await until(() => finder.open && streamJob());
    await click('mic-toggle');
    await until(() => liveVoice.track?.readyState === 'live');
    await ev(() => {
      window.micTestTrack = liveVoice.track;
    });
    await advance(2710);
    assert.ok(await ev(() => book.work.onAir >= 30 && player.money === 150));
    await click('live-end');
    result.manualEnd = true;
    assert.ok(
      await ev(
        (p) =>
          !book.work &&
          !finder.open &&
          micTestTrack.readyState === 'ended' &&
          dist(player, p) < 0.2 &&
          snapshot().money === 400 &&
          book.streams === 1 &&
          book.wages === 250 &&
          book.tips === 10 &&
          book.xp === 70,
        pos,
      ),
    );
    result.noTravel = true;
    result.viewers = await ev(() => book.peakViewers);
    result.pay = 250;
    result.tip = 10;
    await shot('stream-done');
    await key('g');
    await click('lens-job');
    await until(() => streamJob());
    await ev(() => {
      navigator.mediaDevices.getUserMedia = () =>
        new Promise((resolve) => (window.finishPermission = resolve));
    });
    await click('mic-toggle');
    await until(() => liveVoice.pending);
    const held = await ev(() => book.work.onAir);
    await advance(140);
    assert.equal(await ev(() => book.work.onAir), held);
    await key('Escape');
    await ev(() => {
      window.discarded = false;
      window.finishPermission({
        getTracks: () => [
          {
            stop() {
              window.discarded = true;
            },
          },
        ],
      });
    });
    await until(() => window.discarded && !liveVoice.track && !liveVoice.pending && !finder.open);
    result.latePermission = true;
    await key('j');
    await button('Keskeytä työ');
    await key('Escape');
    await page.reload();
    await until(() => ready && clock > 0);
    assert.ok(await ev(() => player.money === 400 && book.streams === 1 && !book.work && book.best[10] > 0));
    result.cancel = true;
    await ev(() => {
      const previous = snapshot();
      previous.book.work = {
        type: 10,
        city: cityKey(),
        points: [
          { x: 2, y: 4 },
          { x: 7, y: 3 },
        ],
        index: 1,
        elapsed: 20,
        onAir: 2.5,
      };
      book.work = previous.book.work;
      saveGame();
    });
    await page.reload();
    await until(() => ready && clock > 0);
    assert.ok(
      await ev(
        () => streamJob() && book.work.onAir === 7.5 && !activeStop() && !guide && !book.work.points.length,
      ),
    );
    result.oldSave = true;
    await key('j');
    await button('Keskeytä työ');
    await key('Escape');
    await ev(() => {
      const d = doors.find((d) => !d.civic && !d.bank && !footBlocked(d.x, d.y));
      stopMotion();
      Object.assign(player, safePoint(d));
    });
    await key('f');
    await until(() => !!room);
    await key('g');
    await click('lens-job');
    await until(() => streamJob() && finder.open && book.work.onAir > 0);
    await page.setViewportSize({ width: 390, height: 800 });
    await shot('stream-small');
    assert.ok(
      await ev(() =>
        ['live-chat', 'live-data', 'lens-controls'].every((id) => {
          const r = $(id).getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth + 1;
        }),
      ),
    );
    result.limit = await ev(() => {
      if (shootSeconds !== 3600) throw Error('wrong duration');
      const w = book.work;
      finder.anchor = null;
      for (let i = 0; i < 3596 && streamJob(); i++) advanceStream(1);
      if (!streamJob() || w.onAir >= 3600) throw Error('ended before one hour');
      advanceStream(3599.97 - w.onAir);
      if (!streamJob()) throw Error('ended early');
      const near = w.onAir;
      for (let j = 0; j < 90; j++) advanceStream(1 / 90);
      endStream();
      return { near, stopped: w.onAir, paid: player.money };
    });
    assert.ok(result.limit.stopped === 3600 && result.limit.paid === 815);
    assert.ok(
      await ev(
        () =>
          !!room &&
          !book.work &&
          !finder.open &&
          player.money === 815 &&
          book.tips === 185 &&
          book.streams === 2,
      ),
    );
    result.indoors = true;
    assert.deepEqual(result.errors, []);
    result.ok = true;
  } catch (e) {
    console.log(
      await ev(() => ({
        onAir: book.work?.onAir,
        level: $('mic-level').value,
        state: $('mic-state').textContent,
        audio: soundContext?.state,
      })).catch(() => {}),
    );
    await shot('stream-error').catch(() => {});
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
    fs.writeFileSync(path.join(out, 'stream.json'), JSON.stringify(result, null, 2));
    console.log(result);
  });
