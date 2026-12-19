// Produce a single offline file for file://, localhost and Unsloth previews.
const fs = require('node:fs'),
  vm = require('node:vm'),
  crypto = require('node:crypto');
const read = (f) => fs.readFileSync(f, 'utf8');
const parts = [
  'core',
  'finishes',
  'terrain',
  'shop-data',
  'details',
  'parks',
  'storefront',
  'city',
  'actors',
  'floorplan',
  'home-actions',
  'interior',
  'targets',
  'bike',
  'cockpit',
  'houses',
  'spa',
  'plots',
  'yard',
  'garage',
  'fleet',
  'craft',
  'pets',
  'streetlights',
  'driving',
  'sight',
  'storm-rules',
  'motion',
  'travel',
  'career',
  'audience',
  'minds',
  'npc-memory',
  'camera',
  'gallery',
  'tube-chat',
  'tube-photos',
  'tube-feed',
  'tube-clips',
  'movies',
  'portrait',
  'wardrobe',
  'poses',
  'gesture-travel',
  'gesture-library',
  'gesture-audio',
  'gesture-props',
  'gestures',
  'journal',
  'atmosphere',
  'patrol',
  'civic',
  'speech',
  'arcade',
  'radio-data',
  'radio',
  'apps',
  'pocket',
  'food-art',
  'market',
  'tool-shelf',
  'sprayer',
  'daily',
  'phone',
  'scenery',
  'sight-previews',
  'landmarks',
  'fans',
  'studio',
  'disputes',
  'decks',
  'prints',
  'workshop',
  'planet-trip',
  'storm',
  'online',
  'main',
];
const files = ['vendor/three.min', 'vendor/GLTFLoader', ...parts].map((k) => 'src/' + k + '.js');
const maps = fs
  .readdirSync('src/maps')
  .filter((k) => k.endsWith('.json'))
  .sort()
  .map((k) => JSON.parse(read('src/maps/' + k)));
const script = (t) => '<script>\n' + t.replace(/<\/script/gi, '<\\/script') + '\n</script>\n';
const all = files.map((f) => {
  let src = read(f);
  new vm.Script(src, { filename: f });
  return script(src);
});
const text = read('src/shell.html').replace(
  '<!--scripts-->',
  () =>
    all.slice(0, 2).join('') +
    script(read('assets.js')) +
    script('const groundScans='+JSON.stringify(['grass_ground','leafy_grass','asphalt_02','gravel_road','rock_face'].map(name=>
      'data:image/jpeg;base64,'+fs.readFileSync('assets/'+name+'.jpg').toString('base64')))+';') +
    script('const presets=' + JSON.stringify(maps) + ';') +
    all.slice(2).join(''),
);
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');
let old = fs.existsSync('index.html') ? read('index.html') : '';
const stamp = '.factory/built.sha256';
if (process.argv.includes('--check')) {
  if (text !== old) throw Error('Build differs. Review index.html and run factory.cmd build.');
} else if (text !== old) {
  if (old && fs.existsSync(stamp) && hash(old) !== read(stamp).trim())
    throw Error('External index.html edit. Merge edits back into src before building.');
  fs.writeFileSync('index.html.tmp', text);
  fs.renameSync('index.html.tmp', 'index.html');
}
fs.mkdirSync('.factory', { recursive: true });
fs.writeFileSync(stamp, hash(text));
console.log('Rosvokaupunki • ' + maps.map((m) => m.name).join(', '));
