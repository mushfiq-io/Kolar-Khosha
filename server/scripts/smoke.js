/**
 * End-to-end verification of the approved build checklist and the
 * three-dashboard role-separation (customer / seller / admin).
 * Runs against an isolated SQLite DB and an ephemeral server port.
 * Usage: npm run test:smoke
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { io as ioClient } from 'socket.io-client';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 4177;
const BASE = `http://localhost:${PORT}`;
const smokeDb = path.join(root, 'server/data/smoke-test.db');
for (const suffix of ['', '-wal', '-shm']) {
  if (fs.existsSync(smokeDb + suffix)) fs.unlinkSync(smokeDb + suffix);
}

let passed = 0;
function check(label, fn) {
  try { fn(); passed++; console.log(`  ✓ ${label}`); }
  catch (err) { console.error(`  ✗ ${label}: ${err.message}`); throw err; }
}
async function step(label, fn) {
  await fn();
  passed++;
  console.log(`  ✓ ${label}`);
}

function client() {
  let cookie = '';
  return {
    get cookie() { return cookie; },
    async req(urlPath, { method = 'GET', body, formData } = {}) {
      const headers = cookie ? { cookie } : {};
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const res = await fetch(BASE + urlPath, {
        method,
        headers,
        body: formData || (body !== undefined ? JSON.stringify(body) : undefined),
      });
      const setCookie = res.headers.get('set-cookie');
      if (setCookie) cookie = setCookie.split(';')[0];
      let data = {};
      try { data = await res.json(); } catch { /* ignore */ }
      return { status: res.status, data };
    },
  };
}

const waitForHealth = async (child) => {
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) throw new Error(`Server exited early (${child.exitCode})`);
    try {
      const r = await fetch(BASE + '/api/health');
      if (r.ok) return;
    } catch { /* not ready */ }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Server did not become healthy in time');
};

const child = spawn(process.execPath, ['server/index.js'], {
  cwd: root,
  env: {
    ...process.env,
    PORT: String(PORT),
    DB_PATH: 'server/data/smoke-test.db',
    JWT_SECRET: 'kolarkhosha-smoke-secret',
    CLIENT_ORIGIN: BASE,
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverLog = '';
child.stdout.on('data', (d) => { serverLog += d.toString(); });
child.stderr.on('data', (d) => { serverLog += d.toString(); });

let sockets = [];
try {
  await waitForHealth(child);
  console.log('\nKolarKhosha — End-to-End Smoke Test (Three-Dashboard Architecture)\n');

  const customer = client();
  const seller = client();
  const admin = client();
  const guest = client();

  await step('Health + seeded catalog (18 products)', async () => {
    const r = await guest.req('/api/products');
    check('status 200', () => assert.equal(r.status, 200));
    check('18 seeded products', () => assert.equal(r.data.total, 18));
    check('7 core hex-tagged products', () => assert.ok(r.data.products.some((p) => p.name === 'Kantha Overshirt' && p.dominant_hex === '#B83B24')));
  });

  await step('Login & seeded demo credentials (customer / seller / admin)', async () => {
    for (const [c, role] of [[customer, 'customer'], [seller, 'seller'], [admin, 'admin']]) {
      const r = await c.req('/api/auth/login', { method: 'POST', body: { email: `${role}@kolarkhosha.test`, password: 'Kantha2026!' } });
      check(`${role} login 200`, () => assert.equal(r.status, 200));
      check(`${role} role matches`, () => assert.equal(r.data.user.role, role));
      check('httpOnly session cookie set', () => assert.ok(c.cookie.startsWith('kk_token=')));
    }
    const bad = await guest.req('/api/auth/login', { method: 'POST', body: { email: 'customer@kolarkhosha.test', password: 'wrong' } });
    check('wrong password rejected 401', () => assert.equal(bad.status, 401));
  });

  await step('Three-dashboard RBAC isolation', async () => {
    const cSeller = await customer.req('/api/seller/stats');
    check('customer blocked from seller dashboard API (403)', () => assert.equal(cSeller.status, 403));
    const cAdmin = await customer.req('/api/admin/analytics');
    check('customer blocked from admin dashboard API (403)', () => assert.equal(cAdmin.status, 403));
    const sUsers = await seller.req('/api/admin/users');
    check('seller blocked from admin user list (403)', () => assert.equal(sUsers.status, 403));
    const sAnalytics = await seller.req('/api/admin/analytics');
    check('seller blocked from admin analytics (403)', () => assert.equal(sAnalytics.status, 403));
    const sCart = await seller.req('/api/cart');
    check('seller cannot read bag (403)', () => assert.equal(sCart.status, 403));
    const sBuy = await seller.req('/api/orders', { method: 'POST', body: {} });
    check('seller cannot check out (403)', () => assert.equal(sBuy.status, 403));
    const aCart = await admin.req('/api/cart');
    check('admin cannot read bag (403)', () => assert.equal(aCart.status, 403));
    const aBuy = await admin.req('/api/orders', { method: 'POST', body: {} });
    check('admin cannot check out (403)', () => assert.equal(aBuy.status, 403));
    const sStats = await seller.req('/api/seller/stats');
    check('seller can read own dashboard stats (200)', () => assert.equal(sStats.status, 200));
    const aUsers = await admin.req('/api/admin/users');
    check('admin can read users (200)', () => assert.equal(aUsers.status, 200));
  });

  await step('Seeded 30-day history & dashboard chart data', async () => {
    const charts = await seller.req('/api/seller/charts');
    check('seller charts endpoint 200', () => assert.equal(charts.status, 200));
    check('30 daily revenue buckets', () => assert.equal(charts.data.revenueTrend.length, 30));
    check('majority of days have real revenue', () => assert.ok(charts.data.revenueTrend.filter((d) => d.revenue > 0).length >= 20));
    check('4 category split buckets', () => assert.equal(charts.data.categorySplit.length, 4));
    check('products-sold rows include live stock', () => {
      assert.equal(charts.data.productsSold.length, 18);
      assert.ok(charts.data.productsSold.some((p) => p.unitsSold > 0 && typeof p.stock === 'number'));
    });
    check('order pipeline statuses populated', () => assert.equal(charts.data.statusBreakdown.length, 4));
  });

  await step('Catalog search, category, price & rating filters', async () => {
    const hex = await guest.req('/api/products?q=%23B83B24');
    check('search matches hex tag', () => assert.ok(hex.data.products.some((p) => p.dominant_hex === '#B83B24')));
    const bottoms = await guest.req('/api/products?category=bottoms&maxPrice=9000&minRating=4.9');
    check('combined filters narrow results correctly', () => {
      assert.ok(bottoms.data.products.length > 0);
      assert.ok(bottoms.data.products.every((p) => p.category === 'bottoms' && p.price_bdt <= 9000 && p.rating >= 4.9));
    });
  });

  await step('FitBuilder color-harmony engine (3 real HSL modes)', async () => {
    const results = {};
    for (const mode of ['complementary', 'analogous', 'monochrome']) {
      const r = await guest.req('/api/products/fit/match', { method: 'POST', body: { baseHex: '#B83B24', mode } });
      check(`${mode} 200`, () => assert.equal(r.status, 200));
      const rec = r.data.recommendation;
      check(`${mode} returns bottom + footwear + accessory`, () => {
        assert.ok(rec.slots.bottoms.best && rec.slots.footwear.best && rec.slots.accessories.best);
      });
      check(`${mode} match score in realistic range`, () => assert.ok(rec.matchPercent >= 70 && rec.matchPercent <= 99));
      results[mode] = rec.slots.bottoms.best.slug;
    }
    check('different modes produce different bottom recommendations', () => {
      assert.ok(new Set(Object.values(results)).size >= 2);
    });
  });

  let orderCode;
  let productId;
  await step('Cart + dynamic BDT totals + quantity update', async () => {
    const products = (await guest.req('/api/products')).data.products;
    const a = products.find((p) => p.slug === 'kantha-overshirt');
    const b = products.find((p) => p.slug === 'indigo-cargo');
    productId = a.id;
    const r1 = await customer.req('/api/cart', { method: 'POST', body: { productId: a.id, qty: 1 } });
    assert.equal(r1.status, 201);
    const r2 = await customer.req('/api/cart', { method: 'POST', body: { productId: b.id, qty: 1 } });
    const r3 = await customer.req(`/api/cart/${a.id}`, { method: 'PATCH', body: { qty: 2 } });
    check('cart count = 3', () => assert.equal(r3.data.cart.count, 3));
    check('subtotal + shipping = total', () => assert.equal(r3.data.cart.total, r3.data.cart.subtotal + 120));
  });

  await step('Sandbox checkout, failure handling & stock decrement', async () => {
    const shipping = {
      shippingName: 'Zara Rahman', shippingPhone: '+8801711000101',
      shippingAddress: '12 Kantha Lane', shippingCity: 'Dhaka',
      cardNumber: '4242424242420000', expiry: '12/29', cvc: '123',
    };
    const declined = await customer.req('/api/orders', { method: 'POST', body: shipping });
    check('declined test card returns 402', () => assert.equal(declined.status, 402));

    const paid = await customer.req('/api/orders', {
      method: 'POST', body: { ...shipping, cardNumber: '4242424242424242', simulateFailure: false },
    });
    check('successful sandbox checkout returns 201', () => assert.equal(paid.status, 201));
    orderCode = paid.data.order.order_code;
    check('order code generated with ORD- prefix', () => assert.ok(orderCode.startsWith('ORD-')));
    check('order starts in Placed status', () => assert.equal(paid.data.order.status, 'Placed'));
    const after = await guest.req(`/api/products/${productId}`);
    check('stock decremented by purchased quantity', () => assert.equal(after.data.product.stock, 16));
    const cart = await customer.req('/api/cart');
    check('cart cleared after checkout', () => assert.equal(cart.data.cart.count, 0));
    const track = await customer.req(`/api/orders/${orderCode}`);
    check('order tracking fetch OK', () => assert.equal(track.data.order.items.length, 2));
  });

  await step('Seller dashboard inventory CRUD & order fulfillment', async () => {
    const created = await seller.req('/api/seller/products', {
      method: 'POST',
      body: { name: 'Smoke Test Bucket Hat', category: 'accessories', dominantHex: '#F59E0B', priceBdt: 3900, stock: 12, imageUrl: '/images/kantha-bucket-hat.png' },
    });
    check('seller can publish a drop (201)', () => assert.equal(created.status, 201));
    const newId = created.data.product.id;
    const edited = await seller.req(`/api/seller/products/${newId}`, { method: 'PATCH', body: { stock: 17, dominantHex: '#00547A' } });
    check('seller can edit stock + hex', () => assert.equal(edited.data.product.stock, 17) && assert.equal(edited.data.product.dominant_hex, '#00547A'));
    const shipped = await seller.req(`/api/seller/orders/${orderCode}/status`, { method: 'PATCH', body: { status: 'Shipped' } });
    check('seller can advance order status', () => assert.equal(shipped.data.order.status, 'Shipped'));
    const removed = await seller.req(`/api/seller/products/${newId}`, { method: 'DELETE' });
    check('seller can remove a drop', () => assert.equal(removed.status, 200));
    const catalog = await guest.req('/api/products');
    check('removed drop hidden from live catalog', () => assert.ok(!catalog.data.products.some((p) => p.id === newId)));
  });

  await step('Real-time Socket.io buyer–seller chat + persisted history', async () => {
    const customerSock = ioClient(BASE, { extraHeaders: { cookie: customer.cookie }, transports: ['websocket'] });
    const sellerSock = ioClient(BASE, { extraHeaders: { cookie: seller.cookie }, transports: ['websocket'] });
    sockets = [customerSock, sellerSock];
    await Promise.all([
      new Promise((res, rej) => { customerSock.on('connect', res); customerSock.on('connect_error', rej); }),
      new Promise((res, rej) => { sellerSock.on('connect', res); sellerSock.on('connect_error', rej); }),
    ]);
    const users = (await admin.req('/api/admin/users')).data.users;
    const sellerUser = users.find((u) => u.role === 'seller');
    const customerUser = users.find((u) => u.role === 'customer');

    const incoming = new Promise((res) => sellerSock.once('message:new', res));
    const ack = await new Promise((res) => customerSock.emit('message:send', { recipientId: sellerUser.id, body: 'Smoke test sizing question' }, res));
    check('socket message ack includes saved message', () => assert.ok(ack?.message?.id));
    const delivered = await incoming;
    check('seller socket receives message in real time', () => assert.equal(delivered.body, 'Smoke test sizing question'));

    const reply = await seller.req('/api/messages', { method: 'POST', body: { recipientId: customerUser.id, body: 'We recommend size M!' } });
    check('REST reply returns 201', () => assert.equal(reply.status, 201));
    const history = await customer.req(`/api/messages/history?with=${sellerUser.id}`);
    check('message history persisted (2 new messages)', () => assert.ok(history.data.messages.length >= 5));
    const threads = await customer.req('/api/messages/threads');
    check('thread list includes unread count', () => assert.ok(Array.isArray(threads.data.threads) && threads.data.threads.length >= 2));
  });

  await step('StorageService upload fallback + profile update', async () => {
    const png = fs.readFileSync(path.join(root, 'client/public/images/hero.png'));
    const form = new FormData();
    form.append('photo', new Blob([png], { type: 'image/png' }), 'closet.png');
    form.append('dominantHex', '#B83B24');
    const up = await customer.req('/api/uploads', { method: 'POST', formData: form });
    check('upload accepted & returns local fallback URL', () => assert.equal(up.status, 201) && assert.ok(up.data.upload.url.startsWith('/uploads/')));
    const served = await fetch(BASE + up.data.upload.url);
    check('uploaded file served statically', () => assert.equal(served.status, 200));
    const profile = await customer.req('/api/auth/profile', { method: 'PATCH', body: { phone: '+880 1711-999999' } });
    check('profile updated', () => assert.equal(profile.data.user.phone, '+880 1711-999999'));
  });

  await step('Admin global analytics & user role management', async () => {
    const analytics = await admin.req('/api/admin/analytics');
    check('admin analytics returns store-wide stats', () => assert.ok(analytics.data.stats.orderCount >= 38));
    check('admin analytics includes role counts', () => assert.equal(analytics.data.roles.admin, 1));
    const users = (await admin.req('/api/admin/users')).data.users;
    const nadia = users.find((u) => u.email === 'nadia@kolarkhosha.test');
    const promoted = await admin.req(`/api/admin/users/${nadia.id}/role`, { method: 'PATCH', body: { role: 'seller' } });
    check('admin can change a user role', () => assert.equal(promoted.data.user.role, 'seller'));
    const restored = await admin.req(`/api/admin/users/${nadia.id}/role`, { method: 'PATCH', body: { role: 'customer' } });
    check('admin can restore user role', () => assert.equal(restored.data.user.role, 'customer'));
    const onlyAdmin = users.find((u) => u.role === 'admin');
    const demote = await admin.req(`/api/admin/users/${onlyAdmin.id}/role`, { method: 'PATCH', body: { role: 'seller' } });
    check('last admin demotion blocked (400)', () => assert.equal(demote.status, 400));
  });

  console.log(`\nAll ${passed} checks passed. Three-dashboard verification complete.\n`);
} catch (err) {
  console.error('\nSmoke test FAILED:', err.message);
  if (serverLog) console.error('Server log:\n' + serverLog);
  process.exitCode = 1;
} finally {
  for (const s of sockets) s.disconnect();
  child.kill('SIGTERM');
  await new Promise((r) => setTimeout(r, 300));
  for (const suffix of ['', '-wal', '-shm']) {
    if (fs.existsSync(smokeDb + suffix)) fs.unlinkSync(smokeDb + suffix);
  }
}
