import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { asyncHandler, ApiError } from '../lib/http.js';
import { recommendOutfit, normalizeHex } from '../../shared/colorTheory.js';
import { CATEGORIES } from '../../shared/format.js';

const router = Router();
const shaped = (p) => ({ ...p, active: Boolean(p.active) });

router.get('/', asyncHandler((req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const category = String(req.query.category || 'all');
  const maxPrice = Number(req.query.maxPrice || 12000);
  const minRating = Number(req.query.minRating || 0);
  if (category !== 'all' && !CATEGORIES.includes(category)) {
    throw new ApiError(400, 'Unknown product category.');
  }
  const rows = db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY id ASC').all().map(shaped);
  const filtered = rows.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (p.price_bdt > maxPrice) return false;
    if (p.rating < minRating) return false;
    if (q && !(`${p.name} ${p.description} ${p.dominant_hex} ${p.category}`.toLowerCase().includes(q))) return false;
    return true;
  });
  res.json({ products: filtered, total: filtered.length });
}));

router.post('/fit/match', asyncHandler((req, res) => {
  const schema = z.object({
    baseHex: z.string().min(4),
    mode: z.enum(['complementary', 'analogous', 'monochrome']).default('complementary'),
    excludeId: z.number().int().nullable().optional(),
  });
  const { baseHex, mode, excludeId } = schema.parse(req.body);
  const hex = normalizeHex(baseHex);
  if (!hex) throw new ApiError(400, 'Provide a valid 6-digit hex color, e.g. #B83B24.');
  const products = db.prepare('SELECT * FROM products WHERE active = 1').all().map(shaped);
  const recommendation = recommendOutfit(hex, products, mode, excludeId ?? null);
  res.json({ recommendation });
}));

router.get('/:id', asyncHandler((req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ? AND active = 1').get(Number(req.params.id));
  if (!product) throw new ApiError(404, 'Product not found.');
  res.json({ product: shaped(product) });
}));

export default router;
