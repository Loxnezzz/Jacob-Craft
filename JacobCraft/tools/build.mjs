// Packs the whole game into one HTML file that runs on its own: just open it in a browser, no server needed.
//   cd JacobCraft && npm install --no-save esbuild@0.25 @fontsource/silkscreen @fontsource/vt323 && node tools/build.mjs
// Writes JacobCraft.html. (JC_MODULES can point at another node_modules folder.)
import { createRequire } from 'module';
import { readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MODS = process.env.JC_MODULES || join(ROOT, 'node_modules');
const esbuild = createRequire(join(MODS, 'x.js'))('esbuild');
const read = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');

const bundle = async (entry, extra = {}) => (await esbuild.build({
  entryPoints: [join(ROOT, entry)], bundle: true, write: false, format: 'iife', minify: true, target: 'es2020', charset: 'utf8', legalComments: 'none', logLevel: 'error', ...extra,
})).outputFiles[0].text;

// the background helpers that shape the land and make the sounds travel inside the page as text and are started from there
const [gen, mesh, sound] = await Promise.all(['gen', 'mesh', 'sound'].map(k => bundle(`src/workers/${k}Worker.js`)));
const b64 = (p) => readFileSync(join(ROOT, p)).toString('base64');
const title = { still: 'data:image/jpeg;base64,' + b64('assets/title.jpg'), film: b64('assets/title.webm') };
const main = await bundle('src/main.js', { define: { 'import.meta.url': '"about:blank"' }, banner: { js: `globalThis.__JC_WORKERS={gen:${JSON.stringify(gen)},mesh:${JSON.stringify(mesh)},sound:${JSON.stringify(sound)}};globalThis.__JC_TITLE=${JSON.stringify(title)};` } });

const font = (family, weight, file) => `@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(join(MODS, file)).toString('base64')}) format('woff2')}`;
const fonts = [
  font('Silkscreen', 400, '@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2'),
  font('Silkscreen', 700, '@fontsource/silkscreen/files/silkscreen-latin-700-normal.woff2'),
  font('VT323', 400, '@fontsource/vt323/files/vt323-latin-400-normal.woff2'),
].join('\n');
const css = (await esbuild.transform(read('style.css'), { loader: 'css', minify: true, charset: 'utf8' })).code;

const safe = (js) => js.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Jacob Craft</title>
<!-- Jacob Craft, the whole game in one file. Fonts: Silkscreen and VT323, SIL Open Font License 1.1 (https://scripts.sil.org/OFL). -->
<style>
${fonts}
${css}</style>
</head>
<body>
<canvas id="gl"></canvas>
<div id="ui"></div>
<div id="boot">Loading Jacob Craft…</div>
<script>
${safe(main)}</script>
</body>
</html>
`;
writeFileSync(join(ROOT, 'JacobCraft.html'), html);
console.log(`JacobCraft.html  ${(html.length / 1024).toFixed(0)} KB`);
