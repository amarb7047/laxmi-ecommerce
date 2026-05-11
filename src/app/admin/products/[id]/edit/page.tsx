'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Upload, X } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Category { id: string; name: string }

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', salePrice: '', sku: '', stock: '0',
    categoryId: '', isActive: true, isFeatured: false, isTrending: false, tags: '',
  });

  useEffect(() => {
    fetch('/api/admin/categories').then((r) => r.json()).then((d) => setCategories(d.categories || [])).catch(console.error);
    fetch(`/api/admin/products/${id}`).then((r) => r.json()).then((d) => {
      const p = d.product;
      setFormData({
        name: p.name, description: p.description || '', price: p.price.toString(),
        salePrice: p.salePrice?.toString() || '', sku: p.sku || '', stock: p.stock.toString(),
        categoryId: p.categoryId || '', isActive: p.isActive, isFeatured: p.isFeatured,
        isTrending: p.isTrending, tags: JSON.parse(p.tags || '[]').join(', '),
      });
      setImageUrls(JSON.parse(p.images || '[]'));
    }).catch(console.error).finally(() => setFetching(false));
  }, [id]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (data.url) setImageUrls((prev) => [...prev, data.url]);
      } catch { toast.error('Failed to upload image'); }
    }
  };

  const removeImage = (index: number) => setImageUrls(imageUrls.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData, price: parseFloat(formData.price),
          salePrice: formData.salePrice ? parseFloat(formData.salePrice) : null,
          stock: parseInt(formData.stock), images: imageUrls,
          tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
        }),
      });
      if (res.ok) { toast.success('Product updated'); router.push('/admin/products'); }
      else { const data = await res.json(); toast.error(data.error || 'Failed'); }
    } catch { toast.error('Something went wrong'); }
    finally { setLoading(false); }
  };

  if (fetching) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/products"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <h1 className="text-3xl font-bold">Edit Product</h1>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader><CardTitle>Product Details</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Product Name *</Label><Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required /></div>
                <div className="space-y-2"><Label>Description</Label><Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={4} /></div>
                <div className="space-y-2"><Label>SKU</Label><Input value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} /></div>
                <div className="space-y-2"><Label>Tags (comma separated)</Label><Input value={formData.tags} onChange={(e) => setFormData({ ...formData, tags: e.target.value })} /></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Images</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <label><input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                    <Button type="button" variant="outline" onClick={() => document.querySelector('input[type="file"]')?.click()}><Upload className="mr-2 h-4 w-4" />Upload</Button>
                  </label>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {imageUrls.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-lg border overflow-hidden group">
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><X className="h-3 w-3" /></button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Pricing</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Price (₹) *</Label><Input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required /></div>
                <div className="space-y-2"><Label>Sale Price (₹)</Label><Input type="number" step="0.01" value={formData.salePrice} onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })} /></div>
                <div className="space-y-2"><Label>Stock</Label><Input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} /></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Organization</CardTitle></CardHeader>
              <CardContent><div className="space-y-2"><Label>Category</Label><Select value={formData.categoryId} onValueChange={(v) => setFormData({ ...formData, categoryId: v })}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Visibility</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between"><Label>Active</Label><Switch checked={formData.isActive} onCheckedChange={(v) => setFormData({ ...formData, isActive: v })} /></div>
                <div className="flex items-center justify-between"><Label>Featured</Label><Switch checked={formData.isFeatured} onCheckedChange={(v) => setFormData({ ...formData, isFeatured: v })} /></div>
                <div className="flex items-center justify-between"><Label>Trending</Label><Switch checked={formData.isTrending} onCheckedChange={(v) => setFormData({ ...formData, isTrending: v })} /></div>
              </CardContent>
            </Card>
            <Button type="submit" className="w-full bg-[var(--gold)] text-[var(--gold-foreground)] hover:bg-[var(--gold)]/90" disabled={loading}>{loading ? 'Updating...' : 'Update Product'}</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
