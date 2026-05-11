'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/store/navbar';
import Footer from '@/components/store/footer';
import ProductCard from '@/components/store/product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';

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
}

interface FilterPanelProps {
  categories: Category[];
  selectedCategory: string;
  setSelectedCategory: (v: string) => void;
  priceRange: number[];
  setPriceRange: (v: number[]) => void;
  sort: string;
  setSort: (v: string) => void;
  hasActiveFilters: boolean;
  clearFilters: () => void;
}

function FilterPanel({ categories, selectedCategory, setSelectedCategory, priceRange, setPriceRange, sort, setSort, hasActiveFilters, clearFilters }: FilterPanelProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h4 className="font-medium text-sm">Categories</h4>
        <div className="space-y-1">
          <button
            onClick={() => { setSelectedCategory(''); }}
            className={`w-full text-left px-3 py-2 rounded-md text-sm ${!selectedCategory ? 'bg-[var(--gold)] text-[var(--gold-foreground)]' : 'hover:bg-accent'}`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.slug); }}
              className={`w-full text-left px-3 py-2 rounded-md text-sm ${selectedCategory === cat.slug ? 'bg-[var(--gold)] text-[var(--gold-foreground)]' : 'hover:bg-accent'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="font-medium text-sm">Price Range</h4>
        <Slider
          value={priceRange}
          onValueChange={setPriceRange}
          min={0}
          max={100000}
          step={1000}
          className="mt-3"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>₹{priceRange[0].toLocaleString('en-IN')}</span>
          <span>₹{priceRange[1].toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="font-medium text-sm">Sort By</h4>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="price_asc">Price: Low to High</SelectItem>
            <SelectItem value="price_desc">Price: High to Low</SelectItem>
            <SelectItem value="name">Name: A to Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {hasActiveFilters && (
        <Button variant="outline" onClick={clearFilters} className="w-full">
          <X className="mr-2 h-4 w-4" /> Clear Filters
        </Button>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 flex items-center justify-center"><p className="text-muted-foreground">Loading...</p></div><Footer /></div>}>
      <ProductsContent />
    </Suspense>
  );
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState('newest');
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const totalPages = Math.ceil(total / 12);

  const hasActiveFilters = search || selectedCategory || sort !== 'newest' || priceRange[0] > 0 || priceRange[1] < 100000;

  const clearFilters = useCallback(() => {
    setSearch('');
    setSelectedCategory('');
    setSort('newest');
    setPriceRange([0, 100000]);
    setPage(1);
  }, []);

  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then((d) => setCategories(d.categories || [])).catch(console.error);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchParams.get('featured') === 'true') params.set('featured', 'true');
    if (searchParams.get('trending') === 'true') params.set('trending', 'true');
    params.set('sort', sort);
    params.set('page', page.toString());
    params.set('minPrice', priceRange[0].toString());
    params.set('maxPrice', priceRange[1].toString());

    fetch(`/api/products?${params}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => { setProducts(d.products || []); setTotal(d.total || 0); })
      .catch((err) => { if (err.name !== 'AbortError') console.error(err); })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [search, selectedCategory, sort, page, priceRange, searchParams]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">Shop</h1>
              <p className="text-sm text-muted-foreground">{total} products found</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="pl-9 w-64"
                />
              </div>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left">
                  <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
                  <div className="mt-6">
                    <FilterPanel
                      categories={categories}
                      selectedCategory={selectedCategory}
                      setSelectedCategory={(v) => { setSelectedCategory(v); setPage(1); }}
                      priceRange={priceRange}
                      setPriceRange={(v) => { setPriceRange(v); setPage(1); }}
                      sort={sort}
                      setSort={(v) => { setSort(v); setPage(1); }}
                      hasActiveFilters={hasActiveFilters}
                      clearFilters={clearFilters}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2 mb-4">
              {search && <Badge variant="secondary" className="gap-1">Search: {search}<X className="h-3 w-3 cursor-pointer" onClick={() => setSearch('')} /></Badge>}
              {selectedCategory && <Badge variant="secondary" className="gap-1">Category: {categories.find((c) => c.slug === selectedCategory)?.name}<X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedCategory('')} /></Badge>}
            </div>
          )}

          <div className="flex gap-8">
            <aside className="hidden lg:block w-64 shrink-0">
              <FilterPanel
                categories={categories}
                selectedCategory={selectedCategory}
                setSelectedCategory={(v) => { setSelectedCategory(v); setPage(1); }}
                priceRange={priceRange}
                setPriceRange={(v) => { setPriceRange(v); setPage(1); }}
                sort={sort}
                setSort={(v) => { setSort(v); setPage(1); }}
                hasActiveFilters={hasActiveFilters}
                clearFilters={clearFilters}
              />
            </aside>

            <div className="flex-1">
              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="aspect-square bg-muted animate-pulse rounded-lg" />)}
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-lg text-muted-foreground">No products found</p>
                  <Button variant="outline" onClick={clearFilters} className="mt-4">Clear Filters</Button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-8">
                      <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                      <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
                      <Button variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
