'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/store/navbar';
import Footer from '@/components/store/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { MapPin, Plus, Trash2, Edit } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useAuthStore } from '@/lib/store';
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

export default function AddressesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', isDefault: false });

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    fetchAddresses();
  }, [user, router]);

  const fetchAddresses = async () => {
    try {
      const res = await fetch('/api/addresses');
      if (!res.ok) {
        toast.error('Failed to load addresses');
        return;
      }
      const data = await res.json();
      setAddresses(data.addresses || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load addresses');
    }
    finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    // Client-side validation
    if (!form.fullName.trim()) { toast.error('Full name is required'); return; }
    if (!form.phone.trim() || form.phone.trim().length < 10) { toast.error('Valid phone number is required'); return; }
    if (!form.addressLine1.trim()) { toast.error('Address line 1 is required'); return; }
    if (!form.city.trim()) { toast.error('City is required'); return; }
    if (!form.state.trim()) { toast.error('State is required'); return; }
    if (!form.pincode.trim() || form.pincode.trim().length < 6) { toast.error('Valid pincode is required'); return; }

    try {
      const url = '/api/addresses';
      const method = editId ? 'PUT' : 'POST';
      const body = editId ? { ...form, id: editId } : form;
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok) {
        toast.success(editId ? 'Address updated' : 'Address added');
        setDialogOpen(false);
        fetchAddresses();
      } else {
        toast.error(data.error || 'Failed to save address');
      }
    } catch { toast.error('Failed to save address. Please try again.'); }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/addresses?id=${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Address deleted'); fetchAddresses(); }
      else {
        const data = await res.json();
        toast.error(data.error || 'Failed to delete');
      }
    } catch { toast.error('Failed to delete address. Please try again.'); }
  };

  if (loading) return <div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 p-8 text-center">Loading...</div><Footer /></div>;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold flex items-center gap-2"><MapPin className="h-8 w-8 text-[var(--gold)]" /> My Addresses</h1>
            <Button onClick={() => { setEditId(null); setForm({ label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', isDefault: addresses.length === 0 }); setDialogOpen(true); }} className="bg-[var(--gold)] text-[var(--gold-foreground)]">
              <Plus className="mr-2 h-4 w-4" /> Add Address
            </Button>
          </div>

          {addresses.length === 0 ? (
            <div className="text-center py-16">
              <MapPin className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-bold">No addresses saved</h2>
              <p className="text-muted-foreground mb-4">Add your first shipping address</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {addresses.map((addr) => (
                <Card key={addr.id} className={addr.isDefault ? 'border-[var(--gold)]/30' : ''}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{addr.label}</span>
                        {addr.isDefault && <Badge className="bg-[var(--gold)] text-[var(--gold-foreground)] text-xs">Default</Badge>}
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditId(addr.id); setForm({ label: addr.label, fullName: addr.fullName, phone: addr.phone, addressLine1: addr.addressLine1, addressLine2: addr.addressLine2 || '', city: addr.city, state: addr.state, pincode: addr.pincode, isDefault: addr.isDefault }); setDialogOpen(true); }}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(addr.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="font-medium text-sm">{addr.fullName}</p>
                    <p className="text-sm text-muted-foreground">{addr.addressLine1}</p>
                    <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} - {addr.pincode}</p>
                    <p className="text-xs text-muted-foreground mt-1">{addr.phone}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent>
              <DialogHeader><DialogTitle>{editId ? 'Edit Address' : 'Add Address'}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Label</Label><Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Home, Office..." /></div>
                  <div><Label>Full Name</Label><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
                </div>
                <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                <div><Label>Address Line 1</Label><Input value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} /></div>
                <div><Label>Address Line 2</Label><Input value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} /></div>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
                  <div><Label>State</Label><Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></div>
                  <div><Label>Pincode</Label><Input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} /></div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSubmit} className="bg-[var(--gold)] text-[var(--gold-foreground)]">{editId ? 'Update' : 'Add'}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </main>
      <Footer />
    </div>
  );
}
