import { CATEGORIES, ORDER_STATUSES } from '../../shared/format.js';

function dayKey(ts) {
  return String(ts).slice(0, 10);
}

function shortLabel(key) {
  const [, m, d] = key.split('-');
  return `${m}/${d}`;
}

/**
 * Builds store-wide commercial analytics directly from persisted orders/items.
 * Shared by the Seller dashboard and the Admin dashboard (shared inventory model).
 */
export function buildAnalytics(db, { days = 30 } = {}) {
  const products = db.prepare('SELECT * FROM products ORDER BY id ASC').all()
    .map((p) => ({ ...p, active: Boolean(p.active) }));
  const activeProducts = products.filter((p) => p.active);
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC, id DESC').all();
  const items = db.prepare(`
    SELECT oi.*, p.category AS product_category
    FROM order_items oi
    LEFT JOIN products p ON p.id = oi.product_id
  `).all();
  const itemsByOrder = new Map();
  for (const i of items) {
    if (!itemsByOrder.has(i.order_id)) itemsByOrder.set(i.order_id, []);
    itemsByOrder.get(i.order_id).push(i);
  }

  const cutoff = Date.now() - days * 86400000;
  const inWindow = (ts) => Date.parse(String(ts).replace(' ', 'T') + 'Z') >= cutoff;
  const recentOrders = orders.filter((o) => inWindow(o.created_at));

  // Daily revenue trend (last `days` days, oldest -> newest).
  const byDay = new Map();
  for (const o of orders) byDay.set(dayKey(o.created_at), []);
  for (const o of orders) byDay.get(dayKey(o.created_at)).push(o);
  const revenueTrend = [];
  for (let offset = days - 1; offset >= 0; offset--) {
    const key = new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
    const dayOrders = byDay.get(key) || [];
    revenueTrend.push({
      date: key,
      label: shortLabel(key),
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
      orders: dayOrders.length,
    });
  }

  // Category split from sold units.
  const catMap = Object.fromEntries(CATEGORIES.map((c) => [c, { category: c, revenue: 0, units: 0 }]));
  const prodMap = new Map();
  for (const i of items) {
    const category = i.product_category || 'accessories';
    if (catMap[category]) {
      catMap[category].revenue += i.price_bdt * i.qty;
      catMap[category].units += i.qty;
    }
    const key = i.name_snapshot;
    if (!prodMap.has(key)) {
      prodMap.set(key, {
        name: key,
        dominantHex: i.hex_snapshot,
        imageUrl: i.image_snapshot,
        category,
        units: 0,
        revenue: 0,
      });
    }
    const entry = prodMap.get(key);
    entry.units += i.qty;
    entry.revenue += i.price_bdt * i.qty;
  }
  const categorySplit = Object.values(catMap);
  const topProducts = [...prodMap.values()]
    .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
    .slice(0, 8)
    .map((p) => ({ ...p, revenue: p.revenue }));

  // Per-SKU units sold + live stock (shared store inventory).
  const soldByProduct = new Map();
  for (const i of items) {
    if (!i.product_id) continue;
    soldByProduct.set(i.product_id, (soldByProduct.get(i.product_id) || 0) + i.qty);
  }
  const productsSold = activeProducts.map((p) => {
    const unitsSold = soldByProduct.get(p.id) || 0;
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category,
      dominantHex: p.dominant_hex,
      imageUrl: p.image_url,
      priceBdt: p.price_bdt,
      stock: p.stock,
      unitsSold,
      revenue: unitsSold * p.price_bdt,
    };
  }).sort((a, b) => b.unitsSold - a.unitsSold || a.stock - b.stock);

  const statusBreakdown = ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((o) => o.status === status).length,
  }));

  const revenue30Days = recentOrders.reduce((s, o) => s + o.total, 0);
  const itemsCount30Days = recentOrders.reduce((s, o) => s + (itemsByOrder.get(o.id)?.length || 0), 0);
  const studioOrders = orders.filter((o) => (itemsByOrder.get(o.id)?.length || 0) >= 3).length;

  const stats = {
    revenue30Days,
    orderCount: orders.length,
    orderCount30Days: recentOrders.length,
    avgOrderValue: orders.length ? Math.round(orders.reduce((s, o) => s + o.total, 0) / orders.length) : 0,
    unitsSold: items.reduce((s, i) => s + i.qty, 0),
    unitsSold30Days: itemsCount30Days,
    studioConversion: orders.length ? Number(((studioOrders / orders.length) * 100).toFixed(1)) : 0,
    avgItemsPerFit: orders.length
      ? Number((orders.reduce((s, o) => s + (itemsByOrder.get(o.id)?.length || 0), 0) / orders.length).toFixed(1))
      : 0,
    activeSkus: activeProducts.length,
    stockUnits: activeProducts.reduce((s, p) => s + p.stock, 0),
    lowStock: activeProducts.filter((p) => p.stock < 10),
  };

  return {
    stats,
    revenueTrend,
    categorySplit,
    topProducts,
    productsSold,
    statusBreakdown,
  };
}
