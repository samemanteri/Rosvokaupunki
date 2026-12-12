// Re-render the channel's fictional posts from an offline build in a fresh browser profile.
// This script never opens the player's photo database or needs external images.
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path'),
  fs = require('node:fs');
async function render() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 720, height: 480 } });
    page.on('pageerror', (e) => console.error(e.message));
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    await page.waitForFunction(() => ready && clock > 0.01, null, { timeout: 30000 });
    const { shots, sheet } = await page.evaluate(async () => {
      paused = true;
      renderer.setPixelRatio(1);
      renderer.setSize(720, 480, false);
      camera.aspect = 1.5;
      const shots = {};
      function town(i) {
        if (i) mount(presets[i]);
        player.g.visible = stage.visible = medal.visible = false;
        for (const p of peds) p.g.visible = false;
        for (const car of cars) car.g.visible = false;
      }
      function view(id, x, y, z, tx, ty, tz, hour = 15, fov = 52, weather = 'sun') {
        book.prefs.hour = hour;
        book.prefs.weather = weather;
        camera.position.set(x, z, -y);
        camera.lookAt(V(tx, tz, -ty));
        camera.fov = fov;
        camera.updateProjectionMatrix();
        sky.position.copy(camera.position);
        sun.target.position.set(tx, tz, -ty);
        if (!room) paintNear(tx, ty);
        atmosphere(0);
        renderer.render(scene, camera);
        shots[id] = { city: world.name, src: renderer.domElement.toDataURL('image/jpeg', 0.86) };
      }
      function panorama(id, a, hour, alt = 1.55, tilt = 2.2, weather = 'sun') {
        const { x, y } = start,
          h = height(x, y);
        view(id, x, y, h + alt, x + sin(a) * 52, y + cos(a) * 52, h + alt + tilt, hour, 55, weather);
      }
      function portrait(id, cut, jacket, hair, glasses, a, offset, dist, hour = 14) {
        const { x, y } = start,
          h = height(x, y);
        stylePerson(player, cleanLook({ cut, hair, hat: hair, pack: false, glasses }), jacket);
        player.heading = a;
        pose(player, 0, 0);
        player.g.visible = true;
        view(
          id,
          x + sin(a + offset) * dist,
          y + cos(a + offset) * dist,
          h + 1.68,
          x + 0.14 * cos(a),
          y - 0.14 * sin(a),
          h + 1.49,
          hour,
          46,
        );
        player.g.visible = false;
      }
      function ride(id, bike, paint, a, angle, d, hour) {
        const { x, y } = start,
          h = height(x, y);
        const c = (bike ? motorcycle : vehicle)(x, y, a, 'parked', paint);
        placeCar(c, 0);
        view(
          id,
          x + sin(a + angle) * d,
          y + cos(a + angle) * d,
          h + 0.98,
          x,
          y,
          h + (bike ? 0.62 : 0.87),
          hour,
          42,
        );
        c.g.visible = false;
      }
      function inside(id, site, x, y, z, tx, ty, tz) {
        const door = site
          ? level.userData.civic.find((d) => d.civic === site)
          : doors.find((d) => !d.civic && !d.plan && !d.atm && !d.bank);
        interior(door);
        player.g.visible = false;
        view(id, x, y, z, tx, ty, tz, 13, 64);
        leaveRoom(false);
      }
      town(0);
      panorama('amber', -1.91, 17.85, 45, -8);
      panorama('avenue', start.heading, 15);
      portrait('liisa', 'bun', 0xc14a6a, 0x542a24, true, start.heading, 0.35, 1.12);
      ride('moto', true, 0xff720d, start.heading, 1.08, 2.78, 15);
      inside('pool', 'pool', -3.1, -3.45, 1.52, 0, 1.72, 0.35);
      inside('desk', null, -1.23, -0.52, 1.53, 0.1, 1.5, 0.9);
      town(6);
      panorama('dawn', 1.98, 6.45, 19, -3);
      panorama('forest', start.heading, 11);
      portrait('minttu', 'curly', 0x17746b, 0xc88641, true, start.heading + PI, -0.5, 1.24, 10);
      const shop = level.userData.street.labels.find((l) =>
        [1, 2, 3, 4, 5].every((n) => !blocked(l.x + n * l.dy, l.y - n * l.dx, 0.5)),
      );
      const sh = height(shop.x, shop.y);
      view(
        'shop',
        shop.x + 4.6 * shop.dy + shop.dx,
        shop.y - 4.6 * shop.dx + shop.dy,
        sh + 1.6,
        shop.x,
        shop.y,
        sh + 1.49,
        11,
        45,
      );
      const stop =
        level.userData.stops.find((s) => !blocked(...localPoint(s, 0, 4), 0.6)) || level.userData.stops[0];
      const [x, y] = localPoint(stop, -0.4, 4.5),
        h = height(stop.x, stop.y);
      view('stop', x, y, h + 1.51, stop.x, stop.y, h + 1.32, 14, 46);
      inside('room', null, 3.8, -3.45, 1.78, -0.65, 1.3, 1.32);
      town(7);
      panorama('late', start.heading, 18.55);
      panorama('map', 2.46, 12, 47, -38);
      portrait('pete', 'cap', 0x236fb0, 0x1c2a43, false, start.heading, -0.24, 1.14, 16);
      ride('blue', false, 0x237bcc, start.heading, -0.96, 5.25, 9);
      inside('class', 'school', -3.4, -3.5, 1.68, 0.78, 2.1, 1.18);
      panorama('wind', start.heading + PI, 8, 2, 7);
      town(2);
      panorama('sky', -2.27, 17.53, 26, -2);
      panorama('rain', start.heading, 14, 1.5, 3, 'rain');
      portrait('kajo', 'short', 0x8c4abb, 0x221c27, true, start.heading + PI, 0.48, 1.06, 15);
      panorama('roofs', 0.76, 16, 58, -32);
      panorama('evening', start.heading + PI, 17.6, 1.49, 4);
      portrait('otso', 'tail', 0x205d61, 0x8a4729, true, start.heading, -0.36, 1.54, 11);
      const c = canvas(1000, Math.ceil(Object.keys(shots).length / 4) * 184);
      let n = 0;
      for (const [id, p] of Object.entries(shots)) {
        const im = new Image();
        im.src = p.src;
        await im.decode();
        const x = (n % 4) * 250,
          y = floor(n / 4) * 184;
        c.drawImage(im, x, y, 249, 166);
        c.fillStyle = '#19273b';
        c.fillRect(x, y + 166, 250, 18);
        c.fillStyle = 'white';
        c.font = '13px Arial';
        c.fillText(id + ' · ' + p.city, x + 7, y + 180);
        n++;
      }
      return { shots, sheet: c.canvas.toDataURL() };
    });
    fs.mkdirSync('qa/latest', { recursive: true });
    fs.writeFileSync('qa/latest/tube-contact.png', Buffer.from(sheet.split(',')[1], 'base64'));
    fs.writeFileSync(
      'src/tube-photos.js',
      '// Generated by tools/tube-photos.cjs. Do not edit by hand.\nconst tubePhotos = ' +
        JSON.stringify(shots) +
        ';\n',
    );
    console.log('Photos:', Object.keys(shots).length, fs.statSync('src/tube-photos.js').size);
  } finally {
    await browser.close();
  }
}
render().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
