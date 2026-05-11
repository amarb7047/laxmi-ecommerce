'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/store/navbar';
import Footer from '@/components/store/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Minus, Plus, Trash2, ShoppingBag, Tag } from 'lucide-react';
import { useCartStore, useAuthStore } from '@/lib/store';
import { toast } from 'sonner';

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, couponCode, discount, setCoupon, clearCoupon } = useCartStore();
  const user = useAuthStore((s) => s.user);
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const subtotal = items.reduce((sum, item) => {
    const price = item.salePrice || item.price;
    return sum + price * item.quantity;
  }, 0);

  const total = subtotal - discount;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(price);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    if (!user) { toast.error('Please login to apply coupons'); return; }
    setCouponLoading(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput, orderTotal: subtotal }),
      });
      const data = await res.json();
      if (data.valid) {
        setCoupon(data.coupon.code, data.coupon.discount);
        toast.success(`Coupon applied! You save ${formatPrice(data.coupon.discount)}`);
      } else {
        toast.error(data.error || 'Invalid coupon');
      }
    } catch { toast.error('Failed to apply coupon'); }
    finally { setCouponLoading(false); }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto" />
            <h1 className="text-2xl font-bold">Your cart is empty</h1>
            <p className="text-muted-foreground">Looks like you haven&apos;t added anything yet.</p>
            <Link href="/products">
              <Button className="bg-[var(--gold)] text-[var(--gold-foreground)] hover:bg-[var(--gold)]/90">Start Shopping</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <Card key={item.productId}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <Link href={`/products/${item.slug}`}>
                        <img src={item.image} alt={item.name} className="h-24 w-24 rounded-lg object-cover shrink-0" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${item.slug}`}>
                          <h3 className="font-medium hover:text-[var(--gold)] transition-colors line-clamp-1">{item.name}</h3>
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-semibold gold-text">{formatPrice(item.salePrice || item.price)}</span>
                          {item.salePrice && <span className="text-sm line-through text-muted-foreground">{formatPrice(item.price)}</span>}
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-border rounded-lg">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.productId, item.quantity - 1)}><Minus className="h-3 w-3" /></Button>
                            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.productId, item.quantity + 1)}><Plus className="h-3 w-3" /></Button>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeItem(item.productId)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Button variant="outline" onClick={clearCart} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" /> Clear Cart
              </Button>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="sticky top-24">
                <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm"><span>Subtotal ({items.length} items)</span><span>{formatPrice(subtotal)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Discount{couponCode ? ` (${couponCode})` : ''}</span><span>-{formatPrice(discount)}</span></div>}
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg"><span>Total</span><span className="gold-text">{formatPrice(total)}</span></div>

                  {/* Coupon */}
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Coupon code" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} className="pl-9" />
                      </div>
                      <Button variant="outline" onClick={handleApplyCoupon} disabled={couponLoading} size="sm">
                        {couponLoading ? '...' : 'Apply'}
                      </Button>
                    </div>
                    {couponCode && (
                      <div className="flex items-center justify-between text-sm bg-green-50 dark:bg-green-900/20 p-2 rounded">
                        <span className="text-green-600">Coupon &quot;{couponCode}&quot; applied</span>
                        <Button variant="ghost" size="sm" onClick={clearCoupon} className="h-auto p-0 text-xs text-destructive">Remove</Button>
                      </div>
                    )}
                  </div>

                  <Link href="/checkout" className="block">
                    <Button className="w-full bg-[var(--gold)] text-[var(--gold-foreground)] hover:bg-[var(--gold)]/90 font-semibold h-12">
                      Proceed to Checkout
                    </Button>
                  </Link>
                  <Link href="/products" className="block">
                    <Button variant="outline" className="w-full">Continue Shopping</Button>
                  </Link>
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
