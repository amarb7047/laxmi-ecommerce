'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/store/navbar';
import Footer from '@/components/store/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { useCartStore, useAuthStore } from '@/lib/store';
import { toast } from 'sonner';

interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, discount, couponCode, clearCart } = useCartStore();
  const user = useAuthStore((s) => s.user);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '' });

  const subtotal = items.reduce((sum, item) => (sum + (item.salePrice || item.price) * item.quantity), 0);
  const total = subtotal - discount;
  const formatPrice = (price: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(price);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    fetch('/api/addresses')
      .then((r) => {
        if (!r.ok) throw new Error('Failed to fetch addresses');
        return r.json();
      })
      .then((d) => {
        const addrs = d.addresses || [];
        setAddresses(addrs);
        const defaultAddr = addrs.find((a: Address) => a.isDefault);
        if (defaultAddr) setSelectedAddress(defaultAddr.id);
        else if (addrs.length > 0) setSelectedAddress(addrs[0].id);
      })
      .catch((err) => { console.error(err); toast.error('Failed to load addresses'); });
  }, [user, router]);

  const handleAddAddress = async () => {
    // Client-side validation
    if (!newAddress.fullName.trim()) { toast.error('Full name is required'); return; }
    if (!newAddress.phone.trim() || newAddress.phone.trim().length < 10) { toast.error('Valid phone number is required'); return; }
    if (!newAddress.addressLine1.trim()) { toast.error('Address line 1 is required'); return; }
    if (!newAddress.city.trim()) { toast.error('City is required'); return; }
    if (!newAddress.state.trim()) { toast.error('State is required'); return; }
    if (!newAddress.pincode.trim() || newAddress.pincode.trim().length < 6) { toast.error('Valid pincode is required'); return; }

    try {
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newAddress, isDefault: addresses.length === 0 }),
      });
      const data = await res.json();
      if (res.ok) {
        setAddresses([...addresses, data.address]);
        setSelectedAddress(data.address.id);
        setShowNewAddress(false);
        setNewAddress({ label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '' });
        toast.success('Address added');
      } else {
        toast.error(data.error || 'Failed to add address');
      }
    } catch { toast.error('Failed to add address. Please try again.'); }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a shipping address'); return; }
    setLoading(true);
    try {
      const orderItems = items.map((item) => ({ productId: item.productId, quantity: item.quantity }));
      const address = addresses.find((a) => a.id === selectedAddress);
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: orderItems,
          shippingAddress: address,
          paymentMethod,
          couponCode: couponCode || undefined,
          discount,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        clearCart();
        toast.success('Order placed successfully!');
        router.push(`/account/orders/${data.order.id}`);
      } else {
        toast.error(data.error || 'Failed to place order');
      }
    } catch { toast.error('Something went wrong'); }
    finally { setLoading(false); }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col"><Navbar /><main className="flex-1 flex items-center justify-center"><p className="text-muted-foreground">Your cart is empty</p></main><Footer /></div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8">Checkout</h1>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Address */}
              <Card>
                <CardHeader><CardTitle>Shipping Address</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {addresses.map((addr) => (
                    <label key={addr.id} className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${selectedAddress === addr.id ? 'border-[var(--gold)] bg-[var(--gold)]/5' : 'border-border hover:bg-accent'}`}>
                      <input type="radio" name="address" checked={selectedAddress === addr.id} onChange={() => setSelectedAddress(addr.id)} className="mt-1" />
                      <div>
                        <p className="font-medium text-sm">{addr.fullName} <span className="text-muted-foreground">({addr.label})</span></p>
                        <p className="text-sm text-muted-foreground">{addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}</p>
                        <p className="text-xs text-muted-foreground">{addr.phone}</p>
                      </div>
                    </label>
                  ))}
                  {!showNewAddress && (
                    <Button variant="outline" onClick={() => setShowNewAddress(true)} className="w-full">+ Add New Address</Button>
                  )}
                  {showNewAddress && (
                    <Card className="border-dashed">
                      <CardContent className="p-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div><Label>Full Name</Label><Input value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} /></div>
                          <div><Label>Phone</Label><Input value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} /></div>
                        </div>
                        <div><Label>Address Line 1</Label><Input value={newAddress.addressLine1} onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })} /></div>
                        <div><Label>Address Line 2</Label><Input value={newAddress.addressLine2} onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })} /></div>
                        <div className="grid grid-cols-3 gap-3">
                          <div><Label>City</Label><Input value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} /></div>
                          <div><Label>State</Label><Input value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} /></div>
                          <div><Label>Pincode</Label><Input value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} /></div>
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={handleAddAddress} className="bg-[var(--gold)] text-[var(--gold-foreground)]">Save Address</Button>
                          <Button variant="outline" onClick={() => setShowNewAddress(false)}>Cancel</Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader><CardTitle>Payment Method</CardTitle></CardHeader>
                <CardContent>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                    <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer ${paymentMethod === 'cod' ? 'border-[var(--gold)] bg-[var(--gold)]/5' : 'border-border'}`}>
                      <RadioGroupItem value="cod" /> <span className="font-medium text-sm">Cash on Delivery</span>
                    </label>
                    <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer ${paymentMethod === 'razorpay' ? 'border-[var(--gold)] bg-[var(--gold)]/5' : 'border-border'}`}>
                      <RadioGroupItem value="razorpay" /> <span className="font-medium text-sm">Razorpay (UPI, Cards, Wallets)</span>
                    </label>
                    <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer ${paymentMethod === 'stripe' ? 'border-[var(--gold)] bg-[var(--gold)]/5' : 'border-border'}`}>
                      <RadioGroupItem value="stripe" /> <span className="font-medium text-sm">Stripe (International Cards)</span>
                    </label>
                  </RadioGroup>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <Card className="h-fit sticky top-24">
              <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="h-12 w-12 rounded object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold gold-text">{formatPrice((item.salePrice || item.price) * item.quantity)}</span>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                {discount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
                <div className="flex justify-between text-sm"><span>Shipping</span><span className="text-green-600">Free</span></div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg"><span>Total</span><span className="gold-text">{formatPrice(total)}</span></div>
                <Button onClick={handlePlaceOrder} disabled={loading || !selectedAddress} className="w-full bg-[var(--gold)] text-[var(--gold-foreground)] hover:bg-[var(--gold)]/90 font-semibold h-12">
                  {loading ? 'Placing Order...' : 'Place Order'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
