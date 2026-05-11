import { PrismaClient } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.crmNote.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.review.deleteMany();
  await prisma.address.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.paymentSetting.deleteMany();
  await prisma.siteSetting.deleteMany();
  await prisma.user.deleteMany();

  // Admin user
  const hashedPassword = await bcryptjs.hash('Sumi@1998', 12);
  const admin = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'amarbiswas887@gmail.com',
      password: hashedPassword,
      role: 'admin',
      phone: '+91 98765 43210',
    },
  });
  console.log('✅ Admin user created');

  // Sample customer
  const customerPassword = await bcryptjs.hash('password123', 12);
  await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'rahul@example.com',
      password: customerPassword,
      role: 'customer',
      phone: '+91 87654 32109',
    },
  });
  console.log('✅ Sample customer created');

  // Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: { name: 'Electronics', slug: 'electronics', description: 'Latest gadgets and electronics', sortOrder: 1, isActive: true },
    }),
    prisma.category.create({
      data: { name: 'Fashion', slug: 'fashion', description: 'Trendy fashion and accessories', sortOrder: 2, isActive: true },
    }),
    prisma.category.create({
      data: { name: 'Home & Living', slug: 'home-living', description: 'Home decor and essentials', sortOrder: 3, isActive: true },
    }),
    prisma.category.create({
      data: { name: 'Beauty', slug: 'beauty', description: 'Beauty and personal care', sortOrder: 4, isActive: true },
    }),
    prisma.category.create({
      data: { name: 'Sports', slug: 'sports', description: 'Sports and fitness equipment', sortOrder: 5, isActive: true },
    }),
  ]);
  console.log(`✅ ${categories.length} categories created`);

  // Products
  const productData = [
    // Electronics
    { name: 'Premium Wireless Headphones', price: 4999, salePrice: 3499, categoryIdx: 0, isFeatured: true, isTrending: true, stock: 50, tags: ['audio', 'wireless', 'bluetooth'] },
    { name: 'Smart Watch Pro', price: 12999, salePrice: 9999, categoryIdx: 0, isFeatured: true, isTrending: true, stock: 30, tags: ['smartwatch', 'fitness', 'wearable'] },
    { name: 'Bluetooth Speaker Bass+', price: 2999, salePrice: 1999, categoryIdx: 0, isFeatured: false, isTrending: true, stock: 80, tags: ['speaker', 'bluetooth', 'portable'] },
    { name: 'Laptop Stand Adjustable', price: 1999, salePrice: 1499, categoryIdx: 0, isFeatured: false, isTrending: false, stock: 100, tags: ['laptop', 'accessory', 'ergonomic'] },
    { name: 'USB-C Hub 7-in-1', price: 3499, salePrice: 2499, categoryIdx: 0, isFeatured: true, isTrending: false, stock: 60, tags: ['usb', 'hub', 'adapter'] },
    { name: 'Mechanical Keyboard RGB', price: 5999, salePrice: 4499, categoryIdx: 0, isFeatured: false, isTrending: true, stock: 40, tags: ['keyboard', 'gaming', 'rgb'] },
    { name: 'Wireless Mouse Ergonomic', price: 1499, salePrice: 999, categoryIdx: 0, isFeatured: false, isTrending: false, stock: 120, tags: ['mouse', 'wireless', 'ergonomic'] },

    // Fashion
    { name: 'Designer Silk Saree', price: 8999, salePrice: 6499, categoryIdx: 1, isFeatured: true, isTrending: true, stock: 25, tags: ['saree', 'silk', 'traditional'] },
    { name: 'Premium Cotton Kurta', price: 2499, salePrice: 1799, categoryIdx: 1, isFeatured: true, isTrending: false, stock: 45, tags: ['kurta', 'cotton', 'ethnic'] },
    { name: 'Leather Wallet Classic', price: 1999, salePrice: 1499, categoryIdx: 1, isFeatured: false, isTrending: true, stock: 60, tags: ['wallet', 'leather', 'accessory'] },
    { name: 'Aviator Sunglasses', price: 3499, salePrice: 2499, categoryIdx: 1, isFeatured: false, isTrending: false, stock: 70, tags: ['sunglasses', 'aviator', 'uv-protection'] },
    { name: 'Canvas Sneakers', price: 2999, salePrice: 2199, categoryIdx: 1, isFeatured: true, isTrending: true, stock: 55, tags: ['sneakers', 'casual', 'canvas'] },
    { name: 'Handcrafted Jutti', price: 1599, salePrice: 1199, categoryIdx: 1, isFeatured: false, isTrending: false, stock: 35, tags: ['jutti', 'handcrafted', 'ethnic'] },

    // Home & Living
    { name: 'Scented Candle Set', price: 1299, salePrice: 899, categoryIdx: 2, isFeatured: true, isTrending: true, stock: 90, tags: ['candle', 'scented', 'aromatherapy'] },
    { name: 'Cotton Bed Sheet King Size', price: 2999, salePrice: 2199, categoryIdx: 2, isFeatured: true, isTrending: false, stock: 40, tags: ['bedsheet', 'cotton', 'king-size'] },
    { name: 'Ceramic Planter Set', price: 899, salePrice: 649, categoryIdx: 2, isFeatured: false, isTrending: true, stock: 75, tags: ['planter', 'ceramic', 'garden'] },
    { name: 'Brass Diya Collection', price: 1599, salePrice: 1199, categoryIdx: 2, isFeatured: false, isTrending: false, stock: 50, tags: ['diya', 'brass', 'pooja'] },
    { name: 'Embroidered Cushion Covers', price: 799, salePrice: 599, categoryIdx: 2, isFeatured: false, isTrending: true, stock: 100, tags: ['cushion', 'embroidered', 'decor'] },
    { name: 'Wooden Wall Clock', price: 1999, salePrice: 1499, categoryIdx: 2, isFeatured: true, isTrending: false, stock: 30, tags: ['clock', 'wooden', 'wall-decor'] },

    // Beauty
    { name: 'Organic Face Serum', price: 1999, salePrice: 1499, categoryIdx: 3, isFeatured: true, isTrending: true, stock: 65, tags: ['serum', 'organic', 'skincare'] },
    { name: 'Hair Oil Herbal Blend', price: 599, salePrice: 449, categoryIdx: 3, isFeatured: false, isTrending: true, stock: 150, tags: ['hair-oil', 'herbal', 'natural'] },
    { name: 'Lipstick Matte Collection', price: 899, salePrice: 699, categoryIdx: 3, isFeatured: true, isTrending: false, stock: 80, tags: ['lipstick', 'matte', 'makeup'] },
    { name: 'Rose Water Toner', price: 499, salePrice: 349, categoryIdx: 3, isFeatured: false, isTrending: false, stock: 120, tags: ['toner', 'rose-water', 'skincare'] },
    { name: 'Kumkumadi Face Cream', price: 2499, salePrice: 1899, categoryIdx: 3, isFeatured: true, isTrending: true, stock: 40, tags: ['cream', 'ayurvedic', 'skincare'] },
    { name: 'Natural Perfume Roll-On', price: 799, salePrice: 599, categoryIdx: 3, isFeatured: false, isTrending: false, stock: 90, tags: ['perfume', 'natural', 'roll-on'] },

    // Sports
    { name: 'Yoga Mat Premium', price: 1999, salePrice: 1499, categoryIdx: 4, isFeatured: true, isTrending: true, stock: 70, tags: ['yoga', 'mat', 'fitness'] },
    { name: 'Resistance Bands Set', price: 899, salePrice: 649, categoryIdx: 4, isFeatured: false, isTrending: true, stock: 100, tags: ['resistance', 'bands', 'workout'] },
    { name: 'Cricket Bat English Willow', price: 5999, salePrice: 4499, categoryIdx: 4, isFeatured: true, isTrending: false, stock: 20, tags: ['cricket', 'bat', 'sports'] },
    { name: 'Running Shoes Lightweight', price: 3999, salePrice: 2999, categoryIdx: 4, isFeatured: false, isTrending: true, stock: 50, tags: ['shoes', 'running', 'lightweight'] },
    { name: 'Dumbbell Set 10kg Pair', price: 2499, salePrice: 1899, categoryIdx: 4, isFeatured: false, isTrending: false, stock: 35, tags: ['dumbbell', 'weights', 'gym'] },
    { name: 'Badminton Racket Pro', price: 2999, salePrice: 2299, categoryIdx: 4, isFeatured: true, isTrending: false, stock: 45, tags: ['badminton', 'racket', 'sports'] },
  ];

  const placeholderImages = [
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE4IiBmaWxsPSIjY2NjIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+UHJvZHVjdCBJbWFnZTwvdGV4dD48L3N2Zz4=',
  ];

  for (const pd of productData) {
    const baseSlug = pd.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    await prisma.product.create({
      data: {
        name: pd.name,
        slug,
        price: pd.price,
        salePrice: pd.salePrice || null,
        stock: pd.stock,
        images: JSON.stringify(placeholderImages),
        categoryId: categories[pd.categoryIdx].id,
        isFeatured: pd.isFeatured,
        isTrending: pd.isTrending,
        isActive: true,
        tags: JSON.stringify(pd.tags),
        description: `Premium quality ${pd.name.toLowerCase()}. Crafted with care and designed for excellence. Perfect for everyday use.`,
      },
    });
  }
  console.log(`✅ ${productData.length} products created`);

  // Payment Settings
  for (const gateway of ['razorpay', 'cashfree', 'stripe', 'cod']) {
    await prisma.paymentSetting.create({
      data: {
        gateway,
        isEnabled: gateway === 'cod',
        apiKey: null,
        secretKey: null,
      },
    });
  }
  console.log('✅ Payment settings created');

  // Site Settings
  for (const [key, value] of Object.entries({
    siteName: 'Laxmi Ecommerce',
    siteDescription: 'Your premium shopping destination',
    currency: 'INR',
    freeShippingMin: '500',
    contactEmail: 'support@laxmiecommerce.com',
    contactPhone: '+91 98765 43210',
  })) {
    await prisma.siteSetting.create({ data: { key, value } });
  }
  console.log('✅ Site settings created');

  // Coupons
  await prisma.coupon.create({
    data: {
      code: 'WELCOME10',
      type: 'percentage',
      value: 10,
      minOrder: 500,
      maxDiscount: 1000,
      usageLimit: 100,
      usedCount: 0,
      isActive: true,
    },
  });
  await prisma.coupon.create({
    data: {
      code: 'FLAT200',
      type: 'fixed',
      value: 200,
      minOrder: 1000,
      usageLimit: 50,
      usedCount: 0,
      isActive: true,
    },
  });
  console.log('✅ Coupons created');

  // Offers
  await prisma.offer.create({
    data: {
      title: 'Mega Sale - Up to 50% Off!',
      description: 'Get amazing deals on electronics, fashion, and more. Limited time offer!',
      discount: 'Up to 50% Off',
      isActive: true,
    },
  });
  await prisma.offer.create({
    data: {
      title: 'New User Special - Extra 10% Off',
      description: 'First time on Laxmi Ecommerce? Use code WELCOME10 for extra 10% off!',
      discount: 'Extra 10% Off',
      isActive: true,
    },
  });
  await prisma.offer.create({
    data: {
      title: 'Free Shipping on ₹500+',
      description: 'Order above ₹500 and get free shipping across India!',
      discount: 'Free Shipping',
      isActive: true,
    },
  });
  console.log('✅ Offers created');

  console.log('\n🎉 Seeding completed successfully!');
  console.log('\n📋 Login Credentials:');
  console.log('   Admin: amarbiswas887@gmail.com / Sumi@1998');
  console.log('   Customer: rahul@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
