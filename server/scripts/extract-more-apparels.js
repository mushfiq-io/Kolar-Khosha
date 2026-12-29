/**
 * Extracts real garment photography for the new MoreApparels drops from
 * References/MoreApparels/screen.png into client/public/images/<slug>.png.
 *
 * The reference screenshot renders a 3-column product grid where each card
 * has a 224px-tall image area. This script decodes the PNG with Node built-ins
 * only (no image dependencies), crops the tiles for the new drops, and removes
 * the overlaid hex chip from the top-left corner so our ProductCard badge is
 * the only one shown.
 *
 * Run: npm run extract:apparels
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = path.join(root, 'References/MoreApparels/screen.png');
const outDir = path.join(root, 'client/public/images');

// 21 photo tiles visible in the 1280x3620 reference screenshot, in catalog order.
// Core drops already use higher-resolution PNGs from
// References/storefront_outfit_generator/images/, so only the new drops are written.
const TILES = [
  'kantha-overshirt', 'turmeric-jacket', 'forest-leaf-hoodie',
  'marigold-peel-tee', 'saffron-kantha-vest', 'plum-peel-crewneck',
  'mint-camp-shirt', 'indigo-cargo', 'ecru-trousers',
  'berry-carpenter-denim', 'cobalt-track-pants', 'charcoal-parachutes',
  'olive-utility-skirt', 'terracotta-shorts', 'peel-kicks',
  'terracotta-slip-ons', 'indigo-high-boots', 'saffron-street-clogs',
  'nokshi-peel-tote', 'kantha-bucket-hat', 'vermilion-beanie',
];
const CORE_SLUGS = new Set([
  'kantha-overshirt', 'turmeric-jacket', 'forest-leaf-hoodie',
  'indigo-cargo', 'ecru-trousers', 'peel-kicks', 'nokshi-peel-tote',
]);
// This tile is blank in the reference screenshot; generate-assets.js supplies
// a KolarKhosha flat-lay SVG for it instead.
const BLANK_IN_REFERENCE = new Set(['vermilion-beanie']);

// Card column interiors (excluding 2px ink borders) and image row bounds
// measured from the 1280px-wide reference screenshot.
const COLS = [[346, 653], [655, 963], [965, 1246]];
const TOPS = [648, 1054, 1436, 1842, 2248, 2654, 3060];
const IMAGE_HEIGHT = 220;

function decodePng(buf) {
  let off = 8;
  const idat = [];
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (bitDepth !== 8 || colorType !== 2 || interlace !== 0) {
    throw new Error(`Unsupported PNG format: depth=${bitDepth} color=${colorType} interlace=${interlace}`);
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * 3;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= 3 ? pixels[y * stride + x - 3] : 0;
      const b = y > 0 ? pixels[(y - 1) * stride + x] : 0;
      const c = (x >= 3 && y > 0) ? pixels[(y - 1) * stride + x - 3] : 0;
      let v = row[x];
      if (filter === 1) v = (v + a) & 255;
      else if (filter === 2) v = (v + b) & 255;
      else if (filter === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
      pixels[y * stride + x] = v;
    }
  }
  return { width, height, stride, pixels };
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng(width, height, pixels) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    const start = y * (1 + width * 3);
    raw[start] = 0;
    pixels.copy(raw, start + 1, y * width * 3, (y + 1) * width * 3);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** Clears the reference screenshot's top-left hex badge by interpolating the backdrop. */
function clearHexBadge(pixels, width) {
  const x0 = 10;
  const x1 = 88;
  const y0 = 8;
  const y1 = 42;
  for (let x = x0; x <= x1; x++) {
    const top = (y0 - 3) * width * 3 + x * 3;
    const bottom = (y1 + 3) * width * 3 + x * 3;
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0);
      const i = y * width * 3 + x * 3;
      for (let ch = 0; ch < 3; ch++) {
        pixels[i + ch] = Math.round(pixels[top + ch] * (1 - t) + pixels[bottom + ch] * t);
      }
    }
  }
}

const srcBuf = fs.readFileSync(src);
const img = decodePng(srcBuf);
if (img.width !== 1280 || img.height !== 3620) {
  console.warn(`Unexpected reference dimensions: ${img.width}x${img.height}`);
}
fs.mkdirSync(outDir, { recursive: true });

let written = 0;
for (let idx = 0; idx < TILES.length; idx++) {
  const slug = TILES[idx];
  if (CORE_SLUGS.has(slug) || BLANK_IN_REFERENCE.has(slug)) continue;
  const stale = path.join(outDir, `${slug}.png`);
  if (fs.existsSync(stale)) fs.unlinkSync(stale);
  const [x0, x1] = COLS[idx % 3];
  const y0 = TOPS[Math.floor(idx / 3)];
  const width = x1 - x0;
  const height = IMAGE_HEIGHT;
  const tile = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    const from = ((y0 + y) * img.width + x0) * 3;
    img.pixels.copy(tile, y * width * 3, from, from + width * 3);
  }
  clearHexBadge(tile, width);
  const dest = path.join(outDir, `${slug}.png`);
  fs.writeFileSync(dest, encodePng(width, height, tile));
  console.log(`extracted ${slug}.png (${width}x${height})`);
  written++;
}
console.log(`done: ${written} new apparel photos in ${outDir}`);
