import { readdir, readFile, mkdir, writeFile, cp, rm } from 'node:fs/promises';
import path from 'node:path';
const assets = {};
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff':'font/woff','.txt':'text/plain; charset=utf-8' };
async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, e.name);
    if (e.isDirectory()) await walk(file);
    else assets['/' + file.split(path.sep).join('/')] = { type: types[path.extname(file)] || 'application/octet-stream', data: (await readFile(file)).toString('base64') };
  }
}
for (const name of ['index.html','app.js','i18n.js','style.css','analytics.js','analytics-config.js','dashboard.js']) {
 assets['/' + name] = { type: types[path.extname(name)], data: (await readFile(name)).toString('base64') };
}
await walk('fonts');
await rm('dist', { recursive: true, force: true });
await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });
await writeFile('dist/server/index.js', 'const ASSETS = ' + JSON.stringify(assets) + ';\n' + await readFile('worker/index.js','utf8'));
await cp('.openai/hosting.json','dist/.openai/hosting.json');
console.log('Built Worker with', Object.keys(assets).length, 'embedded assets');
