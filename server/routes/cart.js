import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { asyncHandler, ApiError } from '../lib/http.js';
import { requireCustomer } from '../middleware/auth.js';

const router = Router();
router.use(requireCustomer);

const SHIPPING_FEE = 120;

function getOrCreateCart(userId) {
  let cart = db.prepare('SELECT id FROM carts WHERE user_id = ?').get(userId);
  if (!cart) {
    const info = db.prepare('INSERT INTO carts (user_id) VALUES (?)').run(userId);
    cart = { id: Number(info.lastInsertRowid) };
  }
  return cart;
}

export function readCart(userId) {
  const cart = getOrCreateCart(userId);
  const items = db.prepare(`
    SELECT ci.product_id AS productId, ci.qty, p.name, p.slug, p.category,
           p.dominant_hex AS dominantHex, p.price_bdt AS priceBdt, p.image_url AS imageUrl,
           p.stock, (ci.qty * p.price_bdt) AS lineTotal
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.cart_id = ?
    ORDER BY ci.id ASC
  `).all(cart.id);
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const shipping = items.length ? SHIPPING_FEE : 0;
  return {
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
}

router.get('/', (req, res) => {
  res.json({ cart: readCart(req.user.id) });
});

router.post('/', asyncHandler((req, res) => {
  const { productId, qty = 1 } = z.object({
    productId: z.number().int().positive(),
    qty: z.number().int().min(1).max(20).optional(),
  }).parse(req.body);

  const product = db.prepare('SELECT id, name, stock, active FROM products WHERE id = ?').get(productId);
  if (!product || !product.active) throw new ApiError(404, 'Product not found.');

  const cart = getOrCreateCart(req.user.id);
  const existing = db.prepare('SELECT qty FROM cart_items WHERE cart_id = ? AND product_id = ?').get(cart.id, productId);
  const nextQty = (existing?.qty || 0) + qty;
  if (nextQty > product.stock) throw new ApiError(400, `Only ${product.stock} left of ${product.name}.`);
  if (nextQty > 20) throw new ApiError(400, 'Maximum 20 per item in your bag.');

  db.prepare(`
    INSERT INTO cart_items (cart_id, product_id, qty) VALUES (?, ?, ?)
    ON CONFLICT(cart_id, product_id) DO UPDATE SET qty = excluded.qty
  `).run(cart.id, productId, nextQty);

  res.status(201).json({ cart: readCart(req.user.id) });
}));

router.patch('/:productId', asyncHandler((req, res) => {
  const productId = Number(req.params.productId);
  const { qty } = z.object({ qty: z.number().int().min(0).max(20) }).parse(req.body);
  const cart = getOrCreateCart(req.user.id);
  if (qty === 0) {
    db.prepare('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?').run(cart.id, productId);
  } else {
    const product = db.prepare('SELECT stock, name FROM products WHERE id = ?').get(productId);
    if (!product) throw new ApiError(404, 'Product not found.');
    if (qty > product.stock) throw new ApiError(400, `Only ${product.stock} left of ${product.name}.`);
    db.prepare('UPDATE cart_items SET qty = ? WHERE cart_id = ? AND product_id = ?').run(qty, cart.id, productId);
  }
  res.json({ cart: readCart(req.user.id) });
}));

router.delete('/:productId', asyncHandler((req, res) => {
  const cart = getOrCreateCart(req.user.id);
  db.prepare('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?').run(cart.id, Number(req.params.productId));
  res.json({ cart: readCart(req.user.id) });
}));

router.delete('/', (req, res) => {
  const cart = getOrCreateCart(req.user.id);
  db.prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cart.id);
  res.json({ cart: readCart(req.user.id) });
});

export default router;
