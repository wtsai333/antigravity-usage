import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'dist');
mkdirSync(outDir, { recursive: true });

const uiResult = await esbuild.build({
  entryPoints: [path.join(__dirname, 'src', 'app.js')],
  bundle: true,
  minify: true,
  format: 'esm',
  platform: 'browser',
  write: false,
});

const jsCode = uiResult.outputFiles[0].text;
const template = readFileSync(path.join(__dirname, 'src', 'index.html'), 'utf8');
const finalHtml = template.replace(
  '<!-- APP_SCRIPT -->',
  () => `<script type="module">${jsCode}</script>`
);

writeFileSync(path.join(outDir, 'app.html'), finalHtml, 'utf8');
console.log(`Built ${path.join(outDir, 'app.html')} (${finalHtml.length} bytes)`);

await esbuild.build({
  entryPoints: [path.join(__dirname, 'server.mjs')],
  bundle: true,
  minify: true,
  format: 'esm',
  platform: 'node',
  target: 'node18',
  outfile: path.join(outDir, 'server.mjs'),
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
});

console.log(`Built ${path.join(outDir, 'server.mjs')}`);
