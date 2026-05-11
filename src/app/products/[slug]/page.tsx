'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/store/navbar';
import Footer from '@/components/store/footer';
import ProductCard from '@/components/store/product-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Star, ShoppingCart, Heart, Minus, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCartStore, useAuthStore } from '@/lib/store';
import { toast } from 'sonner';
import Link from 'next/link';

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: { name: string; avatar: string | null };
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  images: string;
  tags: string;
  isActive: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  avgRating: number;
  reviewCount: number;
  category: { name: string; slug: string } | null;
  reviews: Review[];
}

export default function ProductDetailPage() {
  const params = useParams();
  const addItem = useCartStore((s) => s.addItem);
  const user = useAuthStore((s) => s.user);
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetch(`/api/products/${params.slug}`)
      .then((r) => r.json())
      .then((d) => {
        setProduct(d.product);
        setRelatedProducts(d.relatedProducts || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.slug]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(price);

  const handleAddToCart = () => {
    if (!user) { toast.error('Please login to add items to cart'); return; }
    if (!product) return;
    const images: string[] = JSON.parse(product.images || '[]');
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      salePrice: product.salePrice || undefined,
      image: images[0] || '/logo.svg',
      quantity,
      slug: product.slug,
    });
    toast.success(`${quantity} item(s) added to cart`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    window.location.href = '/cart';
  };

  if (loading) return <div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 p-8 text-center">Loading...</div><Footer /></div>;
  if (!product) return <div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 p-8 text-center">Product not found</div><Footer /></div>;

  const images: string[] = JSON.parse(product.images || '[]');
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount ? Math.round(((product.price - (product.salePrice || 0)) / product.price) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-foreground">Shop</Link>
            {product.category && <><span>/</span><Link href={`/products?category=${product.category.slug}`} className="hover:text-foreground">{product.category.name}</Link></>}
            <span>/</span>
            <span className="text-foreground">{product.name}</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Images */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-xl overflow-hidden bg-muted">
                {images[selectedImage] ? (
                  <img src={images[selectedImage]} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground">No image</div>
                )}
                {images.length > 1 && (
                  <>
                    <Button variant="secondary" size="icon" className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full" onClick={() => setSelectedImage((selectedImage - 1 + images.length) % images.length)}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="secondary" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full" onClick={() => setSelectedImage((selectedImage + 1) % images.length)}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {images.map((img, i) => (
                    <button key={i} onClick={() => setSelectedImage(i)} className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${i === selectedImage ? 'border-[var(--gold)]' : 'border-border'}`}>
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                {product.category && <p className="text-sm text-muted-foreground mb-1">{product.category.name}</p>}
                <h1 className="text-2xl md:text-3xl font-bold">{product.name}</h1>
              </div>

              {/* Rating */}
              {product.avgRating > 0 && (
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className={`h-5 w-5 ${star <= Math.round(product.avgRating) ? 'fill-[var(--gold)] text-[var(--gold)]' : 'text-muted-foreground'}`} />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
                </div>
              )}

              {/* Price */}
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold gold-text">{formatPrice(product.salePrice || product.price)}</span>
                {hasDiscount && (
                  <>
                    <span className="text-xl line-through text-muted-foreground">{formatPrice(product.price)}</span>
                    <Badge className="bg-red-500 text-white">{discountPercent}% OFF</Badge>
                  </>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <div>
                  <h3 className="font-medium mb-2">Description</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Stock */}
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm">{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span>
              </div>

              <Separator />

              {/* Quantity & Actions */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium">Quantity:</span>
                  <div className="flex items-center border border-border rounded-lg">
                    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus className="h-4 w-4" /></Button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}><Plus className="h-4 w-4" /></Button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button onClick={handleAddToCart} disabled={product.stock === 0} className="flex-1 bg-[var(--gold)] text-[var(--gold-foreground)] hover:bg-[var(--gold)]/90 font-semibold h-12">
                    <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
                  </Button>
                  <Button onClick={handleBuyNow} disabled={product.stock === 0} variant="outline" className="flex-1 h-12 border-[var(--gold)] hover:bg-[var(--gold)]/10">
                    Buy Now
                  </Button>
                  <Button variant="outline" size="icon" className="h-12 w-12 shrink-0">
                    <Heart className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Tags */}
              {JSON.parse(product.tags || '[]').length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {JSON.parse(product.tags || '[]').map((tag: string) => (
                    <Badge key={tag} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Reviews */}
          <section className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Reviews ({product.reviews.length})</h2>
            {product.reviews.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No reviews yet. Be the first to review!</p>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
                {product.reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{review.user.name}</span>
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star key={star} className={`h-3 w-3 ${star <= review.rating ? 'fill-[var(--gold)] text-[var(--gold)]' : 'text-muted-foreground'}`} />
                            ))}
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                      {review.comment && <p className="text-sm text-muted-foreground">{review.comment}</p>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-bold mb-6">Related Products</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {relatedProducts.map((p: { id: string; name: string; slug: string; price: number; salePrice: number | null; images: string; category: { name: string; slug: string } | null }) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
