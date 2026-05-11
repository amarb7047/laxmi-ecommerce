/**
 * Setup Turso Database - Creates all tables and seeds data
 */
import { createClient } from '@libsql/client';
import bcryptjs from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const TURSO_URL = process.env.TURSO_DATABASE_URL!;
const TURSO_TOKEN = process.env.TURSO_AUTH_TOKEN!;

function cuid() {
  return 'c' + uuidv4().replace(/-/g, '').slice(0, 23);
}

async function createTables(libsql: ReturnType<typeof createClient>) {
  console.log('📋 Creating tables...');

  const tables = [
    `CREATE TABLE IF NOT EXISTS User (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT,
      password TEXT NOT NULL,
      phone TEXT,
      role TEXT NOT NULL DEFAULT 'customer',
      avatar TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS Address (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      fullName TEXT NOT NULL,
      phone TEXT NOT NULL,
      addressLine1 TEXT NOT NULL,
      addressLine2 TEXT,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      isDefault INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS Category (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      image TEXT,
      description TEXT,
      isActive INTEGER NOT NULL DEFAULT 1,
      sortOrder INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS Product (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      price REAL NOT NULL,
      salePrice REAL,
      sku TEXT,
      stock INTEGER NOT NULL DEFAULT 0,
      images TEXT NOT NULL DEFAULT '[]',
      categoryId TEXT REFERENCES Category(id),
      isActive INTEGER NOT NULL DEFAULT 1,
      isFeatured INTEGER NOT NULL DEFAULT 0,
      isTrending INTEGER NOT NULL DEFAULT 0,
      tags TEXT NOT NULL DEFAULT '[]',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS "Order" (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES User(id),
      orderNumber TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'pending',
      paymentMethod TEXT NOT NULL,
      paymentStatus TEXT NOT NULL DEFAULT 'pending',
      paymentId TEXT,
      subtotal REAL NOT NULL,
      discount REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      shippingAddress TEXT NOT NULL,
      couponCode TEXT,
      notes TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS OrderItem (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL REFERENCES "Order"(id) ON DELETE CASCADE,
      productId TEXT NOT NULL REFERENCES Product(id),
      name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      image TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS CartItem (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      productId TEXT NOT NULL REFERENCES Product(id),
      quantity INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS WishlistItem (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      productId TEXT NOT NULL REFERENCES Product(id),
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(userId, productId)
    )`,
    `CREATE TABLE IF NOT EXISTS Review (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      productId TEXT NOT NULL REFERENCES Product(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL,
      comment TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(userId, productId)
    )`,
    `CREATE TABLE IF NOT EXISTS Coupon (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      minOrder REAL NOT NULL DEFAULT 0,
      maxDiscount REAL,
      usageLimit INTEGER,
      usedCount INTEGER NOT NULL DEFAULT 0,
      isActive INTEGER NOT NULL DEFAULT 1,
      expiresAt TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS CrmNote (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      note TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS PaymentSetting (
      id TEXT PRIMARY KEY,
      gateway TEXT NOT NULL UNIQUE,
      isEnabled INTEGER NOT NULL DEFAULT 0,
      apiKey TEXT,
      secretKey TEXT,
      extraConfig TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS SiteSetting (
      id TEXT PRIMARY KEY,
      key TEXT NOT NULL UNIQUE,
      value TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS Offer (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      image TEXT,
      discount TEXT,
      isActive INTEGER NOT NULL DEFAULT 1,
      startDate TEXT,
      endDate TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  ];

  for (const sql of tables) {
    await libsql.execute(sql);
  }
  console.log('✅ All tables created!');
}

async function seedData(libsql: ReturnType<typeof createClient>) {
  console.log('🌱 Seeding data...');

  const adminId = cuid();
  const customerId = cuid();
  const hashedAdminPw = await bcryptjs.hash('Sumi@1998', 12);
  const hashedCustomerPw = await bcryptjs.hash('password123', 12);

  // Admin
  await libsql.execute({
    sql: `INSERT OR IGNORE INTO User (id, email, name, password, role, phone) VALUES (?, ?, ?, ?, ?, ?)`,
    args: [adminId, 'amarbiswas887@gmail.com', 'Admin', hashedAdminPw, 'admin', '+91 98765 43210'],
  });
  console.log('✅ Admin user created');

  // Customer
  await libsql.execute({
    sql: `INSERT OR IGNORE INTO User (id, email, name, password, role, phone) VALUES (?, ?, ?, ?, ?, ?)`,
    args: [customerId, 'rahul@example.com', 'Rahul Sharma', hashedCustomerPw, 'customer', '+91 87654 32109'],
  });
  console.log('✅ Sample customer created');

  // Categories
  const catData = [
    { name: 'Electronics', slug: 'electronics', description: 'Latest gadgets and electronics', sortOrder: 1 },
    { name: 'Fashion', slug: 'fashion', description: 'Trendy fashion and accessories', sortOrder: 2 },
    { name: 'Home & Living', slug: 'home-living', description: 'Home decor and essentials', sortOrder: 3 },
    { name: 'Beauty', slug: 'beauty', description: 'Beauty and personal care', sortOrder: 4 },
    { name: 'Sports', slug: 'sports', description: 'Sports and fitness equipment', sortOrder: 5 },
  ];

  const catIds: Record<string, string> = {};
  for (const cat of catData) {
    const id = cuid();
    await libsql.execute({
      sql: `INSERT OR IGNORE INTO Category (id, name, slug, description, sortOrder, isActive) VALUES (?, ?, ?, ?, ?, 1)`,
      args: [id, cat.name, cat.slug, cat.description, cat.sortOrder],
    });
    catIds[cat.slug] = id;
  }
  console.log(`✅ ${catData.length} categories created`);

  // Products
  const productData = [
    { name: 'Premium Wireless Headphones', price: 4999, salePrice: 3499, cat: 'electronics', isFeatured: 1, isTrending: 1, stock: 50, tags: '["audio","wireless","bluetooth"]' },
    { name: 'Smart Watch Pro', price: 12999, salePrice: 9999, cat: 'electronics', isFeatured: 1, isTrending: 1, stock: 30, tags: '["smartwatch","fitness","wearable"]' },
    { name: 'Bluetooth Speaker Bass+', price: 2999, salePrice: 1999, cat: 'electronics', isFeatured: 0, isTrending: 1, stock: 80, tags: '["speaker","bluetooth","portable"]' },
    { name: 'Laptop Stand Adjustable', price: 1999, salePrice: 1499, cat: 'electronics', isFeatured: 0, isTrending: 0, stock: 100, tags: '["laptop","accessory","ergonomic"]' },
    { name: 'USB-C Hub 7-in-1', price: 3499, salePrice: 2499, cat: 'electronics', isFeatured: 1, isTrending: 0, stock: 60, tags: '["usb","hub","adapter"]' },
    { name: 'Mechanical Keyboard RGB', price: 5999, salePrice: 4499, cat: 'electronics', isFeatured: 0, isTrending: 1, stock: 40, tags: '["keyboard","gaming","rgb"]' },
    { name: 'Wireless Mouse Ergonomic', price: 1499, salePrice: 999, cat: 'electronics', isFeatured: 0, isTrending: 0, stock: 120, tags: '["mouse","wireless","ergonomic"]' },
    { name: 'Designer Silk Saree', price: 8999, salePrice: 6499, cat: 'fashion', isFeatured: 1, isTrending: 1, stock: 25, tags: '["saree","silk","traditional"]' },
    { name: 'Premium Cotton Kurta', price: 2499, salePrice: 1799, cat: 'fashion', isFeatured: 1, isTrending: 0, stock: 45, tags: '["kurta","cotton","ethnic"]' },
    { name: 'Leather Wallet Classic', price: 1999, salePrice: 1499, cat: 'fashion', isFeatured: 0, isTrending: 1, stock: 60, tags: '["wallet","leather","accessory"]' },
    { name: 'Aviator Sunglasses', price: 3499, salePrice: 2499, cat: 'fashion', isFeatured: 0, isTrending: 0, stock: 70, tags: '["sunglasses","aviator","uv-protection"]' },
    { name: 'Canvas Sneakers', price: 2999, salePrice: 2199, cat: 'fashion', isFeatured: 1, isTrending: 1, stock: 55, tags: '["sneakers","casual","canvas"]' },
    { name: 'Handcrafted Jutti', price: 1599, salePrice: 1199, cat: 'fashion', isFeatured: 0, isTrending: 0, stock: 35, tags: '["jutti","handcrafted","ethnic"]' },
    { name: 'Scented Candle Set', price: 1299, salePrice: 899, cat: 'home-living', isFeatured: 1, isTrending: 1, stock: 90, tags: '["candle","scented","aromatherapy"]' },
    { name: 'Cotton Bed Sheet King Size', price: 2999, salePrice: 2199, cat: 'home-living', isFeatured: 1, isTrending: 0, stock: 40, tags: '["bedsheet","cotton","king-size"]' },
    { name: 'Ceramic Planter Set', price: 899, salePrice: 649, cat: 'home-living', isFeatured: 0, isTrending: 1, stock: 75, tags: '["planter","ceramic","garden"]' },
    { name: 'Brass Diya Collection', price: 1599, salePrice: 1199, cat: 'home-living', isFeatured: 0, isTrending: 0, stock: 50, tags: '["diya","brass","pooja"]' },
    { name: 'Embroidered Cushion Covers', price: 799, salePrice: 599, cat: 'home-living', isFeatured: 0, isTrending: 1, stock: 100, tags: '["cushion","embroidered","decor"]' },
    { name: 'Wooden Wall Clock', price: 1999, salePrice: 1499, cat: 'home-living', isFeatured: 1, isTrending: 0, stock: 30, tags: '["clock","wooden","wall-decor"]' },
    { name: 'Organic Face Serum', price: 1999, salePrice: 1499, cat: 'beauty', isFeatured: 1, isTrending: 1, stock: 65, tags: '["serum","organic","skincare"]' },
    { name: 'Hair Oil Herbal Blend', price: 599, salePrice: 449, cat: 'beauty', isFeatured: 0, isTrending: 1, stock: 150, tags: '["hair-oil","herbal","natural"]' },
    { name: 'Lipstick Matte Collection', price: 899, salePrice: 699, cat: 'beauty', isFeatured: 1, isTrending: 0, stock: 80, tags: '["lipstick","matte","makeup"]' },
    { name: 'Rose Water Toner', price: 499, salePrice: 349, cat: 'beauty', isFeatured: 0, isTrending: 0, stock: 120, tags: '["toner","rose-water","skincare"]' },
    { name: 'Kumkumadi Face Cream', price: 2499, salePrice: 1899, cat: 'beauty', isFeatured: 1, isTrending: 1, stock: 40, tags: '["cream","ayurvedic","skincare"]' },
    { name: 'Natural Perfume Roll-On', price: 799, salePrice: 599, cat: 'beauty', isFeatured: 0, isTrending: 0, stock: 90, tags: '["perfume","natural","roll-on"]' },
    { name: 'Yoga Mat Premium', price: 1999, salePrice: 1499, cat: 'sports', isFeatured: 1, isTrending: 1, stock: 70, tags: '["yoga","mat","fitness"]' },
    { name: 'Resistance Bands Set', price: 899, salePrice: 649, cat: 'sports', isFeatured: 0, isTrending: 1, stock: 100, tags: '["resistance","bands","workout"]' },
    { name: 'Cricket Bat English Willow', price: 5999, salePrice: 4499, cat: 'sports', isFeatured: 1, isTrending: 0, stock: 20, tags: '["cricket","bat","sports"]' },
    { name: 'Running Shoes Lightweight', price: 3999, salePrice: 2999, cat: 'sports', isFeatured: 0, isTrending: 1, stock: 50, tags: '["shoes","running","lightweight"]' },
    { name: 'Dumbbell Set 10kg Pair', price: 2499, salePrice: 1899, cat: 'sports', isFeatured: 0, isTrending: 0, stock: 35, tags: '["dumbbell","weights","gym"]' },
    { name: 'Badminton Racket Pro', price: 2999, salePrice: 2299, cat: 'sports', isFeatured: 1, isTrending: 0, stock: 45, tags: '["badminton","racket","sports"]' },
  ];

  const placeholderImage = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE4IiBmaWxsPSIjY2NjIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+UHJvZHVjdCBJbWFnZTwvdGV4dD48L3N2Zz4=';

  for (const pd of productData) {
    const slug = pd.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const id = cuid();
    try {
      await libsql.execute({
        sql: `INSERT OR IGNORE INTO Product (id, name, slug, description, price, salePrice, stock, images, categoryId, isActive, isFeatured, isTrending, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        args: [id, pd.name, slug, `Premium quality ${pd.name.toLowerCase()}. Crafted with care and designed for excellence.`, pd.price, pd.salePrice, pd.stock, JSON.stringify([placeholderImage]), catIds[pd.cat] || null, pd.isFeatured, pd.isTrending, pd.tags],
      });
    } catch (e) {
      console.log(`  ⚠️ Skipping ${pd.name}: ${e}`);
    }
  }
  console.log(`✅ ${productData.length} products created`);

  // Payment Settings
  for (const gateway of ['razorpay', 'cashfree', 'stripe', 'cod']) {
    const id = cuid();
    await libsql.execute({
      sql: `INSERT OR IGNORE INTO PaymentSetting (id, gateway, isEnabled) VALUES (?, ?, ?)`,
      args: [id, gateway, gateway === 'cod' ? 1 : 0],
    });
  }
  console.log('✅ Payment settings created');

  // Site Settings
  const siteSettings: [string, string][] = [
    ['siteName', 'Laxmi Ecommerce'],
    ['siteDescription', 'Your premium shopping destination'],
    ['currency', 'INR'],
    ['freeShippingMin', '500'],
    ['contactEmail', 'support@laxmiecommerce.com'],
    ['contactPhone', '+91 98765 43210'],
  ];
  for (const [key, value] of siteSettings) {
    const id = cuid();
    await libsql.execute({
      sql: `INSERT OR IGNORE INTO SiteSetting (id, key, value) VALUES (?, ?, ?)`,
      args: [id, key, value],
    });
  }
  console.log('✅ Site settings created');

  // Coupons
  await libsql.execute({
    sql: `INSERT OR IGNORE INTO Coupon (id, code, type, value, minOrder, maxDiscount, usageLimit, usedCount, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [cuid(), 'WELCOME10', 'percentage', 10, 500, 1000, 100, 0, 1],
  });
  await libsql.execute({
    sql: `INSERT OR IGNORE INTO Coupon (id, code, type, value, minOrder, usageLimit, usedCount, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [cuid(), 'FLAT200', 'fixed', 200, 1000, 50, 0, 1],
  });
  console.log('✅ Coupons created');

  // Offers
  await libsql.execute({
    sql: `INSERT OR IGNORE INTO Offer (id, title, description, discount, isActive) VALUES (?, ?, ?, ?, ?)`,
    args: ['offer-1', 'Mega Sale - Up to 50% Off!', 'Get amazing deals on electronics, fashion, and more.', 'Up to 50% Off', 1],
  });
  await libsql.execute({
    sql: `INSERT OR IGNORE INTO Offer (id, title, description, discount, isActive) VALUES (?, ?, ?, ?, ?)`,
    args: ['offer-2', 'New User Special - Extra 10% Off', 'Use code WELCOME10 for extra 10% off!', 'Extra 10% Off', 1],
  });
  await libsql.execute({
    sql: `INSERT OR IGNORE INTO Offer (id, title, description, discount, isActive) VALUES (?, ?, ?, ?, ?)`,
    args: ['offer-3', 'Free Shipping on ₹500+', 'Order above ₹500 and get free shipping across India!', 'Free Shipping', 1],
  });
  console.log('✅ Offers created');
}

async function main() {
  if (!TURSO_URL || !TURSO_TOKEN) {
    console.error('❌ TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set');
    process.exit(1);
  }

  console.log('🚀 Setting up Turso database...\n');

  const libsql = createClient({
    url: TURSO_URL,
    authToken: TURSO_TOKEN,
  });

  // Step 1: Create tables
  await createTables(libsql);

  // Step 2: Seed data
  await seedData(libsql);

  libsql.close();

  console.log('\n🎉 Turso database setup completed successfully!');
  console.log('\n📋 Login Credentials:');
  console.log('   Admin: amarbiswas887@gmail.com / Sumi@1998');
  console.log('   Customer: rahul@example.com / password123');
}

main().catch((e) => {
  console.error('❌ Setup failed:', e);
  process.exit(1);
});
