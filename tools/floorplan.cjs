// Injected only by the isolated test runner. Each plan uses its real furnished scene.
// Walk the same route at 90 Hz in each home without modifying the player's money or property.
module.exports = function inspectPlans() {
  const fallback = doors.find((d) => !d.civic && !d.bank && !d.plan);
  const result = { plans: 0, bothWays: 0, points: 0, maxStep: 0, missing: [] };
  for (const plan of housePlans) {
    const door = { ...fallback, plan, name: plan.name };
    interior(door);
    const a = layoutNow();
    function verify(pass, name) {
      if (!pass) throw Error(plan.name + ' / ' + name + ' / ' + [player.x, player.y, a.upper]);
    }
    verify(Math.abs(2 * a.X + 0.26 - plan.w) < 1e-6 && Math.abs(2 * a.Y + 0.26 - plan.d) < 1e-6, 'footprint');
    verify(roomExitNear() && !roomBlocked(player.x, player.y) && floorY(player.x, player.y) === 0, 'entry');
    const pc = roomScene.userData.computer;
    verify(pc && pc.up === (plan.floors === 2), 'computer floor');
    a.upper = pc.up;
    verify(!roomBlocked(pc.x, pc.y + 1.3), 'computer reachable');
    a.upper = false;
    if (plan.floors === 2) {
      const move = (code, done) => {
        keys[code] = true;
        let t = 0;
        while (!done() && t++ < 600) sample();
        keys[code] = false;
        verify(done(), 'blocked ' + code);
        for (let i = 0; i < 30; i++) sample();
      };
      const sample = () => {
        const h = floorY(player.x, player.y);
        updatePlayerFoot(1 / 90);
        const change = Math.abs(floorY(player.x, player.y) - h);
        result.maxStep = Math.max(result.maxStep, change);
        result.points++;
        verify(change < 0.04 && !roomBlocked(player.x, player.y), 'floor step');
        if (onStairs() && result.points % 10 === 0) {
          pose(player, player.speed, 1 / 90);
          for (const node of Object.values(player.parts)) verify(Number.isFinite(node.rotation.x), 'pose');
          updateCamera(1 / 90);
          verify(camera.position.y > floorY(player.x, player.y) + 0.3, 'camera');
        }
      };
      move('KeyS', () => player.y < -a.Y + 1.02);
      move('KeyA', () => player.x < a.rail - 0.71);
      move('KeyW', () => player.y > a.hi + 0.64);
      verify(a.upper, 'up');
      move('KeyD', () => player.x > -0.6);
      verify(!roomExitNear() && floorY(player.x, player.y) === homeRise, 'upper accessible');
      for(let y=-a.Y+1.1;y> -a.Y-1.6;y-=.1)verify(!roomBlocked(a.gate,y),'balcony doorway');
      for(let x=-a.balcony+.45;x<a.balcony-.44;x+=.12)verify(!roomBlocked(x,-a.Y-1.2),'balcony deck');
      verify(roomBlocked(0,-a.Y-a.depth)&&roomBlocked(1.6,-a.Y),'balcony rails and windows');
      move('KeyA', () => player.x < a.rail - 0.68);
      move('KeyS', () => player.y < a.lo - 0.67);
      move('KeyD', () => player.x > -0.42);
      verify(roomExitNear() && floorY(player.x, player.y) === 0 && !a.upper, 'down');
      result.bothWays++;
    } else verify(!furniture.some((b) => b.upper), 'one level');
    leaveRoom(false);
    result.plans++;
  }
  return result;
};
