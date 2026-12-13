// Build with Node 18 or later. No package install and no network required.
import { readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const at = name => new URL(name, import.meta.url);
const text = name => readFileSync(at(name), 'utf8').replace(/\r\n?/g, '\n');
const modules = [];
const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'";
let html = text('dev.html')
  .replace('<meta charset="utf-8">', tag => `${tag}\n  <meta http-equiv="Content-Security-Policy" content="${policy}">`)
  .replace(/<link rel="stylesheet" href="(src\/[\w-]+\.css)">/, (_,file)=>`<style>\n${text(file)}</style>`)
  .replace(/\s*<script src="checks\/[\w-]+\.js"><\/script>/g, '')
  .replace(/\s*<script src="(src\/[\w-]+\.js)(?:\?[^"<>]*)?"><\/script>/g, (_,file)=>{
    const source = text(file);
    if (/<\/script/i.test(source)) throw Error(`Unescaped script tag in ${file}`);
    modules.push(`\n// ----- ${file} -----\n${source.trimEnd()}\n`);
    return '';
  });
const bundle=`(function () {\n'use strict';\n${modules.join(';\n')}\n})();`;
new Script(bundle, {filename:'flight.js'});
html = html.replace('</body>', ()=>`  <script>\n${bundle}\n  </script>\n</body>`);
if (!modules.length || !html.includes('function player()') || !html.includes('function makeWorld(')) throw Error('Missing modules');
if (/<(?:script|video|audio|img|source|iframe)\b[^>]*\bsrc\s*=|<link\b[^>]*\bhref="(?!data:)|@import\b|url\s*\(|https?:\/\/|\bfetch\s*\(|XMLHttpRequest|WebSocket|import\s*\(/i.test(html)) throw Error('External resource reference');
const target=at('Panda-Flight.html');
if (process.argv.includes('--check')) {
  if (readFileSync(target,'utf8')!==html) throw Error('The offline copy differs from the source. Run node build.mjs');
} else writeFileSync(target,html,'utf8');
console.log(fileURLToPath(target),`\n${modules.length} JS modules, ${Buffer.byteLength(html)} bytes, no external resources\nSHA-256 ${createHash('sha256').update(html).digest('hex')}`);
