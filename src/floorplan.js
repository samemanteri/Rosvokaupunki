// The same metre dimensions drive exterior walls, interior surfaces, motion and minimap.
const homeRise = 3.1,
  stairCount = 18;
function houseLayout(plan) {
  const X = plan.w / 2 - 0.13,
    Y = plan.d / 2 - 0.13;
  return { X, Y, rail: -X + 1.86, lo: -Y + 1.76, hi: Y - 1.74, levels: plan.floors, upper: false };
}
const layoutNow = () => (room?.plan ? roomScene.userData.layout : null);
function onStairs(a = layoutNow()) {
  return a?.levels === 2 && player.x < a.rail && player.y > a.lo && player.y < a.hi;
}
function stairHeight(a, y) {
  return homeRise * clamp((y - a.lo) / (a.hi - a.lo), 0, 1);
}
function homeHeight(a, y) {
  if (a.levels === 1) return 0;
  if (player.x < a.rail) return stairHeight(a, y);
  return a.upper ? homeRise : 0;
}
function homeFootHeight(a, y, heading) {
  // Sample the top of the tread beneath the toe and heel. Keep the sole horizontal.
  const t = (y + 0.138 * abs(cos(heading)) + 0.052 * abs(sin(heading)) - a.lo) / (a.hi - a.lo);
  if (t <= 0) return 0;
  return t >= 1 ? homeRise : (homeRise * (floor(t * stairCount) + 0.5)) / stairCount;
}
function homeStep() {
  const a = layoutNow();
  if (a?.levels !== 2 || player.x >= a.rail) return;
  if (player.y >= a.hi) a.upper = true;
  else if (player.y <= a.lo) a.upper = false;
}
function roomExitNear() {
  const a = layoutNow();
  return (!a || (!a.upper && !onStairs(a))) && hypot(player.x, player.y + (a ? a.Y : 4.4)) < 2.55;
}
function homeBlocked(a, x, y, r) {
  if (abs(x) > a.X - r || abs(y) > a.Y - r) return true;
  if (a.levels > 1) {
    // Full-height open stairwell along the left wall. Only the two landings may cross the rail.
    if (abs(x - a.rail) < r + 0.055 && (a.upper ? y < a.hi + r : y > a.lo - r)) return true;
  }
  return furniture.some(
    (b) => b.upper === a.upper && abs(x - b.x) < b.w / 2 + r && abs(y - b.y) < b.d / 2 + r,
  );
}
function homeCameraHit(a, x, y, h) {
  if (abs(x) > a.X - 0.19 || abs(y) > a.Y - 0.19) return true;
  if (a.levels === 1) return false;
  if (x < a.rail) {
    if (h < stairHeight(a, y) + 0.19) return true;
    if (player.x >= a.rail && !a.upper && y > a.lo && h < homeRise) return true;
    return false;
  }
  const eye = homeHeight(a, player.y) + 1.17 + player.jumpY * 0.62;
  return eye < homeRise ? h > homeRise - 0.31 : h < homeRise + 0.17;
}
function paintHomeMap(c, a) {
  const m = min(150 / a.X, 106 / a.Y);
  const upper = onStairs(a) ? player.y > (a.lo + a.hi) / 2 : a.upper;
  c.fillStyle = '#395669';
  c.fillRect(-a.X * m, -a.Y * m, 2 * a.X * m, 2 * a.Y * m);
  c.fillStyle = '#1b3240';
  for (const b of furniture)
    if (b.upper === upper) c.fillRect((b.x - b.w / 2) * m, (-b.y - b.d / 2) * m, b.w * m, b.d * m);
  if (!upper) {
    c.fillStyle = '#92f6c6';
    c.fillRect(-0.73 * m, (a.Y - 0.22) * m, 1.46 * m, 0.27 * m);
  }
  if (a.levels === 2) {
    c.fillStyle = '#e2b569';
    c.fillRect(-a.X * m, -a.hi * m, (a.X + a.rail) * m, (a.hi - a.lo) * m);
    c.fillStyle = '#744b21';
    for (let i = 0; i < stairCount; i++)
      c.fillRect(-a.X * m, (-a.hi + (i * (a.hi - a.lo)) / stairCount) * m, (a.X + a.rail) * m, 1.5);
    c.fillStyle = 'white';
    c.font = 'bold 20px Segoe UI';
    c.fillText(upper ? '2 / 2' : '1 / 2', 292, 100);
  }
  c.translate(player.x * m, -player.y * m);
}
function furnishPlan(door, box, hue) {
  const plan = door.plan,
    a = (roomScene.userData.layout = houseLayout(plan));
  const { X, Y, rail, lo, hi, levels } = a;
  const white = 0xf5ebd6,
    timber = 0x9c6036,
    metal = 0x313d44,
    oat = 0xd4c0a3;
  const rng = prng(4400 + plan.id);
  // A sky and tree line behind the glazing, shared by every pane of this home.
  const view = canvas(384, 256),
    gradient = view.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#83badb');
  gradient.addColorStop(0.59, '#fae2b6');
  gradient.addColorStop(1, '#789382');
  view.fillStyle = gradient;
  view.fillRect(0, 0, 384, 256);
  for (let n = 0; n < 80; n++) {
    const x = rng() * 400,
      y = 149 + rng() * 116;
    view.fillStyle = n % 2 ? '#475e51' : '#749481';
    view.fillRect(x - 2, y, 4, 125);
    view.beginPath();
    view.arc(x, y, 10 + rng() * 37, 0, TAU);
    view.fill();
  }
  const glass = texture(view);
  for (let k = 0; k < levels; k++) {
    const up = k === 1,
      H = k * homeRise,
      side = levels === 2 ? rail : -X,
      center = (X + side) / 2,
      span = X - side;
    const piece = (x, y, z, w, h, d, color, solid = false, lit = false) => {
      const m = box(x, H + y, z, w, h, d, color, false, lit);
      if (solid) furniture.push({ x, y: z, w, d, upper: up });
      return m;
    };
    // Omit the slab above the stair opening. Ground level has a continuous floor.
    const left = up ? rail : -X;
    piece((X + left) / 2, -0.106, 0, X - left, 0.2, 2 * Y, timber);
    for (let i = 0; i < 32; i++)
      piece(
        (X + left) / 2,
        -0.013,
        Y - (i + 0.5) * ((2 * Y) / 32),
        X - left,
        0.026,
        (2 * Y) / 32 - 0.006,
        [0xb37f54, 0xc18a60, 0xb6835b, 0xbe8b63][i % 4],
      );
    if (up) piece((rail - X) / 2, -0.097, (hi + Y) / 2, X + rail, 0.194, Y - hi, 0xc18a60);
    for (const s of [-1, 1]) {
      piece(0, 1.55, s * (Y + 0.066), X * 2 + 0.24, 3.105, 0.13, s === 1 ? hue : 0xe9ddc9);
      piece(s * (X + 0.066), 1.55, 0, 0.13, 3.105, 2 * Y, 0xeee7d9);
      piece(s * (X - 0.025), 0.081, 0, 0.05, 0.162, 2 * Y, timber);
      piece(0, 0.081, s * (Y - 0.025), X * 2, 0.162, 0.05, timber);
    }
    function pane(isSide, sign, u, mid, width, h) {
      const part = (du, v, inset, w, l, d, tint, lit = false) =>
        isSide
          ? piece(sign * (X - inset), mid + v, u + du, d, l, w, tint, false, lit)
          : piece(u + du, mid + v, sign * (Y - inset), w, l, d, tint, false, lit);
      part(0, 0, 0.05, width + 0.18, h + 0.18, 0.115, plan.trim);
      const m = part(0, 0, 0.115, width, h, 0.031, 0xffffff, true);
      m.material.map = glass;
      const count = width > 2.3 ? 3 : 2;
      for (let j = 1; j < count; j++) part(width * (j / count - 0.5), 0, 0.169, 0.052, h, 0.081, white);
      if (plan.style !== 7 && plan.variant !== 2) part(0, h * 0.22, 0.166, width, 0.055, 0.084, white);
      part(0, -h / 2 - 0.085, 0.13, width + 0.26, 0.068, 0.28, timber);
    }
    const wide = plan.variant === 2 || plan.style === 7;
    for (const s of [-1, 1]) {
      pane(false, -1, s * plan.w * 0.305, 1.55, plan.w * (wide ? 0.315 : 0.225), wide ? 2.36 : 1.55);
      pane(false, 1, s * plan.w * 0.27, 1.56, plan.w * 0.33, 1.72);
      for (const sign of [-1, 1]) pane(true, sign, s * plan.d * 0.26, 1.58, plan.d * 0.255, 1.53);
    }
    if (up) pane(false, -1, 0, 1.29, 1.4, 2.3);
    else {
      piece(0, 1.23, -Y + 0.07, 1.5, 2.46, 0.17, metal);
      piece(0, 1.17, -Y + 0.17, 1.25, 2.34, 0.1, timber);
      piece(0, 1.76, -Y + 0.23, 0.91, 0.72, 0.03, 0x92bece, false, true);
      piece(0.45, 1.04, -Y + 0.27, 0.22, 0.07, 0.07, 0xf2bc62);
      piece(0, 2.59, -Y + 0.15, 0.88, 0.093, 0.1, 0x80ffc9, false, true);
    }
    // Low-profile ceiling light and furniture, placed clear of the stair landings and front door.
    const lampZ = up ? -0.55 : 0.25;
    const ceiling = !up && levels === 2 ? homeRise - 0.206 : homeRise;
    piece(center, ceiling - 0.024, lampZ, 0.72, 0.052, 0.72, metal);
    piece(center, ceiling - 0.061, lampZ, 0.63, 0.026, 0.63, 0xffe6be, false, true);
    const bulb = new T.PointLight(0xffdbab, 1.46, 10);
    bulb.position.set(center, H + 2.25, -lampZ);
    roomScene.add(bulb);
    const rugW = min(4.5, span * 0.64);
    piece(center, 0.012, 0, rugW, 0.024, 3.42, hue);
    piece(center, 0.027, 0, rugW - 0.25, 0.009, 3.13, oat);
    for (let i = 0; i < 8; i++) piece(center, 0.033, -1.34 + 0.38 * i, rugW - 0.32, 0.006, 0.054, hue);
    if (!up) {
      const z = Y - 1.52;
      piece(center, 0.39, z, 3.02, 0.58, 1.03, hue, true);
      piece(center, 0.89, z + 0.44, 3.02, 0.92, 0.26, hue);
      for (let s of [-1, 0, 1]) {
        piece(center + s * 0.92, 0.66, z - 0.05, 0.89, 0.23, 0.79, 0xd5c4a4);
        piece(center + s * 0.92, 1.01, z + 0.27, 0.88, 0.57, 0.23, 0xe5d4ba).rotation.x = 0.12;
      }
      for (let s of [-1, 1])
        piece(center + s * 1.14, 1, z - 0.025, 0.46, 0.48, 0.21, s === 1 ? plan.wall : 0xd7854b).rotation.z =
          s * 0.23;
      piece(center, 0.47, z - 1.59, 1.84, 0.12, 0.87, timber, true);
      piece(center + 0.28, 0.57, z - 1.57, 0.46, 0.074, 0.31, 0xcbdfd1);
      for (let s of [-1, 1])
        for (let t of [-1, 1]) piece(center + s * 0.75, 0.22, z - 1.59 + t * 0.32, 0.085, 0.45, 0.085, metal);
      if (levels === 1) {
        const deskX = -X + 1.5;
        piece(deskX, 0.84, -Y + 0.73, 2.1, 0.13, 0.86, timber, true);
        for (let s of [-1, 1]) piece(deskX + s * 0.89, 0.4, -Y + 0.73, 0.12, 0.8, 0.79, metal);
        addPC(piece, deskX, -Y + 0.54, 0.89, false, 1);
      }
      // Kitchen on the east wall.
      piece(X - 0.43, 0.456, -0.54, 0.79, 0.91, 4.14, 0x546861, true);
      piece(X - 0.46, 0.95, -0.54, 0.92, 0.092, 4.24, white);
      for (let i = 0; i < 5; i++) {
        piece(X - 0.84, 0.46, -2.14 + i * 0.8, 0.055, 0.75, 0.765, 0xbfc6b7);
        piece(X - 0.884, 0.69, -2.14 + i * 0.8, 0.056, 0.055, 0.32, metal);
      }
      piece(X - 0.5, 1.004, -1.63, 0.66, 0.025, 0.79, metal);
      piece(X - 0.5, 1.004, 0.62, 0.56, 0.037, 1.01, 0x758188);
      piece(X - 0.26, 1.2, 0.62, 0.053, 0.4, 0.053, metal);
      piece(X - 0.37, 1.39, 0.62, 0.27, 0.055, 0.055, metal);
    } else {
      const bedX = X - 1.8,
        z = Y - 1.75;
      piece(bedX, 0.36, z, 2.04, 0.47, 2.42, timber, true);
      piece(bedX, 0.68, z, 2, 0.29, 2.4, white);
      piece(bedX, 0.85, z - 0.4, 2.03, 0.22, 1.64, hue);
      piece(bedX, 0.95, z - 0.91, 2.08, 0.085, 0.44, 0xd89958);
      piece(bedX, 0.81, z + 1.21, 2.1, 1.52, 0.11, timber);
      for (let s of [-1, 1]) piece(bedX + s * 0.49, 0.93, z + 0.77, 0.91, 0.24, 0.63, white);
      const deskX = rail + 1.61;
      piece(deskX, 0.84, -Y + 0.73, 2.28, 0.13, 0.86, timber, true);
      for (let s of [-1, 1]) piece(deskX + s * 0.97, 0.4, -Y + 0.73, 0.12, 0.8, 0.79, metal);
      addPC(piece, deskX, -Y + 0.54, 0.89, true, 1);
      piece(X - 0.49, 1.12, -Y + 0.66, 0.89, 2.24, 1.19, timber, true);
      for (let j = 0; j < 4; j++) piece(X - 0.95, 0.41 + j * 0.49, -Y + 0.66, 0.06, 0.43, 1.13, 0xe6d6bd);
    }
  }
  box(0, levels * homeRise + 0.08, 0, X * 2, 0.16, Y * 2, 0xf6ecdb);
  if (levels === 2) {
    const W = X + rail,
      dt = (hi - lo) / stairCount,
      dh = homeRise / stairCount;
    for (let i = 0; i < stairCount; i++) {
      const t = (i + 0.5) * dh,
        y = lo + (i + 0.5) * dt;
      box((rail - X) / 2, t / 2, y, W, t, dt + 0.002, timber);
      box((rail - X) / 2, t - 0.028, y - 0.018, W + 0.038, 0.056, dt + 0.048, 0xe4b67d);
      if (!(i % 2)) box(rail, t + 0.45, y, 0.05, 0.93, 0.05, metal);
    }
    box((rail - X) / 2, homeRise / 2 - 0.1, (hi + Y) / 2, W, homeRise - 0.2, Y - hi, timber);
    box(rail, homeRise / 2, (hi + Y) / 2, 0.09, homeRise, Y - hi, hue);
    box(rail, 0.92 + homeRise / 2, (hi + lo) / 2, 0.086, 0.084, hypot(hi - lo, homeRise), timber).rotation.x =
      atan2(homeRise, hi - lo);
    for (let y = -Y + 0.04; y < hi; y += 0.23) box(rail, homeRise + 0.5, y, 0.041, 1, 0.041, metal);
    box(rail, homeRise + 1, (hi - Y) / 2, 0.096, 0.085, hi + Y, timber);
  }
}
