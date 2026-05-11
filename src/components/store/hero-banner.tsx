'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-muted">
      {/* Decorative elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[var(--gold)] rounded-full blur-[128px]" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-[var(--gold)] rounded-full blur-[128px]" />
      </div>

      <div className="container mx-auto px-4 py-16 md:py-24 lg:py-32 relative z-10">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/30 bg-[var(--gold)]/5 px-4 py-1.5 mb-6">
            <Sparkles className="h-4 w-4 text-[var(--gold)]" />
            <span className="text-sm font-medium text-[var(--gold)]">New Collection 2024</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            Discover{' '}
            <span className="gold-text">Luxury</span>
            <br />
            Redefined
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8">
            Explore our curated collection of premium products. From cutting-edge electronics to
            exquisite fashion — elevate your lifestyle with Laxmi Ecommerce.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/products">
              <Button size="lg" className="bg-[var(--gold)] text-[var(--gold-foreground)] hover:bg-[var(--gold)]/90 h-12 px-8 text-base font-semibold">
                Shop Now <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/products?featured=true">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base border-[var(--gold)]/30 hover:border-[var(--gold)] hover:text-[var(--gold)]">
                Featured Collection
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-12 pt-8 border-t border-border/50">
            <div>
              <p className="text-2xl md:text-3xl font-bold gold-text">500+</p>
              <p className="text-sm text-muted-foreground">Products</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-bold gold-text">10K+</p>
              <p className="text-sm text-muted-foreground">Happy Customers</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-bold gold-text">4.8★</p>
              <p className="text-sm text-muted-foreground">Average Rating</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
