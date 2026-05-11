'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { toast } from 'sonner';

interface UserDetail {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  avatar: string | null;
  createdAt: string;
  totalSpent: number;
  addresses: Array<{ id: string; label: string; fullName: string; phone: string; addressLine1: string; city: string; state: string; pincode: string; isDefault: boolean }>;
  orders: Array<{ id: string; orderNumber: string; status: string; total: number; createdAt: string; orderItems: Array<{ name: string }> }>;
  crmNotes: Array<{ id: string; note: string; createdAt: string }>;
  _count: { orders: number; reviews: number; wishlistItems: number };
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800', delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
};

export default function AdminUserDetailPage() {
  const params = useParams();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');

  useEffect(() => {
    fetch(`/api/admin/users/${params.id}`)
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.id]);

  const addNote = async () => {
    if (!note.trim()) return;
    try {
      const res = await fetch('/api/admin/crm/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: params.id, note: note.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => prev ? { ...prev, crmNotes: [data.note, ...prev.crmNotes] } : null);
        setNote('');
        toast.success('Note added');
      }
    } catch { toast.error('Failed to add note'); }
  };

  const formatPrice = (price: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(price);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!user) return <div className="p-8 text-center">User not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/users"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <h1 className="text-3xl font-bold">{user.name}</h1>
        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p><span className="text-muted-foreground">Email:</span> {user.email}</p>
              <p><span className="text-muted-foreground">Phone:</span> {user.phone || 'N/A'}</p>
              <p><span className="text-muted-foreground">Joined:</span> {new Date(user.createdAt).toLocaleDateString('en-IN')}</p>
              <Separator className="my-3" />
              <div className="grid grid-cols-3 gap-4 text-center">
                <div><p className="text-lg font-bold gold-text">{user._count.orders}</p><p className="text-xs text-muted-foreground">Orders</p></div>
                <div><p className="text-lg font-bold gold-text">{user._count.reviews}</p><p className="text-xs text-muted-foreground">Reviews</p></div>
                <div><p className="text-lg font-bold gold-text">{user._count.wishlistItems}</p><p className="text-xs text-muted-foreground">Wishlist</p></div>
              </div>
              <Separator className="my-3" />
              <p><span className="text-muted-foreground">Total Spent:</span> <span className="font-semibold gold-text">{formatPrice(user.totalSpent)}</span></p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Addresses</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {user.addresses.map((addr) => (
                <div key={addr.id} className="text-sm p-2 border border-border/50 rounded">
                  <p className="font-medium">{addr.label} {addr.isDefault && <Badge variant="secondary" className="text-xs ml-1">Default</Badge>}</p>
                  <p>{addr.fullName}, {addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}</p>
                </div>
              ))}
              {user.addresses.length === 0 && <p className="text-sm text-muted-foreground">No addresses</p>}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Recent Orders</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
                {user.orders.slice(0, 10).map((o) => (
                  <div key={o.id} className="flex items-center justify-between p-3 border border-border/50 rounded-lg">
                    <div>
                      <Link href={`/admin/orders/${o.id}`} className="font-medium text-sm hover:text-[var(--gold)]">{o.orderNumber}</Link>
                      <p className="text-xs text-muted-foreground">{o.orderItems.map((i) => i.name).join(', ').substring(0, 50)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm gold-text">{formatPrice(o.total)}</p>
                      <Badge className={`text-xs ${statusColors[o.status] || ''}`} variant="secondary">{o.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>CRM Notes</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input placeholder="Add a note..." value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNote()} />
                <Button onClick={addNote} className="bg-[var(--gold)] text-[var(--gold-foreground)]"><Send className="h-4 w-4" /></Button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                {user.crmNotes.map((n) => (
                  <div key={n.id} className="p-3 border border-border/50 rounded-lg text-sm">
                    <p>{n.note}</p>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(n.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                ))}
                {user.crmNotes.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No notes yet</p>}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
