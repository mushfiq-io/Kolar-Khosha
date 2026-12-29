import { z } from 'zod';
import { db } from '../db.js';
import { asyncHandler, ApiError } from './http.js';
import { normalizeHex } from '../../shared/colorTheory.js';
import { CATEGORIES, ORDER_STATUSES } from '../../shared/format.js';

const productSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.enum(CATEGORIES),
  dominantHex: z.string().min(4),
  priceBdt: z.number().int().min(100).max(1000000),
  stock: z.number().int().min(0).max(10000),
  rating: z.number().min(0).max(5).optional(),
  imageUrl: z.string().trim().max(300).optional(),
  description: z.string().trim().max(500).optional(),
});

export function allProducts() {
  return db.prepare('SELECT * FROM products ORDER BY id ASC').all()
    .map((p) => ({ ...p, active: Boolean(p.active) }));
}

export function allOrders(limit = 200) {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT ?').all(limit);
  const items = db.prepare('SELECT * FROM order_items').all();
  return orders.map((o) => ({ ...o, items: items.filter((i) => i.order_id === o.id) }));
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

/**
 * Shared store-inventory and fulfillment endpoints mounted on both
 * /api/seller (seller + admin) and /api/admin (admin only).
 */
export function registerInventoryRoutes(router) {
  router.get('/products', (req, res) => {
    res.json({ products: allProducts() });
  });

  router.post('/products', asyncHandler((req, res) => {
    const data = productSchema.parse(req.body);
    const hex = normalizeHex(data.dominantHex);
    if (!hex) throw new ApiError(400, 'Dominant hex must be a valid #RRGGBB value.');
    let slug = slugify(data.name);
    if (!slug) throw new ApiError(400, 'Product name must include letters or numbers.');
    const base = slug;
    let n = 2;
    while (db.prepare('SELECT id FROM products WHERE slug = ?').get(slug)) slug = `${base}-${n++}`;
    const info = db.prepare(`
      INSERT INTO products (slug, name, category, dominant_hex, price_bdt, rating, stock, image_url, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      slug, data.name, data.category, hex, data.priceBdt, data.rating ?? 4.8, data.stock,
      data.imageUrl || '/images/kantha-overshirt.png', data.description || ''
    );
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ product: { ...product, active: true } });
  }));

  router.patch('/products/:id', asyncHandler((req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) throw new ApiError(404, 'Product not found.');
    const partial = productSchema.partial().parse(req.body);
    const hex = partial.dominantHex !== undefined ? normalizeHex(partial.dominantHex) : existing.dominant_hex;
    if (!hex) throw new ApiError(400, 'Dominant hex must be a valid #RRGGBB value.');
    db.prepare(`
      UPDATE products SET name = ?, category = ?, dominant_hex = ?, price_bdt = ?, stock = ?,
        rating = ?, image_url = ?, description = ? WHERE id = ?
    `).run(
      partial.name ?? existing.name,
      partial.category ?? existing.category,
      hex,
      partial.priceBdt ?? existing.price_bdt,
      partial.stock ?? existing.stock,
      partial.rating ?? existing.rating,
      partial.imageUrl ?? existing.image_url,
      partial.description ?? existing.description,
      id
    );
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ product: { ...product, active: Boolean(product.active) } });
  }));

  router.delete('/products/:id', asyncHandler((req, res) => {
    const id = Number(req.params.id);
    const result = db.prepare('UPDATE products SET active = 0 WHERE id = ?').run(id);
    if (result.changes !== 1) throw new ApiError(404, 'Product not found.');
    res.json({ ok: true, id });
  }));

  router.get('/orders', (req, res) => {
    res.json({ orders: allOrders() });
  });

  router.patch('/orders/:code/status', asyncHandler((req, res) => {
    const { status } = z.object({ status: z.enum(ORDER_STATUSES) }).parse(req.body);
    const code = req.params.code.toUpperCase();
    const info = db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE order_code = ?")
      .run(status, code);
    if (info.changes !== 1) throw new ApiError(404, 'Order not found.');
    res.json({ order: allOrders().find((o) => o.order_code === code) });
  }));
}
