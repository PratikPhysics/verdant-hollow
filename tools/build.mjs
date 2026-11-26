import { minify } from 'terser';
import fs from 'fs';
const src = fs.readFileSync(process.argv[2], 'utf8');
const m = src.match(/<script>([\s\S]*)<\/script>/);
let js = m[1];
// compact WGSL template literals
js = js.replace(/\/\*wgsl\*\/`([\s\S]*?)`/g, (_, w) => '`' + w.split('\n').map(l => l.trim()).filter(Boolean).join('\n')
  .replace(/\s*([{}();,=+\-*\/<>:!&|?\[\]])\s*/g, '$1').replace(/\n/g, ' ').replace(/ +/g, ' ') + '`');
js = js.replace(/const COMMON=`\n/, 'const COMMON=`');
const out = await minify(js, { ecma: 2022, toplevel: true, compress: { passes: 2 }, mangle: true });
let html = src.replace(m[0], '<script>' + out.code + '</script>');
html = html.replace(/<style>([\s\S]*?)<\/style>/, (_, c) => '<style>' + c.replace(/\s*\n\s*/g, '') + '</style>').replace(/>\s+</g, '><');
fs.writeFileSync(process.argv[3], html);
console.log('bytes', Buffer.byteLength(html), 'gzip', (await import('zlib')).gzipSync(html).length);
