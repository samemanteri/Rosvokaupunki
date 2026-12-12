// Run after factory.cjs build. Only public runtime files belong in the Pages artifact.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const code = fs.readFileSync('src/radio-data.js', 'utf8');
const songs = vm.runInNewContext(code + '\nradioSongs', {}, {timeout: 1000});
const tracks = songs.filter(s => s.bundled).map(s => {
  assert.ok(Number.isSafeInteger(s.n) && s.n > 0, 'Invalid track number');
  return 'music/track-' + String(s.n).padStart(2, '0') + '.mp3';
});
assert.ok(tracks.length && new Set(tracks).size === tracks.length, 'Invalid radio library');
const files = ['index.html', 'Radio.html', 'src/vendor/LICENSE', ...tracks];
for (const file of files) {
  const stat = fs.lstatSync(file);
  assert.ok(stat.isFile() && stat.size > 0, 'Missing content in ' + file);
}
// Use an empty directory on each run so old or unrelated files cannot leak.
fs.mkdirSync('_site');
fs.mkdirSync('_site/music');
for (const file of files) {
  const target = file === 'src/vendor/LICENSE' ? 'THREE-LICENSE.txt' : file;
  fs.copyFileSync(file, path.join('_site', target), fs.constants.COPYFILE_EXCL);
}
console.log('Pages OK: ' + files.length + ' files including ' + tracks.length + ' MP3 tracks.');
