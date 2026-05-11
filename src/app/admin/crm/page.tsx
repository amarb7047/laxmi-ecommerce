'use client';

import { useEffect, useState } from 'react';
import { Send, MessageSquare, Phone, Mail, ShoppingBag, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface CrmNote {
  id: string;
  note: string;
  createdAt: string;
  user: { name: string; email: string; phone: string | null };
}

interface UserOption {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  createdAt: string;
  _count: { orders: number };
}

export default function AdminCrmPage() {
  const [notes, setNotes] = useState<CrmNote[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/crm/notes').then((r) => r.json()),
      fetch('/api/admin/users?limit=100').then((r) => r.json()),
    ])
      .then(([notesData, usersData]) => {
        setNotes(notesData.notes || []);
        setUsers(
          (usersData.users || []).filter((u: UserOption) => u.role === 'customer')
        );
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const addNote = async () => {
    if (!selectedUser || !note.trim()) {
      toast.error('Select a user and enter a note');
      return;
    }
    try {
      const res = await fetch('/api/admin/crm/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUser, note: note.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setNotes([data.note, ...notes]);
        setNote('');
        toast.success('Note added');
      }
    } catch { toast.error('Failed to add note'); }
  };

  const filterByUser = async (userId: string) => {
    setSelectedUser(userId === 'all' ? '' : userId);
    const params = userId && userId !== 'all' ? `?userId=${userId}` : '';
    const res = await fetch(`/api/admin/crm/notes${params}`);
    const data = await res.json();
    setNotes(data.notes || []);
  };

  const openWhatsApp = (phone: string | null, name: string) => {
    if (!phone) {
      toast.error('No phone number available for this customer');
      return;
    }
    const cleaned = phone.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(`Hi ${name}, this is from Laxmi Ecommerce. `);
    window.open(`https://wa.me/${cleaned}?text=${message}`, '_blank');
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <MessageSquare className="h-8 w-8 text-[var(--gold)]" /> CRM
      </h1>

      {/* Add Note Card */}
      <Card>
        <CardHeader><CardTitle>Add Note</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-3 flex-wrap">
            <Select value={selectedUser || 'all'} onValueChange={filterByUser}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Customers</SelectItem>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="Add a CRM note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="flex-1 min-w-[200px]"
              onKeyDown={(e) => e.key === 'Enter' && addNote()}
            />
            <Button onClick={addNote} className="bg-[var(--gold)] text-[var(--gold-foreground)]">
              <Send className="mr-2 h-4 w-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* CRM Tabs: Customers & Notes */}
      <Tabs defaultValue="customers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="notes">Notes ({notes.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="customers" className="space-y-4">
          <div className="relative w-64">
            <Input
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-40 bg-muted animate-pulse rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredUsers.map((user) => (
                <Card key={user.id} className="hover:border-[var(--gold)]/30 transition-colors">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gold)]/10 text-[var(--gold)] font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <ShoppingBag className="h-3.5 w-3.5" /> {user._count.orders} orders
                      </span>
                      <span className="flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" /> Active
                      </span>
                    </div>

                    {user.phone && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {user.phone}
                      </p>
                    )}

                    <div className="flex gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 h-8 text-xs"
                        onClick={() => {
                          setSelectedUser(user.id);
                          filterByUser(user.id);
                        }}
                      >
                        <MessageSquare className="mr-1 h-3 w-3" /> View Notes
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 h-8 text-xs bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => openWhatsApp(user.phone, user.name)}
                      >
                        <MessageCircle className="mr-1 h-3 w-3" /> WhatsApp
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredUsers.length === 0 && (
                <p className="text-muted-foreground text-center py-8 col-span-3">
                  No customers found
                </p>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="notes">
          <Card>
            <CardHeader><CardTitle>CRM Notes</CardTitle></CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-muted animate-pulse rounded" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
                  {notes.map((n) => (
                    <div key={n.id} className="p-4 border border-border/50 rounded-lg hover:bg-accent/30 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{n.user.name}</span>
                          <Badge variant="secondary" className="text-xs">{n.user.email}</Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(n.createdAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-sm">{n.note}</p>
                      {n.user.phone && (
                        <div className="flex items-center gap-2 mt-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 text-xs text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20 p-0"
                            onClick={() => openWhatsApp(n.user.phone, n.user.name)}
                          >
                            <MessageCircle className="mr-1 h-3 w-3" /> WhatsApp
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                  {notes.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">No CRM notes yet</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
