/**
 * KolarKhosha FitBuilder color-harmony engine.
 * Shared by server (verification / API) and client (instant Canvas-driven matching).
 * Real HSL color theory: Complementary, Analogous, Monochrome.
 */

export const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

export function normalizeHex(input) {
  if (typeof input !== 'string') return null;
  let hex = input.trim().toUpperCase();
  if (!hex.startsWith('#')) hex = '#' + hex;
  if (/^#[0-9A-F]{3}$/.test(hex)) {
    hex = '#' + hex.slice(1).split('').map((c) => c + c).join('');
  }
  return HEX_RE.test(hex) ? hex : null;
}

export function hexToRgb(hex) {
  const h = normalizeHex(hex);
  if (!h) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16),
  };
}

export function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return ('#' + [clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')).toUpperCase();
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn: h = ((gn - bn) / d) % 6; break;
      case gn: h = (bn - rn) / d + 2; break;
      default: h = (rn - gn) / d + 4; break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s, l };
}

export function hexToHsl(hex) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsl(r, g, b);
}

export function hslToHex(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function hueDistance(h1, h2) {
  const d = Math.abs(((h1 - h2) % 360 + 540) % 360 - 180);
  return d;
}

export function hueFamily(h, s) {
  if (s < 0.12) return 'neutral';
  if (h < 20 || h >= 340) return 'vermilion-red';
  if (h < 50) return 'turmeric-orange';
  if (h < 75) return 'sunlit-yellow';
  if (h < 165) return 'forest-green';
  if (h < 205) return 'kantha-indigo';
  if (h < 265) return 'indigo-blue';
  return 'plum-magenta';
}

export function targetHue(baseHue, mode) {
  if (mode === 'complementary') return (baseHue + 180) % 360;
  if (mode === 'analogous') return (baseHue + 30) % 360;
  return baseHue;
}

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

/**
 * Scores a candidate garment against a base hex for one color-theory mode.
 * Returns { hex, matchPercent, score, reason, targetHex }.
 */
export function scoreCandidate(baseHex, candidateHex, mode = 'complementary', slot = 'bottoms') {
  const base = normalizeHex(baseHex) || '#B83B24';
  const cand = normalizeHex(candidateHex) || '#E6E2DC';
  const a = hexToHsl(base);
  const b = hexToHsl(cand);
  const dist = hueDistance(a.h, b.h);
  const neutralBase = a.s < 0.12;
  const neutralCand = b.s < 0.12;

  let score;
  let reason;

  if (mode === 'complementary') {
    const wheelScore = 1 - Math.abs(dist - 180) / 180;
    const valueContrast = 1 - Math.abs(Math.abs(a.l - b.l) - 0.32) / 0.68;
    score = neutralCand
      ? 0.78 + 0.1 * valueContrast
      : neutralBase
        ? 0.7 + 0.22 * wheelScore
        : 0.76 * wheelScore + 0.24 * valueContrast;
    reason = neutralCand
      ? `Clean ${hueFamily(b.h, b.s)} neutral lets ${base} stay the statement piece.`
      : `Opposite-wheel ${hueFamily(b.h, b.s)} balances warm ${hueFamily(a.h, a.s)} with crisp contrast.`;
  } else if (mode === 'analogous') {
    const wheelScore = 1 - Math.abs(dist - 30) / 150;
    const satHarmony = 1 - Math.abs(a.s - b.s) * 0.25;
    score = neutralCand
      ? 0.82 + 0.08 * satHarmony
      : 0.8 * wheelScore + 0.2 * satHarmony;
    reason = neutralCand
      ? `Adjacent warm cream tones keep the ${slot} flow effortless and tonal.`
      : `Neighbouring ${hueFamily(b.h, b.s)} sits 30° from ${hueFamily(a.h, a.s)} for a smooth tonal run.`;
  } else {
    const hueScore = 1 - dist / 180;
    const valueGap = Math.abs(a.l - b.l);
    const layered = 1 - Math.abs(valueGap - 0.28) / 0.72;
    score = neutralCand
      ? 0.84 + 0.08 * layered
      : 0.62 * hueScore + 0.38 * layered;
    reason = neutralCand
      ? `Layered light-and-shadow value contrast within one unified hue family.`
      : `Same ${hueFamily(a.h, a.s)} hue family with layered value contrast for depth.`;
  }

  score = clamp(score);
  const matchPercent = Math.round(70 + score * 29);
  return {
    hex: cand,
    targetHex: hslToHex(targetHue(a.h, mode), Math.max(0.28, a.s), clamp(a.l, 0.22, 0.78)),
    score,
    matchPercent,
    reason,
  };
}

/**
 * Picks the best bottom, shoe, and accessory for a base hex and mode,
 * with an alternative for slot swapping.
 */
export function recommendOutfit(baseHex, products, mode = 'complementary', excludeId = null) {
  const normalizedMode = ['complementary', 'analogous', 'monochrome'].includes(mode) ? mode : 'complementary';
  const slots = {};
  const slotCategories = { bottoms: 'bottoms', footwear: 'footwear', accessories: 'accessories' };

  for (const [slot, category] of Object.entries(slotCategories)) {
    const ranked = products
      .filter((p) => p.category === category && p.active !== 0 && p.id !== excludeId && p.stock > 0)
      .map((p) => ({ ...p, ...scoreCandidate(baseHex, p.dominant_hex, normalizedMode, slot) }))
      .sort((x, y) => y.score - x.score);

    slots[slot] = {
      best: ranked[0] || null,
      alternatives: ranked.slice(1, 5),
    };
  }

  const picks = Object.values(slots).map((s) => s.best).filter(Boolean);
  const overall = picks.length
    ? Math.round(picks.reduce((sum, p) => sum + p.matchPercent, 0) / picks.length)
    : 0;

  return {
    mode: normalizedMode,
    baseHex: normalizeHex(baseHex) || '#B83B24',
    matchPercent: overall,
    slots,
    palette: [normalizeHex(baseHex) || '#B83B24', ...picks.map((p) => p.dominant_hex)],
  };
}
