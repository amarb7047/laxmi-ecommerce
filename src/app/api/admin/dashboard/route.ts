import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Total counts
    const [totalOrders, totalUsers, totalProducts, totalRevenue] = await Promise.all([
      db.order.count(),
      db.user.count({ where: { role: 'customer' } }),
      db.product.count({ where: { isActive: true } }),
      db.order.aggregate({
        where: { paymentStatus: 'paid' },
        _sum: { total: true },
      }),
    ]);

    const revenue = totalRevenue._sum.total || 0;

    // Recent orders
    const recentOrders = await db.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        orderItems: true,
      },
    });

    // Monthly revenue for last 6 months
    const now = new Date();
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const monthData = await db.order.aggregate({
        where: {
          paymentStatus: 'paid',
          createdAt: { gte: start, lte: end },
        },
        _sum: { total: true },
        _count: true,
      });
      monthlyRevenue.push({
        month: start.toLocaleString('default', { month: 'short', year: '2-digit' }),
        revenue: monthData._sum.total || 0,
        orders: monthData._count,
      });
    }

    // Orders by status
    const ordersByStatus = await db.order.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    // Top products
    const topProducts = await db.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      _count: true,
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    const topProductsWithDetails = await Promise.all(
      topProducts.map(async (item) => {
        const product = await db.product.findUnique({
          where: { id: item.productId },
          select: { name: true, slug: true, images: true, price: true },
        });
        return {
          ...product,
          totalSold: item._sum.quantity,
          orderCount: item._count,
        };
      })
    );

    // Low stock products
    const lowStockProducts = await db.product.findMany({
      where: { stock: { lte: 10 }, isActive: true },
      select: { id: true, name: true, slug: true, stock: true, price: true },
      take: 5,
      orderBy: { stock: 'asc' },
    });

    return NextResponse.json({
      stats: {
        totalOrders,
        totalUsers,
        totalProducts,
        revenue,
      },
      recentOrders,
      monthlyRevenue,
      ordersByStatus: ordersByStatus.map((o) => ({ status: o.status, count: o._count.status })),
      topProducts: topProductsWithDetails,
      lowStockProducts,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
