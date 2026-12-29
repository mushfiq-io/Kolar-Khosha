import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db.js';
import { asyncHandler, ApiError } from '../lib/http.js';
import { requireAuth, requireCustomer } from '../middleware/auth.js';
import { readCart } from './cart.js';
import { ORDER_STATUSES } from '../../shared/format.js';

const router = Router();
router.use(requireAuth);

const checkoutSchema = z.object({
  shippingName: z.string().trim().min(2).max(80),
  shippingPhone: z.string().trim().min(6).max(30),
  shippingAddress: z.string().trim().min(5).max(200),
  shippingCity: z.string().trim().min(2).max(60),
  cardNumber: z.string().trim().regex(/^\d{13,19}$/, 'Enter a valid card number (digits only).'),
  expiry: z.string().trim().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Use MM/YY format.'),
  cvc: z.string().trim().regex(/^\d{3,4}$/, 'Enter a 3 or 4 digit CVC.'),
  simulateFailure: z.boolean().optional(),
});

function hydrateOrder(order) {
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  return { ...order, items };
}

router.get('/', (req, res) => {
  const all = req.query.all === '1' && ['admin', 'seller'].includes(req.user.role);
  const rows = all
    ? db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 100').all()
    : db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 100').all(req.user.id);
  res.json({ orders: rows.map(hydrateOrder) });
});

router.get('/:code', asyncHandler((req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE order_code = ?').get(req.params.code.toUpperCase());
  if (!order) throw new ApiError(404, 'Order not found.');
  if (order.user_id !== req.user.id && !['admin', 'seller'].includes(req.user.role)) {
    throw new ApiError(403, 'You cannot view this order.');
  }
  res.json({ order: hydrateOrder(order) });
}));

router.post('/', requireCustomer, asyncHandler((req, res) => {
  const data = checkoutSchema.parse(req.body);
  const [mm, yy] = data.expiry.split('/').map(Number);
  const now = new Date();
  const exp = new Date(2000 + yy, mm, 0, 23, 59, 59);
  if (exp < now) throw new ApiError(400, 'This card has expired.');
  if (data.simulateFailure || data.cardNumber.endsWith('0000')) {
    throw new ApiError(402, 'Sandbox payment declined. Try a different test card or turn off failure simulation.');
  }

  const cart = readCart(req.user.id);
  if (!cart.items.length) throw new ApiError(400, 'Your bag is empty.');

  let orderCode;
  do {
    orderCode = 'ORD-' + String(1000 + crypto.randomInt(0, 9000));
  } while (db.prepare('SELECT id FROM orders WHERE order_code = ?').get(orderCode));
  const paymentRef = 'SBX-' + crypto.randomBytes(4).toString('hex').toUpperCase();

  let orderId;
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const item of cart.items) {
      const updated = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?')
        .run(item.qty, item.productId, item.qty);
      if (updated.changes !== 1) {
        throw new ApiError(409, `Not enough stock left for ${item.name}. Please update your bag.`);
      }
    }
    const info = db.prepare(`
      INSERT INTO orders (order_code, user_id, status, subtotal, shipping, total,
        shipping_name, shipping_phone, shipping_address, shipping_city, payment_method, payment_ref)
      VALUES (?, ?, 'Placed', ?, ?, ?, ?, ?, ?, ?, 'sandbox_card', ?)
    `).run(
      orderCode, req.user.id, cart.subtotal, cart.shipping, cart.total,
      data.shippingName, data.shippingPhone, data.shippingAddress, data.shippingCity, paymentRef
    );
    orderId = Number(info.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, name_snapshot, hex_snapshot, image_snapshot, price_bdt, qty)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of cart.items) {
      insertItem.run(orderId, item.productId, item.name, item.dominantHex, item.imageUrl, item.priceBdt, item.qty);
    }
    const cartRow = db.prepare('SELECT id FROM carts WHERE user_id = ?').get(req.user.id);
    db.prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cartRow.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.status(201).json({ order: hydrateOrder(order), paymentRef });
}));

export { ORDER_STATUSES };
export default router;
