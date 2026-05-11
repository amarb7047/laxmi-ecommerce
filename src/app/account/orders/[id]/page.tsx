'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/store/navbar';
import Footer from '@/components/store/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, MapPin, Package } from 'lucide-react';
import { useAuthStore } from '@/lib/store';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  discount: number;
  total: number;
  shippingAddress: string;
  couponCode: string | null;
  createdAt: string;
  orderItems: Array<{ id: string; name: string; price: number; quantity: number; image: string | null; product: { id: string; name: string; slug: string; images: string } | null }>;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800', delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    fetch(`/api/orders/${params.id}`)
      .then((r) => r.json())
      .then((d) => setOrder(d.order))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.id, user, router]);

  const formatPrice = (price: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(price);

  if (loading) return <div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 p-8 text-center">Loading...</div><Footer /></div>;
  if (!order) return <div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 p-8 text-center">Order not found</div><Footer /></div>;

  const address = JSON.parse(order.shippingAddress || '{}');

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/account/orders"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2"><Package className="h-6 w-6 text-[var(--gold)]" /> {order.orderNumber}</h1>
              <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
            </div>
            <Badge className={`${statusColors[order.status] || ''} ml-auto`} variant="secondary">{order.status}</Badge>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader><CardTitle>Order Items</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {order.orderItems.map((item) => {
                    const images = item.product ? JSON.parse(item.product.images || '[]') : [];
                    return (
                      <div key={item.id} className="flex items-center gap-4 p-3 border border-border/50 rounded-lg">
                        {images[0] && <img src={images[0]} alt={item.name} className="h-16 w-16 rounded object-cover" />}
                        <div className="flex-1">
                          <p className="font-medium text-sm">{item.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                        </div>
                        <span className="font-semibold gold-text">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    );
                  })}
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
                    {order.discount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</span><span>-{formatPrice(order.discount)}</span></div>}
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg"><span>Total</span><span className="gold-text">{formatPrice(order.total)}</span></div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader><CardTitle>Payment</CardTitle></CardHeader>
                <CardContent className="text-sm space-y-2">
                  <p><span className="text-muted-foreground">Method:</span> <span className="font-medium capitalize">{order.paymentMethod}</span></p>
                  <p><span className="text-muted-foreground">Status:</span> <Badge variant="secondary" className={order.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : ''}>{order.paymentStatus}</Badge></p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Shipping</CardTitle></CardHeader>
                <CardContent className="text-sm space-y-1">
                  <p className="font-medium">{address.fullName}</p>
                  <p>{address.addressLine1}</p>
                  {address.addressLine2 && <p>{address.addressLine2}</p>}
                  <p>{address.city}, {address.state} - {address.pincode}</p>
                  <p>{address.phone}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
