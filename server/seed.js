import bcrypt from 'bcryptjs';

export const SEED_PASSWORD = 'Kantha2026!';

export const CORE_PRODUCTS = [
  {
    slug: 'kantha-overshirt', name: 'Kantha Overshirt', category: 'tops',
    dominant_hex: '#B83B24', price_bdt: 6500, rating: 4.9, stock: 18,
    image_url: '/images/kantha-overshirt.png',
    description: 'Hand-stitched Nokshi Kantha overshirt in Kantha Vermilion with contrast running stitches.',
  },
  {
    slug: 'turmeric-jacket', name: 'Turmeric Jacket', category: 'tops',
    dominant_hex: '#F59E0B', price_bdt: 9400, rating: 4.8, stock: 9,
    image_url: '/images/turmeric-jacket.png',
    description: 'Cropped turmeric-peel jacket with boxy streetwear shoulders and peel-motif lining.',
  },
  {
    slug: 'forest-leaf-hoodie', name: 'Forest Leaf Hoodie', category: 'tops',
    dominant_hex: '#14532D', price_bdt: 7400, rating: 4.9, stock: 21,
    image_url: '/images/forest-leaf-hoodie.png',
    description: 'Heavyweight forest cotton hoodie with subtle leaf Kantha embroidery across the back.',
  },
  {
    slug: 'indigo-cargo', name: 'Indigo Cargo', category: 'bottoms',
    dominant_hex: '#00547A', price_bdt: 8200, rating: 4.9, stock: 22,
    image_url: '/images/indigo-cargo.png',
    description: 'Relaxed Kantha Indigo cargo pants with oversized utility pockets and stitched cuffs.',
  },
  {
    slug: 'ecru-trousers', name: 'Ecru Trousers', category: 'bottoms',
    dominant_hex: '#E6E2DC', price_bdt: 7700, rating: 4.7, stock: 26,
    image_url: '/images/ecru-trousers.png',
    description: 'Unbleached cotton ecru trousers with a pleated front and hand-knotted hem detail.',
  },
];

// 13 photographic garments from References/MoreApparels/code.html whose real
// apparel images were extracted from the reference screenshot. Placeholder-only
// items are intentionally excluded — every catalog SKU has real garment photography.
// Prices are the reference USD prices converted at ৳120/USD (rounded).
export const MORE_APPAREL_PRODUCTS = [
  { slug: 'marigold-peel-tee', name: 'Marigold Peel Tee', category: 'tops', dominant_hex: '#EA580C', price_bdt: 4560, rating: 4.9, stock: 24, image_url: '/images/marigold-peel-tee.png', description: 'Marigold cotton tee with a hand-stitched banana-peel motif on the chest.' },
  { slug: 'saffron-kantha-vest', name: 'Saffron Kantha Vest', category: 'tops', dominant_hex: '#F59E0B', price_bdt: 8640, rating: 4.9, stock: 7, image_url: '/images/saffron-kantha-vest.png', description: 'Saffron layered vest finished with dense Nokshi Kantha running stitches.' },
  { slug: 'plum-peel-crewneck', name: 'Plum Peel Crewneck', category: 'tops', dominant_hex: '#581C87', price_bdt: 7680, rating: 4.8, stock: 15, image_url: '/images/plum-peel-crewneck.png', description: 'Deep plum brushed-fleece crewneck with tonal peel embroidery at the cuff.' },
  { slug: 'mint-camp-shirt', name: 'Mint Camp Shirt', category: 'tops', dominant_hex: '#047857', price_bdt: 5760, rating: 4.7, stock: 19, image_url: '/images/mint-camp-shirt.png', description: 'Relaxed mint camp-collar shirt with contrast Kantha placket stitching.' },
  { slug: 'berry-carpenter-denim', name: 'Berry Carpenter Denim', category: 'bottoms', dominant_hex: '#831843', price_bdt: 8880, rating: 4.9, stock: 8, image_url: '/images/berry-carpenter-denim.png', description: 'Berry-dyed carpenter denim with utility pockets and stitch-reinforced seams.' },
  { slug: 'cobalt-track-pants', name: 'Cobalt Track Pants', category: 'bottoms', dominant_hex: '#1D4ED8', price_bdt: 7920, rating: 4.8, stock: 17, image_url: '/images/cobalt-track-pants.png', description: 'Electric cobalt track pants with a Kantha-stitched side stripe.' },
  { slug: 'charcoal-parachutes', name: 'Charcoal Parachutes', category: 'bottoms', dominant_hex: '#31302D', price_bdt: 8400, rating: 4.9, stock: 14, image_url: '/images/charcoal-parachutes.png', description: 'Charcoal parachute pants with adjustable hems and bar-tack accents.' },
  { slug: 'olive-utility-skirt', name: 'Olive Utility Skirt', category: 'bottoms', dominant_hex: '#4D7C0F', price_bdt: 6720, rating: 4.8, stock: 12, image_url: '/images/olive-utility-skirt.png', description: 'Olive A-line utility skirt with stitched cargo pockets and side slit.' },
  { slug: 'terracotta-shorts', name: 'Terracotta Shorts', category: 'bottoms', dominant_hex: '#B83B24', price_bdt: 5280, rating: 4.7, stock: 22, image_url: '/images/terracotta-shorts.png', description: 'Terracotta high-waist shorts trimmed with contrast Kantha hem stitches.' },
  { slug: 'terracotta-slip-ons', name: 'Terracotta Slip-Ons', category: 'footwear', dominant_hex: '#B83B24', price_bdt: 6960, rating: 4.9, stock: 16, image_url: '/images/terracotta-slip-ons.png', description: 'Easy canvas slip-ons in Kantha Vermilion with a stitched peel tongue tab.' },
  { slug: 'indigo-high-boots', name: 'Indigo High Boots', category: 'footwear', dominant_hex: '#00547A', price_bdt: 10320, rating: 4.9, stock: 6, image_url: '/images/indigo-high-boots.png', description: 'High-top indigo street boots with embroidered Kantha ankle panels.' },
  { slug: 'saffron-street-clogs', name: 'Saffron Street Clogs', category: 'footwear', dominant_hex: '#F59E0B', price_bdt: 5520, rating: 4.8, stock: 13, image_url: '/images/saffron-street-clogs.png', description: 'Saffron chunky clogs with a hand-stitched footbed and peel buckle.' },
  { slug: 'kantha-bucket-hat', name: 'Kantha Bucket Hat', category: 'accessories', dominant_hex: '#F59E0B', price_bdt: 3840, rating: 4.9, stock: 25, image_url: '/images/kantha-bucket-hat.png', description: 'Turmeric bucket hat with a Nokshi running-stitch brim.' },
];

export const SEED_USERS = [
  { key: 'customer', name: 'Zara Rahman', email: 'customer@kolarkhosha.test', role: 'customer', phone: '+880 1711-000101', address: '12 Kantha Lane, Dhanmondi' },
  { key: 'seller', name: 'Maya Karim', email: 'seller@kolarkhosha.test', role: 'seller', phone: '+880 1711-000202', address: 'Atelier 4, Hazaribagh' },
  { key: 'admin', name: 'Ayesha Chowdhury', email: 'admin@kolarkhosha.test', role: 'admin', phone: '+880 1711-000303', address: 'KolarKhosha Studio, Gulshan' },
  { key: 'nadia', name: 'Nadia Islam', email: 'nadia@kolarkhosha.test', role: 'customer', phone: '+880 1715-220411', address: '24 Peel Road, Uttara' },
  { key: 'farhan', name: 'Farhan Kabir', email: 'farhan@kolarkhosha.test', role: 'customer', phone: '+880 1718-340522', address: '7 Stitch Street, Banani' },
  { key: 'tahmina', name: 'Tahmina Akter', email: 'tahmina@kolarkhosha.test', role: 'customer', phone: '+880 1719-450633', address: '18 Kantha Lane, Mirpur' },
  { key: 'rafi', name: 'Rafi Ahmed', email: 'rafi@kolarkhosha.test', role: 'customer', phone: '+880 1712-560744', address: '3 Nokshi Avenue, Bashundhara' },
  { key: 'sadia', name: 'Sadia Nur', email: 'sadia@kolarkhosha.test', role: 'customer', phone: '+880 1713-670855', address: '91 Loom Road, Mohammadpur' },
  { key: 'karim', name: 'Karim Hasan', email: 'karim@kolarkhosha.test', role: 'seller', phone: '+880 1714-780966', address: 'Studio 9, Hazaribagh' },
];

export function seedDatabase(db, { force = false } = {}) {
  const passwordHash = bcrypt.hashSync(SEED_PASSWORD, 10);

  if (force) {
    db.exec(`
      DELETE FROM messages;
      DELETE FROM order_items;
      DELETE FROM orders;
      DELETE FROM cart_items;
      DELETE FROM carts;
      DELETE FROM uploads;
      DELETE FROM products;
      DELETE FROM users;
      DELETE FROM sqlite_sequence;
    `);
  }

  const userCount = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (userCount > 0 && !force) {
    return { seeded: false, reason: 'database already populated' };
  }

  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, role, phone, address) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const userIds = {};
  const userByName = {};
  for (const u of SEED_USERS) {
    const info = insertUser.run(u.name, u.email, passwordHash, u.role, u.phone, u.address);
    const id = Number(info.lastInsertRowid);
    userIds[u.key || u.role] = id;
    userByName[u.name] = { ...u, id };
  }

  const insertProduct = db.prepare(`
    INSERT INTO products (slug, name, category, dominant_hex, price_bdt, rating, stock, image_url, description)
    VALUES (@slug, @name, @category, @dominant_hex, @price_bdt, @rating, @stock, @image_url, @description)
  `);
  for (const p of [...CORE_PRODUCTS, ...MORE_APPAREL_PRODUCTS]) {
    insertProduct.run(p);
  }

  const productsAll = db.prepare('SELECT id, name, dominant_hex, image_url, price_bdt, category FROM products').all();
  const productBySlug = Object.fromEntries(productsAll.map((p) => [p.name.toLowerCase(), p]));

  const customerId = userIds.customer;
  const sellerId = userIds.seller;

  const insertOrder = db.prepare(`
    INSERT INTO orders (order_code, user_id, status, subtotal, shipping, total, shipping_name,
      shipping_phone, shipping_address, shipping_city, payment_method, payment_ref, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, name_snapshot, hex_snapshot, image_snapshot, price_bdt, qty)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const sampleOrders = [
    { code: 'ORD-8841', status: 'Shipped', items: [['Kantha Overshirt', 1], ['Indigo Cargo', 1]], daysAgo: 3 },
    { code: 'ORD-8712', status: 'Delivered', items: [['Turmeric Jacket', 1], ['Kantha Bucket Hat', 1]], daysAgo: 12 },
  ];
  for (const o of sampleOrders) {
    const subtotal = o.items.reduce((sum, [name, qty]) => sum + productBySlug[name.toLowerCase()].price_bdt * qty, 0);
    const shipping = 120;
    const when = new Date(Date.now() - o.daysAgo * 86400000).toISOString().replace('T', ' ').slice(0, 19);
    const info = insertOrder.run(
      o.code, customerId, o.status, subtotal, shipping, subtotal + shipping,
      'Zara Rahman', '+880 1711-000101', '12 Kantha Lane, Dhanmondi', 'Dhaka',
      'sandbox_card', 'SBX-DEMO-' + o.code.slice(-4), when, when
    );
    for (const [name, qty] of o.items) {
      const p = productBySlug[name.toLowerCase()];
      insertOrderItem.run(Number(info.lastInsertRowid), p.id, name, p.dominant_hex, p.image_url, p.price_bdt, qty);
    }
  }

  // Deterministic 30-day commercial history so sales charts and products-sold
  // tables show realistic, repeatable data on first boot.
  let rng = 20261229;
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 4294967296;
  };
  const customerAccounts = SEED_USERS.filter((u) => u.role === 'customer').map((u) => userByName[u.name]);
  const cities = ['Dhaka', 'Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi'];
  const HISTORICAL_ORDERS = 36;
  for (let i = 0; i < HISTORICAL_ORDERS; i++) {
    const daysAgo = Math.floor((i * 30) / HISTORICAL_ORDERS);
    const hoursAgo = daysAgo * 24 + Math.floor(rand() * 20);
    const when = new Date(Date.now() - hoursAgo * 3600000).toISOString().replace('T', ' ').slice(0, 19);
    const buyer = rand() < 0.32 ? customerAccounts[0] : customerAccounts[Math.floor(rand() * customerAccounts.length)];
    const status = daysAgo >= 10 ? 'Delivered'
      : daysAgo >= 5 ? (rand() < 0.6 ? 'Delivered' : 'Shipped')
        : daysAgo >= 1 ? (rand() < 0.5 ? 'Shipped' : 'Packed')
          : 'Placed';

    const chosen = new Set();
    const itemCount = 1 + Math.floor(rand() * 3);
    const lines = [];
    for (let j = 0; j < itemCount; j++) {
      const p = productsAll[Math.floor(rand() * productsAll.length)];
      if (chosen.has(p.id)) continue;
      chosen.add(p.id);
      lines.push({ product: p, qty: rand() < 0.2 ? 2 : 1 });
    }
    if (!lines.length) lines.push({ product: productsAll[0], qty: 1 });

    const subtotal = lines.reduce((s, l) => s + l.product.price_bdt * l.qty, 0);
    const shipping = 120;
    const code = `ORD-${5000 + i}`;
    const city = cities[Math.floor(rand() * cities.length)];
    const info = insertOrder.run(
      code, buyer.id, status, subtotal, shipping, subtotal + shipping,
      buyer.name, buyer.phone, buyer.address, city,
      'sandbox_card', `SBX-HIST-${1000 + i}`, when, when
    );
    for (const l of lines) {
      insertOrderItem.run(Number(info.lastInsertRowid), l.product.id, l.product.name,
        l.product.dominant_hex, l.product.image_url, l.product.price_bdt, l.qty);
    }
  }

  const insertMessage = db.prepare(
    'INSERT INTO messages (thread_key, sender_id, recipient_id, body, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const threadKey = `customer:${customerId}|seller:${sellerId}`;
  insertMessage.run(threadKey, customerId, sellerId,
    'Hi! Does the Turmeric Jacket pair well with Ecru Trousers in Analogous mode?', now);
  insertMessage.run(threadKey, sellerId, customerId,
    'Yes! #F59E0B and #E6E2DC sit beautifully together in Analogous mode. We have 9 jackets left.', now);
  insertMessage.run(threadKey, customerId, sellerId,
    'Awesome, adding the full fit to my bag now.', now);

  const nadiaId = userIds.nadia;
  const nadiaThread = `customer:${nadiaId}|seller:${sellerId}`;
  insertMessage.run(nadiaThread, nadiaId, sellerId,
    'Is the Kantha Bucket Hat restocking in turmeric?', now);
  insertMessage.run(nadiaThread, sellerId, nadiaId,
    'Yes, 25 hats are in stock right now — pair it with #00547A Indigo Cargo for a Complementary fit!', now);

  return {
    seeded: true,
    products: CORE_PRODUCTS.length + MORE_APPAREL_PRODUCTS.length,
    users: SEED_USERS.length,
    orders: sampleOrders.length + HISTORICAL_ORDERS,
  };
}
