import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { asyncHandler, ApiError } from '../lib/http.js';
import { requireRole } from '../middleware/auth.js';
import { buildAnalytics } from '../lib/analytics.js';
import { registerInventoryRoutes } from '../lib/inventory.js';

const router = Router();
router.use(requireRole('admin'));

router.get('/stats', (req, res) => {
  const analytics = buildAnalytics(db);
  const counts = db.prepare('SELECT role, COUNT(*) AS n FROM users GROUP BY role').all();
  res.json({
    stats: {
      ...analytics.stats,
      customerCount: counts.find((c) => c.role === 'customer')?.n || 0,
      sellerCount: counts.find((c) => c.role === 'seller')?.n || 0,
      adminCount: counts.find((c) => c.role === 'admin')?.n || 0,
    },
  });
});

router.get('/analytics', (req, res) => {
  const analytics = buildAnalytics(db);
  const counts = db.prepare('SELECT role, COUNT(*) AS n FROM users GROUP BY role').all();
  res.json({
    ...analytics,
    roles: {
      customer: counts.find((c) => c.role === 'customer')?.n || 0,
      seller: counts.find((c) => c.role === 'seller')?.n || 0,
      admin: counts.find((c) => c.role === 'admin')?.n || 0,
    },
  });
});

router.get('/users', (req, res) => {
  const totals = db.prepare(`
    SELECT user_id, COUNT(*) AS orders, COALESCE(SUM(total), 0) AS spent
    FROM orders GROUP BY user_id
  `).all();
  const byUser = new Map(totals.map((t) => [t.user_id, t]));
  const users = db.prepare('SELECT id, name, email, role, phone, address, created_at FROM users ORDER BY id')
    .all()
    .map((u) => ({
      ...u,
      orders: byUser.get(u.id)?.orders || 0,
      spent: byUser.get(u.id)?.spent || 0,
    }));
  res.json({ users });
});

router.patch('/users/:id/role', asyncHandler((req, res) => {
  const id = Number(req.params.id);
  const { role } = z.object({ role: z.enum(['customer', 'seller', 'admin']) }).parse(req.body);
  const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (user.role === 'admin' && role !== 'admin') {
    const adminCount = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").get().n;
    if (adminCount <= 1) throw new ApiError(400, 'Cannot demote the last remaining admin.');
  }
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
  const updated = db.prepare('SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?').get(id);
  res.json({ user: updated });
}));

registerInventoryRoutes(router);

export default router;
