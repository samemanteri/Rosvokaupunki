// Acceptance through a private, offline origin. Earnings come from completed jobs.
// Only long walks to checkpoints and exhaustive city inspection use position fixtures.
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const path = require('node:path'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const out = path.resolve('qa/latest'),
  result = { started: new Date().toISOString(), errors: [], ok: false };
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1180, height: 875 } });
  page.setDefaultTimeout(22000);
  const ev = (fn, v) => page.evaluate(fn, v),
    key = (k) => page.keyboard.press(k),
    until = (fn) => page.waitForFunction(fn);
  const btn = (name) => page.getByRole('button', { name, exact: true }).click();
  const click = (id) => page.locator('#' + id).click();
  const shot = (name) => page.screenshot({ path: path.join(out, name + '.png') });
  const shop = async () => {
    await key('k');
    await click('lot-shop');
  };
  const reload = async () => {
    await page.reload();
    await until(() => ready && clock > 0);
  };
  page.on('pageerror', (e) => result.errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') result.errors.push(m.text().slice(0, 200));
  });
  await page.route('**/*', (r) =>
    r.request().url() === 'https://game.test/' ? r.fulfill({ path: path.resolve('index.html') }) : r.abort(),
  );
  try {
    await page.goto('https://game.test/');
    await until(() => ready && clock > 0);
    await shop();
    await shot('plots');
    await click('site-3');
    assert.ok(
      await ev(
        () =>
          $('lot-buy').disabled &&
          !buyLot(level.userData.lots[2]) &&
          !visitLot(level.userData.lots[2], 0) &&
          player.money === 150,
      ),
    );
    await click('site-1');
    await click('lot-buy');
    assert.ok(
      await ev(
        () =>
          $('lot-build').disabled &&
          !buyLot(level.userData.lots[0]) &&
          !visitLot(level.userData.lots[0], 0) &&
          player.money === 30 &&
          snapshot().property.plots.length === 1,
      ),
    );
    result.fundsAndDuplicates = true;
    await btn('Hovi');
    await btn('Revontuli');
    await shot('catalogue');
    await click('lot-visit');
    await until(() => !paused && dist(player, level.userData.lots[0]) < 10);
    await reload();
    assert.ok(
      await ev(
        () =>
          property.plots.length === 1 &&
          property.plots[0].model === null &&
          !property.homes.length &&
          player.money === 30,
      ),
    );
    result.landSaved = true;
    for (const type of [9, 1, 0, 9]) {
      await key('j');
      await click('tab-jobs');
      await click('work-' + type);
      await until(() => book.work && !paused);
      const count = await ev(() => book.work.points.length);
      for (let i = 0; i < count; i++) {
        await ev(() => {
          stopMotion();
          Object.assign(player, safePoint(activeStop()));
        });
        await page.waitForFunction((i) => !book.work || book.work.index > i, i);
      }
    }
    assert.ok(await ev(() => book.done === 4 && player.money >= 605));
    await shop();
    await click('site-1');
    await btn('Aitta');
    await btn('Lehto');
    const before = await ev(() => player.money);
    await click('lot-build');
    await btn('Peru');
    assert.ok(await ev((before) => player.money === before && property.homes.length === 0, before));
    await shot('plan');
    await click('lot-build');
    await click('lot-confirm');
    if (await ev(() => paused))
      throw Error(
        await ev(
          () =>
            $('shopmsg').textContent +
            ' ' +
            JSON.stringify(
              [cars, peds].map((ar) =>
                ar.filter((o) => dist(o, level.userData.lots[0]) < 11).map((o) => [o.ctrl, o.x, o.y]),
              ),
            ),
        ),
      );
    await until(() => !paused && entrance()?.plan?.id === 4);
    assert.ok(
      await ev((before) => {
        const p = level.userData.lots[0],
          s = snapshot();
        return (
          s.money === before - housePlans[4].price &&
          s.property.plots[0].model === 4 &&
          s.property.homes.length === 1 &&
          blocked(p.x, p.y) &&
          !footBlocked(player.x, player.y) &&
          !footBlocked(p.door.x, p.door.y) &&
          ownsHome(p.door.b) &&
          player.group.visible
        );
      }, before),
    );
    result.purchase = { before, after: await ev(() => player.money), model: 'Aitta Lehto' };
    await shot('new-house');
    await key('w');
    await key('f');
    await until(() => !!homeNow() && room?.plan?.id === 4);
    await shot('living');
    await reload();
    assert.ok(
      await ev(
        () =>
          homeNow() &&
          room?.plan?.id === 4 &&
          property.homes.length === 1 &&
          !roomBlocked(player.x, player.y),
      ),
    );
    const move = async (k, condition) => {
      await page.keyboard.down(k);
      try {
        await until(condition);
      } finally {
        await page.keyboard.up(k);
      }
      await until(() => player.speed < 0.06);
    };
    await move('s', () => player.y < -layoutNow().Y + 1);
    await move('a', () => player.x < layoutNow().rail - 0.75);
    await move('w', () => onStairs() && player.y > -0.6);
    await shot('stairs');
    const mid = await ev(() => floorY(player.x, player.y));
    assert.ok(mid > 0.35 && mid < 2.8);
    await reload();
    assert.ok(await ev((mid) => onStairs() && Math.abs(floorY(player.x, player.y) - mid) < 0.05, mid));
    await move('w', () => layoutNow().upper && player.y > layoutNow().hi + 0.63);
    await move('d', () => player.x > -0.8);
    await key('f');
    assert.ok(
      await ev(
        () => layoutNow()?.upper && floorY(player.x, player.y) === homeRise && snapshot()?.door !== null,
      ),
    );
    await ev(() => {
      cam.yaw = Math.PI * 0.585;
      cam.reach = null;
      $('toast').hidden = true;
      updateCamera(0);
    });
    await shot('upstairs');
    const balance = await ev(() => player.money);
    await key('u');
    await click('app-wallet');
    await btn('Talleta 50 €');
    assert.ok(
      await ev(
        (balance) => book.safe === 50 && player.money === balance - 50 && snapshot().storey === 2,
        balance,
      ),
    );
    await btn('Nosta 50 €');
    assert.ok(await ev((balance) => snapshot().book.safe === 0 && snapshot().money === balance, balance));
    result.walletHome = true;
    await key('Escape');
    await reload();
    assert.ok(
      await ev(() => layoutNow().upper && floorY(player.x, player.y) === homeRise && snapshot().storey === 2),
    );
    await ev(() => {
      cam.yaw = 0;
      cam.reach = null;
    });
    await move('s', () => player.y < -layoutNow().Y + 1.92);
    await until(() => computerReady());
    await ev(() => {
      const pc = roomScene.userData.computer;
      cam.yaw = atan2(pc.x - player.x, pc.y - player.y);
      cam.reach = null;
      updateCamera(0);
    });
    await shot('computer');
    await key('o');
    await until(() => paused && !$('desktop').hidden);
    await shot('computer-games');
    await click('play-lights');
    const solve = await ev(() => {
      const cell = Array.from(
        document.querySelectorAll('.switch-board button'),
        (b) => b.getAttribute('aria-pressed') === 'true',
      );
      for (const row of [
        [6, 8, 17],
        [2, 11, 13, 22],
        [0, 4, 12, 20, 24],
        [7, 10, 14, 17],
        [1, 9, 15, 23, 12],
      ]) {
        if (
          cell.every(
            (lit, i) =>
              lit ===
              (row.filter(
                (j) => Math.abs((i % 5) - (j % 5)) + Math.abs(Math.floor(i / 5) - Math.floor(j / 5)) <= 1,
              ).length %
                2 ===
                0),
          )
        )
          return row;
      }
    });
    assert.ok(solve);
    for (const i of solve) await page.locator('.switch-board button').nth(i).click();
    await until(() => $('game-score').dataset.finished === 'yes');
    const record = await ev(() => snapshot().book.arcade.lights);
    assert.ok(record > 0);
    await key('Escape');
    await key('u');
    await click('app-games');
    await click('play-lights');
    assert.ok(await ev((score) => $('game-record').textContent.includes(String(score)), record));
    result.pcToPhone = record;
    await key('Escape');
    await ev(() => {
      cam.yaw = 0;
      cam.reach = null;
    });
    await move('w', () => player.y > layoutNow().hi + 0.65);
    await move('a', () => player.x < layoutNow().rail - 0.66);
    await move('s', () => player.y < layoutNow().lo - 0.65 && !layoutNow().upper);
    await move('d', () => player.x > -0.62);
    assert.ok(await ev(() => roomExitNear() && floorY(player.x, player.y) === 0));
    result.stairs = { mid, upperReload: true, down: true };
    await key('f');
    await until(() => !room && !footBlocked(player.x, player.y));
    await shop();
    await click('site-1');
    assert.ok(
      await ev(
        (before) =>
          !$('lot-build') &&
          !visitLot(level.userData.lots[0], 0) &&
          player.money === before - housePlans[4].price,
        before,
      ),
    );
    await key('Escape');
    assert.ok(await ev(() => !closeCatalogue));
    await key('m');
    await btn('Lahti');
    await until(() => !paused && world.name === 'Lahti');
    await shop();
    await click('site-1');
    await click('lot-buy');
    assert.ok(await ev(() => property.plots.length === 2 && !level.userData.lots[0].door));
    await click('back-shop');
    await page.locator('#offers .visit').first().click();
    await until(() => world.name === 'Helsinki' && homeNow() && room.plan?.id === 4);
    assert.ok(
      await ev(
        () => property.plots.length === 2 && property.homes.length === 1 && !!level.userData.lots[0].door,
      ),
    );
    result.reloadAndReturn = true;
    console.log('Acquired land and house, reentered home from Lahti');
    await key('f');
    await shop();
    await click('site-2');
    await page.setViewportSize({ width: 390, height: 820 });
    assert.ok(
      await ev(
        () => $('dialog').scrollWidth <= $('dialog').clientWidth + 1 && $('blueprint').clientWidth > 120,
      ),
    );
    await key('Escape');
    await ev(() => {
      openMenu(false);
    });
    const gallery = await ev(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 528;
      canvas.height = 360;
      const viewer = planPreview(canvas),
        c = document.createElement('canvas');
      c.width = 528;
      c.height = 360;
      const ctx = c.getContext('2d');
      ctx.translate(0, c.height);
      ctx.scale(1, -1);
      const cards = [];
      for (const plan of housePlans) {
        viewer.show(plan);
        ctx.fillStyle = '#d5e5ee';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(canvas, 0, 0);
        const model = houseModel(plan),
          pos = model.geometry.attributes.position;
        let code = 0;
        for (let v of pos.array) {
          if (!Number.isFinite(v)) throw Error('non-finite vertex');
          code = (Math.imul(code, 31) + Math.round(v * 1000)) | 0;
        }
        cards.push({ ...plan, code, img: c.toDataURL('image/webp', 0.89) });
        disposeGroup(model);
      }
      disposeCatalogue();
      return cards;
    });
    assert.equal(new Set(gallery.map((item) => item.code)).size, 66);
    assert.equal(new Set(gallery.map((item) => item.img)).size, 66);
    result.distinctGeometry = gallery.length;
    writeCatalogue(gallery);
    console.log('Checked all model geometries and previews');
    result.interiors = await ev(require('./floorplan.cjs'));
    assert.equal(result.interiors.plans, 66);
    assert.equal(result.interiors.bothWays, 36);
    result.sites = [];
    for (let i = 0; i < 8; i++) {
      const check = await ev((i) => {
        mount(presets[i]);
        const sites = level.userData.lots;
        let tested = 0;
        for (const p of sites) {
          const door = lotPoint(p, 0, 6.65);
          if (insideWater(p) || blocked(door.x, door.y, 0.6)) throw Error('Unusable plot ' + world.name);
          if (p.door) continue;
          if (blocked(p.x, p.y, 6)) throw Error('Occupied site ' + world.name);
          for (let u = -6.5; u <= 6.5; u += 0.5)
            for (let v = -5.3; v <= 6.6; v += 0.5) {
              const q = lotPoint(p, u, v);
              if (blocked(q.x, q.y, 0.37) || insideWater(q)) throw Error('Blocked at ' + JSON.stringify(q));
              tested++;
            }
        }
        function insideWater(p) {
          return world.water.some((g) => inside(g, p.x, p.y));
        }
        return { city: world.name, count: sites.length, tested };
      }, i);
      assert.equal(check.count, 3);
      result.sites.push(check);
    }
    assert.deepEqual(result.errors, []);
    result.ok = true;
  } catch (e) {
    await shot('plots-error').catch(() => {});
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
    fs.writeFileSync(path.join(out, 'plots.json'), JSON.stringify(result, null, 2));
    console.log(result);
  });
function writeCatalogue(plans) {
  const title = 'Rosvokaupunki · Talokirja';
  const markup = plans
    .map(
      (p) => `<article data-style="${p.style}" data-floor="${p.storeys}" data-price="${p.price}">
  <figure><img alt="${p.name}" width="528" height="360" src="${p.img}"><small>${String(p.id + 1).padStart(2, '0')}</small></figure>
  <div><h2>${p.name} <strong>${p.price} €</strong></h2>
  <p>${p.desc} · ${p.feature}</p>
  <footer>${p.area} m² &nbsp; / &nbsp; ${p.storeys} ${p.storeys === 1 ? 'kerros' : 'kerrosta'}</footer></div></article>`,
    )
    .join('');
  const series = plans
    .filter((p) => p.variant === 0)
    .map((p) => `<option value="${p.style}">${p.name.split(' ')[0]}</option>`)
    .join('');
  fs.writeFileSync(
    path.join(out, 'houses.html'),
    `<!doctype html><html lang="fi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
  <style>*{box-sizing:border-box}body{margin:auto;max-width:1512px;padding:4vw;background:#10232c;color:#f5f3ee;font:16px/1.48 'Segoe UI',sans-serif}header{padding-bottom:10px}header b{color:#92f2c8;letter-spacing:3px;font-size:13px}h1{font-size:clamp(34px,5vw,68px);letter-spacing:-.05em;line-height:1.04;margin:14px 0}p{color:#c4d5dc;margin:9px 0 16px}nav{background:#10232cf2;position:sticky;top:0;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:11px 0 14px;z-index:2}select{font:inherit;color:inherit;background:#203d49;border:1px solid #536a74;border-radius:8px;padding:8px 10px}output{margin-left:auto;color:#a6eccc}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr));gap:22px}article{overflow:hidden;background:#1a3441;border-radius:16px;box-shadow:0 6px 24px #0001}figure{position:relative;margin:0}img{width:100%;height:auto;display:block}small{position:absolute;top:12px;left:15px;font-weight:700;color:#1b3e50}div{padding:16px 21px}h2{display:flex;gap:5px;flex-wrap:wrap;align-items:baseline;font-size:20px;margin:0}strong{margin-left:auto;color:#ffdc91;font-size:17px}footer{font-weight:600;color:#94e4c4}article p{font-size:15px;min-height:44px}@media(max-width:700px){body{padding:18px}nav{font-size:14px}select{padding:7px 4px}}</style>
  <header><b>ROSVOKAUPUNKI &nbsp; / &nbsp; TALOKIRJA</b><h1>66 kotia kaupungissa</h1>
  <p>Avaa pelissä <b>U → Tontit</b>. Tontit maksavat 120, 180 tai 240 €. Kuvaston hinnat ovat talojen rakennushintoja pelissä. Pinta-ala kuvaa ulkomittoja kaikilta kerroksilta. Talojen sisämitat seuraavat runkoa. Kaksikerroksisissa taloissa portaat vievät makuuhuoneeseen.</p></header>
  <nav><select aria-label="Talosarja" id="series"><option value="">Kaikki sarjat</option>${series}</select>
  <select aria-label="Kerrokset" id="floors"><option value="">Kaikki kerrokset</option><option value="1">Yksi kerros</option><option value="2">Kaksi kerrosta</option><option value="4">Kartano</option></select>
  <select aria-label="Järjestä" id="sort"><option value="0">Mallijärjestys</option><option value="1">Halvin ensin</option><option value="-1">Kallein ensin</option></select><output>60 / 60</output></nav>
  <main>${markup}</main>
  <script>const cards=[...document.querySelectorAll('article')],value=id=>document.getElementById(id).value;
  document.querySelector('nav').onchange=()=>{
   let n=0;for(const c of cards){c.hidden=!!((value('series')&&c.dataset.style!==value('series'))||(value('floors')&&c.dataset.floor!==value('floors')));if(!c.hidden)n++}
   document.querySelector('output').textContent=n+' / '+cards.length;
   document.querySelector('main').append(...cards.slice().sort((a,b)=>(a.dataset.price-b.dataset.price)*value('sort')));
   window.scrollTo(0,0);
  }</script></html>`,
  );
}
