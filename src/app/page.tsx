'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/store/navbar';
import Footer from '@/components/store/footer';
import HeroBanner from '@/components/store/hero-banner';
import ProductCard from '@/components/store/product-card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Tag, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  images: string;
  isFeatured: boolean;
  isTrending: boolean;
  stock: number;
  avgRating: number;
  reviewCount: number;
  category: { name: string; slug: string } | null;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  _count: { products: number };
}

interface Offer {
  id: string;
  title: string;
  description: string | null;
  image: string | null;
  discount: string | null;
  isActive: boolean;
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/products?featured=true&limit=8').then((r) => r.json()),
      fetch('/api/products?trending=true&limit=8').then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
      fetch('/api/admin/offers').then((r) => r.json()).catch(() => ({ offers: [] })),
    ])
      .then(([featured, trending, cats, off]) => {
        setFeaturedProducts(featured.products || []);
        setTrendingProducts(trending.products || []);
        setCategories(cats.categories || []);
        setOffers((off.offers || []).filter((o: Offer) => o.isActive));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <HeroBanner />

        {/* Offers */}
        {offers.length > 0 && (
          <section className="container mx-auto px-4 py-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Tag className="h-6 w-6 text-[var(--gold)]" /> Special Offers
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {offers.slice(0, 3).map((offer) => (
                <Card key={offer.id} className="overflow-hidden border-[var(--gold)]/20 bg-gradient-to-br from-[var(--gold)]/5 to-transparent">
                  <CardContent className="p-6">
                    {offer.discount && (
                      <span className="inline-block rounded-full bg-[var(--gold)] px-3 py-1 text-xs font-bold text-[var(--gold-foreground)] mb-3">
                        {offer.discount}
                      </span>
                    )}
                    <h3 className="text-lg font-bold mb-1">{offer.title}</h3>
                    {offer.description && <p className="text-sm text-muted-foreground">{offer.description}</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Categories */}
        {categories.length > 0 && (
          <section className="container mx-auto px-4 py-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Shop by Category</h2>
              <Link href="/products"><Button variant="ghost" className="text-[var(--gold)]">View All <ArrowRight className="ml-1 h-4 w-4" /></Button></Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories.map((cat) => (
                <Link key={cat.id} href={`/products?category=${cat.slug}`}>
                  <Card className="group overflow-hidden border-border/50 hover:border-[var(--gold)]/30 transition-all">
                    <div className="aspect-square bg-gradient-to-br from-[var(--gold)]/10 to-muted flex items-center justify-center">
                      <span className="text-4xl font-bold text-[var(--gold)]/30 group-hover:text-[var(--gold)]/50 transition-colors">
                        {cat.name.charAt(0)}
                      </span>
                    </div>
                    <CardContent className="p-3 text-center">
                      <h3 className="font-medium text-sm group-hover:text-[var(--gold)] transition-colors">{cat.name}</h3>
                      <p className="text-xs text-muted-foreground">{cat._count.products} products</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Featured Products */}
        <section className="container mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-[var(--gold)]" /> Featured Products
            </h2>
            <Link href="/products?featured=true">
              <Button variant="ghost" className="text-[var(--gold)]">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="aspect-square bg-muted animate-pulse rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* Trending Products */}
        {trendingProducts.length > 0 && (
          <section className="container mx-auto px-4 py-12 bg-muted/30">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Trending Now</h2>
              <Link href="/products?sort=newest">
                <Button variant="ghost" className="text-[var(--gold)]">
                  View All <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-16">
          <div className="rounded-2xl bg-gradient-to-r from-[var(--gold)]/10 via-[var(--gold)]/5 to-transparent border border-[var(--gold)]/20 p-8 md:p-12 text-center">
            <h2 className="text-3xl font-bold mb-4">Join the Laxmi Family</h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              Get exclusive offers, early access to new arrivals, and special discounts delivered to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 rounded-lg border border-input bg-background px-4 py-2 text-sm"
              />
              <Button className="bg-[var(--gold)] text-[var(--gold-foreground)] hover:bg-[var(--gold)]/90 font-semibold">
                Subscribe
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
