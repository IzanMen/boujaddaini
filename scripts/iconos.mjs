/**
 * Genera los iconos PNG de public/ a partir de public/favicon.svg:
 * favicon de 96 px, apple-touch-icon de 180 px, iconos del manifiesto (192 y
 * 512 px, también en versión «maskable» con margen) y el logotipo de 512 px de
 * los datos estructurados.   Uso: node scripts/iconos.mjs
 */
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url));
const out = (f) => new URL(`../public/${f}`, import.meta.url).pathname;
const png = (size) => sharp(svg, { density: 72 * (size / 40) }).resize(size, size).png({ compressionLevel: 9 });

await png(96).toFile(out('favicon-96.png'));
await png(180).toFile(out('apple-touch-icon.png'));
await png(192).toFile(out('icon-192.png'));
await png(512).toFile(out('icon-512.png'));
await png(512).toFile(out('logo-obras-el-boujaddaini.png'));
// Maskable: el símbolo dentro de la zona segura (80 %) sobre el azul de marca
const inner = await png(400).toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#0a6a92' } })
  .composite([{ input: inner, gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toFile(out('icon-maskable-512.png'));
console.log('Iconos generados');
