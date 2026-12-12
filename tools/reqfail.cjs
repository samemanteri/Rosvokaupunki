const fs = require('node:fs'),
  path = require('node:path');
const kit = path.resolve(__dirname, '../../QwenTools');
const { chromium } = require(path.join(kit, 'threeforge/node_modules/playwright'));
const root = path.dirname(__dirname);
async function run() {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  page.on('requestfailed', (r) => console.log('FAILED', r.url().slice(0, 90)));
  const files = new Map([
    ['https://game.test/', path.join(root, 'index.html')],
    [
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
      path.join(kit, 'r128/node_modules/three/build/three.min.js'),
    ],
    [
      'https://unpkg.com/three@0.128.0/examples/js/loaders/GLTFLoader.js',
      path.join(kit, 'r128/node_modules/three/examples/js/loaders/GLTFLoader.js'),
    ],
  ]);
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (files.has(url)) return route.fulfill({ path: files.get(url) });
    if (url.startsWith('https://api.openstreetmap.org/api/0.6/map?'))
      return route.fulfill({ json: { elements: [] }, headers: { 'access-control-allow-origin': '*' } });
    if (url.startsWith('https://tile.openstreetmap.org/'))
      return route.fulfill({
        contentType: 'image/svg+xml',
        headers: { 'access-control-allow-origin': '*' },
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#929798"/></svg>',
      });
    return route.abort();
  });
  await page.goto('https://game.test/');
  await page.waitForTimeout(6000);
  await browser.close();
}
run();
