// Usage: node tools/import-shops.cjs 0 path/to/osm-map.json
// Only attach signs from the same OSM centre, preserve the original map byte for byte.
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const [i, osm, staged] = process.argv.slice(2);
assert.match(i, /^[0-7]$/);
const file = staged || 'src/maps/' + i + '.json';
const raw = fs.readFileSync(file, 'utf8').trimEnd();
const { lat, lon, name, shops } = JSON.parse(raw);
const { bounds, elements } = JSON.parse(fs.readFileSync(osm, 'utf8'));
assert.ok(
  bounds.minlat < lat && bounds.maxlat > lat && bounds.minlon < lon && bounds.maxlon > lon,
  'Wrong OSM bounds',
);
const getSigns = vm.runInNewContext(fs.readFileSync('src/shop-data.js', 'utf8') + '\nreadShopSigns;');
const coords = new Map();
for (const e of elements)
  if (e.type === 'node')
    coords.set(e.id, [(e.lon - lon) * 111320 * Math.cos((lat * Math.PI) / 180), (e.lat - lat) * 111320]);
const signs = getSigns(elements, coords);
assert.ok(signs.length);
const prefix = shops ? raw.slice(0, raw.lastIndexOf(',"shops":')) : raw.slice(0, -1);
const result = prefix + ',"shops":' + JSON.stringify(signs) + '}';
const before = JSON.parse(raw),
  after = JSON.parse(result);
delete before.shops;
delete after.shops;
assert.deepEqual(before, after);
fs.writeFileSync(file, result);
console.log(name, signs.length, 'labels', new Set(signs.map((s) => s[2])).size, 'categories');
