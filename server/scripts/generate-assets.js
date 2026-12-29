/**
 * Copies the bundled Reference PNGs into client/public/images/ and ensures
 * runtime data directories exist.
 * Run: npm run gen:assets
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const refDir = path.join(root, 'References');
const outDir = path.join(root, 'client/public/images');

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.join(root, 'server/data'), { recursive: true });
fs.mkdirSync(path.join(root, 'server/uploads'), { recursive: true });
fs.mkdirSync(path.join(root, 'server/backups'), { recursive: true });

const pngCopies = [
  ['storefront_outfit_generator/images/image_1.png', 'hero.png'],
  ['storefront_outfit_generator/images/image_2.png', 'kantha-overshirt.png'],
  ['storefront_outfit_generator/images/image_3.png', 'turmeric-jacket.png'],
  ['storefront_outfit_generator/images/image_4.png', 'forest-leaf-hoodie.png'],
  ['storefront_outfit_generator/images/image_5.png', 'indigo-cargo.png'],
  ['storefront_outfit_generator/images/image_6.png', 'ecru-trousers.png'],
];

for (const [from, to] of pngCopies) {
  const src = path.join(refDir, from);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(outDir, to));
    console.log(`copied ${from} -> ${to}`);
  } else {
    console.warn(`missing reference image: ${from}`);
  }
}

console.log(`assets ready in ${outDir}`);
