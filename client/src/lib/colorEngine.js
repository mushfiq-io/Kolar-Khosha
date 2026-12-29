import { rgbToHex, hexToHsl } from '../../../shared/colorTheory.js';
export * from '../../../shared/colorTheory.js';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read this image.'));
    img.src = src;
  });
}

/**
 * Client-side HTML5 Canvas k-means dominant-color extraction.
 * Downsamples to 48x48, drops transparent / near-white background noise,
 * runs 10 deterministic k-means iterations (k=5), and returns the dominant
 * cluster plus a 5-swatch palette and the extracted uppercase #HEX.
 */
export async function extractDominantHex(source) {
  const isFile = source instanceof File || source instanceof Blob;
  const url = isFile ? URL.createObjectURL(source) : source;
  let img;
  try {
    img = await loadImage(url);
  } finally {
    if (isFile) URL.revokeObjectURL(url);
  }

  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  const all = [];
  const foreground = [];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    if (a < 180) continue;
    all.push([r, g, b]);
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const isNearWhite = min > 236 && max - min < 20;
    const isNearBlackStudio = max < 8;
    if (!isNearWhite && !isNearBlackStudio) foreground.push([r, g, b]);
  }

  const pixels = foreground.length >= 24 ? foreground : (all.length ? all : [[241, 237, 231]]);
  const k = Math.min(5, pixels.length);

  // Deterministic seed centroids spread across luminance-sorted pixels.
  const sorted = [...pixels].sort((a, b) =>
    (a[0] * 0.299 + a[1] * 0.587 + a[2] * 0.114) - (b[0] * 0.299 + b[1] * 0.587 + b[2] * 0.114)
  );
  let centroids = Array.from({ length: k }, (_, i) =>
    [...sorted[Math.floor(((i + 0.5) / k) * sorted.length)]]
  );

  let assignments = new Array(pixels.length).fill(0);
  for (let iter = 0; iter < 10; iter++) {
    let changed = false;
    assignments = pixels.map((p) => {
      let best = 0, bestDist = Infinity;
      for (let c = 0; c < k; c++) {
        const d = (p[0] - centroids[c][0]) ** 2 + (p[1] - centroids[c][1]) ** 2 + (p[2] - centroids[c][2]) ** 2;
        if (d < bestDist) { bestDist = d; best = c; }
      }
      return best;
    });
    for (let c = 0; c < k; c++) {
      const members = pixels.filter((_, idx) => assignments[idx] === c);
      if (!members.length) continue;
      const next = [0, 1, 2].map((ch) => members.reduce((s, p) => s + p[ch], 0) / members.length);
      if (next.some((v, ch) => Math.abs(v - centroids[c][ch]) > 0.5)) changed = true;
      centroids[c] = next;
    }
    if (!changed && iter > 2) break;
  }

  const clusters = centroids.map((c, idx) => {
    const count = assignments.filter((a) => a === idx).length;
    const hex = rgbToHex(...c);
    return { hex, count, saturation: hexToHsl(hex).s };
  }).sort((a, b) => (b.count + b.saturation * b.count * 0.25) - (a.count + a.saturation * a.count * 0.25));

  return {
    hex: clusters[0].hex,
    palette: clusters.map((c) => c.hex),
  };
}
