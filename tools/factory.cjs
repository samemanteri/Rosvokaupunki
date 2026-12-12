const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const [action = 'help', name, ...keys] = process.argv.slice(2);
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');
function backup() {
  const dir = path.join('.factory', 'backups', stamp());
  fs.mkdirSync(dir, { recursive: true });
  for (const f of [
    'index.html',
    'assets.js',
    'assets',
    'AGENTS.md',
    'tools',
    'factory.cmd',
    'DESIGN.md',
    'src',
    'tests',
    'art',
    'KEHITYS.md',
    'PÄIVITYKSET.md',
  ]) {
    if (fs.existsSync(f)) fs.cpSync(f, path.join(dir, f), { recursive: true, dereference: false });
  }
  console.log('Backup:', dir);
  return dir;
}
function bundle(file) {
  const text = fs.readFileSync(file, 'utf8');
  const match = /window\.ASSETS\s*=\s*(\{[^{}]+\})/.exec(text);
  assert.ok(match, 'Missing flat ASSETS object in ' + file);
  return { file, text, json: match[1], assets: JSON.parse(match[1]) };
}
function encoded(k) {
  assert.match(k, /^[A-Za-z0-9_-]+$/);
  const files = ['glb', 'png'].map((ext) => 'assets/' + k + '.' + ext).filter((f) => fs.existsSync(f));
  assert.equal(files.length, 1, 'Expected one GLB or PNG: ' + k);
  const b = fs.readFileSync(files[0]);
  if (files[0].endsWith('.png')) {
    assert.equal(b.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    return 'data:image/png;base64,' + b.toString('base64');
  }
  assert.equal(b.toString('ascii', 0, 4), 'glTF');
  assert.equal(b.readUInt32LE(4), 2);
  assert.equal(b.readUInt32LE(8), b.length);
  const meta = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)));
  assert.ok(meta.meshes?.length, 'No meshes: ' + k);
  if (k === 'actor')
    for (const joint of ['hips', 'chest', 'head', 'lKnee', 'rKnee', 'lElbow', 'rElbow', 'lFoot', 'rFoot'])
      assert.ok(
        meta.nodes.some((n) => n.name === joint),
        'Missing ' + joint,
      );
  if (['actor', 'player', 'cop', 'ped0', 'ped1', 'ped2'].includes(k))
    for (const limb of ['lArm', 'rArm', 'lLeg', 'rLeg'])
      assert.ok(
        meta.nodes.some((n) => n.name === limb),
        k + ' missing ' + limb,
      );
  return b.toString('base64');
}
function validate() {
  const a = bundle('index.html'),
    b = bundle('assets.js');
  const names = new Set([...Object.keys(a.assets), ...Object.keys(b.assets)]);
  for (const k of names) {
    const v = encoded(k);
    assert.ok(a.assets[k] === v && b.assets[k] === v, 'Out of sync: ' + k + ' (review before pack)');
  }
  for (const m of a.text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))
    new vm.Script(m[1], { filename: 'index.html' });
  console.log('OK: inline JavaScript + ' + names.size + ' embedded assets verified');
}
function build(check = false) {
  execFileSync(process.execPath, ['tools/build.cjs', ...(check ? ['--check'] : [])], { stdio: 'inherit' });
}
function main() {
  if (action === 'build') {
    build();
    return validate();
  }
  if (action === 'start') {
    assert.match(name || '', /^[a-z0-9][a-z0-9-]{0,62}$/);
    const dir = path.join('tasks', name);
    if (fs.existsSync(dir)) throw Error('Existing task: ' + dir + ' (resume its notes)');
    const copy = backup();
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'TASK.md'),
      [
        '# ' + name,
        '',
        '## Pyyntö ja rajaus',
        '',
        '## Hyväksymisehdot',
        '- [ ] Pelaajan toiminto ja havaittava tulos',
        '- [ ] Reunatapaus',
        '- [ ] Aiemmat ominaisuudet toimivat',
        '',
        '## Lähtötilanne ja toteutussuunnitelma',
        'Palautuskopio ' + copy,
        '',
        '## Muutetut tiedostot ja perustelut',
        '',
        '## Ajetut testit, kuvat ja puutteet',
        '',
      ].join('\n'),
    );
    console.log(dir);
    return;
  }
  if (action === 'backup') return backup();
  if (action === 'pack') {
    assert.ok(name, 'Specify asset keys, without extensions');
    const bundles = ['assets.js'].map(bundle);
    for (const k of [name, ...keys]) for (const b of bundles) b.assets[k] = encoded(k);
    backup();
    for (const b of bundles)
      assert.equal(fs.readFileSync(b.file, 'utf8') === b.text, true, 'Concurrent edit');
    for (const b of bundles)
      fs.writeFileSync(
        b.file,
        b.text.replace(b.json, () => JSON.stringify(b.assets)),
      );
    build();
    return validate();
  }
  if (
    [
      'check',
      'test',
      'physics',
      'driving',
      'radio',
      'apps',
      'market',
      'landmarks',
      'fans',
      'studio',
      'parks',
      'pocket',
      'controls',
      'journey',
      'economy',
      'journal',
      'lights',
      'details',
      'civic',
      'wardrobe',
      'plots',
      'phone',
      'arcade',
      'stream',
      'all',
    ].includes(action)
  ) {
    if (action === 'check') build(true);
    else build();
    validate();
    for (let mode of action === 'all'
      ? [
          'test',
          'physics',
          'driving',
          'radio',
          'apps',
          'market',
          'landmarks',
          'fans',
          'studio',
          'parks',
          'pocket',
          'controls',
          'journey',
          'economy',
          'journal',
          'lights',
          'details',
          'civic',
          'wardrobe',
          'plots',
          'phone',
          'arcade',
          'stream',
        ]
      : [action]) {
      if (mode === 'check') continue;
      execFileSync(
        process.execPath,
        ['tools/' + (mode === 'test' ? 'playtest' : mode === 'controls' ? 'ctrltest' : mode) + '.cjs'],
        {
          stdio: 'inherit',
          timeout: 240000,
        },
      );
    }
    return;
  }
  console.log(
    'factory.cmd start <slug> | backup | build | check | pack <key> ... | test | physics | driving | radio | apps | market | landmarks | fans | studio | parks | pocket | controls | journey | economy | journal | lights | details | civic | wardrobe | plots | phone | arcade | stream | all',
  );
  if (action !== 'help') process.exitCode = 2;
}
try {
  main();
} catch (e) {
  console.error(e.message.slice(0, 500));
  process.exitCode = 1;
}
