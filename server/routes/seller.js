import { Router } from 'express';
import { db } from '../db.js';
import { requireRole } from '../middleware/auth.js';
import { buildAnalytics } from '../lib/analytics.js';
import { registerInventoryRoutes } from '../lib/inventory.js';

const router = Router();
router.use(requireRole('seller', 'admin'));

router.get('/stats', (req, res) => {
  const analytics = buildAnalytics(db);
  res.json({ stats: analytics.stats });
});

router.get('/charts', (req, res) => {
  const { revenueTrend, categorySplit, topProducts, productsSold, statusBreakdown, stats } = buildAnalytics(db);
  res.json({ revenueTrend, categorySplit, topProducts, productsSold, statusBreakdown, stats });
});

registerInventoryRoutes(router);

export default router;
