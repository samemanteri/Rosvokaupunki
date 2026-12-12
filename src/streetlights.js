// Rotate only the affected instances. Never edit the geometry shared by a city.
function setPoleAngle(p, t) {
  const angle =
    t < 0.74
      ? p.tilt * ((0.21 * t) / 0.74 + 0.79 * (t / 0.74) ** 2)
      : p.tilt - (0.083 * Math.abs(sin(((t - 0.74) * PI) / 0.26)) * (1 - t)) / 0.26;
  const pivot = V(p.x, p.h + 0.115, -p.y);
  const rotate = new T.Matrix4().makeRotationAxis(p.axis, angle);
  const local = new T.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z);
  const worldMatrix = new T.Matrix4()
    .makeTranslation(pivot.x, pivot.y, pivot.z)
    .multiply(rotate)
    .multiply(local);
  const matrix = new T.Matrix4();
  for (const [mesh, index, base] of p.pieces) {
    mesh.setMatrixAt(index, matrix.multiplyMatrices(worldMatrix, base));
    mesh.instanceMatrix.needsUpdate = true;
  }
}
function tipPole(p, angle, immediate = false) {
  if (p.broken) return;
  const rig = level.userData.lighting,
    i = p.poleIndex;
  p.broken = true;
  p.axis = V(-cos(angle), 0, -sin(angle));
  // Rest the fallen shaft against the local grade, including the lamp housing.
  let incline = -0.23;
  for (let d = 0.42; d < 5.94; d += 0.18) {
    const floor = height(p.x + d * sin(angle), p.y + d * cos(angle));
    incline = max(incline, atan2(floor - p.h + (d > 5 ? 0.17 : -0.04), d));
  }
  p.tilt = PI / 2 - incline;
  p.pieces = [
    [rig.shafts, 2 * i],
    [rig.shafts, 2 * i + 1],
    [rig.heads, i],
    ...[0, 1, 2, 3].map((j) => [rig.fittings, 4 * i + j]),
  ].map(([m, k]) => {
    const base = new T.Matrix4();
    m.getMatrixAt(k, base);
    return [m, k, base];
  });
  rig.bulbs.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0));
  rig.bulbs.instanceMatrix.needsUpdate = true;
  p.fallTime = immediate ? 1 : 0;
  if (immediate) {
    setPoleAngle(p, 1);
    p.pieces = null;
  } else rig.falling.push(p);
}
function restoreStreetlights() {
  if (!book.brokenLights.length) return;
  const fallen = new Map(book.brokenLights);
  for (const p of level.userData.lighting.poles) if (fallen.has(p.key)) tipPole(p, fallen.get(p.key), true);
}
function knockStreetlight(x, y, a, speed, bike) {
  const direction = a + (speed < 0 ? PI : 0);
  for (const pole of nearby(x, y)) {
    if (pole.poleIndex === undefined || pole.broken) continue;
    const offsets = bike ? [-0.74, 0, 0.74] : [-1.34, 0, 1.34];
    if (
      !offsets.some(
        (d) => hypot(x + d * sin(a) - pole.x, y + d * cos(a) - pole.y) < (bike ? 0.415 : 1.04) + pole.radius,
      )
    )
      continue;
    // Prefer impact direction. Deflect sideways if the pavement ends at a wall.
    let best = direction,
      bestScore = -Infinity;
    for (const delta of [0, 0.38, -0.38, 0.8, -0.8, 1.28, -1.28, 1.65, -1.65, 2.1, -2.1, PI]) {
      const angle = direction + delta;
      let d = 0.6;
      for (; d < 6; d += 0.33) if (blocked(pole.x + d * sin(angle), pole.y + d * cos(angle), 0.37)) break;
      const score = d - 0.45 * abs(delta);
      if (score > bestScore) {
        bestScore = score;
        best = angle;
      }
      if (d >= 6) break;
    }
    tipPole(pole, best);
    book.brokenLights.push([pole.key, best]);
    if (book.brokenLights.length > 1000) book.brokenLights.shift();
    tone(112, 0.26, 0.4, 'triangle');
    return true;
  }
  return false;
}
function animateStreetlights(dt) {
  const falling = level.userData.lighting.falling;
  for (let i = falling.length - 1; i >= 0; i--) {
    const p = falling[i],
      t = p.fallTime;
    p.fallTime = min(1, t + dt);
    setPoleAngle(p, p.fallTime);
    if (t < 0.74 && p.fallTime >= 0.74) tone(228, 0.22, 0.21, 'triangle');
    if (p.fallTime >= 1) {
      falling.splice(i, 1);
      p.pieces = null;
    }
  }
}
