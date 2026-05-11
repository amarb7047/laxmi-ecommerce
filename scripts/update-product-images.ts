import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Mapping of product names to their AI-generated image paths
const aiGeneratedImages: Record<string, string> = {
  'Premium Wireless Headphones': '/products/product-1.png',
  'Smart Watch Pro': '/products/product-2.png',
  'Designer Silk Saree': '/products/product-3.png',
  'Premium Cotton Kurta': '/products/product-4.png',
  'Scented Candle Set': '/products/product-5.png',
  'Organic Face Serum': '/products/product-6.png',
  'Yoga Mat Premium': '/products/product-7.png',
  'Canvas Sneakers': '/products/product-8.png',
  'Mechanical Keyboard RGB': '/products/product-9.png',
  'Running Shoes Lightweight': '/products/product-10.png',
};

// Category-based color scheme for placeholder SVGs
const categoryColors: Record<string, { bg: string; text: string; icon: string }> = {
  'Electronics': { bg: '#1a1a2e', text: '#e94560', icon: '⚡' },
  'Fashion': { bg: '#2d1b3d', text: '#f5a623', icon: '👗' },
  'Home & Living': { bg: '#1b3a2d', text: '#7ec8a0', icon: '🏠' },
  'Beauty': { bg: '#3d1b2d', text: '#e88ab0', icon: '✨' },
  'Sports': { bg: '#1b2d3a', text: '#5bc0eb', icon: '🏅' },
};

function generatePlaceholderSvg(
  productName: string,
  categoryName: string,
  price: number
): string {
  const colors = categoryColors[categoryName] || { bg: '#2a2a2a', text: '#ffffff', icon: '🛍️' };
  const shortName = productName.length > 22 ? productName.substring(0, 20) + '...' : productName;
  const priceStr = `₹${price.toLocaleString('en-IN')}`;

  const svg = `<svg width="800" height="800" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${colors.bg};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${colors.bg};stop-opacity:0.7" />
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:${colors.text};stop-opacity:0.8" />
      <stop offset="100%" style="stop-color:${colors.text};stop-opacity:0.3" />
    </linearGradient>
  </defs>
  <rect width="800" height="800" fill="url(#bg)" rx="20"/>
  <rect x="0" y="0" width="800" height="8" fill="url(#accent)"/>
  <text x="400" y="320" font-family="sans-serif" font-size="120" text-anchor="middle" fill="${colors.text}" opacity="0.9">${colors.icon}</text>
  <text x="400" y="460" font-family="sans-serif" font-size="36" font-weight="bold" text-anchor="middle" fill="#ffffff">${shortName}</text>
  <text x="400" y="520" font-family="sans-serif" font-size="28" text-anchor="middle" fill="${colors.text}" opacity="0.9">${priceStr}</text>
  <rect x="300" y="570" width="200" height="3" fill="${colors.text}" opacity="0.4" rx="2"/>
  <text x="400" y="620" font-family="sans-serif" font-size="18" text-anchor="middle" fill="#888">${categoryName}</text>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

async function main() {
  console.log('🖼️  Updating product images in database...\n');

  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: 'asc' },
  });

  console.log(`Found ${products.length} products in database.\n`);

  let aiUpdated = 0;
  let placeholderUpdated = 0;

  for (const product of products) {
    const categoryName = product.category?.name || 'Other';

    if (aiGeneratedImages[product.name]) {
      // Product has an AI-generated image
      const imagePath = aiGeneratedImages[product.name];
      const images = JSON.stringify([imagePath]);

      await prisma.product.update({
        where: { id: product.id },
        data: { images },
      });

      console.log(`✅ AI Image: ${product.name} → ${imagePath}`);
      aiUpdated++;
    } else {
      // Generate a placeholder SVG
      const placeholder = generatePlaceholderSvg(
        product.name,
        categoryName,
        product.salePrice || product.price
      );
      const images = JSON.stringify([placeholder]);

      await prisma.product.update({
        where: { id: product.id },
        data: { images },
      });

      console.log(`🎨 Placeholder: ${product.name} (${categoryName})`);
      placeholderUpdated++;
    }
  }

  console.log(`\n📊 Summary:`);
  console.log(`   - AI-generated images: ${aiUpdated} products`);
  console.log(`   - SVG placeholders: ${placeholderUpdated} products`);
  console.log(`   - Total updated: ${aiUpdated + placeholderUpdated} products`);
  console.log('\n✨ Product image update completed!');
}

main()
  .catch((e) => {
    console.error('❌ Failed to update product images:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
