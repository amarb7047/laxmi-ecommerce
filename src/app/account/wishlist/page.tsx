'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/store/navbar';
import Footer from '@/components/store/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, Trash2, ShoppingCart } from 'lucide-react';
import { useAuthStore, useCartStore } from '@/lib/store';
import { toast } from 'sonner';

interface WishlistItem {
  id: string;
  productId: string;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    salePrice: number | null;
    images: string;
    stock: number;
    isActive: boolean;
  };
}

export default function WishlistPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const addItem = useCartStore((s) => s.addItem);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    fetch('/api/wishlist')
      .then((r) => r.json())
      .then((d) => setWishlist(d.wishlist || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user, router]);

  const handleRemove = async (productId: string) => {
    try {
      const res = await fetch(`/api/wishlist?productId=${productId}`, { method: 'DELETE' });
      if (res.ok) {
        setWishlist(wishlist.filter((w) => w.productId !== productId));
        toast.success('Removed from wishlist');
      }
    } catch { toast.error('Failed to remove'); }
  };

  const handleAddToCart = (item: WishlistItem) => {
    const images: string[] = JSON.parse(item.product.images || '[]');
    addItem({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      salePrice: item.product.salePrice || undefined,
      image: images[0] || '/logo.svg',
      quantity: 1,
      slug: item.product.slug,
    });
    toast.success('Added to cart!');
  };

  const formatPrice = (price: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(price);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-6 flex items-center gap-2"><Heart className="h-8 w-8 text-[var(--gold)]" /> My Wishlist</h1>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <div key={i} className="aspect-square bg-muted animate-pulse rounded-lg" />)}</div>
          ) : wishlist.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-bold">Your wishlist is empty</h2>
              <p className="text-muted-foreground mb-4">Save items you love for later</p>
              <Link href="/products"><Button className="bg-[var(--gold)] text-[var(--gold-foreground)]">Browse Products</Button></Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {wishlist.map((item) => {
                const images: string[] = JSON.parse(item.product.images || '[]');
                return (
                  <Card key={item.id} className="group overflow-hidden">
                    <Link href={`/products/${item.product.slug}`}>
                      <div className="aspect-square overflow-hidden bg-muted">
                        {images[0] && <img src={images[0]} alt={item.product.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />}
                      </div>
                    </Link>
                    <CardContent className="p-3">
                      <Link href={`/products/${item.product.slug}`}>
                        <h3 className="font-medium text-sm line-clamp-1 hover:text-[var(--gold)]">{item.product.name}</h3>
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-semibold gold-text text-sm">{formatPrice(item.product.salePrice || item.product.price)}</span>
                        {item.product.salePrice && <span className="text-xs line-through text-muted-foreground">{formatPrice(item.product.price)}</span>}
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" className="flex-1 bg-[var(--gold)] text-[var(--gold-foreground)] h-8 text-xs" onClick={() => handleAddToCart(item)}>
                          <ShoppingCart className="mr-1 h-3 w-3" /> Add to Cart
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 w-8 text-destructive p-0" onClick={() => handleRemove(item.productId)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
