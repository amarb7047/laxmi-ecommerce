import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromRequest } from '@/lib/middleware';

export async function GET() {
  try {
    const user = await getUserFromRequest();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const orders = await db.order.findMany({
      where: { userId: user.id },
      include: { orderItems: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getUserFromRequest();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { items, shippingAddress, paymentMethod, couponCode, discount, notes } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Order must have at least one item' }, { status: 400 });
    }

    if (!shippingAddress) {
      return NextResponse.json({ error: 'Shipping address is required' }, { status: 400 });
    }

    // Validate products and calculate subtotal
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await db.product.findUnique({ where: { id: item.productId } });
      if (!product || !product.isActive) {
        return NextResponse.json({ error: `Product ${item.productId} not found` }, { status: 400 });
      }
      if (product.stock < item.quantity) {
        return NextResponse.json({ error: `Insufficient stock for ${product.name}` }, { status: 400 });
      }

      const price = product.salePrice || product.price;
      subtotal += price * item.quantity;
      orderItems.push({
        productId: product.id,
        name: product.name,
        price,
        quantity: item.quantity,
        image: JSON.parse(product.images || '[]')[0] || null,
      });
    }

    const discountAmount = discount || 0;
    const total = subtotal - discountAmount;

    // Generate order number
    const date = new Date();
    const dateStr = date.getFullYear().toString() + 
      (date.getMonth() + 1).toString().padStart(2, '0') + 
      date.getDate().toString().padStart(2, '0');
    const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
    const orderNumber = `LAX-${dateStr}-${randomStr}`;

    // Create order
    const order = await db.order.create({
      data: {
        userId: user.id,
        orderNumber,
        status: 'pending',
        paymentMethod: paymentMethod || 'cod',
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
        subtotal,
        discount: discountAmount,
        total,
        shippingAddress: JSON.stringify(shippingAddress),
        couponCode: couponCode || null,
        notes: notes || null,
        orderItems: {
          create: orderItems,
        },
      },
      include: { orderItems: true },
    });

    // Update stock
    for (const item of items) {
      await db.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Clear user's cart
    await db.cartItem.deleteMany({ where: { userId: user.id } });

    // Update coupon usage if applicable
    if (couponCode) {
      await db.coupon.update({
        where: { code: couponCode },
        data: { usedCount: { increment: 1 } },
      });
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
