const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const { chromium } = require('../../QwenTools/threeforge/node_modules/playwright');
const root = path.dirname(__dirname),
  out = path.join(root, 'qa/latest');
async function run() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 980, height: 590 } });
    await page.goto(require('url').pathToFileURL(path.join(root, 'index.html')).href);
    await page.waitForFunction(() => ready && clock > 0.01);
    const result = await page.evaluate(() => {
      let res = { floorError: 0, minSole: 1, lowestHead: 3, kneeMin: 0, kneeMax: -PI, maxSlope: 0, tests: 0 };
      paused = true;
      const mesh = level.getObjectByName('terrain');
      let ray = new T.Raycaster(V(), V(0, -1, 0));
      for (let i = 0; i < 18; i++) {
        let x = range(-480, 480),
          y = range(-480, 480);
        ray.ray.origin.set(x, 150, -y);
        const hit = ray.intersectObject(mesh)[0];
        res.floorError = max(res.floorError, abs(hit.point.y - height(x, y)));
      }
      // Scan slopes, every gait phase, both feet, all sole vertices.
      for (const r of roads.filter((r) => r.len > 10 && !blocked(r.x, r.y)).slice(0, 100)) {
        player.x = r.x;
        player.y = r.y;
        player.heading = r.angle;
        res.maxSlope = max(res.maxSlope, abs(height(r.x + 1, r.y) - height(r.x, r.y)));
        for (let speed of [0, 1.8, 5.8])
          for (let i = 0; i < 18; i++) {
            player.phase = (i / 18) * TAU;
            player.stride = speed ? 1 : 0;
            pose(player, speed, 0);
            player.group.updateMatrixWorld(true);
            res.lowestHead = min(
              res.lowestHead,
              player.parts.head.getWorldPosition(V()).y - height(r.x, r.y),
            );
            res.kneeMin = min(res.kneeMin, player.parts.lKnee.rotation.x);
            res.kneeMax = max(res.kneeMax, player.parts.lKnee.rotation.x);
            for (let o of [player.parts.lFoot, player.parts.rFoot]) {
              let pos = o.geometry.attributes.position,
                p = V();
              for (let j = 0; j < pos.count; j++) {
                p.fromBufferAttribute(pos, j).applyMatrix4(o.matrixWorld);
                res.minSole = min(res.minSole, p.y - height(p.x, -p.z));
              }
            }
            res.tests++;
          }
      }
      Object.assign(player, start);
      cam.yaw = player.heading;
      stopMotion();
      keys.KeyD = true;
      for (let i = 0; i < 35; i++) updatePlayerFoot(1 / 90);
      release();
      res.right = (player.x - start.x) * cos(cam.yaw) - (player.y - start.y) * sin(cam.yaw);
      Object.assign(player, start);
      stopMotion();
      let c = nearCar();
      if (!c) throw Error('No car at starting point');
      enterExitCar();
      keys.KeyW = true;
      for (let i = 0; i < 55; i++) drive(c, 1 / 90);
      res.velocity = c.speed;
      keys.KeyD = true;
      let initial = c.heading;
      for (let i = 0; i < 30; i++) drive(c, 1 / 90);
      res.steer = c.heading - initial;
      enterExitCar();
      res.exitBlocked = !!player.inCar;
      release();
      keys.Space = true;
      for (let i = 0; i < 65; i++) drive(c, 1 / 90);
      res.braked = abs(c.speed);
      release();
      enterExitCar();
      res.exitSafe = !player.inCar && !footBlocked(player.x, player.y);
      let target = doors[0];
      player.x = target.x;
      player.y = target.y;
      cam.yaw = target.angle + PI;
      keys.KeyW = true;
      for (let i = 0; i < 180; i++) updatePlayerFoot(1 / 90);
      release();
      res.wall = boundary(target.b, player.x, player.y);
      res.outside = !inside(target.b.g, player.x, player.y);
      return res;
    });
    console.log(result);
    fs.writeFileSync(path.join(out, 'physics.json'), JSON.stringify(result, null, 2));
    assert.ok(result.floorError < 0.0001 && result.minSole >= 0 && result.lowestHead > 1.3);
    assert.ok(result.kneeMax - result.kneeMin > 0.8 && result.maxSlope > 0.04);
    assert.ok(
      result.right > 0.25 &&
        result.velocity > 3 &&
        result.steer > 0.05 &&
        result.exitBlocked &&
        result.braked < 0.1 &&
        result.exitSafe,
    );
    assert.ok(result.wall >= 0.33 && result.wall < 0.6 && result.outside);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
